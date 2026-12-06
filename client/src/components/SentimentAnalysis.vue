<template>
  <div class="sentiment-analysis">
    <p v-show="showInitialMessage">
      Write something positive! Only positive messages can be
      posted on this platform
    </p>
    <p v-if="sentimentAnalyzed" :class="[sentimentClass]">
      {{ analysisMessage }}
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
import { useDraftAnalysis } from '../social-api/useDraftAnalysis';
const props = defineProps({ postText: String });
const emit = defineEmits(['sentimentIsPositive', 'sentimentIsNegative', 'sentimentUnknown']);
const {showInitialMessage, sentimentAnalyzed, sentimentClass, showLoadingAnimation, analysisMessage} =
  useDraftAnalysis(() => props.postText, emit);
</script>
<style scoped>
p {
  margin-bottom: 0px;
}
.sentiment-analysis {
  min-height: 73px;
  height: fit-content;
}

.POSITIVE {
  color: green;
}
.NEUTRAL {
  color: black;
}
.NEGATIVE {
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
