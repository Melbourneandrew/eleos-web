<template>
  <b-row class="soap-header">
    <b-col class="logo-col">
      <LotusLogo />
    </b-col>
  </b-row>
  <b-col class="register-form">
    <h3 class="mt-5 mb-4">Sign Up for Eleos</h3>
    <b-form-input
      class="login-input"
      v-model="displayNameInput"
      placeholder="Display Name"
    ></b-form-input>
    <p v-if="displayNameError" class="input-error">
      Names cannot contain special characters. Only Letters,
      Numbers, and non-consecutive spaces
    </p>
    <b-form-input
      class="login-input"
      v-model="usernameInput"
      placeholder="Handle (this will be your @)"
      autocomplete="none"
    ></b-form-input>
    <p v-if="userNameError" class="input-error">
      Handles cannot contain spaces. Only letters, numbers, and
      certain special characters.
    </p>
    <b-form-input
      class="login-input"
      v-model="passwordInput"
      placeholder="Password"
      autocomplete="new-password"
      type="password"
    ></b-form-input>
    <p v-if="passwordError" class="name-error">
      Passwords cannot contain spaces. Only letters, numbers,
      and certain special characters.
    </p>
    <p v-if="signUpError">Sign up failed</p>
    <div class="login-buttons">
      <b-button
        @click="submitSignup"
        variant="outline-dark mt-4"
        size="lg"
        >Sign Up</b-button
      >
    </div>
  </b-col>
  <div class="login-link">
    <a href="/login" @click="routeToLogin" class="login-link"
      >Log In</a
    >
  </div>
  <Loader v-if="showLoader"></Loader>
</template>

<script setup>
import { ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useStore } from "vuex";
import {
  soapRegularSignup,
  soapRegularLogin,
} from "@/interfaces/SoapWeb2Interface.js";
import LotusLogo from "../../components/icons/LotusLogo.vue";
import { useCookies } from "vue3-cookies";
import Loader from "../../components/Loader.vue";

const router = useRouter();
const { cookies } = useCookies();

const usernameInput = ref();
const passwordInput = ref();
const displayNameInput = ref();
const showLoader = ref(false);
const signUpError = ref(false);
async function submitSignup() {
  if (
    displayNameError.value ||
    userNameError.value ||
    passwordError.value
  )
    return;
  showLoader.value = true;
  let signupResponse = await soapRegularSignup(
    displayNameInput.value,
    usernameInput.value,
    passwordInput.value
  );

  if (signupResponse.status != 200)
    return (showLoader.value = false);

  let loginResponse = await soapRegularLogin(
    usernameInput.value,
    passwordInput.value
  );
  if (loginResponse.status == 200) {
    loginResponse = await loginResponse.json();
    console.log(loginResponse);

    cookies.set("clientHandle", loginResponse.handle);
    router.push({ path: "/pfp" });
  } else {
    showLoader.value = false;
    signUpError.value = true;
  }
}
function routeToLogin() {
  console.log("Routing to login...");
}

const displayNameError = ref(false);
const userNameError = ref(false);
const passwordError = ref(false);
//validate inputs
watch(displayNameInput, (now, then) => {
  // eslint-disable-next-line
  var specialChars = new RegExp(
    /[~`!#$%\^&*+=\@\[\]\\';,/{}|\\":<>\?]/
  ); //unacceptable chars
  //check for special characters, consecutive spaces
  if (specialChars.test(displayNameInput.value))
    displayNameError.value = true;
  else if (displayNameInput.value.includes("  "))
    displayNameError.value = true;
  else displayNameError.value = false;
});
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
