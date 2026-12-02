import React,{useEffect,useState} from 'react';
import {GraduationCap,Building2,Briefcase,Check,LockKeyhole} from 'lucide-react';
import {toast} from 'sonner';
import {useApp,api} from './workspace-context';
import {Field,Pick} from './ui';
import {clearFirebaseClientSession,getGoogleIdentity,syncFirebaseEmailSession} from './firebase-client';
import VerificationEvidence from './verification-evidence';

type GoogleIdentity={googleIdToken:string;email:string;name:string};

function GoogleMark(){return <svg width="19" height="19" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.77 7.18l7.73 6C44.41 38.03 46.98 31.68 46.98 24.55Z"/><path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.2A23.88 23.88 0 0 0 0 24c0 3.87.93 7.51 2.56 10.78l7.97-6.19Z"/><path fill="#34A853" d="M24 48c6.48 0 11.92-2.13 15.9-5.8l-7.73-6c-2.14 1.44-4.88 2.3-8.17 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.97 6.19C6.51 42.62 14.62 48 24 48Z"/></svg>}

export default function AuthUpgrade(){
  const {t,txt,go,view,load,locale,setLocale}=useApp();
  const L=(en:string,ar:string)=>locale==='ar'?ar:en;
  const [tab,setTab]=useState(()=>view==='signup'?'Create account':'Sign in'),[role,setRole]=useState(''),[signupStep,setSignupStep]=useState(1),[name,setName]=useState(''),[email,setEmail]=useState(''),[password,setPassword]=useState('');
  const [universityId,setUniversityId]=useState(''),[studyField,setStudyField]=useState(''),[academicYear,setAcademicYear]=useState(1),[careerInterests,setCareerInterests]=useState('');
  const [companyName,setCompanyName]=useState(''),[verificationDetails,setVerificationDetails]=useState(''),[token,setToken]=useState(''),[notice,setNotice]=useState('');
  const [busy,setBusy]=useState(false),[directory,setDirectory]=useState<any>(null),[account,setAccount]=useState<any>(null),[googleIdentity,setGoogleIdentity]=useState<GoogleIdentity|null>(null);
  const [authMode,setAuthMode]=useState<'loading'|'development'|'firebase'|'unavailable'>('loading');
  const googleDomainAllowed=typeof location!=='undefined'&&location.hostname==='localhost';

  useEffect(()=>{
    api('health').then((health:any)=>setAuthMode(health.mode==='development'?'development':health.firebase==='configured'?'firebase':'unavailable')).catch(()=>setAuthMode('unavailable'));
    api('account-status').then((status:any)=>{if(!status.active){setAccount(status);setTab('Verification status')}}).catch(()=>{});
    if(location.pathname==='/signup')api('directory').then(setDirectory).catch(()=>setDirectory({universities:[],studyFields:[]}));
  },[]);

  const getDirectory=async()=>{
    if(directory)return;
    try{setDirectory(await api('directory'))}catch{setDirectory({universities:[],studyFields:[]})}
  };

  const finishAuth=async()=>{
    const status:any=await api('account-status');
    if(!status.active){setAccount(status);setTab('Verification status');return}
    await load();
    const destination=sessionStorage.getItem('unipilot-return-to');
    sessionStorage.removeItem('unipilot-return-to');
    go(destination?.startsWith('/app/')?destination.split('/')[2]?.split('?')[0]||'overview':'overview');
  };

  const googleError=(error:any)=>{
    if(error?.code==='auth/popup-closed-by-user'||error?.code==='auth/cancelled-popup-request')return '';
    if(error?.code==='auth/unauthorized-domain')return L('This site is not yet authorized in Firebase. Add its domain in Authentication settings.','هذا الموقع غير مصرّح به في Firebase بعد. أضف نطاقه في إعدادات المصادقة.');
    if(error?.code==='auth/popup-blocked')return L('Allow the Google sign-in popup, then try again.','اسمح بالنافذة المنبثقة لتسجيل الدخول عبر Google ثم حاول مجددًا.');
    return error?.message||L('Google sign-in could not be completed.','تعذر تسجيل الدخول باستخدام Google.');
  };

  const signInWithGoogle=async()=>{
    if(authMode!=='firebase'||busy)return;
    setBusy(true);
    try{
      const identity=await getGoogleIdentity();
      const result:any=await api('google-login',{googleIdToken:identity.googleIdToken});
      if(result.registrationRequired){setGoogleIdentity(identity);setName(identity.name);setEmail(identity.email);setPassword('');setSignupStep(1);setTab('Create account');setNotice(L('Choose your account type to finish creating your profile.','اختر نوع حسابك لإكمال إنشاء ملفك الشخصي.'));await getDirectory()}
      else{setGoogleIdentity(null);await finishAuth()}
    }catch(error:any){const message=googleError(error);if(message)toast.error(message);await clearFirebaseClientSession().catch(()=>{})}
    finally{setBusy(false)}
  };

  const submit=async(e:React.FormEvent)=>{
    e.preventDefault();
    if(authMode==='unavailable'||authMode==='loading'){toast.error(L('Sign in is unavailable until Firebase is configured.','تسجيل الدخول غير متاح حتى تكتمل تهيئة Firebase.'));return}
    setBusy(true);
    try{
      let result:any;
      if(tab==='Sign in'){
        await api('login',{email,password});
        if(authMode==='firebase')await syncFirebaseEmailSession(email,password).catch(()=>{});
        await finishAuth();
      }else if(tab==='Create account'){
        const profile={name,role,universityId,studyField,academicYear,careerInterests,companyName,verificationDetails};
        if(googleIdentity){
          result=await api('google-login',{googleIdToken:googleIdentity.googleIdToken,registration:profile});
          if(result.registrationRequired)throw new Error(L('Please complete the required profile fields.','أكمل الحقول المطلوبة في الملف الشخصي.'));
          setGoogleIdentity(null);
          await finishAuth();
        }else{
          result=await api('signup',{...profile,email,password});
          setToken(result.developmentEmail?.token||'');setNotice(result.notice||'');setTab(authMode==='firebase'?'Sign in':'Verify email');
        }
      }else if(tab==='Verify email'){
        await api('verify',{token});setToken('');setTab('Sign in');setNotice(L('Email confirmed. Sign in to continue.','تم تأكيد البريد الإلكتروني. سجل الدخول للمتابعة.'));
      }else if(tab==='Forgot password?'){
        result=await api('forgot',{email});setToken(result.developmentEmail?.token||'');setNotice(result.notice||'');setTab(authMode==='firebase'?'Sign in':'Reset password');
      }else{
        await api('reset',{token,password});setTab('Sign in');setNotice(t('Action completed'));
      }
    }catch(error:any){toast.error(t(error.message))}
    finally{setBusy(false)}
  };

  const cards=[
    {id:'student',icon:GraduationCap,title:'I’m a Student',description:'For enrolled students building an academic and career path.'},
    {id:'graduate',icon:GraduationCap,title:'I’m a Graduate',description:'Develop your career with verified credentials.'},
    {id:'university',icon:Building2,title:'I’m a University Representative',description:'For authorized university staff. Institution approval is required.'},
    {id:'employer',icon:Briefcase,title:'I’m a Company / Employer',description:'For company staff. Organization approval is required.'},
  ];
  const SelectedRoleIcon=cards.find(card=>card.id===role)?.icon||GraduationCap;

  return <main className="auth-layout">
    <div className="auth-panel"><button className="brand" onClick={()=>go('welcome')}><span className="brandmark"><GraduationCap size={24}/></span>UniPilot</button><div className="auth-content"><span className="eyebrow">{t('ONE CONNECTED JOURNEY')}</span><h1>{t('Find your place. Build your future.')}</h1><p>{t('Your academic progress, practical skills, and next opportunity in one workspace.')}</p><div className="auth-steps"><div><span>01</span>{t('Choose your path')}</div><div><span>02</span>{t('Create your profile')}</div><div><span>03</span>{t('Start moving forward')}</div></div></div></div>
    <div className="auth-form-area"><header className="auth-header"><div className="auth-lang"><button type="button" onClick={()=>setLocale(locale==='en'?'ar':'en')}>{locale==='en'?'العربية':'English'}</button></div></header><div className={'auth-card '+(tab==='Forgot password?'?'forgot-password-card':'')}>
      <h2>{t(tab)}</h2><p>{t(tab==='Create account'?'Two simple steps to set up your UniPilot account.':'Your data stays in your workspace.')}</p>
      {tab==='Verification status'?<div className="verification-status">
        <div className="verification-steps"><span className="done">1 · {L('Account created','إنشاء الحساب')}</span><span className={account?.emailVerified?'done':''}>2 · {L('Email confirmed','تأكيد البريد الإلكتروني')}</span><span>3 · {L('Identity or organization review','التحقق من الهوية أو المؤسسة')}</span><span>4 · {L('Activation','التفعيل')}</span></div>
        <strong>{L('Account awaiting verification','الحساب قيد التحقق')}</strong>
        <p>{account?.accountType==='university'?L('Your email is confirmed. University representative access requires trusted institution approval. Submit your evidence below for review.','تم تأكيد بريدك الإلكتروني. يتطلب حساب ممثل الجامعة مراجعة مؤسسية موثوقة. أرسل المستندات أدناه للمراجعة.'):account?.accountType==='employer'?L('Your email is confirmed. Employer access requires trusted organization approval. Submit your evidence below for review.','تم تأكيد بريدك الإلكتروني. يتطلب حساب الشركة مراجعة موثوقة. أرسل المستندات أدناه للمراجعة.'):account?.emailVerified?L('Your email is confirmed. Refresh your status to continue.','تم تأكيد بريدك الإلكتروني. حدّث حالتك للمتابعة.'):L('Verify your email using the link Firebase sent you.','أكد بريدك الإلكتروني عبر الرابط الذي أرسله Firebase.')}</p>
        <small>{account?.email} · {account?.accountStatus}</small>
        {account?.emailVerified&&['university','employer'].includes(account.accountType)&&<VerificationEvidence locale={locale} kind={account.accountType} onRefresh={async()=>setAccount(await api('account-status'))}/>}
        <div className="form-actions"><button className="outline" onClick={async()=>{try{const status:any=await api('account-status');setAccount(status);if(status.active){await load();go('overview')}}catch(error:any){toast.error(error.message)}}}>{L('Refresh status','تحديث الحالة')}</button>
          {authMode==='firebase'&&!account?.emailVerified&&<button className="outline" onClick={async()=>{try{const r:any=await api('resend-verification',{});toast.success(r.notice||L('Verification email sent.','تم إرسال رسالة التأكيد.'))}catch(error:any){toast.error(error.message)}}}>{L('Resend verification email','إعادة إرسال رسالة التأكيد')}</button>}
          <button className="text-btn" onClick={async()=>{await api('logout',{});await clearFirebaseClientSession().catch(()=>{});setAccount(null);setTab('Sign in')}}>{L('Sign out','تسجيل الخروج')}</button></div>
      </div>:<form className="form-grid" onSubmit={submit}>
        {tab==='Create account'&&<div className="signup-progress" aria-label={L('Signup progress','تقدم إنشاء الحساب')}><div className={signupStep===1?'active':''}><span>1</span><b>{L('Choose role','اختيار الدور')}</b></div><i className={signupStep===2?'complete':''}/><div className={signupStep===2?'active':''}><span>2</span><b>{L('Your details','بياناتك')}</b></div></div>}
        {tab==='Create account'&&signupStep===1&&<section className="signup-role-stage"><div className="signup-stage-heading"><span className="eyebrow">{L('STEP 1 OF 2','الخطوة 1 من 2')}</span><h3>{L('What’s your role?','ما هو دورك؟')}</h3><p>{L('Choose the option that best describes you. We’ll tailor the next step to your role.','اختر الخيار الذي يصفك بشكل أفضل، وسنخصص الخطوة التالية حسب دورك.')}</p></div><div className="signup-role-grid">{cards.map(card=>{const Icon=card.icon;return <button className={'signup-role-card '+(role===card.id?'selected':'')} type="button" key={card.id} onClick={()=>{setRole(card.id);setSignupStep(2)}}><span className="signup-role-icon"><Icon size={22}/></span><strong>{t(card.title)}</strong><small>{t(card.description)}</small><span className="signup-role-arrow">→</span></button>})}</div></section>}
        {tab==='Create account'&&signupStep===2&&<section className="signup-details-stage"><div className="signup-stage-top"><button className="signup-back" type="button" onClick={()=>setSignupStep(1)}>← {L('Back','رجوع')}</button><div className="signup-selected-icon" aria-label={L('Selected role','الدور المختار')}><SelectedRoleIcon size={25}/></div></div><div className="signup-stage-heading"><span className="eyebrow">{L('STEP 2 OF 2','الخطوة 2 من 2')}</span><h3>{L('Let’s create your account','لننشئ حسابك')}</h3><p>{L('Add your details to personalize your UniPilot workspace.','أدخل بياناتك لتخصيص مساحة العمل الخاصة بك في UniPilot.')}</p></div><Field label="Name"><input autoComplete="name" value={name} onChange={e=>setName(e.target.value)} minLength={2} required/></Field>
        {tab==='Create account'&&signupStep===2&&['student','graduate'].includes(role)&&<><Field label="University"><Pick label="University" value={universityId} onChange={setUniversityId} options={directory?.universities?.map((u:any)=>({value:u.id,label:txt({en:u.name,ar:u.nameAr})}))||[]}/></Field><Field label="Field of study"><Pick label="Field of study" value={studyField} onChange={setStudyField} options={directory?.studyFields?.map((f:any)=>({value:f.id,label:txt(f.name)}))||[]}/></Field><Field label="Academic year"><input type="number" min="1" max="8" value={academicYear} onChange={e=>setAcademicYear(Number(e.target.value))}/></Field><Field label="Career interests"><input value={careerInterests} onChange={e=>setCareerInterests(e.target.value)}/></Field></>}
        {tab==='Create account'&&signupStep===2&&role==='university'&&<><Field label="University"><Pick label="University" value={universityId} onChange={setUniversityId} options={directory?.universities?.map((u:any)=>({value:u.id,label:txt({en:u.name,ar:u.nameAr})}))||[]}/></Field><Field label="Verification details"><textarea value={verificationDetails} onChange={e=>setVerificationDetails(e.target.value)} placeholder={t('Your role and official contact details')} required/></Field><p>{t('Institutional access remains pending until an administrator approves it.')}</p></>}
        {tab==='Create account'&&signupStep===2&&role==='employer'&&<><Field label="Company"><input value={companyName} onChange={e=>setCompanyName(e.target.value)} required/></Field><Field label="Verification details"><textarea value={verificationDetails} onChange={e=>setVerificationDetails(e.target.value)} placeholder={t('Registration and contact details')} required/></Field><p>{t('Employer access remains pending until an administrator approves it.')}</p></>}
        </section>}
        {tab==='Forgot password?'&&<div className="forgot-intro"><span className="forgot-icon"><LockKeyhole size={23}/></span><h3>{L('Reset your password','إعادة تعيين كلمة المرور')}</h3><p>{L('Enter the email address linked to your account. We’ll send you a secure recovery link.','أدخل البريد الإلكتروني المرتبط بحسابك. سنرسل لك رابطًا آمنًا لاستعادة كلمة المرور.')}</p></div>}
        {(tab!=='Create account'||signupStep===2)&&['Create account','Sign in','Forgot password?'].includes(tab)&&<Field label="Email"><input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} readOnly={!!googleIdentity} required/></Field>}
        {(tab!=='Create account'||signupStep===2)&&['Create account','Sign in','Reset password'].includes(tab)&&!googleIdentity&&<Field label="Password"><input type="password" autoComplete={tab==='Create account'?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)} minLength={tab==='Sign in'?1:12} required placeholder={t('At least 12 characters')}/></Field>}
        {['Verify email','Reset password'].includes(tab)&&<Field label="Verification token"><input value={token} onChange={e=>setToken(e.target.value)} required/></Field>}
        {authMode==='unavailable'&&<div className="notice">{L('Firebase is not configured for this deployment. Sign-in is temporarily unavailable.','لم تتم تهيئة Firebase لهذا النشر. تسجيل الدخول غير متاح مؤقتًا.')}</div>}
        {notice&&<div className="notice">{t(notice)}</div>}
        {token&&tab!=='Sign in'&&<div className="dev-mail"><strong>{t('Development mailbox')}</strong><code>{token}</code></div>}
        {(tab!=='Create account'||signupStep===2)&&<button className="primary" disabled={busy||authMode==='loading'||authMode==='unavailable'||tab==='Create account'&&role==='university'&&!universityId&&!verificationDetails.trim()}>{googleIdentity&&tab==='Create account'?L('Continue with Google','المتابعة باستخدام Google'):t(tab==='Forgot password?'?'Send recovery link':tab)}</button>}
      </form>}
      {authMode==='firebase'&&['Sign in','Create account'].includes(tab)&&!googleIdentity&&(tab!=='Create account'||signupStep===2)&&<div className="google-auth-options"><div className="auth-divider" role="separator"><span>{L('or','أو')}</span></div><button className="google-auth-button" type="button" disabled={busy||!googleDomainAllowed} onClick={signInWithGoogle}><GoogleMark/>{L('Continue with Google','المتابعة باستخدام Google')}</button>{!googleDomainAllowed&&<small>{L('Google sign-in is limited to localhost until this site’s domain is authorized in Firebase.','تسجيل الدخول عبر Google متاح على localhost فقط إلى أن يُصرَّح بنطاق هذا الموقع في Firebase.')}</small>}</div>}
      <div className="auth-links"><button onClick={()=>{const next=tab==='Sign in'?'Create account':'Sign in';setGoogleIdentity(null);setNotice('');setSignupStep(1);setTab(next);go(next==='Sign in'?'login':'signup');void getDirectory()}}>{t(tab==='Sign in'?'Create account':'Back to sign in')}</button><button onClick={()=>{setGoogleIdentity(null);setTab('Forgot password?')}}>{t('Forgot password?')}</button></div>
    </div></div>
  </main>;
}
