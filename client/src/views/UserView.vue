<template>
  <!-- STICKY HEADER!-->
  <!-- LOGO + USERNAME ROW!-->
  <b-row class="user-header">
    <b-col class="header-logo" cols="3">
      <div class="image-cropper">
        <img :src="userPfp" class="horizontal center" />
      </div>
    </b-col>
    <b-col class="header-text">
      <p class="username" :class="{ premium: userIsPremium }">
        {{ userName }}
      </p>
      <p class="username-key">@{{ userHandle }}</p>
      <b-row v-if="!archiveMode" class="user-stats">
        <p class="stat-label first">
          <span class="stat-text">{{
            formatFollowNumbers(userFollowing)
          }}</span>
          &nbsp;Following
        </p>
        <p class="stat-label">
          <span class="stat-text">{{
            formatFollowNumbers(userFollowers)
          }}</span>
          &nbsp;Followers
        </p>
        <SettingsIcon
          @click="routeToSettingsView"
          v-if="clientIsUser"
          class="mt-2"
          :size="32"
        ></SettingsIcon>
      </b-row>
    </b-col>
  </b-row>
  <p v-if="showDMsComingSoon">DM's coming soon!</p>
  <p v-if="showIDComingSon">ID Coming soon!</p>
  <!-- ACTION ICONS ROW!-->
  <b-row v-if="!clientIsUser && !archiveMode" class="header-actions">
    <b-col>
      <FollowIcon
        @click="followUser"
        v-if="showFollowButton && !archiveMode"
        :size="32"
      ></FollowIcon>
      <FollowingIcon
        @click="unfollowUser"
        v-if="showUnfollowButton && !archiveMode"
        :size="32"
      ></FollowingIcon>
    </b-col>
    <b-col>
      <MessageIcon
        @click="
          showDMsComingSoon = true;
          showIDComingSon = false;
        "
        :size="32"
      ></MessageIcon>
    </b-col>
    <b-col>
      <IdentityIcon
        @click="
          showDMsComingSoon = false;
          showIDComingSon = true;
        "
        :size="32"
      ></IdentityIcon>
    </b-col>
  </b-row>
  <p style="color: gray; margin-top: 15px;" v-if="userHasNoPosts">No Posts Yet!</p>
  <!-- SCROLLING POST LIST !-->
  <b-col v-if="postsFetched" class="post-scroll">
    <div v-for="(post, index) in posts" :key="index">
      <b-row>
        <Post
          :post="post"
          :displayPostActions="true"
          :postBelongsToClient="clientIsUser"
        ></Post>
      </b-row>
      <div class="divider"></div>
    </div>
  </b-col>
  <b-button
    @click="loadMorePosts"
    v-if="!userHasNoPosts && postsFetched && posts.length >= 35"
    class="mt-1 mb-1"
    variant="outline-dark"
    >Load More Posts</b-button
  >
</template>

<script setup>
const archiveMode = import.meta.env.VITE_ARCHIVE === "true";
import FollowIcon from "@/components/icons/FollowIcon.vue";
import FollowingIcon from "@/components/icons/FollowingIcon.vue";
import MessageIcon from "@/components/icons/MessageIcon.vue";
import IdentityIcon from "@/components/icons/IdentityIcon.vue";
import SettingsIcon from "@/components/icons/SettingsIcon.vue";
import { ref, computed, watch } from "vue";
import { useRouter } from "vue-router";
import { useRoute } from "vue-router";
import { useStore } from "vuex";
import Post from "@/components/Post.vue";
import {
  soapFollowUser,
  soapUnfollowUser,
  soapGetProfile,
} from "@/interfaces/SoapUserInterface.js";
import { default as formatFollowNumbers } from "../interfaces/utils/formatPostMetrics";
const router = useRouter();
const route = useRoute();
const store = useStore();
if (route.params.uname == undefined)
  router.push({
    name: "NotFound",
    params: { catchAll: "idk" },
  });
const userNameRouteParam = computed(() => route.params.uname.replace("@",""));
//this will refresh the user view whenever the :uname param changes
//from the router. This happens when the client is viewing a user view
//and then navigates to their own user view page
watch(userNameRouteParam, (now, then) => {
  router.go();
});

const showDMsComingSoon = ref(false);
const showIDComingSon = ref(false);

const userName = ref("");
const userHandle = ref("");
const userPfp = ref("");
const userId = ref();
const userIsPremium = ref(false);
const userHasNoPosts = ref(false);
const userFollowers = ref("");
const userFollowing = ref("");
const posts = ref([]);
const postsFetched = computed(() => {
  if (posts.value.length == 0) return false;
  else return true;
});

fetchUserProfile(userNameRouteParam.value);

