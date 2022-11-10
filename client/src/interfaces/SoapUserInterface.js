import axios from "axios";
import checkError from "./utils/checkError";

const url = `${import.meta.env.VITE_APP_URL}/user`;
export async function signupUser(
  displayName,
  username,
  password
) {
  let createUserResponse = await fetch(`${url}/signup/`, {
    method: "POST",
    credentials: 'include',
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      displayName: displayName,
      username: username,
      password: password,
    }),
  });
  await checkError(createUserResponse);
  return createUserResponse;
}
export async function clientLogin(username, password) {
  let loginResponse = await fetch(
    `${url}/request-token/`,
    {
      method: "POST",
      credentials: 'include',
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: username,
        password: password,
      }),
    }
  );
  checkError(loginResponse);
  return loginResponse;
}
export async function getUserProfile(
  handle,
  batches,
) {
  let userProfileResponse = await fetch(
    `${url}/profile/${handle}/${batches}`,
    {
      method: "GET",
      credentials: 'include',
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    }
  );
  return userProfileResponse;
}
export async function newPFP(formData) {
  const pfpResponse = await axios({
    method: "post",
    url: `${url}/new-pfp/`,
    data: formData,
    withCredentials: true,
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  await checkError(pfpResponse);
  return pfpResponse;
}
export async function followUser(userId, authToken) {
  let followUserResponse = await fetch(
    `${url}/follow/${userId}`,
    {
      method: "POST",
      credentials: 'include',
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    }
  );
  return followUserResponse;
}
export async function unfollowUser(userId, authToken) {
  let unfollowUserResponse = await fetch(
    `${url}/unfollow/${userId}`,
    {
      method: "POST",
      credentials: 'include',
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    }
  );
  return unfollowUserResponse;
}
export async function getFollowers(displayName) {
  return await fetch(`${url}/followers/${displayName}`);
}
export async function getFollowing(displayName) {
  return await fetch(`${url}/following/${displayName}`);
}


