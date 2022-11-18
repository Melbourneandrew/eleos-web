<template>
  <div class="phone">
    <b-row class="soap-header">
      <b-col class="logo-col">
        <LotusLogo />
      </b-col>
    </b-row>
    <div v-if="showPhoneNumberInput" class="number-form">
      <h3 class="mt-5 mb-4">Verify your phone number</h3>
      <div class="inputs">
        <b-dropdown
          class="geo-select"
          size="lg"
          variant="outline-dark"
        >
          <template #button-content>
            +{{ countryCode }}
          </template>
          <b-dropdown-item @click="countryCode = 1"
            >+1 (US/CA)</b-dropdown-item
          >
          <b-dropdown-item @click="countryCode = 44"
            >+44 (UK)</b-dropdown-item
          >
          <b-dropdown-item @click="countryCode = 61"
            >+61 (AU)</b-dropdown-item
          >
        </b-dropdown>
        <input
          v-model="phoneNumberInput"
          name="phone"
          type="tel"
          class="number-input"
          placeholder="222 222 2222"
          maxlength="12"
          autocomplete="off"
        />
      </div>
      <b-button
        @click="submitPhoneNumber"
        variant="outline-dark mt-4"
        size="lg"
        >Verify Number</b-button
      >
      <div class="login-link">
        <a
          href="/login"
          @click="routeToLogin"
          class="login-link"
          >Log In</a
        >
      </div>
    </div>
    <div v-if="showVerifyCodeInput" class="code-form">
      <h3 class="mt-5 mb-1">Enter verification code</h3>
      <p class="subtitle">
        Sent to your phone number. May take a few minutes
      </p>
      <input
        class="code-input"
        placeholder="5 digits"
        type="text"
        inputmode="numeric"
        maxlength="6"
        autocomplete="one-time-code"
        v-model="veriCodeInput"
      />
      <b-button
        @click="submitVeriCode"
        variant="outline-dark mt-4"
        size="lg"
        >Submit Code</b-button
      >
      <div class="login-link">
        <a @click="submitPhoneNumber" class="login-link"
          >Send another code</a
        >
      </div>
    </div>
    <Loader
      style="margin-top: 150px"
      v-if="!showPhoneNumberInput && !showVerifyCodeInput"
    ></Loader>
  </div>
</template>

<script setup>
import { ref, watch } from "vue";
import LotusLogo from "../../components/icons/LotusLogo.vue";
import Loader from "../../components/Loader.vue";
import { useRouter } from "vue-router";
import showError from "@/interfaces/utils/showError.js";
import {
  soapSubmitPhoneNumber,
  soapSubmitVerificationCode,
} from "@/interfaces/SoapAuthInterface.js";
const router = useRouter();
const showPhoneNumberInput = ref(true);
const showVerifyCodeInput = ref(false);

const phoneNumberInput = ref("");
const veriCodeInput = ref("");
const countryCode = ref(1);
let userId = "";
async function submitPhoneNumber() {
  if (phoneNumberInput.value.length != 12)
    return showError("Invalid phone number");
  let fullNumber =
    countryCode.value + " " + phoneNumberInput.value;
  console.log(fullNumber);
  let pnumberResponse = await soapSubmitPhoneNumber(fullNumber);
  pnumberResponse = await pnumberResponse.json();
  userId = pnumberResponse.userId;
  console.log(pnumberResponse);
  showPhoneNumberInput.value = false;
  showVerifyCodeInput.value = true;
}
async function submitVeriCode() {
  if (veriCodeInput.value.length != 6)
    return showError("Invalid verification code");
  let verifyResponse = await soapSubmitVerificationCode(
    veriCodeInput.value,
    userId
  );
  verifyResponse = await verifyResponse.json();
  console.log(verifyResponse);
  showVerifyCodeInput.value = false;
  router.push({ path: "/signup" });
}

watch(phoneNumberInput, (now, then) => {
  //allow backspaces
  if (then.length > now.length) return;
  if (phoneNumberInput.value.length == 3) {
    phoneNumberInput.value += " ";
  } else if (phoneNumberInput.value.length == 7) {
    phoneNumberInput.value += " ";
  }
});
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
