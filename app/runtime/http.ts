import { Data, Schema } from 'effect';
export class HttpError extends Data.TaggedError('HttpError')<{
  readonly status: number;
  readonly message: string;
}> {}
export function fail(status: number, message: string): never {
  throw new HttpError({ status, message });
}
export const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  Response.json(data, {
    status,
    headers: {
      'cache-control': 'private,no-store',
      'x-content-type-options': 'nosniff',
      ...headers,
    },
  });
async function limitedBody(req: Request, cap: number) {
  if (Number(req.headers.get('content-length')) > cap) fail(413, 'Input too large');
  const reader: ReadableStreamDefaultReader<unknown> | undefined = req.body?.getReader();
  if (!reader) fail(400, 'Missing body');
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!(value instanceof Uint8Array)) fail(400, 'Invalid body');
    size += value.byteLength;
    if (size > cap) {
      await reader.cancel();
      fail(413, 'Input too large');
    }
    chunks.push(new Uint8Array(value));
  }
  return new Blob(chunks);
}
export async function body(req: Request) {
  if (!req.headers.get('content-type')?.startsWith('application/json')) fail(415, 'Expected JSON');
  try {
    const decoded: unknown = JSON.parse(await (await limitedBody(req, 8192)).text());
    if (!isBody(decoded)) fail(400, 'Invalid JSON');
    return decoded;
  } catch (e) {
    if (e instanceof HttpError) throw e;
    fail(400, 'Invalid JSON');
  }
}
export async function form(req: Request) {
  const c = req.headers.get('content-type') || '';
  if (!c.startsWith('multipart/form-data')) fail(415, 'Expected form');
  const b = await limitedBody(req, 9 * 1024 * 1024);
  try {
    return await new Response(b, { headers: { 'content-type': c } }).formData();
  } catch {
    fail(400, 'Invalid form');
  }
}

const isBody = Schema.is(Schema.Record(Schema.String, Schema.Unknown));
