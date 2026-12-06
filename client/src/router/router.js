import { createRouter, createWebHistory } from "vue-router";
import UserView from "../views/UserView.vue";
import TimelineView from "../views/TimelineView.vue";
import PostView from "../views/PostView.vue";
import NewPostView from "../views/NewPostView.vue";
import UserListView from "../views/UserListView.vue";
import ReplyView from "../views/ReplyView.vue";
import {
  soapGetFollowers,
  soapGetFollowing,
} from "../interfaces/SoapUserInterface.js";
const routes = [
 {path:"/notifications",component:()=>import("@/views/NotificationsView.vue")},
  {
    path: "/",
    name: "Home",
    component: TimelineView,
  },
  {
    path: "/timeline",
    name: "Timeline",
    component: TimelineView,
  },
  {
    path: "/login",
    name: "Login",
    component: () =>
      import(
        /* webpackPrefetch: true */ "@/views/auth/LoginView.vue"
      ),
  },
  {
    path: "/signup",
    name: "Signup",
    component: () =>
      import(
        /* webpackPrefetch: true */ "@/views/auth/SignupView.vue"
      ),
  },
  {
    path: "/verify-number",
    name: "verify-number",
    component: () =>
      import(
        /* webpackPrefetch: true */ "@/views/auth/VerifyPhoneView.vue"
      ),
  },
  {
    path: "/pfp",
    name: "NewPfp",
    component: () =>
      import(
        /* webpackPrefetch: true */ "@/views/NewPFPView.vue"
      ),
  },
  {
    path: "/settings",
    name: "Settings",
    component: () =>
      import(
        /* webpackPrefetch: true */ "@/views/SettingsView.vue"
      ),
  },
  {
    path: "/u/:uname",
    name: "User",
    component: UserView,
  },
  {
    path: "/u/:list/followers",
    component: UserListView,
    props: {
      listFetchMethod: soapGetFollowers,
      listTitle: "Followers",
    },
  },
  {
    path: "/u/:list/following",
    component: UserListView,
    props: {
      listFetchMethod: soapGetFollowing,
      listTitle: "Following",
    },
  },
  {
    path: "/post/:postid",
    name: "PostView",
    component: PostView,
  },
  {
    path: "/reply/:postid",
    name: "ReplyView",
    component: ReplyView,
  },
  {
    path: "/new-post",
    name: "NewPostView",
    component: NewPostView,
  },
  {
    path: "/leaving-eleos",
    name: "LeavingEleos",
    component: () => import("@/views/LeavingView.vue"),
  },
  {
    path: "/:catchAll(.*)",
    name: "NotFound",
    component: () =>
      import(
        /* webpackPrefetch: true */ "@/views/PageNotFoundView.vue"
      ),
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes: import.meta.env.VITE_ARCHIVE === "true" ? routes.filter(r=>["/","/timeline","/post/:postid","/u/:uname","/:catchAll(.*)"].includes(r.path)) : routes.map(r=>["/verify-number","/signup"].includes(r.path)?{...r,component:()=>import("@/views/RegistrationStatus.vue")}:r),
});

export default router;
