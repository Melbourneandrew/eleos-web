import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { hash } from 'bcryptjs';
import app from './runtime/index.ts';

async function setup(t) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(readFileSync(new URL('../migrations-social/0001_social.sql', import.meta.url), 'utf8'));
  const allow = { limit: async () => ({ success: true }) };
  const env = {
    ENVIRONMENT: 'production',
    SERVICE_KEY: 'internal',
    TIMELINE_MODE: 'public',
    LOGIN_RATE: allow,
    WRITE_RATE: allow,
    DB: {
      prepare(sql) {
        const s = db.prepare(sql.replace(/\?(\d+)/g, ':v$1'));
        const args = (a) =>
          sql.match(/\?\d+/) ? [Object.fromEntries(a.map((x, i) => ['v' + (i + 1), x]))] : a;
        const op = (a) => ({
          first: async () => s.get(...args(a)),
          all: async () => ({ results: s.all(...args(a)) }),
          run: async () => ({ meta: s.run(...args(a)) }),
        });
        return { ...op([]), bind: (...a) => op(a) };
      },
    },
  };
  const A = 'a'.repeat(24),
    B = 'b'.repeat(24),
    P = 'c'.repeat(24),
    Q = 'd'.repeat(24);
  db.prepare('insert into users values(?,?,?,?,null,1)').run(
    A,
    'test',
    'Test',
    await hash('example-pass', 4),
  );
  db.prepare('insert into users values(?,?,?,?,null,1)').run(B, 'other', 'Other', 'not-usable');
  db.prepare("insert into posts values(?,?,?,'[]','2026-01-01',?,NULL)").run(
    P,
    B,
    'Hello',
    'public',
  );
  db.prepare("insert into posts values(?,?,?,'[]','2026-01-01',?,NULL)").run(
    Q,
    B,
    'Hidden',
    'private',
  );
  let cookie = '';
  const req = async (path, method = 'GET', payload) =>
    app.fetch(
      new Request('https://example.test' + path, {
        method,
        headers: {
          'x-eleos-service': 'internal',
          'content-type': 'application/json',
          cookie,
        },
        body: payload ? JSON.stringify(payload) : undefined,
      }),
      env,
    );
  async function signIn() {
    const response = await req('/api/user/request-token', 'POST', {
      username: 'test',
      password: 'example-pass',
    });
    assert.equal(response.status, 200);
    const header = response.headers.get('set-cookie');
    assert.match(header, /HttpOnly/);
    cookie = header.split(';')[0];
  }
  return { req, env, postId: P, privatePostId: Q, otherUserId: B, signIn };
}

test('only the gateway can read the public feed and private posts stay hidden', async (t) => {
  const { req, env, postId, privatePostId } = await setup(t);
  assert.equal(
    (await app.fetch(new Request('https://example.test/api/post/one/' + postId), env)).status,
    401,
  );
  assert.equal((await req('/api/post/one/' + privatePostId)).status, 404);
  const { timeline } = await (await req('/api/post/timeline/1', 'POST')).json();
  assert.equal(timeline.length, 1);
  assert.equal(timeline[0].poster.handle, 'other');
  assert(!JSON.stringify(timeline).includes('password'));
});

test('invalid pages, handles and post IDs return a client error', async (t) => {
  const { req, signIn } = await setup(t);
  for (const [path, method] of [
    ['/api/user/profile/%zz/1', 'GET'],
    ['/api/user/followers/%zz', 'GET'],
    ['/api/post/timeline/0', 'POST'],
    ['/api/user/profile/test/10001', 'GET'],
  ])
    assert.equal((await req(path, method)).status, 400, path);
  await signIn();
  const invalid = await req('/api/post/delete-post', 'POST', { postID: 'not-an-id' });
  assert.equal(invalid.status, 400);
  assert.deepEqual(await invalid.json(), { m: 'Invalid identifier' });
});

test('sign-in scopes notifications and sign-out revokes the session', async (t) => {
  const { req, signIn } = await setup(t);
  assert.equal((await req('/api/user/notifications')).status, 401);
  await signIn();
  assert.equal((await req('/api/user/notifications')).status, 200);
  assert.equal((await req('/api/user/logout', 'POST')).status, 200);
  assert.equal((await req('/api/user/notifications')).status, 401);
});

test('relationships are idempotent and reposts retain ownership boundaries', async (t) => {
  const { req, signIn, otherUserId, postId, privatePostId } = await setup(t);
  await signIn();
  for (let i = 0; i < 2; i++) {
    assert.equal((await req('/api/post/like/' + postId, 'POST')).status, 200);
    assert.equal((await req('/api/user/follow/' + otherUserId, 'POST')).status, 200);
  }
  assert.equal((await (await req('/api/post/one/' + postId)).json()).post.likeCount, 1);
  assert.equal((await (await req('/api/user/followers/other')).json()).userList.length, 1);
  assert.equal((await req('/api/post/delete-post', 'POST', { postID: postId })).status, 403);
  assert.equal((await req('/api/post/repost', 'POST', { postID: privatePostId })).status, 404);
  const repost = await req('/api/post/repost', 'POST', { postID: postId });
  assert.equal(repost.status, 201);
  const { id } = await repost.json();
  assert.equal((await (await req('/api/post/one/' + id)).json()).post.originalPostID, postId);
  assert.equal((await req('/api/post/delete-post', 'POST', { postID: id })).status, 200);
});
