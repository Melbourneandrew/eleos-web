import type { Env } from './bindings';
import { digest } from './crypto';
import { fail } from './http';
export async function image(env: Env, file: File | string | null) {
  if (!file || typeof file === 'string' || file.size < 12 || file.size > 4 * 1024 * 1024)
    fail(400, 'Choose a PNG, JPEG, GIF or WebP under 4 MB');
  const bytes = await file.arrayBuffer();
  const signature = new Uint8Array(bytes);
  const signatureText = (i: number, j: number) => String.fromCharCode(...signature.slice(i, j));
  const type =
    signature[0] === 137 && signatureText(1, 4) === 'PNG'
      ? 'image/png'
      : signature[0] === 255 && signature[1] === 216 && signature[2] === 255
        ? 'image/jpeg'
        : ['GIF87a', 'GIF89a'].includes(signatureText(0, 6))
          ? 'image/gif'
          : signatureText(0, 4) === 'RIFF' && signatureText(8, 12) === 'WEBP'
            ? 'image/webp'
            : null;
  if (!type) fail(415, 'Unsupported image');
  const key = await digest(bytes);
  await env.MEDIA.put('sha256/' + key, bytes, {
    httpMetadata: { contentType: type },
  });
  return '/media/' + key;
}
