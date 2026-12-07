import { Data, Effect, Schema } from 'effect';

export class RequestError extends Data.TaggedError('RequestError')<{
  readonly kind: 'network' | 'http' | 'invalid-response';
  readonly status?: number;
}> {}

export const sendRequest = (url: string, init: RequestInit, send: typeof fetch = fetch) =>
  Effect.tryPromise({
    try: (signal) => send(url, { ...init, signal }),
    catch: () => new RequestError({ kind: 'network' }),
  });

export const readJson = (response: Response) =>
  Effect.tryPromise({
    try: (): Promise<unknown> => response.json(),
    catch: () => new RequestError({ kind: 'invalid-response' }),
  });

export const readOk = Effect.fn('Eleos.readOk')(function* (response: Response) {
  if (!response.ok) return yield* new RequestError({ kind: 'http', status: response.status });
  return yield* readJson(response);
});

// Keep the fetch signal alive until the body has been read, including after headers arrive.
export const requestJson = (url: string, init: RequestInit, send: typeof fetch = fetch) =>
  Effect.acquireUseRelease(
    Effect.sync(() => new AbortController()),
    (controller) =>
      Effect.tryPromise({
        try: () => send(url, { ...init, signal: controller.signal }),
        catch: () => new RequestError({ kind: 'network' }),
      }).pipe(Effect.flatMap(readOk)),
    (controller) => Effect.sync(() => controller.abort()),
  );

const errorBody = Schema.is(
  Schema.Struct({ m: Schema.optional(Schema.String), error: Schema.optional(Schema.String) }),
);

/** Read a clone so historical callers can still consume the response themselves. */
export const errorMessage = Effect.fn('Eleos.errorMessage')(function* (response: Response) {
  if (response.ok || (response.status >= 200 && response.status < 300)) return undefined;
  const body = yield* readJson(response.clone()).pipe(Effect.catch(() => Effect.succeed(null)));
  return (errorBody(body) && (body.m || body.error)) || 'Request failed';
});
