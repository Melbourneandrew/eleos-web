import { compare } from "bcryptjs";
const enc = new TextEncoder(),
  hex = (a) =>
    Array.from(new Uint8Array(a), (x) => x.toString(16).padStart(2, "0")).join(
      "",
    ),
  token = (n) => hex(crypto.getRandomValues(new Uint8Array(n))),
  digest = async (v) =>
    hex(
      await crypto.subtle.digest(
        "SHA-256",
        typeof v === "string" ? enc.encode(v) : v,
      ),
    );
const oid = /^[a-f0-9]{24}$/;
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
const fail = (s, m) => {
  throw new HttpError(s, m);
};
const json = (data, status = 200, headers = {}) =>
  Response.json(data, {
    status,
    headers: {
      "cache-control": "private,no-store",
      "x-content-type-options": "nosniff",
      ...headers,
    },
  });
const cookie = (req, n) =>
  req.headers
    .get("cookie")
    ?.split(";")
    .map((s) => s.trim())
    .find((s) => s.startsWith(n + "="))
    ?.slice(n.length + 1);
const cookieFor = (v, max) =>
  `__Host-eleos=${v}; Max-Age=${max}; Path=/; HttpOnly; Secure; SameSite=Strict`;
const dummyHash =
  "$2b$10$hNjIFoO02ef3D8E9E/vbUudeib1WaudAUjZ89en.SDf9xIsujkDq6";
const q = (env, sql, ...a) =>
  a.length ? env.DB.prepare(sql).bind(...a) : env.DB.prepare(sql);
