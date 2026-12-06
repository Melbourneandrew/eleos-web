import { Effect } from 'effect';
import { attempt } from './boundary';
import type { Env } from './bindings';
import type { CredentialsRow } from './models';
import { compare } from 'bcryptjs';
import { query } from './posts';
import { cookie, cookieFor, dummyHash } from './session';
import { token, digest } from './crypto';
import { json, HttpError, body } from './http';
export const sessionRoute = Effect.fn('Social.sessionRoute')(function* (
  request: Request,
  env: Env,
  pathname: string,
  method: string,
) {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (pathname === '/api/user/request-token' && method === 'POST') {
    if (!(yield* attempt(() => env.LOGIN_RATE.limit({ key: ip }))).success)
      return yield* new HttpError({ status: 429, message: 'Try again later' });
    const { username, password } = yield* attempt(() => body(request));
    if (
      typeof username !== 'string' ||
      username.length > 180 ||
      typeof password !== 'string' ||
      password.length > 256
    )
      return yield* new HttpError({ status: 401, message: 'Invalid credentials' });
    const account = yield* attempt(() =>
      query(
        env,
        'SELECT id,handle,password_hash FROM users WHERE handle=? AND active=1',
        username,
      ).first<CredentialsRow>(),
    );
    if (!(yield* attempt(() => compare(password, account?.password_hash || dummyHash))) || !account)
      return yield* new HttpError({ status: 401, message: 'Invalid credentials' });
    const sessionToken = token(32);
    yield* attempt(async () =>
      query(
        env,
        'INSERT INTO sessions VALUES(?,?,unixepoch()+2592000)',
        await digest(sessionToken),
        account.id,
      ).run(),
    );
    return json({ m: 'Login successful', handle: account.handle }, 200, {
      'set-cookie': cookieFor(sessionToken, 2592000),
    });
  }
  if (pathname === '/api/user/logout' && method === 'POST') {
    const sessionToken = cookie(request, '__Host-eleos');
    if (sessionToken)
      yield* attempt(async () =>
        query(env, 'DELETE FROM sessions WHERE digest=?', await digest(sessionToken)).run(),
      );
    return json({ m: 'Logged out' }, 200, { 'set-cookie': cookieFor('', 0) });
  }
  if (
    [
      '/api/user/signup',
      '/api/user/verify-phone-num',
      '/api/user/create-verification-code',
    ].includes(pathname)
  )
    return json({ m: 'New registration is paused until SMS verification is connected.' }, 503);

  return undefined;
});
