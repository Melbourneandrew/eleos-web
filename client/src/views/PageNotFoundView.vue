<template>
  <b-row class="soap-header feed">
    <b-col class="logo-col">
      <LotusLogo/>
    </b-col>
  </b-row>

  <h1>This page could not be found :(</h1>
  <p>Try pressing a button in the toolbar or...</p>
  <div class="options">
    <a href="/signup" @click="routeToSignup">Sign Up</a>
    <a href="/login" @click="routeToLogin">Log In</a>
  </div>
</template>

<script setup>
import LotusLogo from "../components/icons/LotusLogo.vue";

function routeToSignup() {
  console.log("Routing to signup...");
}
function routeToLogin() {
  console.log("Routing to login...");
}
</script>

<style scoped>
a {
  color: black;
  margin-top: 50px;
}
h1{
    margin-top: 50px;
}
.options{
    display: flex;
    flex-direction: column;
}
</style>