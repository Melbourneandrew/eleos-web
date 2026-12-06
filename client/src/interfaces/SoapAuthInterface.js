import { Effect } from "effect";
import { login, logout } from "../social-api/account";
import checkError from "./utils/checkError";
const url = `${import.meta.env.VITE_APP_URL}/user`;

export async function soapSubmitPhoneNumber(number) {
  let submitNumberResponse = await fetch(
    `${url}/create-verification-code/`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        phone_number: number,
      }),
    }
  );
  await checkError(submitNumberResponse);
  return submitNumberResponse;
}
export async function soapSubmitVerificationCode(code, userId) {
  let verifyNumberResponse = await fetch(
    `${url}/verify-phone-num/`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        code: code,
        user_id: userId,
      }),
    }
  );
  await checkError(verifyNumberResponse);
  return verifyNumberResponse;
}
export async function soapLogin(username, password) {
  const response = await Effect.runPromise(login(url, username, password));
  await checkError(response);
  return response;
}
export async function soapLogout() {
  const response = await Effect.runPromise(logout(url));
  await checkError(response);
  return response;
}
export async function soapSignup(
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