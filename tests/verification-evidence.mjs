import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {DatabaseSync} from 'node:sqlite';
import worker from '../dist/server/index.js';

const sqlite=new DatabaseSync(':memory:');sqlite.exec('PRAGMA foreign_keys=ON');
for(const name of (await fs.readdir('drizzle')).filter(name=>name.endsWith('.sql')).sort())sqlite.exec(await fs.readFile(`drizzle/${name}`,'utf8'));
function stmt(sql,args=[]){return {bind(...values){return stmt(sql,values)},async first(){return sqlite.prepare(sql).get(...args)||null},async all(){return {results:sqlite.prepare(sql).all(...args)}},async run(){return {success:true,meta:sqlite.prepare(sql).run(...args)}}}}
const DB={prepare:sql=>stmt(sql),async batch(statements){sqlite.exec('BEGIN');try{const results=[];for(const statement of statements)results.push(await statement.run());sqlite.exec('COMMIT');return results}catch(error){sqlite.exec('ROLLBACK');throw error}}};
const files=new Map();
const env={DB,APP_MODE:'development',ADMIN_EMAILS:'reviewer@example.invalid',ADMIN_INVITE_SECRET:'local-reviewer-invite',BUCKET:{async put(key,bytes){files.set(key,Buffer.from(bytes))},async get(key){return files.has(key)?{body:files.get(key)}:null},async delete(key){files.delete(key)}}};
let cookie='';
async function call(action,body,status=200){const request=new Request(`http://localhost/api/${action}`,{method:body===undefined?'GET':'POST',headers:{cookie,...(body instanceof FormData?{}:{'Content-Type':'application/json'})},...(body===undefined?{}:{body:body instanceof FormData?body:JSON.stringify(body)})});const response=await worker.fetch(request,env);if(action.startsWith('verification-file')){assert.equal(response.status,status);return response}const data=await response.json();assert.equal(response.status,status,`${action}: ${JSON.stringify(data)}`);if(response.headers.get('set-cookie'))cookie=response.headers.get('set-cookie').split(';')[0];return data}

const representative={name:'University Reviewer Candidate',email:'representative@example.invalid',password:'LongPassword123!',role:'university',universityId:'aub',verificationDetails:'Faculty administration contact'};
const registration=await call('signup',representative,201);
await call('verify',{token:registration.developmentEmail.token});
await call('login',representative);
assert.equal((await call('account-status')).accountStatus,'identity_pending');
await call('state',undefined,403);
const form=new FormData();form.set('details','I work in the university registrar office and request institutional access.');form.set('file',new File([Buffer.from('%PDF-'+'.'.repeat(100))],'staff-letter.pdf',{type:'application/pdf'}));
await call('verification-submit',form,201);
const ownEvidence=(await call('verification-status')).submissions[0];assert.equal(ownEvidence.status,'pending');
await call('verification-queue',undefined,403);
await call(`verification-file?id=${ownEvidence.id}`,undefined,403);
assert.equal((await call('account-status')).accountStatus,'under_review');
await call('state',undefined,403);

cookie='';
const adminRegistration=await call('signup',{name:'Trusted Reviewer',email:'reviewer@example.invalid',password:'LongPassword123!',role:'student',adminInvite:'local-reviewer-invite'},201);
await call('verify',{token:adminRegistration.developmentEmail.token});
sqlite.prepare("UPDATE users SET accountStatus='active' WHERE email=?").run('reviewer@example.invalid');
await call('login',{email:'reviewer@example.invalid',password:'LongPassword123!'});
const queue=await call('verification-queue');assert.equal(queue.submissions.length,1);
const evidenceId=queue.submissions[0].id;
const fileResponse=await call(`verification-file?id=${evidenceId}`,undefined,200);assert.equal(fileResponse.headers.get('content-type'),'application/pdf');assert.match(await fileResponse.text(),/^%PDF-/);
await call('verification-review',{id:evidenceId,decision:'approved',reason:'Confirmed the registrar affiliation using the official institutional directory.',reviewedEvidence:true});
assert.equal((await call('verification-queue')).submissions.length,0);
cookie='';await call('login',representative);
assert.equal((await call('account-status')).active,true);
assert.equal((await call('state')).user.role,'university');
console.log('PASS: private organization evidence, pending gate, admin review, activation');
sqlite.close();
