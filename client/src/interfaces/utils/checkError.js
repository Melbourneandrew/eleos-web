import store from "../../store/store.js";
export default async function checkError(response) {
 if(response.ok || response.status>=200&&response.status<300)return;
 try{const data=await response.clone().json();store.state.errorMsg=data.m||data.error||"Request failed"}catch{store.state.errorMsg="Request failed"}
 setTimeout(()=>store.state.errorMsg=false,5000);
}
