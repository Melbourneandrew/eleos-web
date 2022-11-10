<template>
  <div>
    <b-card class="post-card">
      <b-row>
        <b-col cols="2" class="pfp" @click="routeToUserView">
          <div class="image-cropper">
            <img
              :src="post.poster.pfp"
              class="horizontal center"
            />
          </div>
        </b-col>
        <b-col class="post-content" @click="routeToPostView">
          <b-card-title
            class="post-username"
            :class="{ premium: props.post.isPremium }"
            >{{ props.post.poster.name.replaceAll("-", " ") }} <span class="post-time"> • {{timeSincePost}}</span> 
          </b-card-title>
          <div class="post-handle">@{{props.post.poster.handle}}</div>
          <b-card-text>
            {{ post.content }}
          </b-card-text>
        </b-col>
        <b-col
          cols="1"
          v-if="displayPostActions"
          class="post-actions"
        >
          <div class="post-likes">
            <GemIcon
              @click="likePost"
              class="like-icon"
              :active="likeButtonActive"
              :size="20"
            ></GemIcon>
            <p class="post-metric">
              {{ formatPostMetrics(likesCount) }}
            </p>
          </div>
          <div class="post-comments">
            <CommentIcon
              @click="replyToPost"
              class="comment-icon"
              :size="20"
            ></CommentIcon>
            <p class="post-metric">
              {{ formatPostMetrics(post.commentCount) }}
            </p>
          </div>
          <div class="post-options">
            <ThreeDotsIcon
              @click="showOptionsMenu = true"
              :size="22"
              class="options-icon"
            >
            </ThreeDotsIcon>
            <PostOptionsMenu
              v-if="showOptionsMenu"
              @close="showOptionsMenu = false"
              :postBelongsToClient="props.postBelongsToClient"
              :post="props.post"
            />
          </div>
        </b-col>
      </b-row>

      <!-- <b-button pill><b-icon icon="heart"></b-icon></b-button> -->
      <PostImages
        v-if="props.post.images?.length != 0"
        :links="props.post.images"
      ></PostImages>
    </b-card>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import {
  soapLikePost,
  soapUnlikePost,
} from "@/interfaces/SoapPostInterface.js";
import ThreeDotsIcon from "./icons/ThreeDotsIcon.vue";
import formatPostMetrics from "../interfaces/utils/formatPostMetrics.js";
import PostOptionsMenu from "./PostOptionsMenu.vue";
import timeBetweenDates from "@/interfaces/utils/timeBetweenDates.js"
const router = useRouter();
const props = defineProps({
  post: Object,
  displayPostActions: Boolean,
  postBelongsToClient: {
    type: Boolean,
    default: false,
  },
});
// console.log(props.post);
const likeButtonActive = ref(props.post.clientLiked);
const likesCount = ref(props.post.likeCount);
const showOptionsMenu = ref(false);
const timeSincePost = timeBetweenDates(new Date(props.post.createdAt), new Date());
function routeToUserView() {
  router.push({ path: `/u/${props.post.poster.handle}` });
}
function routeToPostView() {
  if (props.post.replyToPost !== undefined)
    router.push({ path: `/post/${props.post.replyToPost}` });
  else router.push({ path: `/post/${props.post._id}` });
}
async function likePost() {
  if (likeButtonActive.value) {
    await unlikePost();
    return;
  }
  likeButtonActive.value = true;
  likesCount.value += 1;
  let likePostResponse = await soapLikePost(props.post._id);
  if (likePostResponse.status == 200) {
    console.log("Liked!");
  } else {
    likeButtonActive.value = false;
    likesCount.value -= 1;
  }
  likePostResponse = await likePostResponse.json();
  console.log(likePostResponse);
}
async function unlikePost() {
  console.log("unlike post");
  likeButtonActive.value = false;
  likesCount.value -= 1;
  let unlikePostResponse = await soapUnlikePost(props.post._id);
  console.log(unlikePostResponse);
  if (unlikePostResponse.status == 200) {
    console.log("Unliked!");
  } else {
    likeButtonActive.value = true;
    likesCount.value += 1;
  }
  unlikePostResponse = await unlikePostResponse.json();
  console.log(unlikePostResponse);
}
function replyToPost() {
  router.push({ path: `/reply/${props.post._id}` });
}
</script>

<style scoped>
.repost-label {
  margin-left: 25px;
  margin-bottom: 4px;
  margin-top: -10px;
  font-weight: bold;
  color: gray;
  font-size: 14px;
}
.premium {
  color: teal;
}
.pfp {
  padding: 0;
  width: fit-content;
  margin-left: 5px;
}
.post-content {
  padding: 0;
  padding-left: 10px;
  cursor: pointer;
}
.post-actions {
  width: fit-content;
  padding: 0;
  padding-top: 10px;
}
.post-metric {
  margin: 0;
  margin-left: 3px;
  text-align: center;
  min-width: 30px;
}
.post-comments {
  display: flex;
  flex-direction: row;
  align-content: center;
  margin-top: 4px;
}
.comment-icon {
  margin-top: 2px;
  margin-right: 2px;
  margin-left: 5px;
}
.post-likes {
  display: flex;
  flex-direction: row;
  align-content: center;
  margin-top: 5px;
}
.like-icon {
  margin-top: 2px;
  margin-right: 2px;
  margin-left: 5px;
}
.post-options {
  display: flex;
  justify-content: center;
  margin-top: 10px;
}

.card-text {
  margin: 0;
}
.logo {
  position: relative;
  display: flex;
  flex-direction: column;
  margin: auto;
}

.logo.unsecured {
  opacity: 0.3;
}
.logo.secured {
  opacity: 1;
}
.post-card {
  width: 80%;
  margin: auto;
  border: none;
}
.isRepost {
  padding-top: 0;
}

.post-card:active {
  background-color: WhiteSmoke;
}

.post-username {
  font-weight: bold;
  margin-bottom: 0px;
}
.post-handle{
  color: rgb(133, 133, 133);
  margin-top: -8px;
}
.post-time{
  color: rgb(133, 133, 133);
  font-size: 15px;
  align-self: center;
  font-weight: 400;
}
.post-username-key {
  font-size: 15px;
  color: darkgray;
  margin-left: 2%;
}

.image-cropper {
  width: 55px;
  height: 80px;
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
.post-card {
  width: 100%;

  margin: auto;
  border: none;
  text-align: left;
}
</style>
