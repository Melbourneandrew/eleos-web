import * as SoapPostInterface from "./SoapPostInterface";
import * as SoapUserInterface from "./SoapUserInterface";

export async function soapGetProfile(handle, batches = 1) {
  return await SoapUserInterface.getUserProfile(
    handle,
    batches
  );
}
export async function soapGetFollowers(displayName) {
  return await SoapUserInterface.getFollowers(displayName);
}
export async function soapGetFollowing(displayName) {
  return await SoapUserInterface.getFollowing(displayName);
}
export async function soapRegularLogin(username, password) {
  return SoapUserInterface.clientLogin(username, password);
}
export async function soapRegularSignup(
  displayName,
  username,
  password
) {
  return await SoapUserInterface.signupUser(
    displayName,
    username,
    password
  );
}
export async function soapNewPost(postForm) {
  return await SoapPostInterface.sendNewPost(postForm);
}
export async function soapReplyPost(formData) {
  return SoapPostInterface.replyPost(formData);
}
export async function soapGetTimeline(
  token,
  isWalletUser,
  batches = 1
) {
  return await SoapPostInterface.fetchClientTimeline(
    batches,
    token
  );
}
export async function soapFollowUser(userId) {
  return await SoapUserInterface.followUser(userId);
}
export async function soapUnfollowUser(userId) {
  return await SoapUserInterface.unfollowUser(userId);
}
export async function soapGetPost(id, token) {
  return await SoapPostInterface.fetchOnePost(token, id);
}
export async function soapNewPFP(formData, authToken) {
  return await SoapUserInterface.newPFP(formData, authToken);
}
