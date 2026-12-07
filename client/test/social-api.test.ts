import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { Effect, Fiber } from 'effect';
import { analyze, checkDraft } from '../src/social-api/analysis';
import { listNotifications } from '../src/social-api/notifications';
import { errorMessage } from '../src/social-api/http';
import { login, logout } from '../src/social-api/account';
import { loadPage } from '../src/social-api/timeline';
import { useTimeline } from '../src/social-api/useTimeline';
import { postParts, externalUrl } from '../src/social-api/postText';
import { effectScope } from 'vue';
import { setImmediate } from 'node:timers/promises';

test('sentiment honors the safety decision and rejects unknown verdicts', async () => {
  for (const [sentiment, flagged, expected] of [
    ['Positive', false, 'POSITIVE'],
    ['Mixed', false, 'NEUTRAL'],
    ['Negative', false, 'NEGATIVE'],
    ['Positive', true, 'NEGATIVE'],
  ] as const) {
    const state = await Effect.runPromise(
      analyze('Example', async (_, init) => {
        assert.equal(init?.body, JSON.stringify({ text: 'Example' }));
        return Response.json({ sentiment, flagged });
      }),
    );
    assert.equal(state.style, expected);
    assert.equal(state.accepted, expected !== 'NEGATIVE');
  }
  const failure = await Effect.runPromise(
    Effect.flip(
      analyze('Example', async () => Response.json({ sentiment: 'else', flagged: false })),
    ),
  );
  assert.equal(failure.kind, 'invalid-response');
});
test('editing a draft interrupts the debounce before any data leaves the browser', async () => {
  let calls = 0;
  const fiber = Effect.runFork(
    checkDraft(
      'example',
      () => calls++,
      async () => {
        calls++;
        return Response.json({});
      },
    ),
  );
  await Effect.runPromise(Fiber.interrupt(fiber));
  assert.equal(calls, 0);
});
test('interrupting an active request aborts fetch', async () => {
  let begin!: () => void;
  const pending = new Promise<void>((resolve) => {
    begin = resolve;
  });
  let signal: AbortSignal | null | undefined;
  const fiber = Effect.runFork(
    analyze('example', async (_, init) => {
      signal = init?.signal;
      begin();
      await new Promise<void>((r) => signal?.addEventListener('abort', () => r(), { once: true }));
      return Response.json({});
    }),
  );
  await pending;
  await Effect.runPromise(Fiber.interrupt(fiber));
  assert.equal(signal?.aborted, true);
});
test('notifications and timeline validate their JSON; sign-in is distinct from a malformed payload', async () => {
  const values = await Effect.runPromise(
    listNotifications(async () =>
      Response.json({ notifications: [{ id: 'one', content: 'notification', post: null }] }),
    ),
  );
  assert.equal(values[0]?.id, 'one');
  const denied = await Effect.runPromise(
    Effect.flip(listNotifications(async () => new Response(null, { status: 401 }))),
  );
  assert.equal(denied.status, 401);
  const bad = await Effect.runPromise(
    Effect.flip(loadPage('/api', 1, async () => Response.json({ timeline: [{}] }))),
  );
  assert.equal(bad.kind, 'invalid-response');
  assert.deepEqual(
    await Effect.runPromise(
      loadPage('/api', 2, async (url, init) => {
        assert.equal(url, '/api/post/timeline/2');
        assert.equal(init?.method, 'POST');
        return Response.json({ timeline: [] });
      }),
    ),
    [],
  );
});
test('account requests carry same-site cookies and error reporting leaves the body readable', async () => {
  for (const program of [
    login('/api/user', 'fixture', 'fixture', send),
    logout('/api/user', send),
  ]) {
    const response = await Effect.runPromise(program);
    assert.equal(await Effect.runPromise(errorMessage(response)), 'fixture error');
    assert.deepEqual(await response.json(), { m: 'fixture error' });
  }
  async function send(url: RequestInfo | URL, init?: RequestInit) {
    assert.equal(init?.method, 'POST');
    assert.equal(init?.credentials, 'include');
    assert.match(String(url), /^\/api\/user\/(request-token|logout)\/$/);
    return Response.json({ m: 'fixture error' }, { status: 401 });
  }
});

test('mentions and links preserve their source text and external URLs require HTTP(S)', () => {
  const parts = postParts('Hello @friend visit https://example.com/page.');
  assert.equal(parts.map((p) => p.text).join(''), 'Hello @friend visit https://example.com/page.');
  assert(parts.some((p) => p.handle && p.text === '@friend'));
  assert(parts.some((p) => p.external));
  assert.equal(externalUrl('https://example.com'), 'https://example.com/');
  for (const invalid of ['data:,example', '/relative', null, ['https://example.com']])
    assert.equal(externalUrl(invalid), null);
});

test('interrupting JSON decoding aborts the stream after headers arrive', async () => {
  let started!: () => void;
  const reading = new Promise<void>((resolve) => {
    started = resolve;
  });
  let signal: AbortSignal | null | undefined;
  const fiber = Effect.runFork(
    loadPage('/api', 1, async (_url, init) => {
      signal = init?.signal;
      return new Response(
        new ReadableStream(
          {
            start(controller) {
              signal?.addEventListener('abort', () => controller.close(), { once: true });
            },
            pull() {
              started();
            },
          },
          { highWaterMark: 0 },
        ),
      );
    }),
  );
  await reading;
  await Effect.runPromise(Fiber.interrupt(fiber));
  assert.equal(signal?.aborted, true);
});

test('a transient timeline error can retry the same page without redirecting to login', async () => {
  const scope = effectScope();
  let requests = 0;
  let redirects = 0;
  try {
    const view = scope.run(() =>
      useTimeline(
        '/api',
        () => redirects++,
        async (url) => {
          assert.equal(url, '/api/post/timeline/1');
          return ++requests === 1
            ? new Response(null, { status: 503 })
            : Response.json({ timeline: [] });
        },
      ),
    );
    assert(view);
    await setImmediate();
    assert.equal(view.loadFailed.value, true);
    assert.equal(redirects, 0);
    view.loadMorePosts();
    await setImmediate();
    assert.equal(requests, 2);
    assert.equal(view.loaded.value, true);
    assert.equal(view.loadFailed.value, false);
  } finally {
    scope.stop();
  }
});
test('a timeline requiring a session sends the reader to login', async () => {
  const scope = effectScope();
  let redirects = 0;
  try {
    const view = scope.run(() =>
      useTimeline(
        '/api',
        () => redirects++,
        async () => new Response(null, { status: 401 }),
      ),
    );
    await setImmediate();
    assert.equal(redirects, 1);
    assert.equal(view?.loadFailed.value, false);
  } finally {
    scope.stop();
  }
});
