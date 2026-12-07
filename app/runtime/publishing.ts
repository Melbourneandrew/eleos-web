import { Effect } from 'effect';
import { attempt } from './boundary';
import type { Env } from './bindings';
import type { Viewer } from './models';
import { image } from './media';
import { query, getPost } from './posts';
import { notify } from './notifications';
import { token } from './crypto';
import { json, HttpError, body, form } from './http';
import { assess } from './moderation';
import { entityId, messageText } from './input';

export const publishRoute = Effect.fn('Social.publishRoute')(function* (
  request: Request,
  env: Env,
  pathname: string,
  viewerAccount: Viewer,
) {
  const id = viewerAccount.id;
  if (pathname === '/api/post/new') {
    const payload = yield* attempt(() => form(request));
    const val = payload.get('text');
    const text = val ? yield* messageText(val, 800) : '';
    const files = payload.getAll('images').filter((x) => x && typeof x !== 'string' && x.size);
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
    const payload = yield* attempt(() => form(request));
    const key = yield* entityId(payload.get('targetPost'));
    const v = yield* messageText(payload.get('replyText'), 800);
    const post = yield* attempt(() => getPost(env, key, id));
    if (!post) return yield* new HttpError({ status: 404, message: 'Post not found' });
    yield* attempt(() => assess(env, v));
    yield* attempt(() =>
      query(env, 'INSERT INTO comments VALUES(?,?,?,?)', token(12), key, id, v).run(),
    );
    yield* attempt(() => notify(env, post.authorId, id, key, 'New reply'));
    return json({ m: 'Replied successfully' }, 201);
  }
  if (pathname === '/api/post/delete-post') {
    const key = yield* entityId((yield* attempt(() => body(request))).postID);
    const r = yield* attempt(() =>
      query(env, 'DELETE FROM posts WHERE id=? AND poster=?', key, id).run(),
    );
    if (!r.meta.changes)
      return yield* new HttpError({ status: 403, message: 'Only the author can delete this post' });
    return json({ m: 'Post deleted' });
  }
  if (pathname === '/api/post/repost') {
    const key = yield* entityId((yield* attempt(() => body(request))).postID);
    const post = yield* attempt(() => getPost(env, key, id));
    if (
      !post ||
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
        post.content,
        post.images,
        new Date().toISOString(),
        'public',
        key,
      ).run(),
    );
    return json({ m: 'Reposted', id: newId }, 201);
  }
  return yield* new HttpError({ status: 404, message: 'Unknown endpoint' });
});
