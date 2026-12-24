import {library,type Library} from "../data/library";

const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const apikey=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const configured=Boolean(url&&apikey);
export type Account={email:string;token:string;revision:number};
async function call(path:string,method:string,token?:string,body?:unknown){
  if(!apikey||!url)throw Error("Account storage is unavailable in this environment.");
  const response=await fetch(url+path,{
    method,cache:"no-store",signal:AbortSignal.timeout(15000),
    headers:{apikey,"Content-Type":"application/json",Prefer:"return=representation",
      ...(token?{Authorization:"Bearer "+token}:{})},
    body:body?JSON.stringify(body):undefined
  });
  if(response.status===409)throw Error("Another tab saved first. Reload your library before retrying.");
  if(response.status===401&&token)throw Error("Session expired. Sign out and sign back in to continue.");
  if(response.status===429)throw Error("Too many requests. Please try again later.");
  if(!response.ok)throw Error(path.startsWith("/auth")?"Check your email, password and account confirmation.":"Could not save or load your library. Reload before retrying.");
  return response.status===204?null:response.json();
}
export async function authenticate(email:string,password:string,signup:boolean){
  const result=await call(signup?"/auth/v1/signup?redirect_to="+encodeURIComponent(location.origin+"/"):"/auth/v1/token?grant_type=password","POST",undefined,{email,password});
  if(!result.access_token)return null;
  return {email,token:String(result.access_token),revision:0};
}
const table="/rest/v1/research_libraries";
export async function readLibrary(account:Account){
  const rows=await call(table+"?select=collections,revision","GET",account.token);
  return rows.length?{lists:library.parse(rows[0].collections),revision:Number(rows[0].revision)}:null;
}
export async function writeLibrary(account:Account,lists:Library){
  const revision=account.revision+1;
  const result=await call(table+(account.revision?"?revision=eq."+account.revision:""),
    account.revision?"PATCH":"POST",account.token,{collections:lists,revision});
  if(result.length!==1)throw Error("Another tab saved first. Reload your library before retrying.");
  return revision;
}
export function logout(account:Account){
  return call("/auth/v1/logout?scope=local","POST",account.token);
}
