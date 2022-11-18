<template>
  <b-row class="soap-header">
    <b-col class="logo-col">
      <LotusLogo />
    </b-col>
    <div cols="3" class="signup-link">
      <a
        href="/verify-number"
        v-if="showSignupLink"
        style="color: black"
        >Sign Up!</a
      >
    </div>
  </b-row>
  <b-col v-if="timelineFetched" class="post-scroll">
    <div v-for="(post, index) in timelinePosts" :key="index">
      <b-row>
        <Post
          :post="post"
          :displayPostActions="true"
          :postBelongsToClient="post.poster?.handle == clientHandle"
        ></Post>
      </b-row>
      <div class="divider"></div>
    </div>
  </b-col>
  <b-button
    @click="loadMorePosts"
    v-if="timelineFetched && !showLoadingWheel"
    class="mt-1 mb-1"
    variant="outline-dark"
    >Load More Posts</b-button
  >
  <div
    v-if="showLoadingWheel"
    class="lds-dual-ring smaller"
  ></div>
</template>

<script setup>
import { ref, computed } from "vue";
import Post from "@/components/Post.vue";
import { soapGetTimeline } from "@/interfaces/SoapWeb2Interface.js";
import { useStore } from "vuex";
import { useRouter } from "vue-router";
import LotusLogo from "../components/icons/LotusLogo.vue";
import { useCookies } from "vue3-cookies";

const store = useStore();
const router = useRouter();
const { cookies } = useCookies();
const clientHandle = cookies.get("clientHandle")

const timelinePosts = ref([]);
const timelineFetched = computed(() => {
  if (timelinePosts.value.length == 0) return false;
  else return true;
});
const isWalletUser = computed(() => store.state.isWalletUser);
const showLoadingWheel = ref(false);
const showSignupLink = computed(() => {
  if (cookies.get("clientHandle") == null) return true;
  else return false;
});
fetchTimeline();
async function fetchTimeline() {
  console.log("fetching timeline");
  const authToken = store.state.token;
  let timeline = await soapGetTimeline(
    authToken,
    isWalletUser.value
  );
  if (timeline.timeline == undefined) {
    console.log("Bad timeline");
    router.push({ path: "/login" });
    return;
  }
  timeline = timeline.timeline.sort((a, b) => {
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
  // console.log(timeline[0]);
  timelinePosts.value = timeline;
}
var loadIndex = 2;
async function loadMorePosts() {
  const currentTimeline = timelinePosts.value;
  const authToken = store.state.token;
  showLoadingWheel.value = true;
  let timeline = await soapGetTimeline(
    authToken,
    isWalletUser.value,
    loadIndex
  );
  loadIndex++;

  timeline = currentTimeline.concat(...timeline.timeline);
  timeline = timeline.sort((a, b) => {
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
  // console.log(timeline);
  showLoadingWheel.value = false;
  timelinePosts.value = timeline;
}
</script>

<style scoped>
.post-scroll {
  overflow-y: scroll;
  overflow-x: hidden;
}

.divider {
  width: 90%;
  margin: auto;
  height: 1px;
  background-color: gray;
  opacity: 0.3;
}
.topbar {
  color: teal;
}
.app-logo {
  margin-top: 2%;
  margin-bottom: 2%;
}
.signup-link {
  color: black;
  position: absolute;
  width: fit-content;
  top: 17px;
  right: 25px;
}
@media screen and (min-width: 860px) {
  .post-scroll {
    overflow-y: hidden;
    margin-top: 0px;
  }
}
</style>
