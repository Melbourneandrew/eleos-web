import store from "../../store/store.js"
export default async function checkError(response){
    if(response.status != 200){
        let err = await response.json();
        console.log(err.e)
        console.log(err)
        if(err.e == undefined)
            store.state.errorMsg = err.error
        else
            store.state.errorMsg = err.e;
        setTimeout(() => store.state.errorMsg=false, 5000)
    }
}