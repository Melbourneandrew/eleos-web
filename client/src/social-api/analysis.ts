import { Effect, Schema } from 'effect';
import { sendRequest, readOk, RequestError } from './http';

const Analysis = Schema.Struct({
  sentiment: Schema.Literals(['Positive', 'Negative', 'Mixed']),
  flagged: Schema.Boolean,
});
const messages = {
  Positive: 'Great work! Sentiment analysis has determined that this message is positive!',
  Negative:
    'Sentiment analysis has determined that your message is negative. Please reframe it before posting.',
  Mixed:
    'Sentiment analysis has determined that your message is Neutral. You may post it, but we encourage a positive reframing!',
};

export const analyze = Effect.fn('Eleos.analyze')(function* (
  text: string,
  send: typeof fetch = fetch,
) {
  const response = yield* sendRequest(
    '/api/analyze',
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text }),
    },
    send,
  );
  const body = yield* readOk(response);
  const { flagged, sentiment } = yield* Schema.decodeUnknownEffect(Analysis)(body).pipe(
    Effect.mapError(() => new RequestError({ kind: 'invalid-response' })),
  );
  const accepted = !flagged && sentiment !== 'Negative';
  return {
    accepted,
    style: !accepted ? 'NEGATIVE' : sentiment === 'Positive' ? 'POSITIVE' : 'NEUTRAL',
    message: flagged
      ? 'Your message has been flagged as explicit or unacceptable.'
      : messages[sentiment],
  };
});

export const checkDraft = Effect.fn('Eleos.checkDraft')(function* (
  text: string,
  onStart: () => void,
  send: typeof fetch = fetch,
) {
  yield* Effect.sleep('1500 millis');
  yield* Effect.sync(onStart);
  return yield* analyze(text, send);
});
