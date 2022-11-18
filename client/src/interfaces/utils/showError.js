import store from "../../store/store";

export default async function showError(errText) {
  store.state.errorMsg = errText;
  setTimeout(() => (store.state.errorMsg = false), 5000);
  return;
}
