// Firebase's web configuration is public. The backend owns account roles and sessions.
export const firebaseWebConfig={
  apiKey:'AIzaSyBctYvRjt1nAfqsBhzJGvERkAucA4acJKQ',
  authDomain:'unipilot-511212.firebaseapp.com',
  projectId:'unipilot-511212',
  storageBucket:'unipilot-511212.firebasestorage.app',
  messagingSenderId:'1031571231248',
  appId:'1:1031571231248:web:833eb8205335550836f095',
};

let client:Promise<{auth:import('firebase/auth').Auth;db:import('firebase/firestore').Firestore}>|undefined;

export function getFirebaseClient(){
  if(typeof window==='undefined')throw new Error('Firebase client is available in the browser only.');
  client??=Promise.all([import('firebase/app'),import('firebase/auth'),import('firebase/firestore')]).then(([appSdk,authSdk,storeSdk])=>{
    const app=appSdk.getApps().length?appSdk.getApp():appSdk.initializeApp(firebaseWebConfig);
    return {auth:authSdk.getAuth(app),db:storeSdk.getFirestore(app)};
  });
  return client;
}

export async function syncFirebaseEmailSession(email:string,password:string){
  const [{auth},authSdk]=await Promise.all([getFirebaseClient(),import('firebase/auth')]);
  await authSdk.signInWithEmailAndPassword(auth,email,password);
}

export async function getGoogleIdentity(){
  const [{auth},authSdk]=await Promise.all([getFirebaseClient(),import('firebase/auth')]);
  const provider=new authSdk.GoogleAuthProvider();
  provider.setCustomParameters({prompt:'select_account'});
  const result=await authSdk.signInWithPopup(auth,provider);
  const token=authSdk.GoogleAuthProvider.credentialFromResult(result)?.idToken;
  if(!token)throw new Error('Google did not return an identity token. Please try again.');
  return {googleIdToken:token,email:result.user.email||'',name:result.user.displayName||''};
}

export async function clearFirebaseClientSession(){
  if(!client)return;
  const [{auth},authSdk]=await Promise.all([client,import('firebase/auth')]);
  if(auth.currentUser)await authSdk.signOut(auth);
}
