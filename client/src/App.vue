<template>
  <header v-if="archiveMode" class="archive-banner"><a href="/">Eleos archive</a> · Read-only staging</header>
  <div class="r-view">
    <router-view />
  </div>
  <NavBar v-if="!archiveMode"></NavBar>
  <b-alert
    class="errorMsg"
    v-show="showErrorMessage"
    show
    variant="danger"
    >{{ showErrorMessage }}
  </b-alert>
</template>
<script setup>
import { ref, watch, computed } from "vue";
import NavBar from "@/components/NavBar.vue";
import { useStore } from "vuex";
import { useRouter } from "vue-router";
const archiveMode = import.meta.env.VITE_ARCHIVE === "true";
const store = useStore();
const router = useRouter();
const showErrorMessage = computed(() => store.state.errorMsg);
watch(showErrorMessage, () => {
  if (showErrorMessage.value.name == "JsonWebTokenError")
    router.push({ path: "/login" });
});
</script>
<style>
@import "./assets/fredoka/font.css";
.archive-banner { padding: .65rem; background: #fff4cf; font-size: .9rem; text-align:center }
* {
  font-family: "Fredoka", sans-serif;
}
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #2c3e50;
  padding-top: 20px;
  width: 100vw;
  margin: auto;
}

#nav {
  padding: 30px;
}

#nav a {
  font-weight: bold;
  color: #2c3e50;
}

#nav a.router-link-exact-active {
  color: #42b983;
}

.r-view {
  width: 100%;
  margin: auto;
}

.soap-header {
  margin: 0;
  padding: 0;
  text-align: left;
  position: sticky;
  top: 0;
  width: 100%;
  height: 55px;
  background-color: white;
  z-index: 100;
  justify-content: center;
}
.logo-col {
  display: flex;
  justify-content: center;
  align-items: flex-end;
  margin: 0;
  padding: 0;
}
.lds-dual-ring {
  width: 80px;
  height: 80px;
  margin: auto;
  margin-top: 10px;
}
.lds-dual-ring:after {
  content: " ";
  display: block;
  width: 64px;
  height: 64px;
  margin: 8px;
  border-radius: 50%;
  border: 6px solid teal;
  border-color: teal transparent teal transparent;
  animation: lds-dual-ring 1.2s linear infinite;
}
@keyframes lds-dual-ring {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
.smaller {
  width: 32px;
  height: 32px;
}
@media screen and (min-width: 860px) {
  .r-view {
    max-width: 860px;
  }
}

.errorMsg {
  position: fixed;
  width: 95%;
  margin-left: auto;
  margin-right: auto;
  margin-top: auto;
  bottom: 10px;
  left: 0;
  right: 0;
  z-index: 101;
}
</style>
