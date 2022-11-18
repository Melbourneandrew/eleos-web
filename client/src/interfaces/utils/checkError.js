import store from "../../store/store.js";
import showError from "./showError.js";
export default async function checkError(response) {
  if (response.status != 200) {
    let err = await response.json();

    if (err.e == undefined) showError(err.error);
    else showError(err.e);

    setTimeout(() => (store.state.errorMsg = false), 5000);
  }
}
