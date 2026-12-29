// Ask the device's own password manager. Chrome can open it by itself; elsewhere the
// autocomplete names on the boxes make the phone offer it when the box is tapped.
const can=()=>isSecureContext&&'PasswordCredential' in globalThis&&!!navigator.credentials;
export async function askManager(){
 if(!can())return null;
 try{const c=await navigator.credentials.get({password:true,mediation:'optional'});return c?.password?{id:c.id,password:c.password}:null}catch{return null}
}
export async function offerSave(id,password,name=id){
 if(!can())return;try{await navigator.credentials.store(new PasswordCredential({id,password,name}))}catch{}
}
