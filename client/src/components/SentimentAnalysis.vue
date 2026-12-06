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
import { ref, watch } from "vue";
const props = defineProps({ postText: String });
const emit = defineEmits(["sentimentIsPositive", "sentimentIsNegative", "sentimentUnknown"]);
const showInitialMessage=ref(true), sentimentAnalyzed=ref(false), sentimentClass=ref(""), showLoadingAnimation=ref(false), analysisMessage=ref("");
watch(()=>props.postText, (text,_,cleanup)=>{
  emit("sentimentUnknown");
  showInitialMessage.value=!text?.trim(); showLoadingAnimation.value=false; sentimentAnalyzed.value=false;
  if (!text?.trim()) return;
  const abort=new AbortController();
  const timer=setTimeout(async()=>{
    showLoadingAnimation.value=true;
    try {
      const r=await fetch("/api/analyze",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({text}),signal:abort.signal});
      if(!r.ok) throw Error();
      const d=await r.json();
      const ok=!d.flagged&&d.sentiment!=="Negative";
      sentimentClass.value=!ok?"NEGATIVE":d.sentiment==="Positive"?"POSITIVE":"NEUTRAL";
      analysisMessage.value=d.flagged?"Your message has been flagged as explicit or unacceptable.":({
        Positive:"Great work! Sentiment analysis has determined that this message is positive!",
        Negative:"Sentiment analysis has determined that your message is negative. Please reframe it before posting.",
        Mixed:"Sentiment analysis has determined that your message is Neutral. You may post it, but we encourage a positive reframing!"
      })[d.sentiment];
      emit(ok?"sentimentIsPositive":"sentimentIsNegative");
    }catch{
      if(abort.signal.aborted)return;
      sentimentClass.value="NEGATIVE"; analysisMessage.value="Analysis is unavailable. Please try again."; emit("sentimentUnknown");
    }finally{if(!abort.signal.aborted){showLoadingAnimation.value=false;sentimentAnalyzed.value=true}}
  },1500);
  cleanup(()=>{clearTimeout(timer);abort.abort()});
});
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