const rows = async (stmt) => (await stmt.all()).results;
async function viewer(req, e) {
  const t = cookie(req, "__Host-eleos");
  if (!t || !/^\w{64}$/.test(t)) return null;
  return q(
    e,
    "SELECT u.id,u.handle,u.name FROM sessions s JOIN users u ON u.id=s.user WHERE s.digest=? AND s.expires>unixepoch() AND u.active=1",
    await digest(t),
  ).first();
}
async function limitedBody(req, cap) {
  if (Number(req.headers.get("content-length")) > cap)
    fail(413, "Input too large");
  const reader = req.body?.getReader();
  if (!reader) fail(400, "Missing body");
  const chunks = [];
  let size = 0;
  for (;;) {
    let { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > cap) {
      await reader.cancel();
      fail(413, "Input too large");
    }
    chunks.push(value);
  }
  return new Blob(chunks);
}
async function body(req) {
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    fail(415, "Expected JSON");
  try {
    return JSON.parse(await (await limitedBody(req, 8192)).text());
  } catch (e) {
    if (e instanceof HttpError) throw e;
    fail(400, "Invalid JSON");
  }
}
async function form(req) {
  const c = req.headers.get("content-type") || "";
  if (!c.startsWith("multipart/form-data")) fail(415, "Expected form");
  const b = await limitedBody(req, 9 * 1024 * 1024);
  try {
    return await new Response(b, { headers: { "content-type": c } }).formData();
  } catch {
    fail(400, "Invalid form");
  }
}
const visible = `(p.visibility='public' OR p.poster=?1 OR (p.visibility='followers' AND EXISTS(SELECT 1 FROM follows f WHERE f.followed=p.poster AND f.follower=?1)))`;
const fields = `SELECT p.id,p.created,p.content,p.images,p.repost_of,u.id AS authorId,u.name,u.handle,u.pfp,(SELECT COUNT(*) FROM likes l WHERE l.post=p.id) AS likes,(SELECT COUNT(*) FROM comments c WHERE c.post=p.id) AS comments,EXISTS(SELECT 1 FROM likes l WHERE l.post=p.id AND l.user=?1) AS liked FROM posts p JOIN users u ON u.id=p.poster`;
const author = (r) => ({
  _id: r.authorId,
  name: r.name,
  handle: r.handle,
  pfp: r.pfp || "/lotus.svg",
});
const post = (r) => ({
  _id: r.id,
  content: r.content,
  images: JSON.parse(r.images),
  createdAt: r.created,
  poster: author(r),
  likeCount: r.likes,
  commentCount: r.comments,
  clientLiked: !!r.liked,
  ...(r.repost_of ? { originalPostID: r.repost_of } : {}),
});
const idOK = (v) => {
  if (typeof v !== "string" || !oid.test(v)) fail(400, "Invalid identifier");
  return v;
};
const txt = (v, n) => {
  if (typeof v !== "string" || v.length > n || !v.trim())
    fail(400, "Enter a shorter message");
  return v.trim();
};
const page = (v) => {
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1 || n > 10000) fail(400, "Invalid page");
  return (n - 1) * 35;
};
async function getPost(e, id, user) {
  return q(e, fields + " WHERE p.id=?2 AND " + visible, user, id).first();
}
async function classify(e, text) {
  const h = { "content-type": "application/json" };
  if (e.ENVIRONMENT === "staging")
    h.authorization = "Bearer " + e.PLAYGROUND_KEY;
  const res = await e.PLAYGROUND.fetch("https://eleos-internal/api/analyze", {
    method: "POST",
    headers: h,
    body: JSON.stringify({ text }),
  });
  if (!res.ok)
    fail(
      res.status === 429 ? 429 : 503,
      "Analysis unavailable. Try again later.",
    );
  const d = await res.json();
  if (
    !["Positive", "Mixed", "Negative"].includes(d.sentiment) ||
    typeof d.flagged !== "boolean"
  )
    fail(503, "Analysis unavailable");
  return d;
}
async function assess(e, text) {
  const d = await classify(e, text);
  if (d.sentiment === "Negative" || d.flagged)
    fail(422, "Please reframe the message before posting.");
}
async function image(e, f) {
  if (
    !f ||
    typeof f.arrayBuffer !== "function" ||
    f.size < 12 ||
    f.size > 4 * 1024 * 1024
  )
    fail(400, "Choose a PNG, JPEG, GIF or WebP under 4 MB");
  const b = await f.arrayBuffer(),
    a = new Uint8Array(b);
  const str = (i, j) => String.fromCharCode(...a.slice(i, j));
  const type =
    a[0] === 137 && str(1, 4) === "PNG"
      ? "image/png"
      : a[0] === 255 && a[1] === 216 && a[2] === 255
        ? "image/jpeg"
        : ["GIF87a", "GIF89a"].includes(str(0, 6))
          ? "image/gif"
          : str(0, 4) === "RIFF" && str(8, 12) === "WEBP"
            ? "image/webp"
            : null;
  if (!type) fail(415, "Unsupported image");
  const key = await digest(b);
  await e.MEDIA.put("sha256/" + key, b, {
    httpMetadata: { contentType: type },
  });
  return "/media/" + key;
}
async function notify(e, recipient, from, id, text) {
  if (recipient !== from)
    await q(
      e,
      "INSERT INTO notifications VALUES(?,?,?,?,?,?)",
      token(12),
      recipient,
      from,
      id,
      text,
      new Date().toISOString(),
    ).run();
}
export async function handle(req, e) {
  const u = new URL(req.url),
    p = u.pathname.replace(/\/+$/, "") || "/",
    method = req.method;
  const gated =
    e.ENVIRONMENT === "staging"
      ? req.headers.get("authorization") === "Bearer " + e.STAGING_KEY
      : req.headers.get("x-eleos-service") === e.SERVICE_KEY;
  if (!gated || !(e.ENVIRONMENT === "staging" ? e.STAGING_KEY : e.SERVICE_KEY))
    return json({ error: "Not available" }, 401);
  const current = () => viewer(req, e);
  if (p.startsWith("/media/")) {
    if (!["GET", "HEAD"].includes(method)) fail(405, "Method not allowed");
    const key = p.slice(7);
    if (!/^[0-9a-f]{64}$/.test(key)) fail(404, "Not found");
    const user = (await current())?.id || "";
    const allowed = await q(
      e,
      "SELECT 1 FROM users WHERE pfp=?2 UNION ALL SELECT 1 FROM posts p,json_each(p.images) i WHERE i.value=?2 AND " +
        visible +
        " LIMIT 1",
      user,
      p,
    ).first();
    if (!allowed) fail(404, "Not found");
    const obj =
      method === "HEAD"
        ? await e.MEDIA.head("sha256/" + key)
        : await e.MEDIA.get("sha256/" + key);
    if (!obj) fail(404, "Missing image");
    return new Response(method === "HEAD" ? null : obj.body, {
      headers: {
        "content-type":
          obj.httpMetadata?.contentType || "application/octet-stream",
        "content-length": String(obj.size),
        "cache-control": "private, max-age=60",
        "x-content-type-options": "nosniff",
        "content-security-policy": "default-src 'none'",
      },
    });
  }
  if (!p.startsWith("/api/")) {
    if (!["GET", "HEAD"].includes(method)) fail(405, "Method not allowed");
    if (!p.startsWith("/assets/") && !["/lotus.svg", "/vite.svg"].includes(p))
      u.pathname = "/index.html";
    const r = await e.ASSETS.fetch(new Request(u, req)),
      h = new Headers(r.headers);
    h.set(
      "content-security-policy",
      "default-src 'self'; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'",
    );
    h.set("referrer-policy", "no-referrer");
    h.set("x-content-type-options", "nosniff");
    if (e.ENVIRONMENT === "staging") h.set("cache-control", "private,no-store");
    return new Response(r.body, { status: r.status, headers: h });
  }
  if (
    !["GET", "HEAD"].includes(method) &&
    req.headers.get("origin") &&
    req.headers.get("origin") !== u.origin
  )
    fail(403, "Request origin mismatch");
  const ip = req.headers.get("CF-Connecting-IP") || "unknown";
  if (p === "/api/user/request-token" && method === "POST") {
    if (!(await e.LOGIN_RATE.limit({ key: ip })).success)
      fail(429, "Try again later");
    const d = await body(req);
    if (
      typeof d.username !== "string" ||
      d.username.length > 180 ||
      typeof d.password !== "string" ||
      d.password.length > 256
    )
      fail(401, "Invalid credentials");
    const acct = await q(
      e,
      "SELECT id,handle,password_hash FROM users WHERE handle=? AND active=1",
      d.username,
    ).first();
    if (!(await compare(d.password, acct?.password_hash || dummyHash)) || !acct)
      fail(401, "Invalid credentials");
    const t = token(32);
    await q(
      e,
      "INSERT INTO sessions VALUES(?,?,unixepoch()+2592000)",
      await digest(t),
      acct.id,
    ).run();
    return json({ m: "Login successful", handle: acct.handle }, 200, {
      "set-cookie": cookieFor(t, 2592000),
    });
  }
  if (p === "/api/user/logout" && method === "POST") {
    const t = cookie(req, "__Host-eleos");
    if (t)
      await q(e, "DELETE FROM sessions WHERE digest=?", await digest(t)).run();
    return json({ m: "Logged out" }, 200, { "set-cookie": cookieFor("", 0) });
  }
  if (
    [
      "/api/user/signup",
      "/api/user/verify-phone-num",
      "/api/user/create-verification-code",
    ].includes(p)
  )
    return json(
      { m: "New registration is paused until SMS verification is connected." },
      503,
    );
  const who = await current(),
    id = who?.id || "";
  if (p === "/api/user/me" && method === "GET")
    return json({ handle: who?.handle ?? null });
  if (p === "/api/analyze" && method === "POST") {
    if (!who) fail(401, "Please log in");
    const d = await body(req);
    return json(await classify(e, txt(d.text, 800)));
  }
  let m;
  if (method === "POST" && (m = p.match(/^\/api\/post\/timeline\/(\d+)$/))) {
    const limitToFollowing = e.TIMELINE_MODE !== "public";
    if (limitToFollowing && !who)
      fail(401, "Please log in to view your timeline");
    const source =
      fields +
      " WHERE " +
      visible +
      (limitToFollowing
        ? " AND (p.poster=?1 OR EXISTS(SELECT 1 FROM follows f WHERE f.followed=p.poster AND f.follower=?1))"
        : "") +
      " ORDER BY p.created DESC,p.id DESC LIMIT 35 OFFSET ?2";
    return json({
      timeline: (await rows(q(e, source, id, page(m[1])))).map(post),
    });
  }
  if (method === "GET" && (m = p.match(/^\/api\/post\/one\/([a-f0-9]{24})$/))) {
    const r = await getPost(e, m[1], id);
    if (!r) fail(404, "Post not found");
    const list = await rows(
      q(
        e,
        "SELECT c.id,c.content,u.id AS authorId,u.handle,u.name,u.pfp FROM comments c JOIN users u ON u.id=c.user WHERE c.post=? ORDER BY c.id",
        r.id,
      ),
    );
    return json({
      post: post(r),
      comments: list.map((a) => ({
        _id: a.id,
        user: author(a),
        content: a.content,
      })),
    });
  }
  if (
    method === "GET" &&
    (m = p.match(/^\/api\/user\/profile\/([^/]+)\/(\d+)$/))
  ) {
    const a = await q(
      e,
      "SELECT id AS authorId,name,handle,pfp FROM users WHERE handle=? AND active=1",
      decodeURIComponent(m[1]),
    ).first();
    if (!a) fail(404, "Profile not found");
    const r = await rows(
      q(
        e,
        fields +
          " WHERE p.poster=?2 AND " +
          visible +
          " ORDER BY p.created DESC,p.id DESC LIMIT 35 OFFSET ?3",
        id,
        a.authorId,
        page(m[2]),
      ),
    );
    const counts = await q(
      e,
      "SELECT (SELECT COUNT(*) FROM follows WHERE follower=?1) AS followingCount,(SELECT COUNT(*) FROM follows WHERE followed=?1) AS followerCount,EXISTS(SELECT 1 FROM follows WHERE follower=?2 AND followed=?1) AS clientIsFollowing",
      a.authorId,
      id,
    ).first();
    return json({
      profile: {
        ...author(a),
        userID: a.authorId,
        posts: r.map(post),
        ...counts,
        clientIsUser: id === a.authorId,
        isWalletUser: false,
      },
    });
  }
  if (
    method === "GET" &&
    (m = p.match(/^\/api\/user\/(followers|following)\/([^/]+)$/))
  ) {
    const a = await q(
      e,
      "SELECT id FROM users WHERE name=? OR handle=? LIMIT 1",
      decodeURIComponent(m[2]),
      decodeURIComponent(m[2]),
    ).first();
    if (!a) fail(404, "Profile not found");
    const [left, right] =
      m[1] === "followers"
        ? ["follower", "followed"]
        : ["followed", "follower"];
    return json({
      userList: (
        await rows(
          q(
            e,
            `SELECT u.id AS authorId,u.handle,u.name,u.pfp FROM follows f JOIN users u ON u.id=f.${left} WHERE f.${right}=?`,
            a.id,
          ),
        )
      ).map(author),
    });
  }
  if (!who) fail(401, "Please log in");
  if (p === "/api/user/notifications" && method === "GET")
    return json({
      notifications: await rows(
        q(
          e,
          "SELECT id,content,post,created FROM notifications WHERE recipient=? ORDER BY created DESC LIMIT 100",
          id,
        ),
      ),
    });
  if (method !== "POST") fail(404, "Not found");
  if (!(await e.WRITE_RATE.limit({ key: id })).success)
    fail(429, "Try again later");
  if (p === "/api/user/new-pfp") {
    const f = await form(req);
    const path = await image(e, f.get("pfp"));
    await q(e, "UPDATE users SET pfp=? WHERE id=?", path, id).run();
    return json({ m: "Updated", pfp: path });
  }
  if ((m = p.match(/^\/api\/user\/(follow|unfollow)\/([a-f0-9]{24})$/))) {
    if (m[2] === id) fail(400, "Cannot follow yourself");
    if (
      !(await q(
        e,
        "SELECT id FROM users WHERE id=? AND active=1",
        m[2],
      ).first())
    )
      fail(404, "User not found");
    if (m[1] === "follow") {
      const s = await q(
        e,
        "INSERT OR IGNORE INTO follows VALUES(?,?)",
        id,
        m[2],
      ).run();
      if (s.meta.changes) await notify(e, m[2], id, null, "New follower");
    } else
      await q(
        e,
        "DELETE FROM follows WHERE follower=? AND followed=?",
        id,
        m[2],
      ).run();
    return json({ m: "Updated" });
  }
  if ((m = p.match(/^\/api\/post\/(like|unlike)\/([a-f0-9]{24})$/))) {
    const a = await getPost(e, m[2], id);
    if (!a) fail(404, "Post not found");
    if (m[1] === "like") {
      const s = await q(
        e,
        "INSERT OR IGNORE INTO likes VALUES(?,?)",
        m[2],
        id,
      ).run();
      if (s.meta.changes) await notify(e, a.authorId, id, m[2], "Post liked");
    } else
      await q(e, "DELETE FROM likes WHERE post=? AND user=?", m[2], id).run();
    return json({ m: "Updated" });
  }
  if (p === "/api/post/new") {
    const f = await form(req),
      val = f.get("text"),
      text = val ? txt(val, 800) : "",
      files = f
        .getAll("images")
        .filter((x) => x && typeof x !== "string" && x.size);
    if ((!text && !files.length) || files.length > 4)
      fail(400, "Include a message or up to four photos");
    if (text) await assess(e, text);
    const pics = [];
    for (const file of files) pics.push(await image(e, file));
    const k = token(12);
    await q(
      e,
      "INSERT INTO posts VALUES(?,?,?,?,?,?,NULL)",
      k,
      id,
      text,
      JSON.stringify(pics),
      new Date().toISOString(),
      "public",
    ).run();
    return json({ m: "Success", user: who.handle, id: k }, 201);
  }
  if (p === "/api/post/reply") {
    const f = await form(req),
      key = idOK(f.get("targetPost")),
      v = txt(f.get("replyText"), 800);
    const a = await getPost(e, key, id);
    if (!a) fail(404, "Post not found");
    await assess(e, v);
    await q(
      e,
      "INSERT INTO comments VALUES(?,?,?,?)",
      token(12),
      key,
      id,
      v,
    ).run();
    await notify(e, a.authorId, id, key, "New reply");
    return json({ m: "Replied successfully" }, 201);
  }
  if (p === "/api/post/delete-post") {
    const key = idOK((await body(req)).postID);
    const r = await q(
      e,
      "DELETE FROM posts WHERE id=? AND poster=?",
      key,
      id,
    ).run();
    if (!r.meta.changes) fail(403, "Only the author can delete this post");
    return json({ m: "Post deleted" });
  }
  if (p === "/api/post/repost") {
    const key = idOK((await body(req)).postID),
      a = await getPost(e, key, id);
    if (
      !a ||
      !(await q(
        e,
        "SELECT id FROM posts WHERE id=? AND visibility='public'",
        key,
      ).first())
    )
      fail(404, "Public post not found");
    const k = token(12);
    await q(
      e,
      "INSERT INTO posts VALUES(?,?,?,?,?,?,?)",
      k,
      id,
      a.content,
      a.images,
      new Date().toISOString(),
      "public",
      key,
    ).run();
    return json({ m: "Reposted", id: k }, 201);
  }
  fail(404, "Unknown endpoint");
}
export default {
  async fetch(req, e) {
    try {
      return await handle(req, e);
    } catch (err) {
      return json(
        {
          m: err instanceof HttpError ? err.message : "Temporarily unavailable",
        },
        err instanceof HttpError ? err.status : 503,
      );
    }
  },
};
