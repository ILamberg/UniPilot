export const palestinianUniversities: [string,string,string][] = [
  ['najah','An-Najah National University','جامعة النجاح الوطنية'],
  ['birzeit','Birzeit University','جامعة بيرزيت'],
  ['ppu','Palestine Polytechnic University','جامعة بوليتكنك فلسطين'],
  ['aaup','Arab American University','الجامعة العربية الأمريكية'],
  ['alquds','Al-Quds University','جامعة القدس'],
  ['hebron','Hebron University','جامعة الخليل'],
  ['bethlehem','Bethlehem University','جامعة بيت لحم'],
  ['ptuk','Palestine Technical University – Kadoorie','جامعة فلسطين التقنية – خضوري'],
  ['qou','Al-Quds Open University','جامعة القدس المفتوحة'],
  ['pua','Palestine Ahliya University','جامعة فلسطين الأهلية'],
  ['istiqlal','Al-Istiqlal University','جامعة الاستقلال'],
  ['iug','Islamic University of Gaza','الجامعة الإسلامية بغزة'],
  ['azhar-gaza','Al-Azhar University – Gaza','جامعة الأزهر – غزة'],
  ['alaqsa','Al-Aqsa University','جامعة الأقصى']
];

// These are broad study fields for profile matching, not official university programs.
export const studyFields: [string,string,string][] = [
  ['computer-science','Computer Science','علوم الحاسوب'],
  ['software-engineering','Software Engineering','هندسة البرمجيات'],
  ['information-technology','Information Technology','تكنولوجيا المعلومات'],
  ['data-analytics','Data Analytics','تحليل البيانات'],
  ['cybersecurity','Cybersecurity','الأمن السيبراني'],
  ['graphic-design','Graphic Design','التصميم الجرافيكي'],
  ['business','Business','إدارة الأعمال'],
  ['engineering-general','Engineering','الهندسة'],
  ['marketing','Marketing','التسويق'],
  ['medicine','Medicine','الطب'],
  ['mis','Management Information Systems','نظم المعلومات الإدارية']
];

export const demoVideos=[
  {id:'rfscVS0vtbw',title:'Learn Python - Full Course for Beginners',channel:'freeCodeCamp.org',language:'en',duration:'4h 26m',level:'beginner',skills:['python'],majors:['computer-science','software-engineering','data-analytics','mis'],verifiedLink:true},
  {id:'HXV3zeQKqGY',title:'SQL Tutorial - Full Database Course for Beginners',channel:'freeCodeCamp.org',language:'en',duration:'4h 20m',level:'beginner',skills:['sql'],majors:['computer-science','data-analytics','mis','business'],verifiedLink:true},
  {id:'RBSGKlAvoiM',title:'Data Structures Easy to Advanced Course',channel:'freeCodeCamp.org',language:'en',duration:'8h',level:'advanced',skills:['python'],majors:['computer-science','software-engineering'],verifiedLink:true},
  {id:'zzhSFobLkYw',title:'Course overview: Figma Design for beginners',channel:'Figma',language:'en',duration:'Video',level:'beginner',skills:['design'],majors:['graphic-design','marketing'],verifiedLink:true},
  {id:'r1BIE9yxXSs',title:'Learn SQL in Arabic - MySQL Tutorial',channel:'Coder Shiyar',language:'ar',duration:'3h 7m',level:'beginner',skills:['sql'],majors:['computer-science','data-analytics','mis','business'],verifiedLink:true},
  {id:'ASawLCaWNzI',title:'شرح فيجما للمبتدئين',channel:'Amir Yousry',language:'ar',duration:'Video',level:'beginner',skills:['design'],majors:['graphic-design','marketing'],verifiedLink:true}
];

export const demoVideoTopics=[
  {title:'Data structures',query:'data structures tutorial',majors:['computer-science','software-engineering'],skills:['python'],language:'en'},
  {title:'SQL and business analytics',query:'SQL business analytics tutorial',majors:['mis','data-analytics','business'],skills:['sql'],language:'en'},
  {title:'Power BI dashboards',query:'Power BI beginners tutorial',majors:['mis','data-analytics','business'],skills:['powerbi'],language:'en'},
  {title:'Anatomy fundamentals',query:'anatomy fundamentals medical students',majors:['medicine'],skills:[],language:'en'},
  {title:'شرح البرمجة بالعربية',query:'شرح بايثون للمبتدئين بالعربي',majors:['computer-science','software-engineering','mis'],skills:['python'],language:'ar'},
  {title:'مبادئ التصميم الجرافيكي',query:'شرح مبادئ التصميم الجرافيكي بالعربي',majors:['graphic-design'],skills:[],language:'ar'}
];
