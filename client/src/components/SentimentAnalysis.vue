<template><p role="status">{{message}}</p></template>
<script setup>
import {ref,watch} from 'vue'
const props=defineProps({postText:String}),emit=defineEmits(['sentimentIsPositive','sentimentIsNegative','sentimentUnknown']),message=ref('')
watch(()=>props.postText,(text,_,clean)=>{
 emit('sentimentUnknown');message.value=''
 if(!text?.trim())return
 const c=new AbortController(),tm=setTimeout(async()=>{
  message.value='Checking tone and safety…'
  try{const r=await fetch('/api/analyze',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({text}),signal:c.signal});if(!r.ok)throw Error();const d=await r.json();const ok=!d.flagged&&d.sentiment!=='Negative';message.value=ok?'Your message is ready to post.':'Please reframe your message before posting.';emit(ok?'sentimentIsPositive':'sentimentIsNegative')}
  catch{if(!c.signal.aborted){message.value='Analysis is unavailable. Please try again.';emit('sentimentUnknown')}}
 },800);clean(()=>{clearTimeout(tm);c.abort()})
})
</script>
