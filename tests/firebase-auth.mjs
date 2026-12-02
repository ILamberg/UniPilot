import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {generateKeyPairSync,sign} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import worker from '../dist/server/index.js';

const sqlite=new DatabaseSync(':memory:');sqlite.exec('PRAGMA foreign_keys=ON');
for(const name of (await fs.readdir('drizzle')).filter(n=>n.endsWith('.sql')).sort())sqlite.exec(await fs.readFile(`drizzle/${name}`,'utf8'));
function stmt(sql,args=[]){return {bind(...values){return stmt(sql,values)},async first(){return sqlite.prepare(sql).get(...args)||null},async all(){return {results:sqlite.prepare(sql).all(...args)}},async run(){return {success:true,meta:sqlite.prepare(sql).run(...args)}}}}
const DB={prepare:sql=>stmt(sql),async batch(statements){sqlite.exec('BEGIN');try{const out=[];for(const s of statements)out.push(await s.run());sqlite.exec('COMMIT');return out}catch(e){sqlite.exec('ROLLBACK');throw e}}};
const env={DB,BUCKET:{},APP_MODE:'production',FIREBASE_PROJECT_ID:'unipilot-511212',FIREBASE_API_KEY:'AIzaSyTEST_PUBLIC_FIREBASE_WEB_KEY_12345'};
const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048});
const len=n=>n<128?Buffer.from([n]):n<256?Buffer.from([0x81,n]):Buffer.from([0x82,n>>8,n&255]);
const tag=(t,b)=>Buffer.concat([Buffer.from([t]),len(b.length),b]);const seq=(...a)=>tag(0x30,Buffer.concat(a));
const cert=seq(seq(tag(2,Buffer.from([1])),seq(),seq(),seq(),seq(),publicKey.export({type:'spki',format:'der'})),seq(),tag(3,Buffer.from([0])));
const pem=`-----BEGIN CERTIFICATE-----\n${cert.toString('base64')}\n-----END CERTIFICATE-----`;
let uid='firebase-test-student',email='firebase.student@example.com';const now=Math.floor(Date.now()/1000);
let emailVerified=false,disabled=false,validSince=now-100,verificationSent=false;
const jwt=()=>{const header=Buffer.from(JSON.stringify({alg:'RS256',typ:'JWT',kid:'testKey'})).toString('base64url');const claims=Buffer.from(JSON.stringify({aud:env.FIREBASE_PROJECT_ID,iss:`https://securetoken.google.com/${env.FIREBASE_PROJECT_ID}`,sub:uid,user_id:uid,email,email_verified:emailVerified,auth_time:now-30,iat:now-30,exp:now+3600})).toString('base64url');const body=`${header}.${claims}`;return `${body}.${sign('RSA-SHA256',Buffer.from(body),privateKey).toString('base64url')}`};
const originalFetch=globalThis.fetch;
globalThis.fetch=async(input,init)=>{const url=String(input);if(url.includes('/metadata/x509/'))return Response.json({testKey:pem});if(url.includes('accounts:signUp'))return Response.json({idToken:jwt(),refreshToken:'test-refresh',localId:uid});if(url.includes('accounts:sendOobCode')){verificationSent=true;return Response.json({email})}if(url.includes('accounts:signInWithPassword'))return Response.json({idToken:jwt(),refreshToken:'test-refresh',localId:uid});if(url.includes('accounts:signInWithIdp')){const body=JSON.parse(init.body);assert.equal(new URLSearchParams(body.postBody).get('providerId'),'google.com');return Response.json({idToken:jwt(),refreshToken:'test-refresh',localId:uid,displayName:'Google Student'})}if(url.includes('securetoken.googleapis.com'))return Response.json({id_token:jwt(),refresh_token:'test-refresh',user_id:uid});if(url.includes('accounts:lookup'))return Response.json({users:[{localId:uid,email,emailVerified,disabled,validSince:String(validSince)}]});throw Error(`Unexpected Firebase URL: ${url}`)};
let cookie='';
async function call(action,body,status=200){const r=await worker.fetch(new Request(`https://unipilot.example/api/${action}`,{method:body===undefined?'GET':'POST',headers:{cookie,'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)})}),env);const data=await r.json();assert.equal(r.status,status,`${action}: ${JSON.stringify(data)}`);if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];return data}
try{
  await call('state',undefined,401);
  await call('signup',{name:'Firebase Student',email,password:'LongPassword123!',role:'student',universityId:'aub'},201);
  assert(verificationSent);assert.equal(sqlite.prepare('SELECT firebaseUid FROM users WHERE email=?').get(email).firebaseUid,uid);
  await call('login',{email,password:'LongPassword123!'});assert(cookie.startsWith('unipilot_firebase_refresh='));
  assert.equal((await call('account-status')).emailVerified,false);await call('state',undefined,403);
  verificationSent=false;await call('resend-verification',{});assert(verificationSent);
  emailVerified=true;assert.equal((await call('account-status')).accountStatus,'active');await call('resend-verification',{},400);assert.equal((await call('state')).user.email,email);
  assert.equal((await call('health')).payments,'unavailable');await call('checkout',{product:'student-premium',cycle:'monthly',idempotencyKey:crypto.randomUUID(),confirmMock:true},503);
  validSince=now;await call('state',undefined,401);validSince=now-100;
  disabled=true;await call('state',undefined,401);disabled=false;
  await call('logout',{});await call('state',undefined,401);
  await call('google-login',{googleIdToken:'x'.repeat(100)});assert.equal((await call('state')).user.email,email);
  await call('logout',{});
  uid='firebase-google-student';email='google.student@example.com';
  assert.equal((await call('google-login',{googleIdToken:'x'.repeat(100)})).registrationRequired,true);
  await call('google-login',{googleIdToken:'x'.repeat(100),registration:{name:'Google Student',role:'student'}},201);
  const googleState=await call('state');assert.equal(googleState.user.email,email);assert.equal(googleState.user.accountStatus,'active');assert.equal(googleState.profile.universityId,null);
  console.log('PASS: Firebase email signup, learner activation, Google login and registration, UID mapping, revocation, disabled account, logout');
}finally{globalThis.fetch=originalFetch;sqlite.close()}
