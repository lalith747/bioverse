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
  if(!response.ok&&path.startsWith("/auth")){
    const problem=await response.json().catch(()=>({}));
    if(response.status>=500&&/\/(signup|otp|resend)\?/.test(path))throw Error("Email delivery is unavailable. Wait a few minutes before trying again. You can keep exploring as a guest.");
    if(problem.error_code==="email_not_confirmed")throw Error("Confirm your email first. You can request a new email link below.");
    if(problem.error_code==="email_address_not_authorized")throw Error("Email delivery is limited to project team members during this pilot.");
    if(problem.error_code==="weak_password")throw Error("Choose a stronger password with at least eight characters.");
  }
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

export async function emailLink(email:string){
  await call("/auth/v1/otp?redirect_to="+encodeURIComponent(location.origin+"/"),"POST",undefined,{email,create_user:true});
}
export async function verifiedAccount(token:string):Promise<Account>{
  const user=await call("/auth/v1/user","GET",token);
  if(!user.email_confirmed_at||!user.email)throw Error("Unconfirmed email");
  return {email:user.email,token,revision:0};
}
