import {DatabaseSync} from 'node:sqlite';
const db=new DatabaseSync('.data/unipilot.sqlite',{readOnly:true});
const count=(sql)=>db.prepare(sql).get().n;
console.log(JSON.stringify({
  programs:count('SELECT COUNT(*) n FROM official_programs'),
  validatedPlans:count('SELECT COUNT(*) n FROM official_plan_versions'),
  courses:count('SELECT COUNT(*) n FROM official_courses'),
  officialNews:count("SELECT COUNT(*) n FROM university_news WHERE verificationKind='official-source'"),
  activeExternalJobs:count("SELECT COUNT(*) n FROM opportunities WHERE tenant='external' AND status='open' AND verificationStatus='source-active'"),
  verifiedEmployerJobs:count("SELECT COUNT(*) n FROM opportunities WHERE status='open' AND verificationStatus='verified'"),
  englishProgramNames:count('SELECT COUNT(*) n FROM official_programs WHERE nameEn IS NOT NULL'),
  lastCurriculumSync:db.prepare("SELECT MAX(lastSuccess) t FROM external_sources WHERE kind='curriculum'").get().t,
  newsSources:db.prepare("SELECT id,lastSuccess,status,failures FROM external_sources WHERE kind='news' ORDER BY id").all(),
  opportunitySources:db.prepare("SELECT id,lastSuccess,status,failures FROM external_sources WHERE kind='opportunities'").all()
},null,2));
