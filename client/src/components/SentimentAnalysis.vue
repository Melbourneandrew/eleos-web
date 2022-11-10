<template>
  <div class="sentiment-analysis">
    <p v-show="showInitialMessage">
      Write something positive! Only positive messages can be
      posted on this platform
    </p>
    <p v-if="textIsPositive" class="positive-message">
      Great work! Sentiment analysis has determined that this
      message is positive!
    </p>
    <p v-if="textIsNegative" class="negative-message">
      Try Again. Sentiment analysis has determined that this
      message is negative.
    </p>
    <p v-if="showLoadingAnimation" class="analyzing-message">
      Analyzing sentiment...
    </p>
    <div v-if="showLoadingAnimation" class="lds-facebook">
      <div></div>
      <div></div>
      <div></div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
const emit = defineEmits([
  "sentimentIsPositive",
  "sentimentIsNegative",
  "sentimentUnknown",
]);
const props = defineProps({
  postText: String,
});

const postText = computed(() => props.postText);
const showInitialMessage = ref(true);
const textIsPositive = ref(false);
const textIsNegative = ref(false);
const showLoadingAnimation = ref(false);

var timer;
watch(postText, () => {
  emit("sentimentUnknown");
  clearTimeout(timer);
  timer = setTimeout(async () => {
    await analyze(postText.value);
  }, 1500);
});

async function analyze(text) {
  textIsNegative.value = false;
  textIsPositive.value = false;

  console.log("Analyzing: " + text);
  console.log(JSON.stringify({ text: text }));
  showInitialMessage.value = false;
  showLoadingAnimation.value = true;
  let sentimentResponse = await fetch(
    "https://eleos-service-wxxd2b4cca-uc.a.run.app",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text: text }),
    }
  );
  sentimentResponse = await sentimentResponse.json();
  let sentiment = sentimentResponse.label;
  showLoadingAnimation.value = false;
  if (sentiment == "POSITIVE") {
    textIsPositive.value = true;
    emit("sentimentIsPositive");
  } else if (sentiment == "NEGATIVE") {
    emit("sentimentIsNegative");
    textIsNegative.value = true;
  }

  console.log(sentiment);
}
</script>
<style scoped>
p {
  margin-bottom: 0px;
}
.sentiment-analysis {
  height: 65px;
}
.positive-message {
  color: green;
}
.negative-message {
  color: red;
}
.analyzing-message {
    font-size: 16px;
    font-weight: bold;
}
.smaller {
  height: 15px;
  width: 15px;
}

.lds-facebook {
  display: inline-block;
  position: relative;
  width: 80px;
  height: 50px;
  bottom: 12px;
}
.lds-facebook div {
  display: inline-block;
  position: absolute;
  left: 4px;
  width: 12px;
  background: rgb(66, 66, 66);
  animation: lds-facebook 1.2s cubic-bezier(0, 0.5, 0.5, 1)
    infinite;
}
.lds-facebook div:nth-child(1) {
  left: 8px;
  animation-delay: -0.24s;
}
.lds-facebook div:nth-child(2) {
  left: 32px;
  animation-delay: -0.12s;
}
.lds-facebook div:nth-child(3) {
  left: 56px;
  animation-delay: 0;
}
@keyframes lds-facebook {
  0% {
    top: 8px;
    height: 40px;
  }
  50%,
  100% {
    top: 24px;
    height: 22px;
  }
}
</style>
