import type { Env } from './bindings';
import type { Viewer } from './models';
import { digest } from './crypto';
import { query } from './posts';
export const cookie = (request: Request, n: string) =>
  request.headers
    .get('cookie')
    ?.split(';')
    .map((s) => s.trim())
    .find((s) => s.startsWith(n + '='))
    ?.slice(n.length + 1);
export const cookieFor = (v: string, max: number) =>
  `__Host-eleos=${v}; Max-Age=${max}; Path=/; HttpOnly; Secure; SameSite=Strict`;
export const dummyHash = '$2b$10$hNjIFoO02ef3D8E9E/vbUudeib1WaudAUjZ89en.SDf9xIsujkDq6';
export async function viewer(request: Request, env: Env) {
  const t = cookie(request, '__Host-eleos');
  if (!t || !/^\w{64}$/.test(t)) return null;
  return query(
    env,
    'SELECT u.id,u.handle,u.name FROM sessions s JOIN users u ON u.id=s.user WHERE s.digest=? AND s.expires>unixepoch() AND u.active=1',
    await digest(t),
  ).first<Viewer>();
}
