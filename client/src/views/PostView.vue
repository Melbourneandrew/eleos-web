<template>
  <b-row class="soap-header">
    <b-col class="logo-col">
      <LotusLogo />
    </b-col>
  </b-row>
  <div class="back-button-row" @click="router.back()">
    <BackArrowIcon
      class="back-button"
      :size="25"
    ></BackArrowIcon>
    <p class="back-text">Back</p>
  </div>
  <Post
    v-if="postFetched"
    :post="post"
    :displayPostActions="true"
  ></Post>
  <div v-if="comments?.length > 0" class="divider strong"></div>
  <div class="comment" v-for="(comment, index) in comments">
    <div class="comment-pfp">
      <div class="image-cropper">
        <img
          :src="comment.user.pfp"
          class="horizontal center"
        />
      </div>
    </div>
    <div class="comment-text">
      <p>
        <span class="comment-username"
          >{{ comment.user.name }}: </span
        >{{ comment.content }}
      </p>
    </div>
  </div>
</template>

<script setup>
import { defineProps, ref, computed, watch } from "vue";
import { useRouter } from "vue-router";
import { useRoute } from "vue-router";
import { useStore } from "vuex";
import { soapGetPost } from "@/interfaces/SoapWeb2Interface.js";
import Post from "@/components/Post.vue";
import BackArrowIcon from "@/components/icons/BackArrowIcon.vue";
import LotusLogo from "../components/icons/LotusLogo.vue";

const router = useRouter();
const route = useRoute();
const store = useStore();
const postID = computed(() => route.params.postid);
const post = ref({});
const comments = ref([]);
const replies = ref([]);
const postFetched = ref(false);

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
  comments.value = postResponse.comments;
  console.log(post.value);
  console.log(comments.value);
  postFetched.value = true;
}
</script>

<style scoped>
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
.post-scroll {
  margin-top: 20px;
  overflow-y: scroll;
  overflow-x: hidden;
  display: flex;
  flex-direction: column-reverse;
}

.divider {
  width: 90%;
  margin: auto;
  height: 1px;
  background-color: gray;
  opacity: 0.3;
}
.divider.strong {
  opacity: 1;
  height: 2;
  width: 95%;
}

.image-cropper {
  width: 42px;
  height: 60px;
  position: relative;
  overflow: hidden;
  border-radius: 50%/30%;
  /* border: 2px solid #f00; */
}
/* Common img styles in web dev environments */
img {
  height: auto;
  max-width: 100%;
}
/* Center image inside of parent */
img.center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}
/* For horizontal rectangles */
img.horizontal {
  height: 100%;
  width: auto;
  max-width: 9999px; /* max-content fall back */
  max-width: max-content;
}
.comment {
  display: flex;
  width: 100%;
  padding-right: 10px;
  padding-left: 23px;
  padding-top: 5px;
  margin-bottom: 15px;
  margin-top: 10px;
}
.comment-text{
  padding-left: 8px;
  padding-top: 8px;
  text-align: left;
}
.comment-username{
  font-weight: bold;
}
</style>
