import React from 'react';
import {useApp} from './workspace-context';
import {Section} from './ui';
import {CalendarDays,ScanLine,BookOpen,Users,GraduationCap,Sparkles,ShieldCheck,Briefcase,BarChart3,Award,Compass,Building2} from 'lucide-react';
const items:[string,string,string,string,string,any][]=[
 ['schedule','Smart Schedule Builder','منشئ الجدول الذكي','Published course prerequisites + manually entered sections','متطلبات منشورة للمقررات وشعب تدخلها بنفسك',CalendarDays],
 ['transcript','Transcript Review','مراجعة كشف العلامات','Review every row before changing progress','راجع كل صف قبل تحديث تقدمك الأكاديمي',ScanLine],
 ['exam-prep','Exam Preparation','الاستعداد للامتحانات','Revision blocks and practice recall','جلسات مراجعة وأسئلة استذكار تدريبية',BookOpen],
 ['tutoring','Peer Tutoring','دروس الأقران','Approved tutor profiles and free bookings','ملفات معتمدة للمدرسين وحجوزات مجانية',Users],
 ['scholarships','Scholarships','المنح الدراسية','Sourced announcements and personal tracking','إعلانات موثقة المصدر وتتبع شخصي',GraduationCap],
 ['major-switch','Major Switching','تغيير التخصص','Compare published Najah course requirements','قارن متطلبات التخصصات المنشورة في النجاح',Compass],
 ['mentorship','Live Mentorship','الإرشاد المباشر','Approved mentors and text consultations','مرشدون معتمدون واستشارات نصية',Users],
 ['challenges','Skill Challenges','تحديات المهارات','Employer rubrics and submitted evidence','معايير تقييم أصحاب العمل وأدلة الإنجاز',ShieldCheck],
 ['career-fair','Virtual Career Fair','معرض التوظيف الافتراضي','Booths, event agenda and employer contact','أجنحة وجدول فعاليات وتواصل مع أصحاب العمل',Briefcase],
 ['skills-demand','Skills Demand','الطلب على المهارات','Dated job-posting sample with counts','عينة مؤرخة من الوظائف المنشورة مع أعدادها',BarChart3],
 ['credentials','Digital Credentials','الشهادات الرقمية','Public verification of platform achievements','تحقق علني من إنجازات المنصة',Award],
 ['copilot','Proactive Copilot','المساعد الاستباقي','Event-based actions with controls','اقتراحات مرتبطة بالأحداث مع خيارات للتحكم',Sparkles],
 ['zajel','Zajel Companion','مرافق زاجل','Official public links + your own entries','روابط رسمية عامة ومدخلاتك الشخصية',Building2]
];
export function SuccessHub(){const {locale,go,state}=useApp(),L=(en:string,ar:string)=>locale==='ar'?ar:en;return <Section title={L('Student Success Studio','استوديو نجاح الطالب')} description={L('Connected tools built on your existing UniPilot records. Each card states the provenance and availability of its data.','أدوات مترابطة تبنى على سجلات UniPilot الحالية. توضح كل بطاقة مصدر بياناتها ومدى توفرها.')}><div className="success-grid">{items.filter(([id])=>!['schedule','transcript','major-switch','zajel'].includes(id)||['student','graduate'].includes(state.user.role)).map(([id,en,ar,description,descriptionAr,Icon])=><button className="card success-card" key={id} onClick={()=>go(id)}><span className="feature-icon"><Icon size={20}/></span><h3>{L(en,ar)}</h3><p>{L(description,descriptionAr)}</p><span className="text-btn">{L('Open tool','افتح الأداة')} →</span></button>)}</div></Section>}
