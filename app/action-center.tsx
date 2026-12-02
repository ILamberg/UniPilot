import React,{useState} from 'react';
import {useApp} from './workspace-context';
import {Section,Field,Empty} from './ui';
import {Detail} from './editor';

export function ActionCenter(){
  const {state,t,txt,act,busy,go,locale}=useApp();
  const [selected,setSelected]=useState<any>(null),[date,setDate]=useState(''),[history,setHistory]=useState(false);
  const label=(en:string,ar:string)=>locale==='ar'?ar:en;
  const payload=(item:any,status:string,scheduledAt?:string)=>({...(item.id?{id:item.id}:{recommendationKey:item.recommendationKey}),status,scheduledAt});
  const save=(item:any,status:string)=>act('action-item',payload(item,status));
  const schedule=(item:any)=>{setSelected(item);setDate('')};
  const items=(state.actionItems||[]).filter((item:any)=>history?['completed','dismissed'].includes(item.status):!['completed','dismissed'].includes(item.status));
  return <>
    <Section title="Your Next Best Actions" description="Each action is based on data in your profile.">
      <div className="two-col">{(state.actionSuggestions||[]).map((item:any)=><article className="card" key={item.recommendationKey}>
        <span className="eyebrow">{t(item.kind)}</span><h3>{txt(item.title)}</h3><p>{txt(item.reason)}</p>
        <div className="form-actions"><button className="primary" onClick={()=>go(item.route)}>{t('Start')}</button><button className="outline" disabled={busy} onClick={()=>save(item,'saved')}>{t('Save')}</button><button className="outline" disabled={busy} onClick={()=>schedule(item)}>{label('Schedule','جدولة')}</button><button className="text-btn" disabled={busy} onClick={()=>save(item,'dismissed')}>{t('Dismiss')}</button></div>
      </article>)}</div>{!state.actionSuggestions?.length&&<p>{label('You have reviewed all current suggestions.','راجعت جميع الاقتراحات الحالية.')}</p>}
    </Section>
    <Section title="My actions">
      <button className="outline" aria-pressed={history} onClick={()=>setHistory(!history)}>{history?label('Show active actions','عرض الخطوات النشطة'):label('Show completed and dismissed','عرض المكتملة والمستبعدة')}</button>
      {items.map((item:any)=><article className="simple-row" key={item.id}><div><strong>{txt(item.title)}</strong><p>{txt(item.reason)}</p><small>{t(item.status)}{item.scheduledAt&&<> · <time dateTime={item.scheduledAt}>{new Date(item.scheduledAt).toLocaleString(locale==='ar'?'ar':'en')}</time></>}</small></div><div className="form-actions">
        {history?<button className="outline" disabled={busy} onClick={()=>save(item,'saved')}>{label('Reopen','إعادة فتح')}</button>:<><button className="outline" onClick={()=>go(item.route||'actions')}>{t('Start')}</button><button className="outline" disabled={busy} onClick={()=>schedule(item)}>{label('Schedule','جدولة')}</button><button className="text-btn" disabled={busy} onClick={()=>save(item,'completed')}>{t('Complete')}</button><button className="text-btn" disabled={busy} onClick={()=>save(item,'dismissed')}>{t('Dismiss')}</button></>}
      </div></article>)}{!items.length&&<Empty/>}
    </Section>
    {selected&&<Detail title={label('Schedule action','جدولة خطوة')} onClose={()=>setSelected(null)}><h3>{txt(selected.title)}</h3><p>{label('Receive an in-app notification at the chosen time.','تلقَّ إشعاراً داخل التطبيق في الموعد المحدد.')} ({Intl.DateTimeFormat().resolvedOptions().timeZone})</p><form onSubmit={async e=>{e.preventDefault();if(await act('action-item',payload(selected,'scheduled',new Date(date).toISOString())))setSelected(null)}}><Field label="Reminder date"><input type="datetime-local" required value={date} onChange={e=>setDate(e.target.value)}/></Field><button className="primary" disabled={busy||!date||new Date(date).getTime()<=Date.now()}>{t('Set reminder')}</button></form></Detail>}
  </>;
}
