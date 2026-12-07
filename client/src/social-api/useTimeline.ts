import { Effect, Fiber } from 'effect';
import { ref, computed, onScopeDispose } from 'vue';
import { loadPage, newestFirst, type TimelinePost } from './timeline';

export function useTimeline(
  base: string,
  onSignInRequired: () => void,
  send: typeof fetch = fetch,
) {
  const timelinePosts = ref<readonly TimelinePost[]>([]);
  const loaded = ref(false);
  const endReached = ref(false);
  const loadFailed = ref(false);
  const pending = ref(false);
  const timelineFetched = computed(() => timelinePosts.value.length > 0);
  const showLoadingWheel = computed(() => pending.value && loaded.value);
  let nextPage = 1;
  let cancel: (() => void) | undefined;
  function loadMorePosts() {
    if (pending.value || endReached.value) return;
    pending.value = true;
    loadFailed.value = false;
    const fiber = Effect.runFork(
      loadPage(base, nextPage, send).pipe(
        Effect.match({
          onFailure: (error) => {
            pending.value = false;
            if (error.kind === 'http' && error.status === 401) onSignInRequired();
            else loadFailed.value = true;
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
  onScopeDispose(() => cancel?.());
  return {
    timelinePosts,
    loadFailed,
    loaded,
    endReached,
    timelineFetched,
    showLoadingWheel,
    loadMorePosts,
  };
}
