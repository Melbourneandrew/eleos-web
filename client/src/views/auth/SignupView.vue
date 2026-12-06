<template>
  <b-row class="soap-header"><b-col class="logo-col"><LotusLogo /></b-col></b-row>
  <b-col class="register-form">
    <h3 class="mt-5 mb-4">Sign Up for Eleos</h3>
    <b-form-input disabled class="login-input" placeholder="Display Name" />
    <b-form-input disabled class="login-input" placeholder="Handle (this will be your @)" />
    <b-form-input disabled class="login-input" placeholder="Password" type="password" autocomplete="off" />
    <div class="login-buttons"><b-button disabled variant="outline-dark mt-4" size="lg">Sign Up</b-button></div>
  </b-col>
  <div class="login-link"><router-link to="/login" class="login-link">Log In</router-link></div>
  <p role="status" class="mt-3 px-3">New accounts are paused while phone verification is reconnected. Existing members can log in.</p>
</template>

<script setup>
import LotusLogo from "../../components/icons/LotusLogo.vue";
</script>

<style scoped>
.login-buttons {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
}
.connect-wallet-btn {
  color: purple;
  border-color: purple;
}
button {
  margin: 10px;
}
.active {
  background-color: purple;
  color: white;
}
.input-error {
  color: red;
}
.login-link {
  color: black;
  margin-top: 10px;
}
input {
  width: 90%;
  margin: auto;
  margin-bottom: 15px;
}
</style>
