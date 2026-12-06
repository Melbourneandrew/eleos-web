import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { hash } from "bcryptjs";
import app from "./runtime/index.ts";
test("restored public fields, authentication, writes and private boundaries", async () => {
  const db = new DatabaseSync(":memory:");
  db.exec(
    readFileSync(
      new URL("../migrations-social/0001_social.sql", import.meta.url),
      "utf8",
    ),
  );
  const allow = { limit: async () => ({ success: true }) };
  const env = {
    ENVIRONMENT: "production",
    SERVICE_KEY: "internal",
    TIMELINE_MODE: "public",
    LOGIN_RATE: allow,
    WRITE_RATE: allow,
    DB: {
      prepare(sql) {
        let s = db.prepare(sql.replace(/\?(\d+)/g, ":v$1"));
        const args = (a) =>
          sql.match(/\?\d+/)
            ? [Object.fromEntries(a.map((x, i) => ["v" + (i + 1), x]))]
            : a;
        const op = (a) => ({
          first: async () => s.get(...args(a)),
          all: async () => ({ results: s.all(...args(a)) }),
          run: async () => ({ meta: s.run(...args(a)) }),
        });
        return { ...op([]), bind: (...a) => op(a) };
      },
    },
  };
  const A = "a".repeat(24),
    B = "b".repeat(24),
    P = "c".repeat(24),
    Q = "d".repeat(24);
  db.prepare("insert into users values(?,?,?,?,null,1)").run(
    A,
    "test",
    "Test",
    await hash("example-pass", 4),
  );
  db.prepare("insert into users values(?,?,?,?,null,1)").run(
    B,
    "other",
    "Other",
    "not-usable",
  );
  db.prepare("insert into posts values(?,?,?,'[]','2026-01-01',?,NULL)").run(
    P,
    B,
    "Hello",
    "public",
  );
  db.prepare("insert into posts values(?,?,?,'[]','2026-01-01',?,NULL)").run(
    Q,
    B,
    "Hidden",
    "private",
  );
  let cookie = "";
  const req = async (path, method = "GET", payload) =>
    app.fetch(
      new Request("https://example.test" + path, {
        method,
        headers: {
          "x-eleos-service": "internal",
          "content-type": "application/json",
          cookie,
        },
        body: payload ? JSON.stringify(payload) : undefined,
      }),
      env,
    );
  assert.equal(
    (
      await app.fetch(
        new Request("https://example.test/api/post/one/" + P),
        env,
      )
    ).status,
    401,
  );
  assert.equal((await req("/api/user/notifications")).status, 401);
  assert.equal((await req("/api/post/one/" + Q)).status, 404);
  const timeline = await (await req("/api/post/timeline/1", "POST")).json();
  assert.equal(timeline.timeline.length, 1);
  assert.equal(timeline.timeline[0].poster.handle, "other");
  assert(!JSON.stringify(timeline).includes("password"));
  const login = await req("/api/user/request-token", "POST", {
    username: "test",
    password: "example-pass",
  });
  assert.equal(login.status, 200);
  cookie = login.headers.get("set-cookie").split(";")[0];
  assert.match(login.headers.get("set-cookie"), /HttpOnly/);
  assert.equal((await req("/api/post/like/" + P, "POST")).status, 200);
  assert.equal(
    (await req("/api/post/delete-post", "POST", { postID: P })).status,
    403,
  );
  assert.equal((await req("/api/user/logout", "POST")).status, 200);
  assert.equal((await req("/api/user/notifications")).status, 401);
  db.close();
});
