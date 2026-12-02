import {z} from 'zod';

type DB={prepare:(sql:string)=>any;batch:(statements:any[])=>Promise<any[]>};
type Env={BUCKET?:{put:(key:string,body:ArrayBuffer,options?:any)=>Promise<any>;get?:(key:string)=>Promise<any>;delete?:(key:string)=>Promise<any>}};
const json=(value:unknown,status=200)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
const query=(db:DB,sql:string,...args:unknown[])=>db.prepare(sql).bind(...args);
const one=(db:DB,sql:string,...args:unknown[])=>query(db,sql,...args).first();
const all=async(db:DB,sql:string,...args:unknown[])=>(await query(db,sql,...args).all()).results||[];
const now=()=>new Date().toISOString();
const allowedTypes:Record<string,(bytes:Uint8Array)=>boolean>={
  'application/pdf':bytes=>String.fromCharCode(...bytes.slice(0,5))==='%PDF-',
  'image/png':bytes=>bytes.length>=8&&[137,80,78,71,13,10,26,10].every((value,index)=>bytes[index]===value),
  'image/jpeg':bytes=>bytes.length>=3&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255,
};

export async function verificationAction(action:string,req:Request,env:Env,db:DB,user:any):Promise<Response|null>{
  if(action==='verification-status'&&req.method==='GET'){
    if(!['university','employer'].includes(user.accountType))return json({error:'Organization verification is not required for this account'},403);
    const submissions=await all(db,'SELECT id,kind,filename,mimeType,sizeBytes,status,submittedAt,reviewedAt,decisionReason FROM verification_evidence WHERE userId=? ORDER BY submittedAt DESC LIMIT 10',user.id);
    return json({accountStatus:user.accountStatus,accountType:user.accountType,emailVerified:!!user.verified,submissions});
  }
  if(action==='verification-submit'&&req.method==='POST'){
    if(!['university','employer'].includes(user.accountType)||!user.verified||!['identity_pending','rejected','under_review'].includes(user.accountStatus))return json({error:'Confirm your email before submitting organization evidence'},403);
    if(!env.BUCKET)return json({error:'Private evidence storage is unavailable'},503);
    const latest=await one(db,'SELECT submittedAt FROM verification_evidence WHERE userId=? ORDER BY submittedAt DESC LIMIT 1',user.id);
    if(latest&&Date.now()-Date.parse(latest.submittedAt)<60_000)return json({error:'Please wait before submitting again'},429);
    const form=await req.formData();
    const file=form.get('file');
    const parsed=z.string().trim().min(20).max(2000).safeParse(form.get('details'));
    if(!parsed.success||!(file instanceof File)||file.size<64||file.size>2*1024*1024||!allowedTypes[file.type])return json({error:'Add review details and a PDF, PNG, or JPEG under 2 MB'},400);
    const bytes=new Uint8Array(await file.arrayBuffer());
    if(!allowedTypes[file.type](bytes))return json({error:'The evidence file does not match its declared type'},400);
    const request=await one(db,"SELECT id FROM access_requests WHERE userId=? AND kind=? ORDER BY createdAt DESC LIMIT 1",user.id,user.accountType);
    if(!request)return json({error:'Organization request is missing'},409);
    const id=crypto.randomUUID(),key=`verification/${user.id}/${id}`;
    await env.BUCKET.put(key,bytes.buffer,{httpMetadata:{contentType:'application/octet-stream'}});
    try{
      await db.batch([
        query(db,"UPDATE verification_evidence SET status='rejected',decisionReason='Superseded by a newer submission' WHERE userId=? AND status='pending'",user.id),
        query(db,'INSERT INTO verification_evidence (id,userId,kind,storageKey,filename,mimeType,sizeBytes,details,status,submittedAt) VALUES (?,?,?,?,?,?,?,?,?,?)',id,user.id,user.accountType,key,file.name.slice(0,150),file.type,file.size,parsed.data,'pending',now()),
        query(db,"UPDATE users SET accountStatus='under_review' WHERE id=? AND accountType=? AND verified=1",user.id,user.accountType),
        query(db,"UPDATE access_requests SET status='pending',details=? WHERE id=?",parsed.data,request.id),
      ]);
    }catch(error){await env.BUCKET.delete?.(key).catch(()=>{});throw error}
    return json({ok:true,status:'under_review',notice:'Evidence submitted privately. University access stays locked until a trusted reviewer approves it.'},201);
  }
  if(action==='verification-queue'&&req.method==='GET'){
    if(user.role!=='admin'||user.accountStatus!=='active')return json({error:'Forbidden'},403);
    const submissions=await all(db,"SELECT e.id,e.kind,e.filename,e.mimeType,e.sizeBytes,e.details,e.status,e.submittedAt,u.name,u.email,r.universityId FROM verification_evidence e JOIN users u ON u.id=e.userId LEFT JOIN access_requests r ON r.userId=u.id AND r.kind=e.kind WHERE u.tenant=? AND e.status='pending' ORDER BY e.submittedAt LIMIT 100",user.tenant);
    return json({submissions});
  }
  if(action==='verification-file'&&req.method==='GET'){
    if(user.role!=='admin'||user.accountStatus!=='active')return json({error:'Forbidden'},403);
    const id=new URL(req.url).searchParams.get('id');
    if(!id||!z.string().uuid().safeParse(id).success)return json({error:'Invalid evidence ID'},400);
    const evidence=await one(db,'SELECT e.storageKey,e.mimeType FROM verification_evidence e JOIN users u ON u.id=e.userId WHERE e.id=? AND u.tenant=?',id,user.tenant);
    if(!evidence)return json({error:'Evidence unavailable'},404);
    if(!env.BUCKET?.get)return json({error:'Private evidence storage is unavailable'},503);
    const object=await env.BUCKET.get(evidence.storageKey);
    if(!object)return json({error:'Evidence unavailable'},404);
    const extension=evidence.mimeType==='application/pdf'?'pdf':evidence.mimeType==='image/png'?'png':'jpg';
    return new Response(object.body||await object.arrayBuffer(),{headers:{'Content-Type':evidence.mimeType,'Content-Disposition':`attachment; filename="verification-${id}.${extension}"`,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
  }
  if(action==='verification-review'&&req.method==='POST'){
    if(user.role!=='admin'||user.accountStatus!=='active')return json({error:'Forbidden'},403);
    const parsed=z.object({id:z.string().uuid(),decision:z.enum(['approved','rejected']),reason:z.string().trim().min(20).max(2000),reviewedEvidence:z.literal(true)}).safeParse(await req.json());
    if(!parsed.success)return json({error:'Review the evidence and provide a reason of at least 20 characters'},400);
    const {id,decision,reason}=parsed.data;
    const evidence=await one(db,"SELECT e.userId,e.kind,e.status,u.verified,u.accountStatus,u.accountType,u.tenant FROM verification_evidence e JOIN users u ON u.id=e.userId WHERE e.id=?",id);
    if(!evidence||evidence.userId===user.id||evidence.tenant!==user.tenant||evidence.status!=='pending'||!evidence.verified||evidence.accountStatus!=='under_review'||evidence.accountType!==evidence.kind)return json({error:'This review is unavailable or already decided'},409);
    const request=await one(db,'SELECT id,universityId FROM access_requests WHERE userId=? AND kind=? ORDER BY createdAt DESC LIMIT 1',evidence.userId,evidence.kind);
    if(!request||evidence.kind==='university'&&!request.universityId)return json({error:'Institution mapping is incomplete'},409);
    await db.batch([
      query(db,'UPDATE verification_evidence SET status=?,reviewedBy=?,reviewedAt=?,decisionReason=? WHERE id=? AND status=?',decision,user.id,now(),reason,id,'pending'),
      query(db,'UPDATE access_requests SET status=? WHERE id=?',decision,request.id),
      query(db,'UPDATE users SET role=?,accountStatus=? WHERE id=? AND verified=1 AND accountStatus=?',decision==='approved'?evidence.kind:'student',decision==='approved'?'active':'rejected',evidence.userId,'under_review'),
      ...(evidence.kind==='employer'?[query(db,'UPDATE companies SET verificationStatus=? WHERE ownerId=?',decision==='approved'?'verified':'rejected',evidence.userId)]:[]),
      query(db,'DELETE FROM sessions WHERE userId=?',evidence.userId),
      query(db,'INSERT INTO audit_logs (id,actorId,action,resourceId,createdAt) VALUES (?,?,?,?,?)',crypto.randomUUID(),user.id,`verification-${decision}`,evidence.userId,now()),
    ]);
    return json({ok:true,decision});
  }
  return null;
}
