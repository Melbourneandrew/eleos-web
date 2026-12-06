<template>
  <p class="post-visibility">Posts are public. Text is checked by Cloudflare Workers AI before publication.</p>
  <b-row class="soap-header">
    <b-col class="logo-col">
      <LotusLogo />
    </b-col>
  </b-row>
  <div class="new-post-form">
    <!-- ACTION BUTTONS -->
    <div class="post-actions">
      <!-- ATTACH MEDIA BUTTON !-->
      <form
        enctype="multipart/form-data"
        v-if="!maxFilesReached"
      >
        <label class="attach-media-button">
          <input
            type="file"
            multiple
            class="inputfile"
            @change="previewMedia"
          />
          <PostMediaIcon :size="25"></PostMediaIcon>
        </label>
      </form>
      <b-button
        @click="newPost"
        class="post-button"
        variant="outline-dark"
        :disabled="showLoadingWheel || (!sentimentCheckCleared && (postText.trim() || !mediaPreview.length))"
        >Post</b-button
      >
    </div>
    <!-- SENTIMENT ANALYSIS -->
    <SentimentAnalysis
      :postText="postText"
      @sentimentIsPositive="sentimentCheckCleared = true"
      @sentimentIsNegative="sentimentCheckCleared = false"
      @sentimentUnknown="sentimentCheckCleared = false"
    />
    <!-- POST CONTENT TEXTFIELD !-->
    <b-form-textarea
      class="post-text"
      id="textarea-no-resize"
      placeholder="Enter your positive message"
      rows="5"
      no-resize
      v-model="postText"
      maxlength="300"
    ></b-form-textarea>
    <!-- POST IMAGES PREVIEW !-->
    <PostImages
      v-if="mediaPreview.length != 0"
      :links="mediaPreview"
    ></PostImages>
  </div>
  <!-- ERRORS/LOADING -->
  <p v-if="showMaxFileSizeError" style="color: red">
    File too large. Max 12mb
  </p>
  <div v-if="showLoadingWheel" class="lds-dual-ring"></div>
</template>

<script setup>
import { ref } from "vue";
import { soapNewPost } from "@/interfaces/SoapPostInterface";
import { useStore } from "vuex";
import { useRouter } from "vue-router";
import PostMediaIcon from "@/components/icons/PostMediaIcon.vue";
import PostImages from "@/components/PostImages.vue";
import LotusLogo from "../components/icons/LotusLogo.vue";
import SentimentAnalysis from "../components/SentimentAnalysis.vue";
const store = useStore();
const router = useRouter();

const postText = ref("");
const mediaPreview = ref([]);
var mediaFiles = [];
const maxFilesReached = ref(false);
const showLoadingWheel = ref(false);
const showMaxFileSizeError = ref(false);
const sentimentCheckCleared = ref(false);
async function newPost() {
  if (postText.value == "" && mediaFiles.length == 0) return;
  console.log("Making new post");
  showLoadingWheel.value = true;
  const formData = new FormData();
  //add images to form if any
  if (mediaFiles.length != 0) {
    mediaFiles.forEach((file) =>
      formData.append("images", file)
    );
  }
  //add the post text if any
  formData.append("text", postText.value);
  const newPostResponse = await soapNewPost(
    formData,
    store.state.isWalletUser
  );
  console.log(newPostResponse);
  const posterHandle = newPostResponse.data.user;
  if (newPostResponse.status == 201) {
    router.push({ path: `/u/${posterHandle}` });
  }
}

async function previewMedia(event) {
  const allowedTypes = ["image/jpeg", "image/jpg", "image/png"];
  const files = event.target.files;
  const file = event.target.files[files.length - 1];
  if (files.length > 4) {
    console.log("Too many files");
    return;
  }
  //validate file type and size
  for (let i = 0; i < files.length; i++) {
    if (!allowedTypes.includes(files[i].type)) {
      console.log("Invalid file type");
      return;
    }
  }
  for (let i = 0; i < files.length; i++) {
    if (files[i].size > 12000000) {
      console.log("File too large. Max 12mb");
      showMaxFileSizeError.value = true;
      return;
    }
  }
  var previews = [];
  var uploads = [];
  for (let i = 0; i < files.length; i++) {
    previews.push(URL.createObjectURL(files[i]));
    uploads.push(files[i]);
  }
  mediaPreview.value = previews;
  console.log(mediaPreview.value);
  mediaFiles = uploads;
}
</script>

<style scoped>
.post-actions {
  display: flex;
  flex-direction: row;
  margin-bottom: 5px;
}
.post-text {
  border-radius: 15px;
}
.new-post-form {
  width: 90%;
  margin: auto;
  margin-top: 20px;
  display: flex;
  flex-direction: column;
}
form {
  display: flex;
  width: 100%;
  width: fit-content;
  margin-left: 0;
}
.attach-media-button {
  align-self: center;
  width: fit-content;
  height: fit-content;
  border: 1.5px solid black;
  border-radius: 10px;
  display: inline-block;
  padding: 5px 8px;
  cursor: pointer;
}
.inputfile {
  width: 0.1px;
  height: 0.1px;
  opacity: 0;
  overflow: hidden;
  position: absolute;
  z-index: -1;
}
.post-button {
  width: fit-content;
  margin-left: auto;
  border-radius: 10px;
}

.mint-post-switch {
  display: flex;
  flex-direction: row;
  margin-left: auto;
}
.credit-count {
  margin: auto;
}
.logo-on {
  margin-left: 5px;
}
/* The switch - the box around the slider */
.switch {
  position: relative;
  display: inline-block;
  width: 60px;
  height: 34px;
}

/* Hide default HTML checkbox */
.switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

/* The slider */
.slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #ccc;
  -webkit-transition: 0.4s;
  transition: 0.4s;
}

.slider:before {
  position: absolute;
  content: "";
  height: 26px;
  width: 26px;
  left: 4px;
  bottom: 4px;
  background-color: white;
  -webkit-transition: 0.4s;
  transition: 0.4s;
}

input:checked + .slider {
  background-color: teal;
}

input:focus + .slider {
  box-shadow: 0 0 1px #2196f3;
}

input:checked + .slider:before {
  -webkit-transform: translateX(26px);
  -ms-transform: translateX(26px);
  transform: translateX(26px);
}

/* Rounded sliders */
.slider.round {
  border-radius: 34px;
}

.slider.round:before {
  border-radius: 50%;
}
</style>
