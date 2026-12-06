import { Effect, Cause } from 'effect';
import type { Env } from './bindings';
import { Bindings, attempt } from './boundary';
import { readRoute } from './read';
import { writeRoute } from './write';
import { serveAssets } from './assets';
import { sessionRoute } from './auth';
import { viewer } from './session';
import { json, HttpError } from './http';
const route = Effect.fn('Social.route')(function* (request: Request) {
  const env = yield* Bindings;
  const url = new URL(request.url),
    pathname = url.pathname.replace(/\/+$/, '') || '/',
    method = request.method;
  const gated =
    env.ENVIRONMENT === 'staging'
      ? request.headers.get('authorization') === 'Bearer ' + env.STAGING_KEY
      : request.headers.get('x-eleos-service') === env.SERVICE_KEY;
  if (!gated || !(env.ENVIRONMENT === 'staging' ? env.STAGING_KEY : env.SERVICE_KEY))
    return json({ error: 'Not available' }, 401);
  const current = () => viewer(request, env);
  if (pathname.startsWith('/media/') || !pathname.startsWith('/api/'))
    return yield* attempt(() => serveAssets(request, env, url, pathname, method, current));
  if (
    !['GET', 'HEAD'].includes(method) &&
    request.headers.get('origin') &&
    request.headers.get('origin') !== url.origin
  )
    return yield* new HttpError({ status: 403, message: 'Request origin mismatch' });
  const session = yield* sessionRoute(request, env, pathname, method);
  if (session) return session;
  const viewerAccount = yield* attempt(current);
  const id = viewerAccount?.id ?? '';
  const read = yield* readRoute(request, env, url, pathname, method, viewerAccount, id);
  if (read) return read;
  return yield* writeRoute(request, env, pathname, method, viewerAccount, id);
});
export default {
  fetch(request: Request, env: Env) {
    return Effect.runPromise(
      route(request).pipe(
        Effect.provideService(Bindings, env),
        Effect.catchTags({
          HttpError: (error) => Effect.succeed(json({ m: error.message }, error.status)),
          DependencyFailure: () => Effect.succeed(json({ m: 'Temporarily unavailable' }, 503)),
        }),
        Effect.catchCause((cause) => {
          const error = Cause.squash(cause);
          return Effect.succeed(
            error instanceof HttpError
              ? json({ m: error.message }, error.status)
              : json({ m: 'Temporarily unavailable' }, 503),
          );
        }),
      ),
    );
  },
} satisfies ExportedHandler<Env>;
