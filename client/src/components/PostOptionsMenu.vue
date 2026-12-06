<template>
  <div
    class="options-menu-background"
    @click.stop="emit('close')"
  ></div>
  <div class="options-menu">
    <Loader v-if="showLoader" />
    <ConfirmedIcon v-if="showConfirm" :size="40" />
    <div
      class="option"
      style="color: red"
      v-if="
        props.postBelongsToClient && !showLoader && !showConfirm
      "
      @click.stop="deletePost"
    >
      <TrashIcon
        class="option-icon"
        :size="18"
        color="red"
      />Delete
    </div>
    <div
      class="option"
      @click.stop="sharePost"
      v-if="!showLoader && !showConfirm"
    >
      <ShareIcon class="option-icon" :size="18" />

      <span class="label" v-if="!showLinkCopied">Share</span>
      <span class="label" v-else>Link Copied!</span>
    </div>
    <div
      class="option"
      @click.stop="reportPost"
      v-if="!showLoader && !showConfirm"
    >
      <FlagIcon class="option-icon" :size="18" />
      Report
    </div>
  </div>
</template>

<script setup>
import Loader from "./Loader.vue";
import ConfirmedIcon from "./icons/ConfirmedIcon.vue";
import TrashIcon from "./icons/TrashIcon.vue";
import ShareIcon from "./icons/ShareIcon.vue";
import FlagIcon from "./icons/FlagIcon.vue";
import { ref } from "vue";
import { soapDeletePost } from "@/interfaces/SoapPostInterface.js";
import { useRouter } from "vue-router";

const emit = defineEmits(["close"]);
const props = defineProps({
  post: Object,
  postBelongsToClient: {
    type: Boolean,
    default: false,
  },
});
const router = useRouter();

const showLoader = ref(false);
const showConfirm = ref(false);
const showLinkCopied = ref(false);
async function deletePost() {
  console.log("Deleting post...");
  showLoader.value = true;
  let deleteRes = await soapDeletePost(props.post._id);
  console.log(deleteRes);
  router.go();
}
async function sharePost() {
  const postURL = `${window.location.origin}/post/${props.post._id}`;
  if (navigator.share == null) {
    console.log("navigator.share not available");
    navigator.clipboard.writeText(postURL);
    showLinkCopied.value = true;
    setTimeout(() => {
      showLinkCopied.value = false;
      emit("close");
    }, 1000);
  } else {
    console.log("navigator.share available");
    navigator.share({
      url: postURL,
    });
    emit("close");
  }
}
async function reportPost() {
  console.log("Reporting post...");
  showLoader.value = true;
  setTimeout(() => {
    showLoader.value = false;
    showConfirm.value = true;
    setTimeout(() => {
      showConfirm.value = false;
      emit("close");
    }, 1000);
  }, 1000);
}
</script>
<style scoped>
.options-menu-background {
  position: fixed;
  z-index: 101;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
}
.options-menu {
  z-index: 102;
  display: flex;
  flex-direction: column;
  background-color: white;
  padding-block: 3px;
  padding-inline: 7px;
  border-width: 1px;
  border-style: solid;
  border-color: black;
  border-radius: 15px;
  position: absolute;
  right: 60px;
  min-width: 102px;
  min-height: 76px;
  justify-content: center;
  align-items: center;
}
.option-icon {
  margin-right: 8px;
}
.option {
  padding-block: 5px;
  padding-inline: 5px;
  align-items: center;
  align-self: flex-start;
  width: 100%;
  cursor: pointer;
  display: flex;
  text-align: left;
}
.option:hover {
  background-color: rgba(128, 128, 128, 0.46);
  border-radius: 10px;
}
</style>
