"use client";

import React from 'react';
import {ArrowRight,ArrowUpRight,BarChart3,Bell,BookOpen,BriefcaseBusiness,CalendarDays,CheckCircle2,ChevronRight,Compass,FileText,GraduationCap,Layers3,MessageCircle,Sparkles,Target,Users} from 'lucide-react';
import type {LucideIcon} from 'lucide-react';
import {useApp} from './workspace-context';
import './role-dashboard.css';

type Metric={label:string;value:string|number;hint:string;route:string;icon:LucideIcon};
type RecordItem={id:string;title:string;detail:string;route:string;icon:LucideIcon};
type Feature={title:string;description:string;route:string;icon:LucideIcon;count?:number};

export default function RoleDashboard(){
  const {state,txt,go,locale}=useApp();
  const L=(en:string,ar:string)=>locale==='ar'?ar:en;
  const role=state.user.role as string;
  const opportunities=(state.opportunities||[]).filter((o:any)=>o.status==='open');
  const owned=opportunities.filter((o:any)=>o.ownerId===state.user.id);
  const applications=state.applications||[];
  const news=[...(state.officialNews||[]),...(state.news||[])];
  const events=state.careerEvents||[];
  const people=state.people||[];
  const actionItems=[...(state.actionItems||[]).filter((a:any)=>!['completed','dismissed'].includes(a.status)),...(state.actionSuggestions||[])];
  const exams=state.advanced?.exams||[];
  const studySections=state.advanced?.scheduleSections||[];
  const unread=(state.notifications||[]).filter((n:any)=>!n.read).length;
  const skillCount=Object.values(state.levels||{}).filter((value:any)=>Number(value)>0).length;
  const completion=Math.max(0,Math.min(100,Math.round((Number(state.profile?.completedCredits)||0)/Math.max(1,Number(state.profile?.requiredCredits)||1)*100)));
  const name=String(state.user.name||'').trim().split(/\s+/)[0];
  const text=(value:any)=>{
    if(typeof value==='string'&&value.startsWith('{')){try{const translated=JSON.parse(value);if(translated&&typeof translated==='object'&&('en' in translated||'ar' in translated))return String(txt(translated)||'')}catch{}}
    return String(txt(value)||'');
  };
  const dateLabel=(value:any)=>{
    const date=new Date(String(value||''));
    return Number.isNaN(date.valueOf())?L('Campus event','فعالية جامعية'):date.toLocaleDateString(locale==='ar'?'ar':'en',{month:'short',day:'numeric',year:'numeric'});
  };
  const row=(item:any,route:string,icon:LucideIcon,title:any,detail:any):RecordItem=>({id:String(item.id||route+title),title:text(title),detail:text(detail),route,icon});
  const opportunityRows=opportunities.slice(0,4).map((o:any)=>row(o,'opportunities',BriefcaseBusiness,o.title,o.company||L('Opportunity','فرصة')));
  const newsRows=news.slice(0,4).map((n:any)=>row(n,n.canonicalUrl?'official-news':'news',FileText,n.title,L('University update','مستجد جامعي')));
  const eventRows=events.slice(0,4).map((e:any)=>row(e,'career-events',CalendarDays,e.title,e.location||L('Career event','فعالية مهنية')));
  const applicationRows=applications.slice(0,4).map((a:any)=>row(a,role==='employer'?'applications':'opportunities',FileText,a.title||a.name||L('Application','طلب'),a.status||L('Application','طلب')));
  const actionRows=actionItems.slice(0,4).map((a:any)=>row(a,a.route||'actions',Target,a.title,a.reason||a.status||L('Next action','خطوة تالية')));
  const examRows=exams.slice(0,4).map((e:any)=>row(e,'exam-prep',CalendarDays,e.title,e.examAt?new Date(e.examAt).toLocaleDateString(locale):L('Exam preparation','الاستعداد للامتحان')));
  const candidateRows=people.slice(0,4).map((p:any)=>row(p,'talent',Users,p.name,p.studyField||L('Opted-in candidate','مرشح وافق على الظهور')));
  const studentRows=people.slice(0,4).map((p:any)=>row(p,'students',GraduationCap,p.name,p.studyField||L('Student record','سجل طالب')));

  const setting={
    student:{eyebrow:L('ACADEMIC WORKSPACE','المساحة الأكاديمية'),title:L(`Make today count${name?', '+name:''}.`,`${name?name+'، ':''}اجعل اليوم خطوة للأمام.`),description:L('Your studies, guidance and next opportunities are connected here.','دراستك وإرشادك وفرصك القادمة مترابطة هنا.'),mainRoute:'academic',mainLabel:L('Open study plan','افتح الخطة الدراسية'),accent:'student',metrics:[
      {label:L('Degree progress','تقدم الدرجة'),value:`${completion}%`,hint:L('Completed credits','الساعات المنجزة'),route:'academic',icon:GraduationCap},
      {label:L('Upcoming exams','الامتحانات القادمة'),value:exams.length,hint:L('In your preparation plan','ضمن خطة الاستعداد'),route:'exam-prep',icon:CalendarDays},
      {label:L('Learning activity','النشاط التعليمي'),value:(state.videoProgress||[]).length,hint:L('Topics in progress','مواضيع قيد التعلم'),route:'learning-hub',icon:BookOpen},
      {label:L('Open opportunities','الفرص المتاحة'),value:opportunities.length,hint:L('Explore your options','استكشف خياراتك'),route:'opportunities',icon:BriefcaseBusiness}],
      focus:[{title:L('Your next steps','خطواتك التالية'),route:'actions',items:actionRows},{title:L('Your upcoming schedule','جدولك القادم'),route:'schedule',items:examRows.length?examRows:studySections.slice(0,4).map((s:any)=>row(s,'schedule',CalendarDays,s.courseName||s.title||s.sectionCode||L('Course section','شعبة مساق'),s.day||L('Study schedule','الجدول الدراسي')))}],
      rail:[{title:L('University updates','مستجدات الجامعة'),route:'official-news',items:newsRows},{title:L('Career opportunities','الفرص المهنية'),route:'opportunities',items:opportunityRows}],
      features:[{title:L('Academic plan','الخطة الأكاديمية'),description:L('Courses and degree requirements','المساقات ومتطلبات الدرجة'),route:'academic',icon:GraduationCap},{title:L('AI advisor','المرشد الذكي'),description:L('Guidance for your choices','إرشاد لخياراتك'),route:'advisor',icon:Sparkles},{title:L('Learning hub','مركز التعلم'),description:L('Build knowledge and skills','طوّر معرفتك ومهاراتك'),route:'learning-hub',icon:BookOpen},{title:L('Community','المجتمع'),description:L('Learn with others','تعلّم مع الآخرين'),route:'community',icon:Users}]},
    graduate:{eyebrow:L('CAREER WORKSPACE','المساحة المهنية'),title:L(`Shape your next move${name?', '+name:''}.`,`${name?name+'، ':''}شكّل خطوتك القادمة.`),description:L('Keep your opportunities, applications and professional growth in focus.','تابع فرصك وطلباتك ونموك المهني بوضوح.'),mainRoute:'opportunities',mainLabel:L('Explore opportunities','استكشف الفرص'),accent:'graduate',metrics:[
      {label:L('Open jobs','الوظائف المتاحة'),value:opportunities.filter((o:any)=>o.type==='job').length,hint:L('Published opportunities','فرص منشورة'),route:'opportunities',icon:BriefcaseBusiness},
      {label:L('Applications','طلبات التقديم'),value:applications.length,hint:L('Your active pipeline','طلباتك الحالية'),route:'opportunities',icon:FileText},
      {label:L('Skills developed','المهارات المطوّرة'),value:skillCount,hint:L('Your documented skills','مهاراتك الموثقة'),route:'learning',icon:Target},
      {label:L('Career events','الفعاليات المهنية'),value:events.length,hint:L('Meet the community','تواصل مع المجتمع'),route:'career-events',icon:CalendarDays}],
      focus:[{title:L('Applications in motion','طلباتك الجارية'),route:'opportunities',items:applicationRows},{title:L('Open opportunities','الفرص المتاحة'),route:'opportunities',items:opportunityRows}],
      rail:[{title:L('Career events','الفعاليات المهنية'),route:'career-events',items:eventRows},{title:L('Your next actions','خطواتك التالية'),route:'actions',items:actionRows}],
      features:[{title:L('Career path','المسار المهني'),description:L('Plan your direction','خطط لاتجاهك'),route:'career',icon:Compass},{title:L('Portfolio','ملف الأعمال'),description:L('Show your work','اعرض أعمالك'),route:'projects',icon:Layers3},{title:L('Professional network','الشبكة المهنية'),description:L('Build connections','ابنِ علاقاتك'),route:'network',icon:Users},{title:L('Messages','الرسائل'),description:L('Stay in touch','ابقَ على تواصل'),route:'messages',icon:MessageCircle}]},
    employer:{eyebrow:L('RECRUITMENT WORKSPACE','مساحة التوظيف'),title:L('Recruit with a clearer picture.','وظّف برؤية أوضح.'),description:L('Your candidates, listings and recruitment pipeline in one purposeful view.','المرشحون والفرص ومسار التوظيف في واجهة واضحة.'),mainRoute:'talent',mainLabel:L('Discover talent','اكتشف المواهب'),accent:'employer',metrics:[
      {label:L('Active listings','الفرص النشطة'),value:owned.length,hint:L('Your published roles','فرصك المنشورة'),route:'opportunities',icon:BriefcaseBusiness},
      {label:L('Applications','طلبات التقديم'),value:applications.length,hint:L('Candidates in pipeline','مرشحون في المسار'),route:'applications',icon:FileText},
      {label:L('Opted-in talent','المواهب المتاحة'),value:people.length,hint:L('Shared profiles only','ملفات وافقت على الظهور'),route:'talent',icon:Users},
      {label:L('Interviews','المقابلات'),value:(state.interviews||[]).length,hint:L('Scheduled conversations','مقابلات مجدولة'),route:'applications',icon:CalendarDays}],
      focus:[{title:L('Recruitment pipeline','مسار التوظيف'),route:'applications',items:applicationRows},{title:L('People to discover','مواهب للاكتشاف'),route:'talent',items:candidateRows}],
      rail:[{title:L('Your active opportunities','فرصك النشطة'),route:'opportunities',items:owned.slice(0,4).map((o:any)=>row(o,'opportunities',BriefcaseBusiness,o.title,o.type||L('Listing','فرصة')))}],
      features:[{title:L('Talent discovery','اكتشاف المواهب'),description:L('Search opted-in profiles','ابحث في الملفات المتاحة'),route:'talent',icon:Users},{title:L('Recruitment','التوظيف'),description:L('Review applications','راجع الطلبات'),route:'applications',icon:FileText},{title:L('Post an opportunity','انشر فرصة'),description:L('Jobs and internships','وظائف وتدريب'),route:'opportunities',icon:BriefcaseBusiness},{title:L('Analytics','التحليلات'),description:L('Understand your pipeline','افهم مسار التوظيف'),route:'analytics',icon:BarChart3}]},
    university:{eyebrow:L('INSTITUTION WORKSPACE','المساحة المؤسسية'),title:L('Support the whole student journey.','ادعم رحلة الطالب كاملة.'),description:L('Keep academic activity, announcements and student support connected.','اربط النشاط الأكاديمي والإعلانات ودعم الطلاب.'),mainRoute:'news',mainLabel:L('Manage announcements','أدر الإعلانات'),accent:'university',metrics:[
      {label:L('Students','الطلاب'),value:people.length,hint:L('Your institution','مؤسستك'),route:'students',icon:Users},
      {label:L('Announcements','الإعلانات'),value:(state.news||[]).length,hint:L('Published updates','مستجدات منشورة'),route:'news',icon:FileText},
      {label:L('Events','الفعاليات'),value:(state.events||[]).length,hint:L('Campus activity','نشاط الجامعة'),route:'news',icon:CalendarDays},
      {label:L('Interventions','التدخلات'),value:(state.interventions||[]).length,hint:L('Student support','دعم الطلاب'),route:'students',icon:Target}],
      focus:[{title:L('Latest announcements','أحدث الإعلانات'),route:'news',items:newsRows},{title:L('Students in focus','طلاب في الواجهة'),route:'students',items:studentRows}],
      rail:[{title:L('University events','الفعاليات الجامعية'),route:'news',items:(state.events||[]).slice(0,4).map((e:any)=>row(e,'news',CalendarDays,e.title,dateLabel(e.date)))}],
      features:[{title:L('Academic management','الإدارة الأكاديمية'),description:L('Courses and plans','المساقات والخطط'),route:'academic',icon:BookOpen},{title:L('Student insights','رؤى الطلاب'),description:L('Support academic progress','ادعم التقدم الأكاديمي'),route:'analytics',icon:BarChart3},{title:L('Community','المجتمع'),description:L('Connect your campus','اربط مجتمع الجامعة'),route:'community',icon:Users},{title:L('Messages','الرسائل'),description:L('Respond to students','تواصل مع الطلاب'),route:'messages',icon:MessageCircle}]},
  } as Record<string,{eyebrow:string;title:string;description:string;mainRoute:string;mainLabel:string;accent:string;metrics:Metric[];focus:{title:string;route:string;items:RecordItem[]}[];rail:{title:string;route:string;items:RecordItem[]}[];features:Feature[]}>;
  const current=setting[role]||setting.student;
  const inbox=(state.conversations||[]).length;
  return <div className={'role-dashboard role-dashboard-'+current.accent}>
    <section className="role-hero"><div className="role-hero-copy"><span className="role-kicker"><span/>{current.eyebrow}</span><h2>{current.title}</h2><p>{current.description}</p><div className="role-hero-actions"><button className="role-hero-primary" onClick={()=>go(current.mainRoute)}>{current.mainLabel}<ArrowUpRight size={18}/></button><button className="role-hero-secondary" onClick={()=>go('messages')}><MessageCircle size={17}/>{L('Messages','الرسائل')}{inbox>0&&<span>{inbox}</span>}</button></div></div><div className="role-hero-signal" aria-hidden="true"><div className="role-signal-orbit"><div className="role-signal-core"><GraduationCap size={32}/></div></div><span className="role-signal-label top">UNIPILOT</span><span className="role-signal-label bottom">{role.toUpperCase()}</span></div></section>
    <div className="role-metrics" aria-label={L('Workspace metrics','مقاييس مساحة العمل')}>{current.metrics.map(({label,value,hint,route,icon:Icon})=><button className="role-metric" onClick={()=>go(route)} key={label}><span className="role-metric-head"><span>{label}</span><Icon size={17}/></span><strong>{value}</strong><span className="role-metric-foot">{hint}<ArrowUpRight size={15}/></span></button>)}</div>
    <div className="role-workspace"><div className="role-main-column"><div className="role-section-heading"><span className="role-section-eyebrow">{L('IN FOCUS','في الواجهة')}</span><h3>{L('Your work, organized.','عملك، بوضوح.')}</h3></div><div className="role-focus-grid">{current.focus.map((panel,index)=><section className={'role-panel role-panel-'+index} key={panel.title}><header><span className="role-panel-number">0{index+1}</span><div><h4>{panel.title}</h4><small>{panel.items.length} {L('items','عناصر')}</small></div><button aria-label={L('View all','عرض الكل')+' — '+panel.title} onClick={()=>go(panel.route)}><ArrowUpRight size={18}/></button></header><div className="role-panel-list">{panel.items.map(item=><button key={item.id} onClick={()=>go(item.route)} className="role-record"><span className="role-record-icon"><item.icon size={17}/></span><span><strong dir="auto">{item.title}</strong><small dir="auto">{item.detail}</small></span><ChevronRight size={16}/></button>)}{!panel.items.length&&<div className="role-empty"><CheckCircle2 size={21}/><span>{L('Nothing pending here yet.','لا عناصر قيد المتابعة هنا بعد.')}</span><button onClick={()=>go(panel.route)}>{L('Open section','افتح القسم')}<ArrowRight size={14}/></button></div>}</div></section>)}</div></div><aside className="role-side-column"><div className="role-section-heading"><span className="role-section-eyebrow">{L('STAY CONNECTED','ابقَ على اطلاع')}</span><h3>{L('Around your workspace','حول مساحتك')}</h3></div>{current.rail.map(panel=><section className="role-side-panel" key={panel.title}><header><h4>{panel.title}</h4><button aria-label={L('View all','عرض الكل')+' — '+panel.title} onClick={()=>go(panel.route)}><ArrowUpRight size={17}/></button></header>{panel.items.map(item=><button key={item.id} className="role-side-item" onClick={()=>go(item.route)}><span className="role-side-dot"/><span><strong dir="auto">{item.title}</strong><small dir="auto">{item.detail}</small></span></button>)}{!panel.items.length&&<p className="role-side-empty">{L('No updates yet.','لا توجد مستجدات بعد.')}</p>}</section>)}<button className="role-inbox" onClick={()=>go('notifications')}><span><Bell size={18}/>{L('Notifications','الإشعارات')}</span><strong>{unread}</strong><ArrowUpRight size={16}/></button></aside></div>
    <section className="role-feature-section"><div className="role-section-heading"><span className="role-section-eyebrow">{L('YOUR TOOLS','أدواتك')}</span><h3>{L('Move to the next task.','انتقل إلى المهمة التالية.')}</h3></div><div className="role-feature-grid">{current.features.map(({title,description,route,icon:Icon})=><button className="role-feature" key={route} onClick={()=>go(route)}><span className="role-feature-icon"><Icon size={21}/></span><span><strong>{title}</strong><small>{description}</small></span><ArrowUpRight size={17}/></button>)}</div></section>
  </div>;
}
