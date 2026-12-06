<template>
 <p><router-link to="/notifications">My notifications</router-link></p>
  <b-row class="soap-header feed">
    <b-col class="logo-col">
      <LotusLogo />
    </b-col>
  </b-row>

  <h1>Settings</h1>
  <div class="options">
    <a href="/pfp">Change Profile Picture</a>
    <a class="link" @click="logOut">Log out</a>
  </div>
</template>

<script setup>
import LotusLogo from "../components/icons/LotusLogo.vue";
import { useCookies } from "vue3-cookies";
import { useRouter } from "vue-router";
import { soapLogout } from "@/interfaces/SoapAuthInterface.js";
const router = useRouter();
const {cookies} = useCookies();
async function logOut() {
  console.log(cookies)
  cookies.remove("clientHandle");

  await soapLogout();
  router.push({ path: "/login" });
}
</script>

<style scoped>
a {
  color: black;
  margin-top: 50px;
}
h1 {
  margin-top: 50px;
}
.options {
  display: flex;
  flex-direction: column;
}
.link{
  text-decoration: underline;
}
</style>
