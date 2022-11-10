import axios from "axios";
import checkError from "./utils/checkError";

const url = `${import.meta.env.VITE_APP_URL}/post`;

export async function soapLikePost(postID) {
  let likePostResponse = await fetch(`${url}/like/${postID}`, {
    method: "POST",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
  });
  checkError(likePostResponse);
  return likePostResponse;
}
export async function soapUnlikePost(postID) {
  let unlikePostResponse = await fetch(
    `${url}/unlike/${postID}`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    }
  );
  checkError(unlikePostResponse);
  return unlikePostResponse;
}
export async function fetchOnePost(authToken, id) {
  let fetchPostResponse = await fetch(`${url}/one/${id}`, {
    method: "GET",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
  });
  checkError(fetchPostResponse);
  fetchPostResponse = await fetchPostResponse.json();
  return fetchPostResponse;
}
export async function replyPost(formData) {
  const replyPostResponse = await axios({
    method: "post",
    url: `${url}/reply`,
    data: formData,
    withCredentials: true,
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return replyPostResponse;
}
export async function sendNewPost(formData) {
  const newPostResponse = await axios({
    method: "post",
    url: `${url}/new`,
    data: formData,
    withCredentials: true,
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return newPostResponse;
}
export async function soapDeletePost(postID){
  const deletePostResponse = await fetch(
    `${url}/delete-post`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({postID: postID})
    }
  )
  checkError(deletePostResponse);
  return deletePostResponse;
}
export async function fetchClientTimeline(batches) {
  const fetchTimelineResponse = await fetch(
    `${url}/timeline/${batches}`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    }
  );
  checkError(fetchTimelineResponse);
  const timeline = await fetchTimelineResponse.json();
  return timeline;
}
