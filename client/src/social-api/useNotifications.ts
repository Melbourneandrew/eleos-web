import { Effect, Fiber } from 'effect';
import { ref, onMounted, onUnmounted } from 'vue';
import { listNotifications, type NotificationItem } from './notifications';

export function useNotifications() {
  const notifications = ref<readonly NotificationItem[]>([]);
  const message = ref('Loading…');
  let cancel: (() => void) | undefined;
  onMounted(() => {
    const fiber = Effect.runFork(
      listNotifications().pipe(
        Effect.match({
          onFailure: (e) => {
            message.value =
              e.status === 401
                ? 'Please log in to view your notifications.'
                : 'Notifications are unavailable.';
          },
          onSuccess: (items) => {
            notifications.value = items;
            message.value = items.length ? '' : 'No notifications.';
          },
        }),
      ),
    );
    cancel = () => {
      Effect.runFork(Fiber.interrupt(fiber));
    };
  });
  onUnmounted(() => cancel?.());
  return { message, notifications };
}
