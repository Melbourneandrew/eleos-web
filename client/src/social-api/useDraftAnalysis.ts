import { Effect, Fiber } from 'effect';
import { ref, watch } from 'vue';
import { checkDraft } from './analysis';

export function useDraftAnalysis(
  readText: () => string | undefined,
  emit: (event: 'sentimentUnknown' | 'sentimentIsPositive' | 'sentimentIsNegative') => void,
) {
  const showInitialMessage = ref(true);
  const sentimentAnalyzed = ref(false);
  const sentimentClass = ref('');
  const showLoadingAnimation = ref(false);
  const analysisMessage = ref('');
  watch(readText, (text, _, cleanup) => {
    emit('sentimentUnknown');
    showInitialMessage.value = !text?.trim();
    showLoadingAnimation.value = false;
    sentimentAnalyzed.value = false;
    if (!text?.trim()) return;
    const fiber = Effect.runFork(
      checkDraft(text, () => {
        showLoadingAnimation.value = true;
      }).pipe(
        Effect.match({
          onFailure: () => {
            sentimentClass.value = 'NEGATIVE';
            analysisMessage.value = 'Analysis is unavailable. Please try again.';
            emit('sentimentUnknown');
          },
          onSuccess: ({ accepted, style, message }) => {
            sentimentClass.value = style;
            analysisMessage.value = message;
            emit(accepted ? 'sentimentIsPositive' : 'sentimentIsNegative');
          },
        }),
        Effect.tap(() =>
          Effect.sync(() => {
            showLoadingAnimation.value = false;
            sentimentAnalyzed.value = true;
          }),
        ),
      ),
    );
    cleanup(() => {
      Effect.runFork(Fiber.interrupt(fiber));
    });
  });
  return {
    showInitialMessage,
    sentimentAnalyzed,
    sentimentClass,
    showLoadingAnimation,
    analysisMessage,
  };
}
