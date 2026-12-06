import { Effect } from 'effect';
import { attempt } from './boundary';
import type { Env } from './bindings';
import type { Viewer } from './models';
import { image } from './media';
import { query, rows, getPost } from './posts';
import { notify } from './notifications';
import { token } from './crypto';
import { json, HttpError, body, form, idOK, txt } from './http';
import { assess } from './moderation';
export const writeRoute = Effect.fn('Social.writeRoute')(function* (
  request: Request,
  env: Env,
  pathname: string,
  method: string,
  viewerAccount: Viewer | null,
  id: string,
) {
  let m;
  if (!viewerAccount) return yield* new HttpError({ status: 401, message: 'Please log in' });
  if (pathname === '/api/user/notifications' && method === 'GET')
    return json({
      notifications: yield* attempt(() =>
        rows(
          query(
            env,
            'SELECT id,content,post,created FROM notifications WHERE recipient=? ORDER BY created DESC LIMIT 100',
            id,
          ),
        ),
      ),
    });
  if (method !== 'POST') return yield* new HttpError({ status: 404, message: 'Not found' });
  if (!(yield* attempt(() => env.WRITE_RATE.limit({ key: id }))).success)
    return yield* new HttpError({ status: 429, message: 'Try again later' });
  if (pathname === '/api/user/new-pfp') {
    const payload = yield* attempt(() => form(request));
    const path = yield* attempt(() => image(env, payload.get('pfp')));
    yield* attempt(() => query(env, 'UPDATE users SET pfp=? WHERE id=?', path, id).run());
    return json({ m: 'Updated', pfp: path });
  }
  if ((m = pathname.match(/^\/api\/user\/(follow|unfollow)\/([a-f0-9]{24})$/))) {
    const match = m;
    if (match[2] === id)
      return yield* new HttpError({ status: 400, message: 'Cannot follow yourself' });
    if (
      !(yield* attempt(() =>
        query(env, 'SELECT id FROM users WHERE id=? AND active=1', match[2]).first(),
      ))
    )
      return yield* new HttpError({ status: 404, message: 'User not found' });
    if (match[1] === 'follow') {
      const s = yield* attempt(() =>
        query(env, 'INSERT OR IGNORE INTO follows VALUES(?,?)', id, match[2]).run(),
      );
      if (s.meta.changes) yield* attempt(() => notify(env, match[2], id, null, 'New follower'));
    } else
      yield* attempt(() =>
        query(env, 'DELETE FROM follows WHERE follower=? AND followed=?', id, match[2]).run(),
      );
    return json({ m: 'Updated' });
  }
  if ((m = pathname.match(/^\/api\/post\/(like|unlike)\/([a-f0-9]{24})$/))) {
    const match = m;
    const a = yield* attempt(() => getPost(env, match[2], id));
    if (!a) return yield* new HttpError({ status: 404, message: 'Post not found' });
    if (match[1] === 'like') {
      const s = yield* attempt(() =>
        query(env, 'INSERT OR IGNORE INTO likes VALUES(?,?)', match[2], id).run(),
      );
      if (s.meta.changes) yield* attempt(() => notify(env, a.authorId, id, match[2], 'Post liked'));
    } else
      yield* attempt(() =>
        query(env, 'DELETE FROM likes WHERE post=? AND user=?', match[2], id).run(),
      );
    return json({ m: 'Updated' });
  }
  if (pathname === '/api/post/new') {
    const payload = yield* attempt(() => form(request)),
      val = payload.get('text'),
      text = val ? txt(val, 800) : '',
      files = payload.getAll('images').filter((x) => x && typeof x !== 'string' && x.size);
    if ((!text && !files.length) || files.length > 4)
      return yield* new HttpError({
        status: 400,
        message: 'Include a message or up to four photos',
      });
    if (text) yield* attempt(() => assess(env, text));
    const imagePaths: string[] = [];
    for (const file of files) imagePaths.push(yield* attempt(() => image(env, file)));
    const newId = token(12);
    yield* attempt(() =>
      query(
        env,
        'INSERT INTO posts VALUES(?,?,?,?,?,?,NULL)',
        newId,
        id,
        text,
        JSON.stringify(imagePaths),
        new Date().toISOString(),
        'public',
      ).run(),
    );
    return json({ m: 'Success', user: viewerAccount.handle, id: newId }, 201);
  }
  if (pathname === '/api/post/reply') {
    const payload = yield* attempt(() => form(request)),
      key = idOK(payload.get('targetPost')),
      v = txt(payload.get('replyText'), 800);
    const a = yield* attempt(() => getPost(env, key, id));
    if (!a) return yield* new HttpError({ status: 404, message: 'Post not found' });
    yield* attempt(() => assess(env, v));
    yield* attempt(() =>
      query(env, 'INSERT INTO comments VALUES(?,?,?,?)', token(12), key, id, v).run(),
    );
    yield* attempt(() => notify(env, a.authorId, id, key, 'New reply'));
    return json({ m: 'Replied successfully' }, 201);
  }
  if (pathname === '/api/post/delete-post') {
    const key = idOK((yield* attempt(() => body(request))).postID);
    const r = yield* attempt(() =>
      query(env, 'DELETE FROM posts WHERE id=? AND poster=?', key, id).run(),
    );
    if (!r.meta.changes)
      return yield* new HttpError({ status: 403, message: 'Only the author can delete this post' });
    return json({ m: 'Post deleted' });
  }
  if (pathname === '/api/post/repost') {
    const key = idOK((yield* attempt(() => body(request))).postID),
      a = yield* attempt(() => getPost(env, key, id));
    if (
      !a ||
      !(yield* attempt(() =>
        query(env, "SELECT id FROM posts WHERE id=? AND visibility='public'", key).first(),
      ))
    )
      return yield* new HttpError({ status: 404, message: 'Public post not found' });
    const newId = token(12);
    yield* attempt(() =>
      query(
        env,
        'INSERT INTO posts VALUES(?,?,?,?,?,?,?)',
        newId,
        id,
        a.content,
        a.images,
        new Date().toISOString(),
        'public',
        key,
      ).run(),
    );
    return json({ m: 'Reposted', id: newId }, 201);
  }
  return yield* new HttpError({ status: 404, message: 'Unknown endpoint' });
});
