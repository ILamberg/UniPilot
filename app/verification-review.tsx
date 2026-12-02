import {useEffect,useState} from 'react';
import {toast} from 'sonner';

type Submission={id:string;kind:string;name:string;email:string;filename:string;details:string;universityId?:string;submittedAt:string};

export default function VerificationReviewQueue(){
  const [items,setItems]=useState<Submission[]>([]);
  const [reasons,setReasons]=useState<Record<string,string>>({});
  const [reviewed,setReviewed]=useState<Record<string,boolean>>({});
  const [busy,setBusy]=useState('');
  const refresh=async()=>{
    const response=await fetch('/api/verification-queue');
    if(!response.ok)return;
    const result=await response.json() as {submissions:Submission[]};
    setItems(result.submissions||[]);
  };
  useEffect(()=>{void refresh()},[]);
  const decide=async(id:string,decision:'approved'|'rejected')=>{
    setBusy(id);
    try{
      const response=await fetch('/api/verification-review',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,decision,reason:reasons[id],reviewedEvidence:reviewed[id]===true})});
      const result=await response.json() as {error?:string};
      if(!response.ok)throw new Error(result.error||'Review could not be saved');
      toast.success(`Verification ${decision}`);
      await refresh();
    }catch(error){toast.error(error instanceof Error?error.message:'Review could not be saved')}
    finally{setBusy('')}
  };
  return <div className="verification-review-queue"><h3>Organization verification</h3><p>Inspect the private document and the institution details before making a decision. Approval grants role-specific access.</p>{items.length===0?<p>No evidence awaiting review.</p>:items.map(item=><article className="card" key={item.id}><div className="flex-between"><strong>{item.name} · {item.kind}</strong><small>{new Date(item.submittedAt).toLocaleDateString()}</small></div><p>{item.email} · {item.universityId||'Company'}</p><p>{item.details}</p><a className="outline" href={`/api/verification-file?id=${encodeURIComponent(item.id)}`} target="_blank" rel="noreferrer">Download private evidence: {item.filename}</a><label className="field">Decision reason<textarea value={reasons[item.id]||''} minLength={20} maxLength={2000} onChange={event=>setReasons({...reasons,[item.id]:event.target.value})}/></label><label className="check-label"><input type="checkbox" checked={reviewed[item.id]||false} onChange={event=>setReviewed({...reviewed,[item.id]:event.target.checked})}/> I inspected the evidence and checked the claimed affiliation.</label><div className="form-actions"><button className="primary" disabled={busy===item.id||!reviewed[item.id]||(reasons[item.id]||'').trim().length<20} onClick={()=>decide(item.id,'approved')}>Approve</button><button className="outline" disabled={busy===item.id||!reviewed[item.id]||(reasons[item.id]||'').trim().length<20} onClick={()=>decide(item.id,'rejected')}>Reject</button></div></article>)}</div>;
}
