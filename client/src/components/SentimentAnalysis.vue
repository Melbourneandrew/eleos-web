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
const sentimentAnalyzed = ref(false);
const sentimentClass = ref();
const showLoadingAnimation = ref(false);
const analysisMessage = ref("");

var timer;
watch(postText, () => {
  emit("sentimentUnknown");
  clearTimeout(timer);
  timer = setTimeout(async () => {
    await analyze(postText.value);
  }, 1500);
});

async function analyze(text) {
  console.log("Analyzing: " + text);
  console.log(JSON.stringify({ text: text }));

  sentimentAnalyzed.value = false;
  showInitialMessage.value = false;
  showLoadingAnimation.value = true;

  let sentimentResponse = await fetch(
    "https://eleos-service-dev-wxxd2b4cca-uc.a.run.app",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text: text }),
    }
  );
  sentimentResponse = await sentimentResponse.json();
  console.log(sentimentResponse);

  let moderationFlags =
    sentimentResponse["OpenAI Moderation"].results[0]
      .categories;
  let moderationResult =
    sentimentResponse["OpenAI Moderation"].results[0].flagged;
  let sentimentResult = sentimentResponse["TweetEval"];

  let max = 0;
  let sentiment = null;
  let sentimentKeys = Object.keys(sentimentResult);
  for (let i = 0; i < sentimentKeys.length; i++) {
    let key = sentimentKeys[i];
    let result = sentimentResult[key];
    if (max < result) {
      max = result;
      sentiment = key;
    }
  }

  console.log("Sentiment Results: ");
  console.log(sentimentResult);
  console.log("Moderation Flags: ");
  console.log(moderationFlags);
  console.log("Sentiment: ");
  console.log(sentiment);
  showLoadingAnimation.value = false;

  if (sentiment == "POSITIVE" && moderationResult == false) {
    //Display message in green
    sentimentClass.value = "POSITIVE";
    //Set the message to be displayed in the component
    analysisMessage.value =
      "Great work! Sentiment analysis has determined that this message is positive!";
    //display message
    sentimentAnalyzed.value = true;
    //allow new post view to send the post to api
    emit("sentimentIsPositive");
  } else if (
    sentiment == "NEGATIVE" &&
    moderationResult == false
  ) {
    //Display the post in red
    sentimentClass.value = "NEGATIVE";
    //Set the message to be displayed in the component
    analysisMessage.value =
      "Try Again. Sentiment analysis has determined that this message is negative.";
    //display message
    sentimentAnalyzed.value = true;
    //allow new post view to send the post to api
    emit("sentimentIsNegative");
  } else if (
    sentiment == "NEUTRAL" &&
    moderationResult == false
  ) {
    sentimentClass.value = "NEUTRAL";
    analysisMessage.value =
      "Sentiment analysis has determined that your message is Neutral. You may post it, but we encourage a positive reframing!";
    //display message
    sentimentAnalyzed.value = true;
    //allow new post view to send the post to api
    emit("sentimentIsPositive");
  } else if (moderationResult == true) {
    console.log("Flagged by moderation");
    sentimentClass.value = "NEGATIVE";
    let message =
      "Your message has been flagged as explicit/unacceptable for the following reasons: \n";
    Object.keys(moderationFlags).forEach((key) => {
      console.log(moderationFlags[key]);
      if (moderationFlags[key] == true) message += `${key}, `;
    });
    console.log(message);
    analysisMessage.value = message;
    sentimentAnalyzed.value = true;
    emit("sentimentIsNegative");
  }
}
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
