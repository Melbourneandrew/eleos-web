<template>
  <b-row class="soap-header">
    <b-col class="logo-col">
      <LotusLogo />
    </b-col>
  </b-row>
  <div class="back-button-row" @click="router.back()">
    <BackArrowIcon
      @click="router.back()"
      class="back-button"
      :size="25"
    ></BackArrowIcon>
    <p class="back-text">Back</p>
  </div>
  <Post
    v-if="postFetched"
    :post="post"
    :displayPostActions="false"
  ></Post>
  <div class="divider"></div>
  <!-- SENTIMENT ANALYSIS -->
  <SentimentAnalysis
    :postText="replyText"
    @sentimentIsPositive="sentimentCheckCleared = true"
    @sentimentIsNegative="sentimentCheckCleared = false"
    @sentimentUnknown="sentimentCheckCleared = false"
  />
  <div class="reply-container">
    <ReplyArrowIcon
      class="reply-icon"
      :size="30"
    ></ReplyArrowIcon>
    <b-form-textarea
      class="post-text"
      id="textarea-no-resize"
      placeholder="Write a comment"
      rows="3"
      no-resize
      v-model="replyText"
    ></b-form-textarea>
  </div>
  <div class="reply-button-container">
    <b-button
      @click.once="sendReply"
      class="reply-button"
      variant="outline-dark"
      :disabled="!sentimentCheckCleared"
      >Comment</b-button
    >
  </div>
  <div v-if="showLoadingWheel" class="lds-dual-ring"></div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useRouter } from "vue-router";
import { useRoute } from "vue-router";
import { useStore } from "vuex";
import {
  soapGetPost,
  soapReplyPost,
} from "@/interfaces/SoapWeb2Interface.js";
import Post from "@/components/Post.vue";
import BackArrowIcon from "@/components/icons/BackArrowIcon.vue";
import ReplyArrowIcon from "@/components/icons/ReplyArrowIcon.vue";
import LotusLogo from "../components/icons/LotusLogo.vue";
import SentimentAnalysis from "../components/SentimentAnalysis.vue";
const router = useRouter();
const route = useRoute();
const store = useStore();
const postID = computed(() => route.params.postid);
const post = ref({});
const postFetched = ref(false);
const replyText = ref("");
const sentimentCheckCleared = ref(false);
//watch for route param to change
watch(postID, (curr, then) => {
  router.go();
});
fetchPost(postID);
async function fetchPost(id) {
  const postResponse = await soapGetPost(
    id.value,
    store.state.token,
    store.state.isWalletUser
  );
  post.value = postResponse.post;
  postFetched.value = true;
}
const showLoadingWheel = ref(false);
async function sendReply() {
  if (replyText.value == "") return;
  showLoadingWheel.value = true;
  const formData = new FormData();
  formData.append("replyText", replyText.value);
  formData.append("targetPost", postID.value);
  let replyPostResponse = await soapReplyPost(formData);
  if (replyPostResponse.status == 201) {
    router.replace({ path: `/post/${postID.value}` });
  } else {
    replyPostResponse = await replyPostResponse.json();
    console.log(replyPostResponse.e);
  }
}
</script>

<style scoped>
.divider {
  width: 90%;
  margin: auto;
  height: 1px;
  background-color: gray;
  opacity: 0.3;
}
.reply-container {
  width: 100%;
  height: fit-content;
  display: flex;
  flex-direction: row;
}
.post-text {
  border-radius: 15px;
  width: 85%;
  margin: auto;
  margin-top: 5px;
  margin-left: 5px;
}
.reply-icon {
  margin: auto;
  margin-right: 0px;
  margin-top: 10px;
}
.reply-button-container {
  display: flex;
  flex-direction: row;
  justify-content: right;
}
.reply-button {
  margin-right: 15px;
  margin-top: 5px;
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
