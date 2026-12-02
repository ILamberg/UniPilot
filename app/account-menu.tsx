"use client";

import {useEffect,useRef,useState} from 'react';
import {ChevronDown,LogOut,Settings,UserRound} from 'lucide-react';
import {toast} from 'sonner';
import {api,useApp} from './workspace-context';
import {clearFirebaseClientSession} from './firebase-client';
import './account-menu.css';

export default function AccountMenu(){
  const {state,go,locale}=useApp();
  const [open,setOpen]=useState(false);
  const [signingOut,setSigningOut]=useState(false);
  const root=useRef<HTMLDivElement>(null);
  const L=(en:string,ar:string)=>locale==='ar'?ar:en;
  useEffect(()=>{
    if(!open)return;
    const close=(event:MouseEvent)=>{if(!root.current?.contains(event.target as Node))setOpen(false)};
    const escape=(event:KeyboardEvent)=>{if(event.key==='Escape')setOpen(false)};
    document.addEventListener('pointerdown',close);
    document.addEventListener('keydown',escape);
    return()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',escape)};
  },[open]);
  const initials=String(state?.user?.name||'UP').split(/\s+/).map((part:string)=>part[0]).slice(0,2).join('').toUpperCase();
  const navigate=(page:string)=>{setOpen(false);go(page)};
  const signOut=async()=>{
    setSigningOut(true);
    try{
      await api('logout',{});
      await clearFirebaseClientSession().catch(()=>{});
      setOpen(false);
      go('login');
      window.location.reload();
    }catch(error:unknown){toast.error(error instanceof Error?error.message:L('Could not sign out. Try again.','تعذر تسجيل الخروج. حاول مرة أخرى.'));setSigningOut(false)}
  };
  return <div className="account-menu" ref={root}>
    <button className="account-menu-trigger" aria-label={L('Account menu','قائمة الحساب')} aria-haspopup="menu" aria-expanded={open} onClick={()=>setOpen(value=>!value)}><span className="account-menu-avatar">{initials}</span><ChevronDown size={14}/></button>
    {open&&<div className="account-menu-popover" role="menu">
      <div className="account-menu-identity"><span className="account-menu-avatar">{initials}</span><span><strong dir="auto">{state?.user?.name}</strong><small dir="auto">{state?.user?.email}</small></span></div>
      <div className="account-menu-options">
        <button role="menuitem" onClick={()=>navigate('profile')}><UserRound size={17}/>{L('My profile','ملفي الشخصي')}</button>
        <button role="menuitem" onClick={()=>navigate('settings')}><Settings size={17}/>{L('Settings','الإعدادات')}</button>
      </div>
      <div className="account-menu-options"><button role="menuitem" onClick={()=>void signOut()} disabled={signingOut}><LogOut size={17}/>{signingOut?L('Signing out…','جارٍ تسجيل الخروج…'):L('Sign out','تسجيل الخروج')}</button></div>
    </div>}
  </div>;
}
