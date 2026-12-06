<template>
  <div class="leaving">
    <b-row class="soap-header">
      <b-col class="logo-col">
        <LotusLogo />
      </b-col>
    </b-row>
    <div v-if="false" class="back-button-row" @click="router.back()">
      <BackArrowIcon
        class="back-button"
        :size="25"
      ></BackArrowIcon>
      <p class="back-text">Back</p>
    </div>
    <h2 class="leaving-title">You are now leaving Eleos!</h2>
    <h4 class="leaving-subtitle">
      We cannot moderate content in outside links. Follow it at
      your own risk.
    </h4>
    <a v-if="link" rel="noopener noreferrer nofollow" :href="link" class="outgoing-link">{{ link }}</a>
  </div>
</template>

<script setup>
import { useRoute, useRouter } from "vue-router";
import {computed} from "vue"
import LotusLogo from "../components/icons/LotusLogo.vue";
import BackArrowIcon from "../components/icons/BackArrowIcon.vue"
const route = useRoute();
const router = useRouter();

console.log(route.query)
const link = computed(()=>{try{const u=new URL(route.query.link);return ["http:","https:"].includes(u.protocol)?u.href:null}catch{return null}})
</script>
<style scoped>
.leaving{
    padding-inline: 10px;
}
.leaving-title{
    margin-top: 30px;
}
.leaving-subtitle{
    color: rgb(109, 109, 109)
}
.outgoing-link{
    font-size: 20px;
    overflow-wrap: anywhere;
}
.back-text {
  margin-bottom: 0px;
}
.back-button-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: left;
  margin-bottom: 5px;
}
.back-button {
  margin-left: 15px;
}
</style>
