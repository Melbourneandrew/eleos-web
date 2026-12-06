import type { Env } from './bindings';
import { fail } from './http';
import { Schema } from 'effect';
const validAnalysis = Schema.is(
  Schema.Struct({
    sentiment: Schema.Literals(['Positive', 'Mixed', 'Negative']),
    flagged: Schema.Boolean,
  }),
);
export async function classify(env: Env, text: string) {
  const h: Record<string, string> = { 'content-type': 'application/json' };
  if (env.ENVIRONMENT === 'staging') h.authorization = 'Bearer ' + env.PLAYGROUND_KEY;
  const res = await env.PLAYGROUND.fetch('https://eleos-internal/api/analyze', {
    method: 'POST',
    headers: h,
    body: JSON.stringify({ text }),
  });
  if (!res.ok) fail(res.status === 429 ? 429 : 503, 'Analysis unavailable. Try again later.');
  const d: unknown = await res.json();
  if (!validAnalysis(d)) fail(503, 'Analysis unavailable');
  return d;
}
export async function assess(env: Env, text: string) {
  const d = await classify(env, text);
  if (d.sentiment === 'Negative' || d.flagged)
    fail(422, 'Please reframe the message before posting.');
}
