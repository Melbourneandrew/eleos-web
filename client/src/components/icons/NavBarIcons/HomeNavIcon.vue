<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    :width="props.size"
    :height="props.size"
    fill="black"
    class="bi bi-house"
    viewBox="242.5 256.86 15.001 13.793"
  >
    <path
      fill-rule="evenodd"
      d="M 2 13.5 L 2 7 L 3 7 L 3 13.5 C 3 13.776 3.224 14 3.5 14 L 12.5 14 C 12.776 14 13 13.776 13 13.5 L 13 7 L 14 7 L 14 13.5 C 14 14.328 13.328 15 12.5 15 L 3.5 15 C 2.672 15 2 14.328 2 13.5 Z M 11 4 L 13 6 L 11 4 Z"
      transform="matrix(1, 0, 0, 1, 242.000153, 255.65239)"
    />
    <path
      fill-rule="evenodd"
      d="M7.293 1.5a1 1 0 0 1 1.414 0l6.647 6.646a.5.5 0 0 1-.708.708L8 2.207 1.354 8.854a.5.5 0 1 1-.708-.708L7.293 1.5z"
      transform="matrix(1, 0, 0, 1, 242.000153, 255.65239)"
    />
  </svg>
</template>

<script setup>
import { defineProps } from "vue";
const props = defineProps({
  size: Number,
  color: {
    type: String,
    default: "black",
  },
});
</script>

<style></style>
