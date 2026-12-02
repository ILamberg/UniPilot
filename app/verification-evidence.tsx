import {useEffect,useState} from 'react';
import {toast} from 'sonner';

type Submission={id:string;filename:string;status:string;submittedAt:string;decisionReason?:string|null};

export default function VerificationEvidence({locale,kind,onRefresh}:{locale:string;kind:'university'|'employer';onRefresh:()=>Promise<void>}){
  const [submissions,setSubmissions]=useState<Submission[]>([]);
  const [details,setDetails]=useState('');
  const [file,setFile]=useState<File|null>(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const refresh=async()=>{
    const response=await fetch('/api/verification-status');
    if(!response.ok)return;
    const result=await response.json() as {submissions:Submission[]};
    setSubmissions(result.submissions||[]);
  };
  useEffect(()=>{void refresh()},[]);
  const submit=async(event:React.FormEvent)=>{
    event.preventDefault();
    if(!file)return;
    setBusy(true);setError('');
    try{
      const body=new FormData();body.set('details',details);body.set('file',file);
      const response=await fetch('/api/verification-submit',{method:'POST',body});
      const result=await response.json() as {error?:string;notice?:string};
      if(!response.ok)throw new Error(result.error||'Evidence could not be submitted');
      setFile(null);setDetails('');
      await Promise.all([refresh(),onRefresh()]);
      toast.success(locale==='ar'?'تم إرسال المستند للمراجعة':'Evidence submitted for review');
    }catch(caught){setError(caught instanceof Error?caught.message:'Evidence could not be submitted')}
    finally{setBusy(false)}
  };
  return <section className="verification-evidence">
    <h3>{locale==='ar'?'إثبات الصفة المؤسسية':'Prove your organization role'}</h3>
    <p>{locale==='ar'?'أرسل مستنداً رسمياً يثبت دورك في المؤسسة مع شرح قصير. يُحفظ الملف بشكل خاص ولا يمنح الإرسال موافقة تلقائية.':kind==='university'?'Submit an official document showing your university role and explain your affiliation. The file stays private; submission does not grant automatic approval.':'Submit an official document showing your company role and explain your affiliation. The file stays private; submission does not grant automatic approval.'}</p>
    {submissions.length>0&&<div className="verification-submissions">{submissions.map(item=><div key={item.id}><strong>{item.filename}</strong><span>{item.status} · {new Date(item.submittedAt).toLocaleDateString(locale==='ar'?'ar':'en')}</span>{item.decisionReason&&<small>{item.decisionReason}</small>}</div>)}</div>}
    <form onSubmit={submit} className="form-grid">
      <label className="field">{locale==='ar'?'دورك والجهة التي تمثلها':'Your role and institution'}<textarea value={details} onChange={event=>setDetails(event.target.value)} minLength={20} maxLength={2000} required placeholder={locale==='ar'?'اذكر وظيفتك والقسم ورابط دليل الموظفين إن وجد':'Include your job title, department, and an official staff-directory link if available'}/></label>
      <label className="field">{locale==='ar'?'مستند رسمي (PDF أو PNG أو JPEG، أقل من 2 ميغابايت)':'Official document (PDF, PNG, or JPEG, under 2 MB)'}<input type="file" accept="application/pdf,image/png,image/jpeg" required onChange={event=>setFile(event.target.files?.[0]||null)}/></label>
      {error&&<p role="alert" className="notice">{error}</p>}
      <button className="primary" disabled={busy||!file||details.trim().length<20}>{busy?(locale==='ar'?'جارٍ الإرسال…':'Submitting…'):(locale==='ar'?'أرسل للمراجعة':'Submit for review')}</button>
    </form>
  </section>
}
