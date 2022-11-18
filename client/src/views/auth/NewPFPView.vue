<template>
  <b-row class="soap-header">
    <b-col class="logo-col">
      <LotusLogo />
    </b-col>
  </b-row>
  <h3 class="mb-5 mt-3">Upload a new Profile Picture</h3>
  <p v-if="fileTooLarge" style="color: red">
    File is too large. Max 12mb
  </p>
  <p v-if="fileWrongType" style="color: red">
    File is not an image. JPEG, JPG, PNG allowed
  </p>
  <form enctype="multipart/form-data">
    <label>
      <input
        type="file"
        class="inputfile"
        @change="previewMedia"
      />
    </label>
  </form>
  <p v-if="showFileTooLargeError" style="color: red">
    File is too large. Max 12mb
  </p>
  <div class="pfp-preview" v-if="fileSelected">
    <p>Preview:</p>
    <div class="image-cropper">
      <img
        :src="pfpPreview"
        class="horizontal center"
        @click="routeToUserView"
      />
    </div>
  </div>
  <b-button
    @click.once="submitPFP"
    v-if="fileSelected && !showLoadingWheel"
    variant="outline-dark mt-4"
    >Confirm</b-button
  >
  <Loader v-if="showLoadingWheel"></Loader>
  <p v-if="uploadError">Error occured during upload. Try again shortly</p>
</template>

<script setup>
import { ref } from "vue";
import { useStore } from "vuex";
import { useRouter } from "vue-router";
import { soapNewPFP } from "@/interfaces/SoapWeb2Interface.js";
import LotusLogo from "../../components/icons/LotusLogo.vue";
import Loader from "../../components/Loader.vue";

const router = useRouter();
const store = useStore();

var pfpFile;
const showFileTooLargeError = ref(false);
const showLoadingWheel = ref(false);
const fileSelected = ref(false);
const fileTooLarge = ref(false);
const fileWrongType = ref(false);
const pfpPreview = ref();
const uploadError = ref(false);
function previewMedia(event) {
  const allowedTypes = ["image/jpeg", "image/jpg", "image/png"];
  const file = event.target.files[0];
  if (!allowedTypes.includes(file.type)) {
    console.log("Invalid file type");
    return;
  }
  if (file.size > 12000000) {
    console.log("File too large. Max 12mb");
    showFileTooLargeError.value = true;
    return;
  }
  pfpPreview.value = URL.createObjectURL(file);
  fileSelected.value = true;
  pfpFile = file;
}
async function submitPFP() {
  showLoadingWheel.value = true;
  const formData = new FormData();
  formData.append("pfp", pfpFile);
  const authToken = store.state.token;
  const pfpResponse = await soapNewPFP(formData, authToken);
  if (pfpResponse.status == 200) {
    console.log("Pfp uploaded successfully");
    router.push({ path: "/timeline" });
    return;
  }else{
    uploadError.value = true;
  }
  showLoadingWheel.value = false;
}
</script>

<style>
form {
  width: fit-content;
  margin: auto;
}
.pfp-preview {
  width: fit-content;
  margin: auto;
  margin-top: 25px;
}
.image-cropper {
  width: 150px;
  height: 253px;
  position: relative;
  overflow: hidden;
  border-radius: 50%/30%;
  /* border: 2px solid #f00; */
}
/* Common img styles in web dev environments */
img {
  height: auto;
  max-width: 100%;
}
/* Center image inside of parent */
img.center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}
/* For horizontal rectangles */
img.horizontal {
  height: 100%;
  width: auto;
  max-width: 9999px; /* max-content fall back */
  max-width: max-content;
}
</style>
