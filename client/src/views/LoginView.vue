<template>
  <b-row class="soap-header">
    <b-col class="logo-col">
      <LotusLogo />
    </b-col>
  </b-row>
  <b-col class="register-form">
    <h3 class="mt-5 mb-4">Log In to Eleos</h3>
    <b-form-input
      class="login-input"
      v-model="usernameInput"
      placeholder="Username (handle)"
      type="text"
      name="email"
    ></b-form-input>
    <b-form-input
      class="login-input"
      v-model="passwordInput"
      placeholder="Password"
      type="password"
    ></b-form-input>
    <p style="color: red" v-if="badCredentials">
      Bad Username/Password. Make sure you are logging in using your handle (@name)
    </p>
    <div class="login-buttons">
      <b-button @click="submitLogin" variant="outline-dark mt-4"
        >Log In</b-button
      >
    </div>
    <div class="signup-link">
      <a
        href="/signup"
        class="signup-link"
        >Sign Up</a
      >
    </div>
    <Loader v-if="showLoader"></Loader>
  </b-col>
</template>

<script setup>
import { ref, watch } from "vue";
import { useRouter } from "vue-router";
import { soapRegularLogin } from "@/interfaces/SoapWeb2Interface.js";
import { useStore } from "vuex";
import { useCookies } from "vue3-cookies";
import LotusLogo from "../components/icons/LotusLogo.vue";
import Loader from "../components/Loader.vue";

const { cookies } = useCookies();
const router = useRouter();
const showLoader = ref(false);
async function submitLogin() {
  console.log("Submiting regular login");
  if (userNameError.value || passwordError.value) return;
  showLoader.value = true;
  //send token request
  let loginResponse = await soapRegularLogin(
    usernameInput.value,
    passwordInput.value
  );

  console.log(loginResponse);
  if (loginResponse.status == 200) {
    loginResponse = await loginResponse.json();

    cookies.set("clientHandle", loginResponse.handle);
    router.push({ path: "/timeline" });
  }else{
    badCredentials.value = true;
    showLoader.value = false;
  }
}

const usernameInput = ref();
const passwordInput = ref();
const userNameError = ref(false);
const passwordError = ref(false);
const badCredentials = ref(false);
watch(usernameInput, (now, then) => {
  const uname = usernameInput.value;
  if (
    uname.includes("\\") ||
    uname.includes(" ") ||
    uname.includes("`") ||
    uname.includes("@")
  )
    userNameError.value = true;
  else userNameError.value = false;
});
watch(passwordInput, (now, then) => {
  const pword = passwordInput.value;
  if (
    pword.includes("\\") ||
    pword.includes(" ") ||
    pword.includes("`")
  )
    passwordError.value = true;
  else passwordError.value = false;
});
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
.signup-link {
  color: black;
  margin-top: 10px;
}
input {
  margin-bottom: 15px;
}
.register-form {
  height: 100%;
  align-items: center;
  margin: 10%;
  margin-top: 100px;
}
@media screen and (min-width: 860px) {
}
</style>
