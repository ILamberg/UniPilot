import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {DatabaseSync} from 'node:sqlite';
import worker from '../dist/server/index.js';
const sqlite=new DatabaseSync(':memory:');sqlite.exec('PRAGMA foreign_keys=ON');
for(const name of (await fs.readdir('drizzle')).filter(n=>n.endsWith('.sql')).sort())sqlite.exec(await fs.readFile(`drizzle/${name}`,'utf8'));
function stmt(sql,args=[]){return {bind(...values){return stmt(sql,values)},async first(){return sqlite.prepare(sql).get(...args)||null},async all(){return {results:sqlite.prepare(sql).all(...args)}},async run(){return {success:true,meta:sqlite.prepare(sql).run(...args)}}}}
const DB={prepare:sql=>stmt(sql),async batch(statements){sqlite.exec('BEGIN');try{const values=[];for(const s of statements)values.push(await s.run());sqlite.exec('COMMIT');return values}catch(e){sqlite.exec('ROLLBACK');throw e}}};
const env={DB,APP_MODE:'development',TEST_MODE:'integration',BUCKET:{put:async()=>{}}};let cookie='';
async function call(action,body,status=200){const response=await worker.fetch(new Request(`http://localhost/api/${action}`,{method:body===undefined?'GET':'POST',headers:{cookie,'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)})}),env);const data=await response.json();assert.equal(response.status,status,JSON.stringify(data));if(response.headers.get('set-cookie'))cookie=response.headers.get('set-cookie').split(';')[0];return data}
await call('demo',{role:'student'});let state=await call('state');const studentId=state.user.id;const key=state.actionSuggestions[0].recommendationKey;
await call('action-item',{recommendationKey:key,status:'dismissed'});await call('action-item',{recommendationKey:key,status:'dismissed'});
state=await call('state');assert(!state.actionSuggestions.some(s=>s.recommendationKey===key));assert.equal(state.actionItems.filter(a=>a.recommendationKey===key).length,1);
const item=state.actionItems.find(a=>a.recommendationKey===key);assert.equal(typeof item.title.ar,'string');
const future=Date.now()+3600000;const schedule=async(time)=>call('action-item',{id:item.id,status:'scheduled',scheduledAt:new Date(time).toISOString()});
await schedule(future);await schedule(future);await worker.scheduled({scheduledTime:future-1},env);
const count=()=>sqlite.prepare("SELECT COUNT(*) AS n FROM notifications WHERE id LIKE ?").get(`action-reminder:${item.id}:%`).n;
assert.equal(count(),0);await worker.scheduled({scheduledTime:future+1},env);await worker.scheduled({scheduledTime:future+1},env);assert.equal(count(),1);
await schedule(future+3600000);await call('action-item',{id:item.id,status:'completed'});await worker.scheduled({scheduledTime:future+7200000},env);assert.equal(count(),1);
await schedule(future+7200000);sqlite.prepare('UPDATE students SET notificationPrefs=? WHERE userId=?').run('{"System":false}',studentId);await worker.scheduled({scheduledTime:future+7200001},env);assert.equal(count(),1);
sqlite.prepare('UPDATE students SET notificationPrefs=? WHERE userId=?').run('{}',studentId);await worker.scheduled({scheduledTime:future+7200001},env);assert.equal(count(),2);
await call('action-item',{id:item.id,status:'scheduled'},400);await call('action-item',{id:crypto.randomUUID(),status:'saved'},404);
await call('demo',{role:'graduate'});await call('action-item',{id:item.id,status:'completed'},404);
await call('demo',{role:'student'});state=await call('state');assert.equal(typeof state.notifications.find(n=>n.id.startsWith('action-reminder:')).title.ar,'string');
assert(sqlite.prepare("SELECT COUNT(*) AS n FROM audit_logs WHERE actorId=? AND action='action-item'").get(studentId).n>0);
await call('portfolio-link',{kind:'website',label:'Unsafe',url:'javascript:alert(1)'},400);
console.log('PASS: persistent suggestions, duplicate saves, scheduling, reminder retries, rescheduling, completion, preferences, ownership, Arabic notifications, audit logging, URL validation');
sqlite.close();
