import React, {useEffect,useState} from 'react';
import {Toaster} from '@/components/ui/toaster';
import {QueryClientProvider} from '@tanstack/react-query';
import {queryClientInstance} from '@/lib/query-client';
import {pagesConfig} from './pages.config';
import {BrowserRouter as Router, Route, Routes} from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import {AuthProvider,useAuth} from '@/lib/AuthContext';
import {Heart} from 'lucide-react';
import AuthLayout from '@/components/AuthLayout';
import {Button} from '@/components/ui/button';
const {Pages,mainPage}=pagesConfig;
const MainPage=Pages[mainPage];
async function authPost(action){
 const r=await fetch('/api/auth/csrf',{cache:'no-store'});
 if(!r.ok)throw new Error('Authentication setup is incomplete.');
 const {csrfToken}=await r.json();
 if(!csrfToken)throw new Error('Authentication setup is incomplete.');
 const form=document.createElement('form');form.method='POST';form.action='/api/auth/'+action;
 for(const [name,value] of Object.entries({csrfToken,callbackUrl:window.location.origin+'/'})){
   const input=document.createElement('input');input.type='hidden';input.name=name;input.value=value;form.appendChild(input);
 }
 document.body.appendChild(form);form.submit();
}
function InstallAppButton(){
 const [prompt,setPrompt]=useState(()=>window.selfLoveInstallPrompt||null);
 useEffect(()=>{
  const update=()=>setPrompt(window.selfLoveInstallPrompt||null);
  window.addEventListener('selfloveinstallready',update);
  update();
  return ()=>window.removeEventListener('selfloveinstallready',update);
 },[]);
 if(!prompt||window.matchMedia('(display-mode: standalone)').matches)return null;
 return <Button variant="outline" size="sm" className="w-full mt-3" onClick={async()=>{
  try{await prompt.prompt();await prompt.userChoice;}finally{
   window.selfLoveInstallPrompt=null;setPrompt(null);
  }
 }}>Install app</Button>;
}
function Login({error}){
 const [message,setMessage]=useState(error||'');
 const [busy,setBusy]=useState(false);
 return <AuthLayout icon={Heart} title="#TheSelfLoveApp" subtitle="Your personal wellness tracker">
 <Button className="w-full bg-indigo-600 hover:bg-indigo-700" disabled={busy} onClick={async()=>{setBusy(true);try{await authPost('signin/google')}catch(e){setMessage(e.message);setBusy(false)}}}>Continue with Google</Button>
 <InstallAppButton/>
 {message&&<p role="alert" className="mt-4 text-sm text-slate-600">{message}</p>}
 </AuthLayout>;
}
function AuthenticatedApp(){
 const {isLoadingAuth,user,error}=useAuth();
 if(isLoadingAuth)return <div className="fixed inset-0 flex items-center justify-center"><div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"/></div>;
 if(!user)return <Login error={error}/>;
 return <><Routes><Route path="/" element={<MainPage/>}/>{Object.entries(Pages).map(([path,Page])=><Route key={path} path={'/'+path} element={<Page/>}/>)}<Route path="*" element={<PageNotFound/>}/></Routes><div className="max-w-md mx-auto px-6 pb-5 text-center"><button className="text-xs text-slate-500 underline" onClick={()=>authPost('signout').catch(()=>alert('Sign out failed. Please try again.'))}>Sign out</button><InstallAppButton/></div></>;
}
export default function App(){return <AuthProvider><QueryClientProvider client={queryClientInstance}><Router><AuthenticatedApp/></Router><Toaster/></QueryClientProvider></AuthProvider>}
