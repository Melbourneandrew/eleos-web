import { createApp } from "vue";
import BootstrapVue3 from "bootstrap-vue-3";
import "bootstrap/dist/css/bootstrap.css";
import "bootstrap-vue-3/dist/bootstrap-vue-3.css";
import CommentIcon from "@/components/icons/CommentIcon.vue";
import PostImages from "@/components/PostImages.vue";
import GemIcon from "@/components/icons/GemIcon.vue";
import ReplyArrowIcon from "@/components/icons/ReplyArrowIcon.vue";
import App from "@/App.vue";
import router from "@/router/router.js";
import store from "@/store/store.js";
import vClickOutside from "click-outside-vue3"


import { globalCookiesConfig } from "vue3-cookies";

globalCookiesConfig({
  expireTimes: "30d",
  path: "/",
  domain: "",
  secure: true,
  sameSite: "None",
});

let app = createApp(App)
  .use(store)
  .use(router)
  .use(BootstrapVue3)
  .use(vClickOutside)
  .component("CommentIcon", CommentIcon)
  .component("GemIcon", GemIcon)
  .component("ReplyArrowIcon", ReplyArrowIcon)
  .component("PostImages", PostImages)
  .mount("#app");
