<template>
  <!-- One Image Grid!-->
  <div class="mt-1" v-if="props.links?.length == 1">
    <div class="one-image">
      <img
        :class="imageOrientations[0]"
        :src="props.links[0]"
        @click="openModal(props.links[0])"
      />
    </div>
  </div>

  <!-- Two Image Grid!-->
  <div class="mt-1" v-if="props.links?.length == 2">
    <b-row class="m-0">
      <b-col class="p-0">
        <div class="two-image">
          <img
            :class="imageOrientations[0]"
            :src="props.links[0]"
            @click="openModal(props.links[0])"
          />
        </div>
      </b-col>
      <b-col class="p-0">
        <div class="two-image">
          <img
            :class="imageOrientations[1]"
            :src="props.links[1]"
            @click="openModal(props.links[1])"
          />
        </div>
      </b-col>
    </b-row>
  </div>

  <!-- Three Image Grid!-->
  <div class="mt-1" v-if="props.links?.length == 3">
    <b-row class="m-0">
      <b-col class="p-0">
        <div class="three-image">
          <img
            :class="imageOrientations[0]"
            :src="props.links[0]"
            @click="openModal(props.links[0])"
          />
        </div>
      </b-col>
      <b-col class="p-0">
        <div class="three-image">
          <img
            :class="imageOrientations[1]"
            :src="props.links[1]"
            @click="openModal(props.links[1])"
          />
        </div>
      </b-col>
      <b-col class="p-0">
        <div class="three-image">
          <img
            :class="imageOrientations[2]"
            :src="props.links[2]"
            @click="openModal(props.links[2])"
          />
        </div>
      </b-col>
    </b-row>
  </div>

  <!-- Four Image Grid!-->
  <div class="mt-1" v-if="props.links?.length == 4">
    <b-row class="m-0">
      <b-col class="p-0">
        <div class="two-image">
          <img
            :class="imageOrientations[0]"
            :src="props.links[0]"
            @click="openModal(props.links[0])"
          />
        </div>
      </b-col>
      <b-col class="p-0">
        <div class="two-image">
          <img
            :class="imageOrientations[1]"
            :src="props.links[1]"
            @click="openModal(props.links[1])"
          />
        </div>
      </b-col>
    </b-row>
    <b-row class="m-0 mt-2">
      <b-col class="p-0">
        <div class="two-image">
          <img
            :class="imageOrientations[2]"
            :src="props.links[2]"
            @click="openModal(props.links[2])"
          />
        </div>
      </b-col>
      <b-col class="p-0">
        <div class="two-image">
          <img
            :class="imageOrientations[3]"
            :src="props.links[3]"
            @click="openModal(props.links[3])"
          />
        </div>
      </b-col>
    </b-row>
  </div>

  <!-- The Modal -->
  <div :style="{ display: imageModalDisplay }" class="modal">
    <!-- Modal content -->
    <div class="modal-content">
      <span @click="closeModal" class="close">&times;</span>
      <img class="modal-image" :src="selectedImage" />
    </div>
    /
  </div>
</template>

<script setup>
import { defineProps, ref, onMounted } from "vue";
const props = defineProps({
  links: Array,
});
const imageModalDisplay = ref(false);
const selectedImage = ref("");
const imagesLoadedCount = ref(0);
const imageOrientations = ref([]);
onMounted(() => {
  for (let i = 0; i < props.links?.length; i++) {
    var image = new Image();
    image.onload = function () {
      //landscape pictures
      if (this.width > this.height) imageOrientations.value[i] = "landscape";
      //portrait pictures
      if (this.height >= this.width) imageOrientations.value[i] = "portrait";
    };
    image.src = props.links[i];
  }
});
function openModal(link) {
  selectedImage.value = link;
  imageModalDisplay.value = "block";
}
function closeModal() {
  imageModalDisplay.value = "none";
  selectedImage.value = "";
}
</script>

<style scoped>
.landscape {
  height: inherit;
  width: inherit;
  object-fit: scale-down;
}
.portrait {
  height: auto;
  width: inherit;
}
.one-image {
  width: 350px;
  max-height: 350px;
  position: relative;
  overflow: hidden;
  margin: auto;
}

.two-image {
  width: 170px;
  height: 170px;
  overflow: hidden;
  margin: auto;
}
.three-image {
  width: 116px;
  height: 116px;
  position: relative;
  overflow: hidden;
  margin: auto;
}
/* The Modal (background) */
.modal {
  position: fixed; /* Stay in place */
  z-index: 102; /* Sit on top */
  left: 0;
  top: 0;
  width: 100vw; /* Full width */
  height: 100vh; /* Full height */
  overflow: auto; /* Enable scroll if needed */
  background-color: rgb(0, 0, 0); /* Fallback color */
  background-color: rgba(0, 0, 0, 0.4); /* Black w/ opacity */
}

/* Modal Content/Box */
.modal-content {
  background-color: #fefefe;
  margin: 10% auto; /* 15% from the top and centered */
  padding: 10px;
  padding-top: 0;
  border: 1px solid #888;
  width: 90%; /* Could be more or less, depending on screen size */
  height: fit-content;
}
.modal-image {
  max-width: 100%;
  max-height: 100vh;
  margin: auto;
}
/* The Close Button */
.close {
  color: #aaa;
  float: right;
  font-size: 28px;
  font-weight: bold;
  text-align: right;
  height: 40px;
}

.close:hover,
.close:focus {
  color: black;
  text-decoration: none;
  cursor: pointer;
}

@media screen and (min-width: 860px) {
  .two-image {
    width: 410px;
    height: 410px;
  }

  .three-image {
    width: 270px;
    height: 270px;
  }
}
</style>