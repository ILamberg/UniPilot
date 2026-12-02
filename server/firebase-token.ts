/** Firebase ID-token and live account validation for the Worker runtime. */
export type FirebaseClaims={sub:string;email?:string;email_verified?:boolean;auth_time:number;iat:number;exp:number;aud:string;iss:string;user_id?:string;firebase?:{sign_in_provider?:string}};

const certificateUrl='https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
let certificateCache:{expires:number;keys:Record<string,string>}|null=null;
const decoder=new TextDecoder();
const base64url=(value:string)=>{
  if(!/^[A-Za-z0-9_-]+$/.test(value))throw new Error('Invalid Firebase token encoding');
  const binary=atob(value.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-value.length%4)%4));
  return Uint8Array.from(binary,c=>c.charCodeAt(0));
};
const parseSegment=(value:string):any=>JSON.parse(decoder.decode(base64url(value)));
const pemBytes=(pem:string)=>{
  const match=pem.match(/-----BEGIN CERTIFICATE-----([\s\S]*?)-----END CERTIFICATE-----/);
  if(!match)throw new Error('Invalid Firebase signing certificate');
  return Uint8Array.from(atob(match[1].replace(/\s/g,'')),c=>c.charCodeAt(0));
};
// Extract SubjectPublicKeyInfo from an X.509 certificate without a Node dependency.
function certificatePublicKey(certificate:Uint8Array):Uint8Array{
  const read=(offset:number)=>{const tag=certificate[offset],first=certificate[offset+1];let length=first,header=2;if(first&0x80){const count=first&0x7f;if(!count||count>4)throw new Error('Invalid certificate length');length=0;for(let i=0;i<count;i++)length=length*256+certificate[offset+2+i];header+=count}const end=offset+header+length;if(end>certificate.length)throw new Error('Invalid certificate bounds');return {tag,start:offset,body:offset+header,end}};
  const outer=read(0),tbs=read(outer.body);if(outer.tag!==0x30||tbs.tag!==0x30)throw new Error('Invalid certificate');
  let cursor=tbs.body;if(certificate[cursor]===0xa0)cursor=read(cursor).end;
  for(let i=0;i<5;i++)cursor=read(cursor).end; // serial, signature, issuer, validity, subject
  const key=read(cursor);if(key.tag!==0x30)throw new Error('Missing certificate public key');
  return certificate.slice(key.start,key.end);
}

export async function verifyFirebaseIdToken(idToken:string,projectId:string,fetchCertificates:typeof fetch=fetch,nowSeconds=Math.floor(Date.now()/1000)):Promise<FirebaseClaims>{
  if(!/^[a-z0-9][a-z0-9-]{4,62}$/.test(projectId)||idToken.length>8192)throw new Error('Invalid Firebase token configuration');
  const parts=idToken.split('.');if(parts.length!==3)throw new Error('Invalid Firebase token');
  const header=parseSegment(parts[0]),claims=parseSegment(parts[1]) as FirebaseClaims;
  if(header.alg!=='RS256'||header.typ!=='JWT'||typeof header.kid!=='string'||!header.kid)throw new Error('Invalid Firebase token header');
  if(claims.aud!==projectId||claims.iss!==`https://securetoken.google.com/${projectId}`||typeof claims.sub!=='string'||!claims.sub||claims.sub.length>128||claims.user_id&&claims.user_id!==claims.sub)throw new Error('Invalid Firebase token audience or subject');
  if(!Number.isInteger(claims.iat)||!Number.isInteger(claims.exp)||!Number.isInteger(claims.auth_time)||claims.iat>nowSeconds||claims.auth_time>nowSeconds||claims.exp<=nowSeconds||claims.exp<=claims.iat)throw new Error('Expired or invalid Firebase token');
  let certificates=certificateCache&&certificateCache.expires>Date.now()?certificateCache.keys:null;
  if(!certificates||!certificates[header.kid]){
    const response=await fetchCertificates(certificateUrl);
    if(!response.ok)throw new Error('Firebase signing certificates unavailable');
    certificates=await response.json() as Record<string,string>;
    const maxAge=Number(response.headers.get('cache-control')?.match(/(?:^|,)\s*max-age=(\d+)/)?.[1]||0);
    certificateCache={keys:certificates,expires:Date.now()+Math.min(Math.max(maxAge,0),86400)*1000};
  }
  const pem=certificates[header.kid];if(!pem)throw new Error('Unknown Firebase signing key');
  const key=await crypto.subtle.importKey('spki',Uint8Array.from(certificatePublicKey(pemBytes(pem))).buffer,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  const valid=await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,Uint8Array.from(base64url(parts[2])).buffer,new TextEncoder().encode(`${parts[0]}.${parts[1]}`));
  if(!valid)throw new Error('Invalid Firebase token signature');
  return claims;
}

/** Recheck the live Firebase account on every session issuance or protected request.
 * validSince is the server's revocation boundary for auth_time.
 */
export async function verifyFirebaseAccount(idToken:string,apiKey:string,claims:FirebaseClaims,fetchAccount:typeof fetch=fetch,requireVerified=true){
  if(!/^[A-Za-z0-9_-]{20,200}$/.test(apiKey))throw new Error('Invalid Firebase API configuration');
  const response=await fetchAccount(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken})});
  if(!response.ok)throw new Error('Firebase account lookup failed');
  const result=await response.json() as {users?:Array<{localId?:string;email?:string;emailVerified?:boolean;disabled?:boolean;validSince?:string}>};
  const account=result.users?.[0];
  if(result.users?.length!==1||!account||account.localId!==claims.sub||account.disabled===true||requireVerified&&account.emailVerified!==true||!account.email||account.email!==claims.email)throw new Error('Firebase account is unverified or unavailable');
  const validSince=Number(account.validSince);
  if(!Number.isSafeInteger(validSince)||validSince<0||claims.auth_time<validSince)throw new Error('Firebase session was revoked');
  return {uid:account.localId,email:account.email,emailVerified:account.emailVerified===true};
}
