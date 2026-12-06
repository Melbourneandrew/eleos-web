import { Effect, Schema } from 'effect';
import { sendRequest, readOk, RequestError } from './http';

const Post = Schema.Struct({
  _id: Schema.String,
  createdAt: Schema.String,
  content: Schema.String,
  images: Schema.Array(Schema.String),
  likeCount: Schema.Number,
  commentCount: Schema.Number,
  poster: Schema.Struct({
    _id: Schema.String,
    handle: Schema.String,
    name: Schema.String,
    pfp: Schema.String,
  }),
  clientLiked: Schema.optional(Schema.Boolean),
  originalPostID: Schema.optional(Schema.String),
});
export type TimelinePost = typeof Post.Type;
const validPage = Schema.is(Schema.Struct({ timeline: Schema.Array(Post) }));

export const loadPage = Effect.fn('Eleos.loadTimelinePage')(function* (
  base: string,
  page: number,
  send: typeof fetch = fetch,
) {
  const res = yield* sendRequest(
    base + '/post/timeline/' + page,
    {
      method: 'POST',
      credentials: 'include',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    },
    send,
  );
  const body = yield* readOk(res);
  if (!validPage(body)) return yield* new RequestError({ kind: 'invalid-response' });
  return body.timeline;
});

export const newestFirst = (posts: readonly TimelinePost[]) =>
  [...posts].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
