import { Effect } from 'effect';
import { attempt } from './boundary';
import type { Env } from './bindings';
import { query, getPost } from './posts';
import { notify } from './notifications';
import { HttpError, json } from './http';

export const updateRelationship = Effect.fn('Social.updateRelationship')(function* (
  env: Env,
  pathname: string,
  id: string,
) {
  const follow = pathname.match(/^\/api\/user\/(follow|unfollow)\/([a-f0-9]{24})$/);
  if (follow) {
    const [, action, targetId] = follow;
    if (targetId === id)
      return yield* new HttpError({ status: 400, message: 'Cannot follow yourself' });
    if (
      !(yield* attempt(() =>
        query(env, 'SELECT id FROM users WHERE id=? AND active=1', targetId).first(),
      ))
    )
      return yield* new HttpError({ status: 404, message: 'User not found' });
    if (action === 'follow') {
      const result = yield* attempt(() =>
        query(env, 'INSERT OR IGNORE INTO follows VALUES(?,?)', id, targetId).run(),
      );
      if (result.meta.changes)
        yield* attempt(() => notify(env, targetId, id, null, 'New follower'));
    } else
      yield* attempt(() =>
        query(env, 'DELETE FROM follows WHERE follower=? AND followed=?', id, targetId).run(),
      );
    return json({ m: 'Updated' });
  }
  const like = pathname.match(/^\/api\/post\/(like|unlike)\/([a-f0-9]{24})$/);
  if (like) {
    const [, action, postId] = like;
    const post = yield* attempt(() => getPost(env, postId, id));
    if (!post) return yield* new HttpError({ status: 404, message: 'Post not found' });
    if (action === 'like') {
      const result = yield* attempt(() =>
        query(env, 'INSERT OR IGNORE INTO likes VALUES(?,?)', postId, id).run(),
      );
      if (result.meta.changes)
        yield* attempt(() => notify(env, post.authorId, id, postId, 'Post liked'));
    } else
      yield* attempt(() =>
        query(env, 'DELETE FROM likes WHERE post=? AND user=?', postId, id).run(),
      );
    return json({ m: 'Updated' });
  }
  return undefined;
});
