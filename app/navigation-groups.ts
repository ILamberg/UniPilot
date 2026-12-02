export type NavigationGroup = {id:string; title:string; items:string[]};

type GroupSpec = {id:string; en:string; ar:string; items:string[]};

const shared:GroupSpec[]=[
  {id:'home',en:'Home',ar:'الرئيسية',items:['overview','notifications']},
  {id:'community',en:'Community',ar:'المجتمع',items:['community','network','messages','communities','saved']},
];

const byRole:Record<string,GroupSpec[]>={
  student:[
    {id:'academic',en:'Academic',ar:'الأكاديمي',items:['academic','study-profile','schedule','transcript','exam-prep','university-life','official-news']},
    {id:'learning',en:'Learning',ar:'التعلّم',items:['learning','learning-hub','tutoring','digital-library','challenges']},
    {id:'career',en:'Career',ar:'المسار المهني',items:['career','opportunities','career-events','career-calendar','cv','projects']},
    {id:'ai',en:'AI tools',ar:'أدوات الذكاء',items:['advisor','success-hub','copilot','research-ai','next-hub']},
    {id:'workspace',en:'Workspace',ar:'مساحة العمل',items:['actions','my-workspace','team-projects','partnerships']},
  ],
  graduate:[
    {id:'career',en:'Career',ar:'المسار المهني',items:['career','opportunities','career-events','career-calendar','cv','projects']},
    {id:'learning',en:'Learning',ar:'التعلّم',items:['learning','learning-hub','challenges','skills-demand']},
    {id:'workspace',en:'Workspace',ar:'مساحة العمل',items:['actions','study-profile','next-hub','partnerships']},
  ],
  employer:[
    {id:'recruitment',en:'Recruitment',ar:'التوظيف',items:['talent','applications','opportunities','career-events']},
    {id:'organization',en:'Organization',ar:'المؤسسة',items:['company','partnerships','analytics','subscription']},
  ],
  university:[
    {id:'academic',en:'Academic',ar:'الأكاديمي',items:['students','departments','academic','reports']},
    {id:'communication',en:'Communication',ar:'التواصل',items:['news','official-news','community','messages']},
    {id:'institution',en:'Institution',ar:'المؤسسة',items:['universities','partnerships','analytics']},
  ],
  advisor:[
    {id:'students',en:'Students',ar:'الطلاب',items:['students','risk','interventions']},
    {id:'insights',en:'Insights',ar:'التحليلات',items:['analytics','reports']},
  ],
  admin:[
    {id:'administration',en:'Administration',ar:'الإدارة',items:['users','universities','companies','moderation']},
    {id:'content',en:'Content',ar:'المحتوى',items:['learning','opportunities','official-news','sources']},
    {id:'operations',en:'Operations',ar:'العمليات',items:['payments','subscription','analytics','partnerships']},
  ],
};

export function buildNavigationGroups(role:string, available:string[], locale:string):NavigationGroup[]{
  const specifications=[...shared,...(byRole[role]||byRole.student)];
  const allowed=new Set(available);
  const seen=new Set<string>();
  const groups=specifications.map(spec=>({
    id:spec.id,
    title:locale==='ar'?spec.ar:spec.en,
    items:spec.items.filter(id=>{
      if(!allowed.has(id)||seen.has(id))return false;
      seen.add(id);
      return true;
    }),
  })).filter(group=>group.items.length);
  const more=available.filter(id=>!seen.has(id));
  if(more.length)groups.push({id:'more',title:locale==='ar'?'المزيد':'More',items:more});
  return groups;
}

const mobilePriority:Record<string,string[]>={
  student:['overview','academic','community','messages'],
  graduate:['overview','opportunities','community','messages'],
  employer:['overview','talent','opportunities','messages'],
  university:['overview','academic','news','messages'],
  advisor:['overview','students','interventions','messages'],
  admin:['overview','users','moderation','messages'],
};

export function mobileNavigation(role:string,available:string[]):string[]{
  const allowed=new Set(available);
  return (mobilePriority[role]||mobilePriority.student).filter(id=>allowed.has(id)).slice(0,4);
}
