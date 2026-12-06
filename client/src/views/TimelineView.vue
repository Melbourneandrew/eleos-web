<template>
  <b-row class="soap-header">
    <b-col class="logo-col">
      <LotusLogo />
    </b-col>
    <div cols="3" class="signup-link">
      <a
        href="/login"
        v-if="showSignupLink && !archiveMode"
        style="color: black"
        >Log in</a
      >
    </div>
  </b-row>
  <b-col v-if="timelineFetched" class="post-scroll">
    <div v-for="(post, index) in timelinePosts" :key="index">
      <b-row>
        <Post
          :post="post"
          :displayPostActions="true"
          :postBelongsToClient="
            post.poster?.handle == clientHandle
          "
        ></Post>
      </b-row>
      <div class="divider"></div>
    </div>
  </b-col>
  <p v-if="loaded && timelinePosts.length===0">No posts yet.</p>
  <b-button
    @click="loadMorePosts"
    v-if="timelineFetched && !endReached && !showLoadingWheel"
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
import { soapGetTimeline } from "@/interfaces/SoapPostInterface.js";
import { useRouter } from "vue-router";
import LotusLogo from "../components/icons/LotusLogo.vue";
import { useCookies } from "vue3-cookies";

const router = useRouter();
const { cookies } = useCookies();
const clientHandle = cookies.get("clientHandle");

const archiveMode = import.meta.env.VITE_ARCHIVE === "true";
const loaded = ref(false), endReached = ref(false);
const timelinePosts = ref([]);
const timelineFetched = computed(() => {
  if (timelinePosts.value.length == 0) return false;
  else return true;
});
const showLoadingWheel = ref(false);
const showSignupLink = computed(() => {
  if (cookies.get("clientHandle") == null) return true;
  else return false;
});
fetchTimeline();
async function fetchTimeline() {
  console.log("fetching timeline");
  let timeline = await soapGetTimeline();
  if (timeline.timeline == undefined) {
    console.log("Bad timeline");
    router.push({ path: "/login" });
    return;
  }
  timeline = timeline.timeline.sort((a, b) => {
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
  // console.log(timeline[0]);
  timelinePosts.value = timeline; loaded.value = true;
}
var loadIndex = 2;
async function loadMorePosts() {
  const currentTimeline = timelinePosts.value;
  showLoadingWheel.value = true;
  let timeline = await soapGetTimeline(loadIndex);
  loadIndex++;
  if (!timeline.timeline.length) endReached.value = true;

  timeline = currentTimeline.concat(...timeline.timeline);
  timeline = timeline.sort((a, b) => {
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
  // console.log(timeline);
  showLoadingWheel.value = false;
  timelinePosts.value = timeline; loaded.value = true;
}
</script>

<style scoped>
.post-scroll {
  overflow-y: scroll;
  overflow-x: hidden;
  width: 100%;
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
