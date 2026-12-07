import { Effect, Fiber } from 'effect';
import { ref, computed, onUnmounted } from 'vue';
import { loadPage, newestFirst, type TimelinePost } from './timeline';

export function useTimeline(base: string, onFailure: () => void) {
  const timelinePosts = ref<readonly TimelinePost[]>([]);
  const loaded = ref(false);
  const endReached = ref(false);
  const pending = ref(false);
  const timelineFetched = computed(() => timelinePosts.value.length > 0);
  const showLoadingWheel = computed(() => pending.value && loaded.value);
  let nextPage = 1;
  let cancel: (() => void) | undefined;
  function loadMorePosts() {
    if (pending.value || endReached.value) return;
    pending.value = true;
    const fiber = Effect.runFork(
      loadPage(base, nextPage).pipe(
        Effect.match({
          onFailure: () => {
            pending.value = false;
            onFailure();
          },
          onSuccess: (items) => {
            timelinePosts.value = newestFirst([...timelinePosts.value, ...items]);
            endReached.value = items.length === 0;
            loaded.value = true;
            pending.value = false;
            nextPage++;
          },
        }),
      ),
    );
    cancel = () => {
      Effect.runFork(Fiber.interrupt(fiber));
    };
  }
  loadMorePosts();
  onUnmounted(() => cancel?.());
  return { timelinePosts, loaded, endReached, timelineFetched, showLoadingWheel, loadMorePosts };
}
