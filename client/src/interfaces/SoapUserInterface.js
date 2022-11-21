import axios from "axios";
import checkError from "./utils/checkError";

const url = `${import.meta.env.VITE_APP_URL}/user`;

export async function soapGetProfile(
  handle,
  batches=1,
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
  console.log(userProfileResponse)
  await checkError(userProfileResponse)
  return userProfileResponse;
}
export async function soapNewPFP(formData) {
  const pfpResponse = await axios({
    method: "post",
    url: `${url}/new-pfp/`,
    data: formData,
    withCredentials: true,
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return pfpResponse;
}
export async function soapFollowUser(userId) {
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
  await checkError(followUserResponse)
  return followUserResponse;
}
export async function soapUnfollowUser(userId) {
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
  await checkError(unfollowUserResponse)
  return unfollowUserResponse;
}
export async function soapGetFollowers(displayName) {
  return await fetch(`${url}/followers/${displayName}`);
}
export async function soapGetFollowing(displayName) {
  return await fetch(`${url}/following/${displayName}`);
}


