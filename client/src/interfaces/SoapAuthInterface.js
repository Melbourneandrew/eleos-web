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

export async function soapLogout() {
  console.log("logging out...");
  let logoutResponse = await fetch(`${url}/logout/`, {
    method: "GET",
    credentials: "include",
  });
  await checkError(logoutResponse);
  return logoutResponse;
}
