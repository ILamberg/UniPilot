import assert from 'node:assert/strict';
import {generateKeyPairSync,sign} from 'node:crypto';
import {verifyFirebaseAccount,verifyFirebaseIdToken} from '../server/firebase-token.ts';

const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048});
const length=n=>n<128?Buffer.from([n]):n<256?Buffer.from([0x81,n]):Buffer.from([0x82,n>>8,n&255]);
const tag=(kind,body)=>Buffer.concat([Buffer.from([kind]),length(body.length),body]);
const seq=(...parts)=>tag(0x30,Buffer.concat(parts));
const emptyName=seq();
const certificate=seq(seq(tag(0x02,Buffer.from([1])),seq(),emptyName,seq(),emptyName,publicKey.export({type:'spki',format:'der'})),seq(),tag(0x03,Buffer.from([0])));
const pem=`-----BEGIN CERTIFICATE-----\n${certificate.toString('base64')}\n-----END CERTIFICATE-----`;
const mockFetch=async()=>new Response(JSON.stringify({testKey:pem}),{headers:{'Content-Type':'application/json'}});
const b64=v=>Buffer.from(typeof v==='string'?v:JSON.stringify(v)).toString('base64url');
const now=Math.floor(Date.now()/1000);
const claims={aud:'unipilot-511212',iss:'https://securetoken.google.com/unipilot-511212',sub:'firebase-user-1',user_id:'firebase-user-1',auth_time:now-30,iat:now-30,exp:now+3600,email:'student@example.com',email_verified:true};
const makeToken=(payload=claims,header={alg:'RS256',typ:'JWT',kid:'testKey'})=>{const body=`${b64(header)}.${b64(payload)}`;return `${body}.${sign('RSA-SHA256',Buffer.from(body),privateKey).toString('base64url')}`};

assert.equal((await verifyFirebaseIdToken(makeToken(),'unipilot-511212',mockFetch,now)).sub,'firebase-user-1');
for(const [name,payload] of [['audience',{...claims,aud:'other-project'}],['issuer',{...claims,iss:'https://example.com'}],['expired',{...claims,exp:now}],['future',{...claims,iat:now+60}],['subject',{...claims,sub:''}]]){
  await assert.rejects(verifyFirebaseIdToken(makeToken(payload),'unipilot-511212',mockFetch,now),Error,name);
}
await assert.rejects(verifyFirebaseIdToken(makeToken(claims,{alg:'HS256',typ:'JWT',kid:'testKey'}),'unipilot-511212',mockFetch,now),Error);
const valid=makeToken();await assert.rejects(verifyFirebaseIdToken(valid.slice(0,-2)+'AA','unipilot-511212',mockFetch,now),Error);
await assert.rejects(verifyFirebaseIdToken(makeToken(claims,{alg:'RS256',typ:'JWT',kid:'unknown'}),'unipilot-511212',mockFetch,now),Error);
const key='AIzaSyTEST_PUBLIC_FIREBASE_WEB_KEY_12345';
const account={localId:claims.sub,email:claims.email,emailVerified:true,disabled:false,validSince:String(now-120)};
const lookup=value=>async()=>new Response(JSON.stringify({users:[value]}),{headers:{'Content-Type':'application/json'}});
assert.equal((await verifyFirebaseAccount(valid,key,claims,lookup(account))).uid,claims.sub);
for(const changed of [{...account,emailVerified:false},{...account,disabled:true},{...account,validSince:String(now)},{...account,localId:'someone-else'},{...account,email:'other@example.com'}]){
  await assert.rejects(verifyFirebaseAccount(valid,key,claims,lookup(changed)),Error);
}
await assert.rejects(verifyFirebaseAccount(valid,key,claims,async()=>new Response('{}',{status:503})),Error);
console.log('Firebase token verification checks passed');
