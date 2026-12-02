export type DB={prepare:(sql:string)=>any;batch:(statements:any[])=>Promise<any[]>};
export const q=(db:DB,sql:string,...args:any[])=>db.prepare(sql).bind(...args);
export const all=async(db:DB,sql:string,...args:any[])=>(await q(db,sql,...args).all()).results||[];
export const one=(db:DB,sql:string,...args:any[])=>q(db,sql,...args).first();
export const run=(db:DB,sql:string,...args:any[])=>q(db,sql,...args).run();
export const now=()=>new Date().toISOString();
export const id=()=>crypto.randomUUID();
export const json=(data:any,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
export const fail=(message:string,status=400):never=>{throw Object.assign(new Error(message),{status})};
export const parse=(s:any,fallback:any=null)=>{try{return JSON.parse(s)}catch{return s??fallback}};
export const hash=async(value:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)))).map(b=>b.toString(16).padStart(2,'0')).join('');
export async function notify(db:DB,userId:string,category:string,title:any,body:any,key=id(),priority='normal'){
  const profile=await one(db,'SELECT notificationPrefs FROM students WHERE userId=?',userId);const prefs=parse(profile?.notificationPrefs)||{};if(prefs[category]===false)return;
  await run(db,'INSERT OR IGNORE INTO notifications (id,userId,category,title,body,priority,read,createdAt) VALUES (?,?,?,?,?,?,0,?)',key,userId,category,typeof title==='string'?title:JSON.stringify(title),typeof body==='string'?body:JSON.stringify(body),priority,now());
}
