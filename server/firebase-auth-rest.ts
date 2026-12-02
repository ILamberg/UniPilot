import {verifyFirebaseAccount,verifyFirebaseIdToken} from './firebase-token';

export type FirebaseConfig={projectId:string;apiKey:string};
export function configuredFirebase(env:{FIREBASE_PROJECT_ID?:string;FIREBASE_API_KEY?:string}):FirebaseConfig|null{
  return env.FIREBASE_PROJECT_ID&&env.FIREBASE_API_KEY?{projectId:env.FIREBASE_PROJECT_ID,apiKey:env.FIREBASE_API_KEY}:null;
}
const identityUrl=(key:string,action:string)=>`https://identitytoolkit.googleapis.com/v1/accounts:${action}?key=${encodeURIComponent(key)}`;
async function request(url:string,payload:Record<string,unknown>){
  const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
  if(!response.ok)throw new Error('Firebase Authentication rejected the request');
  return response.json() as Promise<any>;
}
export async function firebaseSignUp(config:FirebaseConfig,email:string,password:string){
  return request(identityUrl(config.apiKey,'signUp'),{email,password,returnSecureToken:true}) as Promise<{idToken:string;refreshToken:string;localId:string}>;
}
export async function firebaseSignIn(config:FirebaseConfig,email:string,password:string){
  return request(identityUrl(config.apiKey,'signInWithPassword'),{email,password,returnSecureToken:true}) as Promise<{idToken:string;refreshToken:string;localId:string}>;
}
export async function firebaseSignInWithGoogle(config:FirebaseConfig,googleIdToken:string,requestUri:string){
  const postBody=new URLSearchParams({id_token:googleIdToken,providerId:'google.com'}).toString();
  return request(identityUrl(config.apiKey,'signInWithIdp'),{postBody,requestUri,returnSecureToken:true}) as Promise<{idToken:string;refreshToken:string;localId:string}>;
}
export async function firebaseSendVerification(config:FirebaseConfig,idToken:string){
  await request(identityUrl(config.apiKey,'sendOobCode'),{requestType:'VERIFY_EMAIL',idToken});
}
export async function firebaseSendReset(config:FirebaseConfig,email:string){
  const response=await fetch(identityUrl(config.apiKey,'sendOobCode'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({requestType:'PASSWORD_RESET',email})});
  if(response.ok)return;
  const error=await response.json().catch(()=>({})) as {error?:{message?:string}};
  if(error.error?.message==='EMAIL_NOT_FOUND')return; // Do not enumerate accounts.
  throw new Error('Firebase password recovery is unavailable');
}
export async function firebaseRefresh(config:FirebaseConfig,refreshToken:string){
  const response=await fetch(`https://securetoken.googleapis.com/v1/token?key=${encodeURIComponent(config.apiKey)}`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:refreshToken})});
  if(!response.ok)throw new Error('Firebase session expired');
  return response.json() as Promise<{id_token:string;refresh_token:string;user_id:string}>;
}
export async function firebaseIdentity(config:FirebaseConfig,idToken:string,requireVerified=false){
  const claims=await verifyFirebaseIdToken(idToken,config.projectId);
  return verifyFirebaseAccount(idToken,config.apiKey,claims,fetch,requireVerified);
}
export function refreshCookie(refreshToken:string,req:Request){
  if(!refreshToken||refreshToken.length>4096||/[;\s]/.test(refreshToken))throw new Error('Invalid Firebase refresh token');
  return `unipilot_firebase_refresh=${refreshToken}; Path=/; HttpOnly; SameSite=Strict; Max-Age=2592000${new URL(req.url).protocol==='https:'?'; Secure':''}`;
}
export function clearRefreshCookie(req:Request){return `unipilot_firebase_refresh=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${new URL(req.url).protocol==='https:'?'; Secure':''}`}
