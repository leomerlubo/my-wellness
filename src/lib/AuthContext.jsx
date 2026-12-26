import React,{createContext,useContext,useEffect,useState} from 'react';
const AuthContext=createContext();
export function AuthProvider({children}){
 const [state,setState]=useState({isLoadingAuth:true,user:null,error:null});
 async function check(){
   try{
     const response=await fetch('/api/auth/session',{credentials:'same-origin',cache:'no-store'});
     if(!response.ok)throw new Error('Sign-in service is not configured yet.');
     const data=await response.json();
     setState({isLoadingAuth:false,user:data?.user??null,error:null});
   }catch(e){setState({isLoadingAuth:false,user:null,error:e.message});}
 }
 useEffect(()=>{check()},[]);
 return <AuthContext.Provider value={{...state,isAuthenticated:!!state.user,check}}>{children}</AuthContext.Provider>;
}
export function useAuth(){return useContext(AuthContext)}
