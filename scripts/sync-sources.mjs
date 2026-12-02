import {openLocalDB} from './local-db.mjs';
import {seedSources,synchronizeSource} from '../dist/jobs.js';
const {sqlite,DB}=await openLocalDB();await seedSources(DB);
const requested=process.argv[2];
if(requested){console.log(requested,await synchronizeSource(DB,requested))}else{
 for(const source of sqlite.prepare("SELECT id FROM external_sources WHERE enabled=1 AND kind IN ('news','catalog') ORDER BY kind").all()){console.log(source.id,await synchronizeSource(DB,source.id));await new Promise(r=>setTimeout(r,1000))}
 for(const source of sqlite.prepare("SELECT id FROM external_sources WHERE enabled=1 AND kind='curriculum' AND (lastSuccess IS NULL OR nextRun<=?) ORDER BY id").all(new Date().toISOString())){console.log(source.id,await synchronizeSource(DB,source.id));await new Promise(r=>setTimeout(r,1000))}
}
console.log(JSON.stringify({programs:sqlite.prepare('SELECT COUNT(*) n FROM official_programs').get().n,plans:sqlite.prepare("SELECT COUNT(*) n FROM official_programs WHERE status='supported'").get().n,courses:sqlite.prepare('SELECT COUNT(*) n FROM official_courses').get().n,news:sqlite.prepare("SELECT COUNT(*) n FROM university_news WHERE tenant='official'").get().n}));sqlite.close();
