import { Context, Effect, Data } from 'effect';
import type { Env } from './bindings';
import { HttpError } from './http';
export class DependencyFailure extends Data.TaggedError('DependencyFailure') {}
export class Bindings extends Context.Service<Bindings, Env>()('Social/Bindings') {}
export function attempt<A>(operation: () => Promise<A>) {
  return Effect.tryPromise({
    try: operation,
    catch: (error) => (error instanceof HttpError ? error : new DependencyFailure()),
  });
}
