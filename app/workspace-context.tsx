import {createContext,useContext} from 'react';
export const AppContext=createContext<any>(null);
export const useApp=()=>useContext(AppContext);
export async function api(action:string,body?:any){const response=await fetch('/api/'+action,{method:body===undefined?'GET':'POST',headers:body===undefined?{}:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});const data:any=await response.json();if(!response.ok)throw Object.assign(new Error(data.error||'Something went wrong. Your changes were not saved.'),{status:response.status});return data;}
export function download(name:string,content:string,type='text/plain'){const link=document.createElement('a');const url=URL.createObjectURL(new Blob([content],{type}));link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
