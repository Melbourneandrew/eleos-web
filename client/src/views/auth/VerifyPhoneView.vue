<template>
  <div class="phone">
    <b-row class="soap-header"><b-col class="logo-col"><LotusLogo /></b-col></b-row>
    <div class="number-form">
      <h3 class="mt-5 mb-4">Verify your phone number</h3>
      <div class="inputs">
        <b-dropdown disabled class="geo-select" size="lg" variant="outline-dark" text="+1" />
        <input disabled type="tel" class="number-input" placeholder="222 222 2222" autocomplete="off" />
      </div>
      <b-button disabled variant="outline-dark mt-4" size="lg">Verify Number</b-button>
      <div class="login-link"><router-link to="/login" class="login-link">Log In</router-link></div>
      <p role="status" class="mt-3 px-3">New accounts are paused while phone verification is reconnected. Existing members can log in.</p>
    </div>
  </div>
</template>

<script setup>
import LotusLogo from "../../components/icons/LotusLogo.vue";
</script>

<style scoped>
.phone {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}
.number-form {
  margin-top: 45px;
}
.inputs {
  display: flex;
  justify-content: center;
  width: 100%;
  padding-left: 10px;
  padding-right: 10px;
}
.geo-select {
  margin-inline: auto;
  margin-right: 2.5px;
  height: 67px;
  font-size: 20px;
}
.geo-select-title {
  font-size: 20px;
}
.number-input {
  margin: auto;
  margin-left: 2.5px;
  width: 80%;
  margin-bottom: 15px;
  font-size: 30px;
  border-color: black;
  border-width: 1px;
  border-style: solid;
  border-radius: 10px;
  padding: 10px;
}
input::-webkit-input-placeholder {
  opacity: 0.3;
}
.code-form {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.subtitle {
  color: grey;
  font-size: 16px;
}
.code-input {
  margin-left: 2.5px;
  width: 200px;
  margin-bottom: 5px;
  margin-top: 15px;
  font-size: 50px;
  border-color: black;
  border-width: 1px;
  border-style: solid;
  border-radius: 10px;
  padding: 3px;
  text-align: center;
}
.login-link {
  color: black;
  margin-top: 25px;
}
</style>
