import {ecosystemState} from './ecosystem';
import {actionSuggestions} from '../lib/action-suggestions';
import {z} from 'zod';
import {demoVideos,demoVideoTopics,palestinianUniversities,studyFields} from '../lib/upgrade-catalog';
import {courses,projectIdeas} from '../lib/catalog';
type DB={prepare:(sql:string)=>any;batch:(statements:any[])=>Promise<any[]>};
const q=(db:DB,sql:string,...args:any[])=>db.prepare(sql).bind(...args);
const one=(db:DB,sql:string,...args:any[])=>q(db,sql,...args).first();
const all=async(db:DB,sql:string,...args:any[])=>(await q(db,sql,...args).all()).results||[];
const run=(db:DB,sql:string,...args:any[])=>q(db,sql,...args).run();
const json=(data:any,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
const id=()=>crypto.randomUUID(),now=()=>new Date().toISOString();
const requireRole=(u:any,roles:string[])=>{if(!roles.includes(u.role))throw Object.assign(new Error('Forbidden'),{status:403})};
const str=z.string().trim().min(1).max(5000);
const urlSchema=z.string().url().max(1000).refine(value=>['https:','http:'].includes(new URL(value).protocol),'Use an HTTP or HTTPS URL');
const decode=(value:any)=>{try{return JSON.parse(value)}catch{return value}};
export async function seedUpgrade(db:DB){for(const [key,en,ar] of palestinianUniversities)await run(db,'INSERT OR IGNORE INTO universities (id,name,nameAr) VALUES (?,?,?)',key,en,ar)}
export async function upgradeState(db:DB,u:any,base:any){
  const universities=await all(db,'SELECT id,name,nameAr FROM universities ORDER BY name');
  const companyProfile=u.role==='employer'?await one(db,'SELECT id,name,description,website,verificationStatus FROM companies WHERE ownerId=? ORDER BY id LIMIT 1',u.id):null;
  const profile=base.profile||{};
  const field=profile.studyField||profile.majorId||'computer-science';
  const weak=Object.entries(base.levels||{}).filter(([,v])=>Number(v)<60).map(([k])=>k);
  const recommendedVideos=demoVideos.map(v=>({...v,reason:v.majors.includes(field)?'Based on your field of study':v.skills.some(s=>weak.includes(s))?'Build a developing skill':'Explore a new skill'})).sort((a,b)=>Number(b.majors.includes(field))-Number(a.majors.includes(field)));
  const recommendedTopics=demoVideoTopics.filter(v=>v.majors.includes(field)||v.skills.some(s=>weak.includes(s)));
  const videoProgress=await all(db,'SELECT * FROM video_progress WHERE userId=?',u.id);
  const actionItems=await all(db,'SELECT * FROM action_items WHERE userId=? ORDER BY createdAt DESC',u.id);
  const assignedUniversity=u.role==='university'?(u.demo?profile.universityId:(await one(db,'SELECT universityId FROM access_requests WHERE userId=? AND kind=? AND status=?',u.id,'university','approved'))?.universityId):null;
  const partnerships=(await all(db,'SELECT p.*,c.name as companyName,c.ownerId as companyOwnerId,v.name as universityName FROM partnerships p JOIN companies c ON c.id=p.companyId JOIN universities v ON v.id=p.universityId WHERE p.tenant=? ORDER BY p.createdAt DESC',u.tenant)).filter((p:any)=>p.status==='active'||p.createdBy===u.id||u.role==='employer'&&p.companyOwnerId===u.id||u.role==='university'&&p.universityId===assignedUniversity);
  const links=await all(db,'SELECT * FROM portfolio_links WHERE userId=?',u.id);
  const accessRequests=u.role==='admin'?await all(db,'SELECT r.*,u.name,u.email,u.demo FROM access_requests r JOIN users u ON u.id=r.userId WHERE u.tenant=? ORDER BY r.createdAt DESC',u.tenant):await all(db,'SELECT * FROM access_requests WHERE userId=? ORDER BY createdAt DESC',u.id);
  const invoices=await all(db,'SELECT * FROM invoice_records WHERE userId=? ORDER BY issuedAt DESC',u.id);
  const creditLedger=await all(db,'SELECT * FROM credit_ledger WHERE userId=? ORDER BY createdAt DESC LIMIT 50',u.id);
  const interviews=await all(db,u.role==='employer'?'SELECT * FROM interview_invitations WHERE employerId=? ORDER BY scheduledAt DESC':'SELECT * FROM interview_invitations WHERE studentId=? ORDER BY scheduledAt DESC',u.id);
  const curriculum=profile.universityId?await all(db,'SELECT * FROM curriculum_versions WHERE universityId=? ORDER BY createdAt DESC',profile.universityId):[];
  const fieldSkills:Record<string,string[]>={'computer-science':['python','sql','git'],'software-engineering':['git','python','communication'],'information-technology':['git','sql'],'data-analytics':['python','sql','statistics','powerbi'],mis:['sql','powerbi','statistics'],'graphic-design':['communication'],'business':['powerbi','communication'],'marketing':['communication','powerbi'],'cybersecurity':['git','python']};
  const relevant=fieldSkills[field]||[];
  const matchedCourses=courses.map(course=>{const fieldMatches=course.skills.filter(skill=>relevant.includes(skill));const gapMatches=course.skills.filter(skill=>weak.includes(skill));return {id:course.id,title:course.title,skills:course.skills,score:fieldMatches.length*2+gapMatches.length,reason:{en:`${fieldMatches.length?'Relevant to your field of study. ':''}${gapMatches.length?'Builds a skill you marked as developing. ':''}Course completion can add a UniPilot development certificate.`,ar:`${fieldMatches.length?'مرتبط بتخصصك. ':''}${gapMatches.length?'يطور مهارة سجلتها قيد التطوير. ':''}قد يمنحك إكماله شهادة تطوير من UniPilot.`}}}).filter(c=>c.score>0).sort((a,b)=>b.score-a.score).slice(0,4);
  const matchedProjects=projectIdeas.map(project=>({id:project.id,title:project.title,score:project.skills.filter(skill=>relevant.includes(skill)||weak.includes(skill)).length})).filter(p=>p.score>0).sort((a,b)=>b.score-a.score).slice(0,3);
  const news=(base.news||[]).filter((item:any)=>u.role==='student'||u.role==='graduate'?item.universityId===profile.universityId||!item.universityId:u.role==='university'?item.universityId===assignedUniversity||!item.universityId:true);
  return ecosystemState(db,u,{...base,companyProfile,notifications:(base.notifications||[]).map((n:any)=>({...n,title:decode(n.title),body:decode(n.body)})),actionSuggestions:actionSuggestions(base).filter(s=>!actionItems.some((a:any)=>a.recommendationKey===s.recommendationKey)),news,universities,studyFields:studyFields.map(([id,en,ar])=>({id,name:{en,ar}})),recommendedVideos:u.demo?recommendedVideos:[],recommendedTopics:u.demo?recommendedTopics:[],videoProgress,actionItems:actionItems.map((a:any)=>({...a,title:decode(a.title),reason:decode(a.reason)})),partnerships,portfolioLinks:links,accessRequests,invoices,creditLedger,interviews,curriculum,matchedCourses,matchedProjects,youtubeMode:u.demo?'demo':'unavailable'});
}
export async function upgradeAction(action:string,req:Request,db:DB,u:any,env:any):Promise<Response|null>{
  if(action==='youtube-search'&&req.method==='GET'){
    const term=(new URL(req.url).searchParams.get('q')||'').trim().slice(0,100);
    if(!term)return json({mode:env.YOUTUBE_API_KEY?'live':u.demo?'demo':'unavailable',results:[]});
    if(env.YOUTUBE_API_KEY){const target=new URL('https://www.googleapis.com/youtube/v3/search');target.searchParams.set('part','snippet');target.searchParams.set('type','video');target.searchParams.set('videoEmbeddable','true');target.searchParams.set('safeSearch','strict');target.searchParams.set('maxResults','8');target.searchParams.set('q',term);target.searchParams.set('key',env.YOUTUBE_API_KEY);const response=await fetch(target,{signal:AbortSignal.timeout(7000)});if(response.ok){const data:any=await response.json();return json({mode:'live',results:(data.items||[]).map((item:any)=>({id:item.id.videoId,title:item.snippet.title,channel:item.snippet.channelTitle,thumbnail:item.snippet.thumbnails?.medium?.url,language:'',duration:'',skills:[],reason:'Search result'}))})}}
    if(!u.demo)return json({mode:'unavailable',results:[],notice:'Live YouTube search is unavailable. No sample results are shown.'});
    return json({mode:'demo',results:demoVideos.filter(v=>(v.title+' '+v.skills.join(' ')).toLowerCase().includes(term.toLowerCase())),notice:'YouTube search requires an API key. Curated links are available in demo mode.'});
  }
  const handled=new Set(['study-profile','video-progress','action-item','university-add','curriculum-import','access-request','access-review','portfolio-link','portfolio-link-delete','cv-edit','partnership','partnership-review','news-upgrade','save-news','interview-invite']);
  if(req.method!=='POST'||!handled.has(action))return null;
  const b:any=await req.json();
  if(action==='study-profile'){
    requireRole(u,['student','graduate']);const p=z.object({universityId:str,studyField:str,academicYear:z.number().int().min(1).max(8),graduationYear:z.number().int().min(2020).max(2100),careerInterests:z.string().max(500),location:z.string().max(200)}).parse(b);
    if(!await one(db,'SELECT id FROM universities WHERE id=?',p.universityId))return json({error:'University not found'},404);
    if(!studyFields.some(([field])=>field===p.studyField))return json({error:'Study field not found'},404);
    await run(db,'UPDATE students SET universityId=?,majorId=?,studyField=?,academicYear=?,graduationYear=?,careerInterests=?,location=? WHERE userId=?',p.universityId,p.universityId==='aub'&&p.studyField==='computer-science'?'computer-science':null,p.studyField,p.academicYear,p.graduationYear,p.careerInterests,p.location,u.id);return json({ok:true});
  }
  if(action==='video-progress'){
    requireRole(u,['student','graduate']);const p=z.object({id:z.string().regex(/^[A-Za-z0-9_-]{11}$/),completed:z.boolean(),bookmarked:z.boolean(),notes:z.string().max(5000)}).parse(b);
    await run(db,'INSERT INTO video_progress (userId,videoId,completed,bookmarked,notes,updatedAt) VALUES (?,?,?,?,?,?) ON CONFLICT(userId,videoId) DO UPDATE SET completed=excluded.completed,bookmarked=excluded.bookmarked,notes=excluded.notes,updatedAt=excluded.updatedAt',u.id,p.id,p.completed?1:0,p.bookmarked?1:0,p.notes,now());return json({ok:true});
  }
  if(action==='action-item'){
    requireRole(u,['student','graduate']);
    const p=z.object({id:z.string().uuid().optional(),recommendationKey:z.string().max(100).optional(),kind:z.string().max(50).optional(),title:str.optional(),reason:z.string().max(1000).optional(),route:z.enum(['actions','learning-hub','learning','projects','cv','opportunities','news','official-news','university-life']).default('actions'),status:z.enum(['saved','scheduled','completed','dismissed']),scheduledAt:z.string().datetime({offset:true}).nullable().optional()}).parse(b);
    const scheduledAt=p.status==='scheduled'&&p.scheduledAt?new Date(p.scheduledAt).toISOString():null;
    if(p.status==='scheduled'&&(!scheduledAt||Date.parse(scheduledAt)<=Date.now()))return json({error:'Choose a future reminder date'},400);
    const existing=p.id?await one(db,'SELECT * FROM action_items WHERE id=? AND userId=?',p.id,u.id):p.recommendationKey?await one(db,'SELECT * FROM action_items WHERE recommendationKey=? AND userId=?',p.recommendationKey,u.id):null;
    if(p.id&&!existing)return json({error:'Action not found'},404);
    if(existing){await run(db,'UPDATE action_items SET status=?,scheduledAt=?,reminderVersion=reminderVersion+? WHERE id=? AND userId=?',p.status,scheduledAt,p.status==='scheduled'&&(existing.status!=='scheduled'||existing.scheduledAt!==scheduledAt)?1:0,existing.id,u.id);return json({ok:true,id:existing.id})}
    let item:any=p;
    if(p.recommendationKey){
      const levels=Object.fromEntries((await all(db,'SELECT skillId,level FROM student_skills WHERE userId=?',u.id)).map((s:any)=>[s.skillId,s.level]));
      item=actionSuggestions({user:u,levels,projects:await all(db,'SELECT id FROM projects WHERE userId=?',u.id),cvs:await all(db,'SELECT id FROM cvs WHERE userId=?',u.id),opportunities:await all(db,'SELECT type,status FROM opportunities WHERE tenant=?',u.tenant)}).find(s=>s.recommendationKey===p.recommendationKey);
      if(!item)return json({error:'Recommendation no longer available'},404);
    }
    if(!item.title||!item.kind)return json({error:'Action title and kind are required'},400);
    const actionId=id();const encode=(v:any)=>typeof v==='string'?v:JSON.stringify(v);
    await run(db,'INSERT INTO action_items (id,userId,kind,title,reason,status,scheduledAt,createdAt,recommendationKey,route) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(userId,recommendationKey) DO NOTHING',actionId,u.id,item.kind,encode(item.title),encode(item.reason||''),p.status,scheduledAt,now(),p.recommendationKey||null,item.route||p.route);
    return json({ok:true});
  }
  if(action==='university-add'){
    requireRole(u,['admin']);const p=z.object({name:str,nameAr:str}).parse(b);await run(db,'INSERT INTO universities (id,name,nameAr) VALUES (?,?,?)',id(),p.name,p.nameAr);return json({ok:true});
  }
  if(action==='curriculum-import'){if(b.universityId!=='najah')return json({error:'Detailed academic integration is supported for An-Najah only'},400);
    requireRole(u,['admin','university']);const p=z.object({universityId:str,label:str,sourceUrl:z.string().url().or(z.literal('')),requirements:z.array(z.object({courseCode:str,title:str,credits:z.number().int().min(0).max(30),prerequisites:z.array(z.string().max(50))})).min(1).max(300)}).parse(b);
    if(!await one(db,'SELECT id FROM universities WHERE id=?',p.universityId))return json({error:'University not found'},404);
    const own=await one(db,'SELECT universityId FROM access_requests WHERE userId=? AND kind=? AND status=?',u.id,'university','approved');if(u.role==='university'&&!u.demo&&own?.universityId!==p.universityId)return json({error:'Forbidden'},403);
    const version=id();const rows=[q(db,'INSERT INTO curriculum_versions (id,universityId,label,sourceUrl,verified,createdBy,createdAt) VALUES (?,?,?,?,?,?,?)',version,p.universityId,p.label,p.sourceUrl,0,u.id,now()),...p.requirements.map(r=>q(db,'INSERT INTO curriculum_requirements (id,versionId,courseCode,title,credits,prerequisites) VALUES (?,?,?,?,?,?)',id(),version,r.courseCode,r.title,r.credits,JSON.stringify(r.prerequisites)))];await db.batch(rows);return json({ok:true,version,verified:false});
  }
  if(action==='access-request'){
    const p=z.object({kind:z.enum(['university','employer']),universityId:z.string().optional(),details:z.string().max(2000)}).parse(b);if(u.role==='admin')return json({error:'Forbidden'},403);if(p.kind==='university'&&!await one(db,'SELECT id FROM universities WHERE id=?',p.universityId||''))return json({error:'University not found'},404);
    await run(db,'INSERT INTO access_requests (id,userId,kind,universityId,details,status,createdAt) VALUES (?,?,?,?,?,?,?)',id(),u.id,p.kind,p.universityId||null,p.details,'pending',now());return json({ok:true,status:'pending'});
  }
  if(action==='access-review'){
    requireRole(u,['admin']);const p=z.object({id:z.string().uuid(),status:z.enum(['approved','rejected'])}).parse(b);const r:any=await one(db,'SELECT r.*,x.tenant,x.demo FROM access_requests r JOIN users x ON x.id=r.userId WHERE r.id=?',p.id);if(!r||r.tenant!==u.tenant)return json({error:'Not found'},404);if(p.status==='approved'&&!r.demo)return json({error:'Trusted evidence review is not configured. Approval is unavailable.'},503);
    await db.batch([q(db,'UPDATE access_requests SET status=? WHERE id=?',p.status,p.id),...(r.kind==='employer'?[q(db,'UPDATE companies SET verificationStatus=? WHERE ownerId=?',p.status,r.userId)]:[]),...(p.status==='approved'?[q(db,"UPDATE users SET role=?,accountType=?,accountStatus='approved' WHERE id=?",r.kind,r.kind,r.userId),q(db,'DELETE FROM sessions WHERE userId=?',r.userId)]:[])]);return json({ok:true});
  }
  if(action==='portfolio-link'){
    requireRole(u,['student','graduate']);const p=z.object({kind:z.enum(['github','behance','sample','achievement','other']),label:str,url:urlSchema}).parse(b);await run(db,'INSERT INTO portfolio_links (id,userId,kind,label,url,createdAt) VALUES (?,?,?,?,?,?)',id(),u.id,p.kind,p.label,p.url,now());return json({ok:true});
  }
  if(action==='portfolio-link-delete'){
    requireRole(u,['student','graduate']);await run(db,'DELETE FROM portfolio_links WHERE id=? AND userId=?',String(b.id||''),u.id);return json({ok:true});
  }
  if(action==='cv-edit'){
    requireRole(u,['student','graduate']);const p=z.object({id:z.string().uuid(),content:z.string().min(1).max(30000),template:z.enum(['classic','modern','compact']),language:z.enum(['en','ar']),jobTarget:z.string().max(200)}).parse(b);const cv=await one(db,'SELECT id FROM cvs WHERE id=? AND userId=?',p.id,u.id);if(!cv)return json({error:'Not found'},404);await run(db,'UPDATE cvs SET content=?,template=?,language=?,jobTarget=? WHERE id=? AND userId=?',p.content,p.template,p.language,p.jobTarget,p.id,u.id);return json({ok:true});
  }
  if(action==='partnership'){
    requireRole(u,['university','employer']);const p=z.object({universityId:str,companyId:str,kind:z.enum(['internship','workshop','career-fair','recruitment','placement','program']),title:str,description:str}).parse(b);const company:any=await one(db,'SELECT id,ownerId,verificationStatus FROM companies WHERE id=?',p.companyId);if(!await one(db,'SELECT id FROM universities WHERE id=?',p.universityId)||!company)return json({error:'University or company not found'},404);const uni=await one(db,'SELECT universityId FROM access_requests WHERE userId=? AND kind=? AND status=?',u.id,'university','approved');if(u.role==='employer'&&company.ownerId!==u.id||u.role==='university'&&!u.demo&&uni?.universityId!==p.universityId)return json({error:'Forbidden'},403);
    await run(db,'INSERT INTO partnerships (id,tenant,universityId,companyId,kind,title,description,status,createdBy,createdAt) VALUES (?,?,?,?,?,?,?,?,?,?)',id(),u.tenant,p.universityId,p.companyId,p.kind,p.title,p.description,'proposed',u.id,now());return json({ok:true,status:'proposed'});
  }
  if(action==='partnership-review'){
    requireRole(u,['university','employer']);const p=z.object({id:z.string().uuid(),status:z.enum(['active','rejected'])}).parse(b);const record:any=await one(db,'SELECT p.*,c.ownerId FROM partnerships p JOIN companies c ON c.id=p.companyId WHERE p.id=? AND p.tenant=? AND p.status=?',p.id,u.tenant,'proposed');if(!record||record.createdBy===u.id)return json({error:'Not found'},404);const uni=await one(db,'SELECT universityId FROM access_requests WHERE userId=? AND kind=? AND status=?',u.id,'university','approved');if(u.role==='employer'&&record.ownerId!==u.id||u.role==='university'&&!u.demo&&uni?.universityId!==record.universityId)return json({error:'Forbidden'},403);await run(db,'UPDATE partnerships SET status=? WHERE id=?',p.status,p.id);return json({ok:true});
  }
  if(action==='news-upgrade'){
    requireRole(u,['university']);const p=z.object({universityId:str,title:str,body:str,category:z.enum(['Official','Holiday','Remote learning','Registration','Academic','Events','Competition','Scholarship','Department','General']),priority:z.enum(['normal','important','urgent']),source:str}).parse(b);
    const own=await one(db,'SELECT universityId FROM access_requests WHERE userId=? AND kind=? AND status=?',u.id,'university','approved');if(!u.demo&&own?.universityId!==p.universityId)return json({error:'Forbidden'},403);
    const nid=id();await run(db,'INSERT INTO university_news (id,tenant,universityId,title,body,category,createdAt,source,priority,verified) VALUES (?,?,?,?,?,?,?,?,?,?)',nid,u.tenant,p.universityId,p.title,p.body,p.category,now(),p.source,p.priority,u.demo?0:1);
    const students=await all(db,'SELECT s.userId FROM students s JOIN users x ON x.id=s.userId WHERE x.tenant=? AND s.universityId=? AND x.role IN (?,?)',u.tenant,p.universityId,'student','graduate');for(const student of students)await run(db,'INSERT INTO notifications (id,userId,category,title,body,priority,read,createdAt) VALUES (?,?,?,?,?,?,0,?)',id(),student.userId,'University',p.title,p.body.slice(0,300),p.priority,now());return json({ok:true,id:nid});
  }
  if(action==='save-news'){
    requireRole(u,['student','graduate']);const item=await one(db,"SELECT id FROM university_news WHERE id=? AND (tenant=? OR tenant='official')",b.id,u.tenant);if(!item)return json({error:'Not found'},404);await run(db,'INSERT OR IGNORE INTO saved_items (userId,kind,itemId) VALUES (?,?,?)',u.id,'news',b.id);return json({ok:true});
  }
  if(action==='interview-invite'){
    requireRole(u,['employer']);const p=z.object({applicationId:str,scheduledAt:z.string().datetime({offset:true}),message:z.string().max(2000)}).parse(b);const a:any=await one(db,'SELECT a.userId,a.status FROM applications a JOIN opportunities o ON o.id=a.opportunityId WHERE a.id=? AND o.ownerId=?',p.applicationId,u.id);if(!a)return json({error:'Not found'},404);
    const iid=id();await db.batch([q(db,'INSERT INTO interview_invitations (id,applicationId,employerId,studentId,scheduledAt,message,createdAt) VALUES (?,?,?,?,?,?,?)',iid,p.applicationId,u.id,a.userId,p.scheduledAt,p.message,now()),q(db,'UPDATE applications SET status=? WHERE id=?','interview',p.applicationId),q(db,'INSERT INTO notifications (id,userId,category,title,body,priority,read,createdAt) VALUES (?,?,?,?,?,?,0,?)',id(),a.userId,'Career','Interview invitation',p.message||`Interview scheduled for ${p.scheduledAt}`,'important',now())]);return json({ok:true,id:iid});
  }
  return null;
}
