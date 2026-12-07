import type { Env } from './bindings';
import type { Viewer } from './models';
import { query, visible } from './posts';
import { fail } from './http';
export async function serveAssets(
  request: Request,
  env: Env,
  url: URL,
  pathname: string,
  method: string,
  getViewer: () => Promise<Viewer | null>,
) {
  if (pathname.startsWith('/media/')) {
    if (!['GET', 'HEAD'].includes(method)) fail(405, 'Method not allowed');
    const key = pathname.slice(7);
    if (!/^[0-9a-f]{64}$/.test(key)) fail(404, 'Not found');
    const user = (await getViewer())?.id || '';
    const allowed = await query(
      env,
      'SELECT 1 FROM users WHERE pfp=?2 UNION ALL SELECT 1 FROM posts p,json_each(p.images) i WHERE i.value=?2 AND ' +
        visible +
        ' LIMIT 1',
      user,
      pathname,
    ).first();
    if (!allowed) fail(404, 'Not found');
    const media =
      method === 'HEAD'
        ? await env.MEDIA.head('sha256/' + key)
        : await env.MEDIA.get('sha256/' + key);
    if (!media) fail(404, 'Missing image');
    return new Response(
      'body' in media && method !== 'HEAD' ? (media as R2ObjectBody).body : null,
      {
        headers: {
          'content-type': media.httpMetadata?.contentType || 'application/octet-stream',
          'content-length': String(media.size),
          'cache-control': 'private, max-age=60',
          'x-content-type-options': 'nosniff',
          'content-security-policy': "default-src 'none'",
        },
      },
    );
  }
  if (!pathname.startsWith('/api/')) {
    if (!['GET', 'HEAD'].includes(method)) fail(405, 'Method not allowed');
    if (!pathname.startsWith('/assets/') && !['/lotus.svg', '/vite.svg'].includes(pathname))
      url.pathname = '/index.html';
    const response = await env.ASSETS.fetch(new Request(url, request));
    const headers = new Headers(response.headers);
    headers.set(
      'content-security-policy',
      "default-src 'self'; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'",
    );
    headers.set('referrer-policy', 'no-referrer');
    headers.set('x-content-type-options', 'nosniff');
    if (env.ENVIRONMENT === 'staging') headers.set('cache-control', 'private,no-store');
    return new Response(response.body, { status: response.status, headers: headers });
  }

  return fail(404, 'Page not found');
}
