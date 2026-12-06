<template>
  <b-row class="soap-header"
    ><b-col class="logo-col"><LotusLogo /></b-col
  ></b-row>
  <main class="mt-5 px-3 mx-auto" style="max-width: 36rem">
    <router-link to="/settings">Back to settings</router-link>
    <h1>My notifications</h1>
    <p v-if="message">{{ message }}</p>
    <ul>
      <li v-for="n in notifications" :key="n.id">
        <span>{{ n.content }}</span>
        <router-link v-if="n.post" :to="'/post/' + n.post">View post</router-link>
      </li>
    </ul>
  </main>
</template>
<script setup>
import LotusLogo from '../components/icons/LotusLogo.vue';
import { useNotifications } from '../social-api/useNotifications';
const { message, notifications } = useNotifications();
</script>
