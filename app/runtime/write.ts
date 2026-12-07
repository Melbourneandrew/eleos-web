import { Effect } from 'effect';
import { attempt } from './boundary';
import type { Env } from './bindings';
import type { Viewer } from './models';
import { image } from './media';
import { query, rows } from './posts';
import { json, HttpError, form } from './http';

import { updateRelationship } from './relationships';
import { publishRoute } from './publishing';

export const writeRoute = Effect.fn('Social.writeRoute')(function* (
  request: Request,
  env: Env,
  pathname: string,
  method: string,
  viewerAccount: Viewer | null,
  id: string,
) {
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
  const relationship = yield* updateRelationship(env, pathname, id);
  if (relationship) return relationship;
  return yield* publishRoute(request, env, pathname, viewerAccount);
});
