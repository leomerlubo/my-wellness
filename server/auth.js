import { Auth } from '@auth/core';
import Google from '@auth/core/providers/google';
export const configured=()=>Boolean(process.env.AUTH_SECRET&&process.env.AUTH_GOOGLE_ID&&process.env.AUTH_GOOGLE_SECRET&&process.env.ALLOWED_EMAIL);
export const allowed=email=>typeof email==='string'&&email.toLowerCase()===process.env.ALLOWED_EMAIL?.toLowerCase().trim();
function config(){return {basePath:'/api/auth',trustHost:true,secret:process.env.AUTH_SECRET,session:{strategy:'jwt'},providers:[Google({clientId:process.env.AUTH_GOOGLE_ID,clientSecret:process.env.AUTH_GOOGLE_SECRET})],callbacks:{signIn:({profile})=>profile?.email_verified===true&&allowed(profile?.email),session:({session,token})=>({...session,user:{...session.user,id:token.sub}})}}}
export function authHandler(req){if(!configured())return Response.json({error:'Authentication configuration is incomplete.'},{status:503});return Auth(req,config());}
export async function currentUser(req){
 if(!configured())return null;
 const url=new URL('/api/auth/session',req.url);
 const response=await Auth(new Request(url,{headers:{cookie:req.headers.get('cookie')||''}}),config());
 if(!response.ok)return null;
 const session=await response.json();
 return session?.user?.id&&allowed(session.user.email)?session.user:null;
}
