import { Effect, Schema } from 'effect';
import { requestJson, RequestError } from './http';
const Notification = Schema.Struct({
  id: Schema.String,
  content: Schema.String,
  post: Schema.NullOr(Schema.String),
});
const List = Schema.Struct({ notifications: Schema.Array(Notification) });
export type NotificationItem = typeof Notification.Type;

export const listNotifications = Effect.fn('Eleos.listNotifications')(function* (
  send: typeof fetch = fetch,
) {
  const body = yield* requestJson('/api/user/notifications', {}, send);
  const { notifications } = yield* Schema.decodeUnknownEffect(List)(body).pipe(
    Effect.mapError(() => new RequestError({ kind: 'invalid-response' })),
  );
  return notifications;
});
