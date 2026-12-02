import {skills} from './catalog';
const bi=(en:string,ar:string)=>({en,ar});
export function actionSuggestions(state:any){
  if(!['student','graduate'].includes(state.user?.role))return [];
  const suggestions:any[]=skills.filter(s=>Number(state.levels?.[s.id]||0)<60).slice(0,2).map(s=>({
    recommendationKey:`skill:${s.id}`,kind:'skill',route:'learning-hub',
    title:bi(`Improve ${s.name.en}`,`طوّر مهارة ${s.name.ar}`),
    reason:bi(`Your recorded level is ${state.levels?.[s.id]||0}%.`, `مستواك المسجل هو ${state.levels?.[s.id]||0}٪.`)
  }));
  if(!state.projects?.length)suggestions.push({recommendationKey:'portfolio:first',kind:'portfolio',route:'projects',title:bi('Create a portfolio project','أنشئ مشروعاً لملف أعمالك'),reason:bi('You have no project evidence yet.','لا يوجد دليل مشروع في ملفك بعد.')});
  if(!state.cvs?.length)suggestions.push({recommendationKey:'cv:first',kind:'cv',route:'cv',title:bi('Prepare your CV','حضّر سيرتك الذاتية'),reason:bi('Your CV collection is empty.','لا توجد سيرة ذاتية محفوظة بعد.')});
  if(state.opportunities?.some((o:any)=>o.status==='open'&&o.type==='internship'))suggestions.push({recommendationKey:'career:internships',kind:'career',route:'opportunities',title:bi('Review open internships','راجع فرص التدريب المفتوحة'),reason:bi('Internships are available in your workspace.','تتوفر فرص تدريب في مساحة عملك.')});
  return suggestions;
}
