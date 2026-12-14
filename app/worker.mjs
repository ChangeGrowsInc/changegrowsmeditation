import {MARKUP} from './markup.mjs';
import {GENERATOR_DATA,AFFIRMATION_LIBRARY,GATHA_LIBRARY,WELLNESS_PILLARS} from './generator-content.mjs';
import {STYLES} from './styles.mjs';
import {CLIENT} from './client.mjs';
import {GUIDED_PRACTICES} from './practices.mjs';
import {GUIDED_CUES} from './guided.mjs';
import {billingIsConfigured,startCheckout,startPortal,processStripeWebhook} from './billing.mjs';

const APP_VERSION='wellness-public-free-0.4.0';
const READABLE=new Set(['wellness_quotes','wellness_readings','wellness_prompts','wellness_articles','wellness_practice_sessions','wellness_saved_content','wellness_journal_entries','wellness_routines']);
const WRITABLE=new Set(['wellness_practice_sessions','wellness_saved_content','wellness_journal_entries','wellness_routines']);
const EDITABLE=new Set(['wellness_journal_entries','wellness_routines']);
const DELETABLE=new Set(['wellness_saved_content','wellness_journal_entries','wellness_routines']);
function json(data,status=200,extra={}){return new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store',...extra}})}
function error(message,status=400){return json({error:message,message},status)}
const bearer=req=>{const value=req.headers.get('authorization')||'';return /^Bearer [A-Za-z0-9._-]+$/.test(value)?value.slice(7):null};
async function supabase(req,env,path,options={}){
 return fetch(env.SUPABASE_URL+path,{...options,headers:{apikey:env.SUPABASE_PUBLISHABLE_KEY,'content-type':'application/json',...options.headers},redirect:'error'});
}
async function authenticated(req,env){
 const token=bearer(req);
 if(!token)return null;
 // OAuth sessions must be issued for Wellness, not Marketplace or Clarity.
 if(token.split('.').length===3){
  try{const claims=JSON.parse(atob(token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));
   if(claims.client_id&&claims.client_id!=='d70ffa6c-3664-4312-959c-9a4677a92233')return null;
  }catch{return null}
 }
 const verify=await supabase(req,env,'/auth/v1/user',{headers:{authorization:'Bearer '+token}});
 if(!verify.ok)return null;
 const user=await verify.json();
 if(!user?.id)return null;
 const test=await supabase(req,env,'/rest/v1/rpc/wellness_is_preview_user',{method:'POST',headers:{authorization:'Bearer '+token},body:'{}'});
 if(!test.ok)return null;
 const allowed=await test.json();
 return allowed?{user,token}:null;
}
async function memberAccess(req,env,token){
 const res=await supabase(req,env,'/rest/v1/rpc/wellness_has_member_access',{method:'POST',headers:{authorization:'Bearer '+token},body:'{}'});
 if(!res.ok)return false;
 return (await res.json())===true;
}
async function handleData(req,env,url,session){
 const table=url.pathname.slice('/api/data/'.length);
 if(!READABLE.has(table))return error('Unknown Wellness data resource.',404);
 const method=req.method.toUpperCase();
 if(!['GET','POST','PATCH','DELETE'].includes(method))return error('Method not allowed.',405);
 if(method==='POST'&&!WRITABLE.has(table))return error('Read-only content.',405);
 if(method==='PATCH'&&!EDITABLE.has(table))return error('Updates are not allowed.',405);
 if(method==='DELETE'&&!DELETABLE.has(table))return error('Deletes are not allowed.',405);
 if((method==='PATCH'||method==='DELETE')&&!url.searchParams.has('id'))return error('Specific record ID is required.',400);
 let body;
 if(method==='POST'||method==='PATCH'){
  try{body=await req.json()}catch{return error('Invalid JSON.',400)}
  if(!body||typeof body!=='object'||Array.isArray(body))return error('Expected one record.',400);
  if(method==='POST'&&body.user_id!==session.user.id)return error('Practice owner mismatch.',403);
  if(method==='PATCH'&&'user_id' in body)return error('User ownership is immutable.',403);
  if(table==='wellness_practice_sessions'){
   if(!['meditation','breathwork','guided','other'].includes(body.kind))return error('Unsupported practice type.',400);
   if(!Number.isSafeInteger(body.duration_minutes)||body.duration_minutes<0||body.duration_minutes>10080)return error('Invalid duration.',400);
   if(body.completed_at&&Date.parse(body.completed_at)>Date.now()+60000)return error('Future completion is not allowed.',400);
  }
  if(table==='wellness_journal_entries'&&(typeof body.body!=='string'||!body.body.trim()||body.body.length>20000))return error('Invalid journal entry.',400);
  if(table==='wellness_routines'&&'title'in body&&(typeof body.title!=='string'||body.title.length>120||!body.title.trim()))return error('Invalid routine name.',400);
  body=JSON.stringify(body);
 }
 const target='/rest/v1/'+table+url.search;
 const upstream=await supabase(req,env,target,{method,body,headers:{authorization:'Bearer '+session.token,Prefer:'return=representation'}});
 const replyHeaders={'content-type':upstream.headers.get('content-type')||'application/json','cache-control':'no-store'};
 return new Response(upstream.body,{status:upstream.status,headers:replyHeaders});
}
async function handleMedia(url){
 const path=url.pathname;
 if(!/^\/media\/(?:scenes|audio|narration)\/[A-Za-z0-9_./-]+\.(?:jpg|mp3)$/.test(path)||path.includes('..'))return error('Not found.',404);
 const source='https://raw.githubusercontent.com/ChangeGrowsInc/changegrowsmeditation/restore-wellness-from-base44/public'+path;
 const response=await fetch(source,{cf:{cacheEverything:true,cacheTtl:86400},redirect:'follow'});
 if(!response.ok)return error('Recovered media unavailable.',404);
 const mime=path.endsWith('.jpg')?'image/jpeg':'audio/mpeg';
 return new Response(response.body,{status:200,headers:{'content-type':mime,'cache-control':'public, max-age=86400, immutable','x-content-type-options':'nosniff','x-robots-tag':'noindex'}});
}
export default {
 async fetch(req,env){
  const url=new URL(req.url);
  try{
   if(url.pathname==='/health'&&req.method==='GET')return json({ok:true,service:'ChangeGrows Wellness',stage:env.WELLNESS_PUBLIC_FREE==='true'?'public-free':'private-preview',version:APP_VERSION});
   if(url.pathname.startsWith('/media/')&&req.method==='GET')return handleMedia(url);
   if(url.pathname==='/styles.css'&&req.method==='GET')return new Response(STYLES,{headers:{'content-type':'text/css; charset=utf-8','cache-control':'public, max-age=3600','x-robots-tag':'noindex'}});
   if(url.pathname==='/client.js'&&req.method==='GET')return new Response(CLIENT,{headers:{'content-type':'application/javascript; charset=utf-8','cache-control':'no-store','x-robots-tag':'noindex'}});
   if(url.pathname==='/api/config'&&req.method==='GET')return json({url:env.SUPABASE_URL,key:env.SUPABASE_PUBLISHABLE_KEY,staging:env.WELLNESS_PUBLIC_FREE!=='true',publicFree:env.WELLNESS_PUBLIC_FREE==='true'});
   if(url.pathname==='/api/stripe/webhook'&&req.method==='POST')return processStripeWebhook(req,env);
   if(env.WELLNESS_PUBLIC_FREE==='true'&&url.pathname.startsWith('/api/')){
    if(req.method==='GET'&&url.pathname==='/api/generator-content')return json(GENERATOR_DATA);
    if(req.method==='GET'&&url.pathname==='/api/wellness-library')return json({affirmations:AFFIRMATION_LIBRARY,gathas:GATHA_LIBRARY,pillars:WELLNESS_PILLARS});
    if(req.method==='GET'&&url.pathname==='/api/guided-list')return json(GUIDED_PRACTICES.filter(p=>!p.member));
    if(req.method==='GET'&&url.pathname.startsWith('/api/guided/')){const id=url.pathname.slice('/api/guided/'.length);const practice=GUIDED_PRACTICES.find(p=>p.id===id&&!p.member);return practice&&GUIDED_CUES[id]?json({practice,cues:GUIDED_CUES[id]}):error('Practice unavailable.',404)}
    if(req.method==='GET'&&url.pathname.startsWith('/api/data/')){const table=url.pathname.slice('/api/data/'.length);if(!['wellness_quotes','wellness_prompts','wellness_articles','wellness_readings'].includes(table))return error('Account features coming later.',403);const upstream=await supabase(req,env,'/rest/v1/'+table+url.search);return new Response(upstream.body,{status:upstream.status,headers:{'content-type':'application/json','cache-control':'no-store'}})}
    return error('Account and membership features are not available in this release.',403);
   }
   if(url.pathname.startsWith('/api/')){
    const session=await authenticated(req,env);
    if(!session)return error('Private preview access required.',401);
    if(url.pathname==='/api/session'&&req.method==='GET')return json({preview:true,user:{id:session.user.id,email:session.user.email,user_metadata:session.user.user_metadata||{}}});
    if(url.pathname==='/api/membership'&&req.method==='GET'){
     const response=await supabase(req,env,'/rest/v1/rpc/wellness_member_state',{method:'POST',headers:{authorization:'Bearer '+session.token},body:'{}'});
     if(!response.ok)return error('Could not retrieve membership.',502);
     const current=await response.json();
     return json({...current,billing_ready:billingIsConfigured(env),monthly_price_usd:9,annual_price_usd:84});
    }
    if(url.pathname==='/api/billing/checkout'&&req.method==='POST')return startCheckout(req,env,session);
    if(url.pathname==='/api/billing/portal'&&req.method==='POST')return startPortal(req,env,session);
    if(url.pathname==='/api/legacy/requests'&&req.method==='GET'){
     const r=await supabase(req,env,'/rest/v1/wellness_legacy_link_requests?select=id,status,requested_at,original_email&order=requested_at.desc&limit=10',
       {headers:{authorization:'Bearer '+session.token}});
     if(!r.ok)return error('Could not load account recovery requests.',502);
     return new Response(r.body,{status:r.status,headers:{'content-type':'application/json','cache-control':'no-store'}});
    }
    if(url.pathname==='/api/legacy/request'&&req.method==='POST'){
     let body;try{body=await req.json()}catch{return error('Invalid account recovery request.',400)}
     const email=String(body?.original_email||'').trim().toLowerCase();
     if(email.length>254||!/^\S+@\S+\.\S+$/.test(email))return error('Enter the email from your original Wellness account.',400);
     const r=await supabase(req,env,'/rest/v1/rpc/wellness_request_legacy_link',
       {method:'POST',headers:{authorization:'Bearer '+session.token},body:JSON.stringify({p_original_email:email})});
     if(!r.ok)return error('Could not submit recovery request.',r.status===403?403:502);
     return new Response(r.body,{status:r.status,headers:{'content-type':'application/json','cache-control':'no-store'}});
    }
    if(url.pathname==='/api/guided-list'&&req.method==='GET')return json(GUIDED_PRACTICES);
    if(url.pathname.startsWith('/api/guided/')&&req.method==='GET'){
     const id=url.pathname.slice('/api/guided/'.length);
     const practice=GUIDED_PRACTICES.find(s=>s.id===id);
     if(!practice)return error('Guided practice not found.',404);
     if(practice.member&&!await memberAccess(req,env,session.token))return error('Membership required.',403);
     const cues=GUIDED_CUES[id];
     if(!cues)return error('Original guided script is missing.',404);
     return json({practice,cues});
    }
    if(url.pathname.startsWith('/api/data/'))return handleData(req,env,url,session);
    return error('Not found.',404);
   }
   if(req.method==='GET'&&env.WELLNESS_PUBLIC_FREE==='true'&&['/quote-generator','/affirmation-generator','/gatha-generator','/affirmations','/gathas','/eight-pillars'].includes(url.pathname))return new Response(null,{status:302,headers:{location:env.WELLNESS_PUBLIC_ORIGIN+'/#'+url.pathname.slice(1),'cache-control':'no-store'}});
   if(req.method!=='GET'||url.pathname!=='/')return error('Not found.',404);
   const contentSecurityPolicy="default-src 'none'; img-src 'self' data:; font-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self' https://accounts.changegrowsinc.com "+env.SUPABASE_URL+"; media-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'";
   return new Response(MARKUP,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store','content-security-policy':contentSecurityPolicy,'x-frame-options':'DENY','x-content-type-options':'nosniff','referrer-policy':'no-referrer','x-robots-tag':env.WELLNESS_PUBLIC_FREE==='true'?'index,follow':'noindex,nofollow'}});
  }catch(e){return error('Wellness staging request failed.',500)}
 }
};