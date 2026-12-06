import { Effect } from "effect";
import store from "../../store/store.js";
import { errorMessage } from "../../social-api/http";

export default async function checkError(response) {
  const message = await Effect.runPromise(errorMessage(response));
  if (message === undefined) return;
  store.state.errorMsg = message;
  setTimeout(() => { store.state.errorMsg = false; }, 5000);
}
