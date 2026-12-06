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
export async function soapLogout() {
  console.log("logging out...");
  let logoutResponse = await fetch(`${url}/logout/`, {
    method: "POST",
    credentials: "include",
  });
  await checkError(logoutResponse);
  return logoutResponse;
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