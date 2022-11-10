<template>
<div class="list-title">{{props.listTitle}}</div>
  <ul>
    <li v-for="(user, index) in userList" :key="index" class="user-list">
      <div class="user-list-item">
        <div class="user-pfp">
          <div class="image-cropper">
            <img
              :src="user.pfp"
              class="horizontal center"
            />
          </div>
        </div>
        <div class="user-name">user.name</div>
      </div>
    </li>
  </ul>
</template>

<script setup>
import {ref, defineProps, onMounted} from "vue"
import { useRouter, useRoute } from "vue-router";

const route = useRoute();
//either the user display name or post id will be in the 'list' route
//paramater
const props = defineProps({
    listTitle: String,
    listFetchMethod: Object
})
const userList = ref([])

onMounted(async ()=>{
    const response = await props.listFetchMethod(route.params.list);
    userList.value = response.userList;
})
</script>

<style scoped>
.user-list {
  width: 100%;
  height: fit-content;
}
.user-list-item {
  display: flex;
  flex-direction: row;
  width: 100%;
}



.image-cropper {
  width: 55px;
  height: 80px;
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