//determine if client is the user page that they are viewing
const clientIsUser = ref(false);
const showFollowButton = ref(false);
const showUnfollowButton = ref(false);
const showLoadingWheel = ref(false);
async function followUser() {
  //start loading wheel
  showFollowButton.value = false;
  showLoadingWheel.value = true;

  let followUserResponse = await soapFollowUser(userId.value);
  followUserResponse = await followUserResponse.json();
  console.log(followUserResponse);
  if (followUserResponse.e?.message == "jwt malformed") {
    router.push({ path: "/login" });
  } else {
    //end loading wheel, show unfollow button
    userFollowers.value++;
    showLoadingWheel.value = false;
    showUnfollowButton.value = true;
  }
}
async function unfollowUser() {
  //start loading wheel
  showUnfollowButton.value = false;
  showLoadingWheel.value = true;
  console.log(userId.value);
  let unfollowUserResponse = await soapUnfollowUser(
    userId.value
  );
  unfollowUserResponse = await unfollowUserResponse.json();
  console.log(unfollowUserResponse);
  if (unfollowUserResponse.e?.message == "jwt malformed") {
    router.push({ path: "/login" });
  } else {
    //end loading wheel
    userFollowers.value--;
    showLoadingWheel.value = false;
    showFollowButton.value = true;
  }
}
async function routeToSettingsView() {
  router.push({ path: "/settings" });
}
async function fetchUserProfile(user) {
  console.log("Fetch user profile:" + user);
  let profile = await soapGetProfile(user);
  if (profile.status !== 200) return;
  profile = await profile.json();
  profile = profile.profile;

  userName.value = profile.name;
  userHandle.value = profile.handle;
  userPfp.value = profile.pfp;
  userId.value = profile.userID;
  userFollowers.value = profile.followerCount;
  userFollowing.value = profile.followingCount;
  if (profile.clientIsUser) clientIsUser.value = true;
  else {
    showFollowButton.value = !profile.clientIsFollowing;
    showUnfollowButton.value = profile.clientIsFollowing;
  }
  userIsPremium.value = profile.isPremium;
  if (profile.posts.length == 0) userHasNoPosts.value = true;
  else posts.value = profile.posts;
  console.log(posts.value);
  console.log(profile);
}

var loadIndex = 2;
async function loadMorePosts() {
  let profile = await soapGetProfile(
    store.state.token,
    userName.value,
    loadIndex
  );
  loadIndex++;
  if (profile.status !== 200) return;
  profile = await profile.json();
  profile = profile.profile;
  posts.value.push(...profile.posts);
  console.log(posts.value);
}
</script>

<style scoped>
.premium {
  color: teal;
}
.user-header {
  margin-left: auto;
  margin-right: auto;
  margin-top: 10px;
  padding: 0;
  text-align: left;
  position: sticky;
  top: 0;
  width: 100%;
  height: fit-content;
  background-color: white;
  z-index: 100;
  border-bottom-color: gray;
  border-bottom-width: 1px;
}
.header-actions {
  margin: 0;
  margin-top: 15px;
  width: 100%;
}
.header-logo {
  width: 100px;
  display: flex;
  align-items: center;
}
.header-text {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: flex-start;
  padding-left: 0px;
}
.logo {
  margin-top: 10%;
}
.this-is {
  /* margin-left: 5%; */
  margin-bottom: 0;
  margin-top: 1%;
  font-size: 14px;
}
.username {
  margin-bottom: -10px;
  font-weight: bold;
  font-size: 30px;
  white-space: nowrap;
}
.username-key {
  font-size: 18px;
  color: darkgray;
  margin-bottom: 2px;
}
.follow-btn {
  /* height: 32px;
  width: 32px; */
  color: Black;
  background-color: white;
  border: none;
  margin: auto;
}
.user-stats {
  margin-bottom: 10px;
  margin-left: 0;
}
.user-stats:first-child {
  margin-right: 15px !important;
}
.stat-label {
  font-size: 12px;
  text-align: left;
  width: fit-content;
  margin: 0;
  padding: 0;
}
.stat-label.first {
  margin-right: 8px;
}
.stat-text {
  font-weight: bold;
  font-size: 13px;
}
.post-scroll {
  margin-top: 5px;
  padding-bottom: 100px;
  overflow-y: scroll;
  overflow-x: hidden;
  display: flex;
  flex-direction: column;
  min-height: 250px;
}
.divider {
  width: 90%;
  margin: auto;
  height: 1px;
  background-color: gray;
  opacity: 0.3;
}
.image-cropper {
  width: 76px;
  height: 110px;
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
/* desktop styling */
@media screen and (min-width: 860px) {
  .post-scroll {
    overflow-y: hidden;
  }
  .username {
    font-size: 30px;
  }
  .username-key {
    font-size: 20px;
  }
}
</style>
