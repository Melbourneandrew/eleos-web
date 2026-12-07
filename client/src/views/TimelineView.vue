<template>
  <b-row class="soap-header">
    <b-col class="logo-col">
      <LotusLogo />
    </b-col>
    <div cols="3" class="signup-link">
      <a href="/login" v-if="showSignupLink && !archiveMode" style="color: black">Log in</a>
    </div>
  </b-row>
  <b-col v-if="timelineFetched" class="post-scroll">
    <div v-for="post in timelinePosts" :key="post._id">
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
  <p v-if="loaded && timelinePosts.length === 0">No posts yet.</p>
  <div v-if="loadFailed" role="status">
    <p>The timeline could not be loaded.</p>
    <b-button variant="outline-dark" @click="loadMorePosts">Try again</b-button>
  </div>
  <b-button
    @click="loadMorePosts"
    v-if="timelineFetched && !endReached && !showLoadingWheel && !loadFailed"
    class="mt-1 mb-1"
    variant="outline-dark"
    >Load More Posts</b-button
  >
  <div v-if="showLoadingWheel" class="lds-dual-ring smaller"></div>
</template>

<script setup>
import { computed } from 'vue';
import Post from '@/components/Post.vue';
import { useTimeline } from '../social-api/useTimeline';
import { useRouter } from 'vue-router';
import LotusLogo from '../components/icons/LotusLogo.vue';
import { useCookies } from 'vue3-cookies';

const router = useRouter();
const { cookies } = useCookies();
const clientHandle = cookies.get('clientHandle');

const archiveMode = import.meta.env.VITE_ARCHIVE === 'true';
const showSignupLink = computed(() => cookies.get('clientHandle') == null);
const {
  loaded,
  loadFailed,
  endReached,
  timelinePosts,
  timelineFetched,
  showLoadingWheel,
  loadMorePosts,
} = useTimeline(import.meta.env.VITE_APP_URL, () => router.push({ path: '/login' }));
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
