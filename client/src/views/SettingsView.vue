<template>
  <b-row class="soap-header feed">
    <b-col class="logo-col">
      <LotusLogo />
    </b-col>
  </b-row>

  <h1>Settings</h1>
  <div class="options">
    <a href="/pfp">Change Profile Picture</a>
    <a href="/login" @click="logOut">Log out</a>
  </div>
</template>

<script setup>
import LotusLogo from "../components/icons/LotusLogo.vue";

function logOut() {
  console.log("Not implemented");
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
</style>
