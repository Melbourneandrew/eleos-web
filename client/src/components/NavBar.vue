<template>
  <div>
    <b-nav class="nav-bar">
      <b-nav-item @click="routeToFeedView">
        <HomeNavIcon :size="20"/>
      </b-nav-item>
      <b-nav-item @click="routeToUserView">
        <ProfileNavIcon :size="20"/>

        
      </b-nav-item>
      <b-nav-item @click="routeToPostView"
        >
        <WriteNavIcon :size="20"/>

      </b-nav-item>
    </b-nav>
  </div>
</template>

<script setup>
import store from "@/store/store.js";
import { useRouter } from "vue-router";
import { useCookies } from "vue3-cookies";
import HomeNavIcon from "../components/icons/NavBarIcons/HomeNavIcon.vue";
import ProfileNavIcon from "../components/icons/NavBarIcons/ProfileNavIcon.vue";
import WriteNavIcon from "../components/icons/NavBarIcons/WriteNavIcon.vue";

const router = useRouter();
const { cookies } = useCookies();

function routeToFeedView() {
  router.push({ path: "/timeline" });
}

function routeToUserView() {
  const clientHandle = cookies.get("clientHandle");
  console.log(clientHandle)
  if (clientHandle == null) router.push({ path: "/login" });
  else router.push({ path: `/u/${clientHandle}` });
}
function routeToPostView() {
  router.push({ path: "/new-post" });
}
</script>

<style>
.nav-bar {
  position: fixed;
  bottom: 0;
  right: 0;
  margin-bottom: 15%;
  display: block;
  width: fit-content;
  background-color: white;
  border-radius: 6px 0 0 6px;
  z-index: 101;
  /* box-shadow: 0px -3px 5px 5px black; */
  box-shadow: rgba(0, 0, 0, 0.24) 0px 3px 8px;
  opacity: 1;
}
</style>
