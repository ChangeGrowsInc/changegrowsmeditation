// Cloudflare Workers / Stripe live Billing integration.
// Every payment-sensitive call is disabled unless ALL secret bindings and vetted Wellness price IDs exist.
const STRIPE_API='https://api.stripe.com/v1';
const stripePattern=/^(price|sub|cus|evt)_[A-Za-z0-9]+$/;
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function billingIsConfigured(env){
 return Boolean(/^(sk|rk)_live_/.test(env.STRIPE_SECRET_KEY||'')&&
 env.STRIPE_WEBHOOK_SECRET?.startsWith('whsec_')&&
 env.SUPABASE_SERVICE_ROLE_KEY&&
 env.WELLNESS_MONTHLY_PRICE_ID?.startsWith('price_')&&
 env.WELLNESS_ANNUAL_PRICE_ID?.startsWith('price_')&&
 env.WELLNESS_PUBLIC_ORIGIN?.startsWith('https://'));
}
export const billingUnavailable=()=>Response.json({message:'Wellness billing is not enabled in private staging yet.',billing_ready:false},{status:503,headers:{'cache-control':'no-store'}});
function json(data,status=200){return Response.json(data,{status,headers:{'cache-control':'no-store'}})}
async function stripeRequest(env,method,path,params=null){
 const headers={'authorization':'Bearer '+env.STRIPE_SECRET_KEY};
 let body;
 if(params){headers['content-type']='application/x-www-form-urlencoded';body=new URLSearchParams(params).toString();}
 if(method==='POST')headers['Idempotency-Key']=crypto.randomUUID();
 const response=await fetch(STRIPE_API+path,{method,headers,body,redirect:'error'});
 const data=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error('Stripe API error '+response.status+': '+String(data?.error?.type||'unknown'));
 return data;
}
async function privilegedRequest(env,method,path,params={}){
 const key=env.SUPABASE_SERVICE_ROLE_KEY;
 const response=await fetch(env.SUPABASE_URL+'/rest/v1/'+path,{
  method,headers:{apikey:key,authorization:'Bearer '+key,'content-type':'application/json',...params.headers},
  body:params.body?JSON.stringify(params.body):undefined,redirect:'error'
 });
 if(!response.ok)throw new Error('Supabase server write failed: '+response.status);
 return response.json().catch(()=>null);
}
function approvedPrice(env,interval){return interval==='month'?env.WELLNESS_MONTHLY_PRICE_ID:interval==='year'?env.WELLNESS_ANNUAL_PRICE_ID:null}
export async function startCheckout(req,env,session){
 if(!billingIsConfigured(env))return billingUnavailable();
 if(!session?.user?.id||!session.user.email||!session.user.email_confirmed_at)return json({message:'A verified ChangeGrows account is required.'},403);
 let data;try{data=await req.json()}catch{return json({message:'Invalid checkout request.'},400)}
 if(!data||!['month','year'].includes(data.interval))return json({message:'Choose monthly or annual membership.'},400);
 const price=approvedPrice(env,data.interval);
 if(!stripePattern.test(price))return billingUnavailable();
 const url=new URL(env.WELLNESS_PUBLIC_ORIGIN);
 if(url.protocol!=='https:')return billingUnavailable();
 const success=url.origin+'/#membership';
 const cancel=url.origin+'/#membership';
 const form={
   mode:'subscription',ui_mode:'hosted',
   'line_items[0][price]':price,'line_items[0][quantity]':'1',
   client_reference_id:session.user.id,
   customer_email:session.user.email,
   'subscription_data[metadata][wellness_user_id]':session.user.id,
   'subscription_data[metadata][wellness_product]':'wellness',
   'metadata[wellness_user_id]':session.user.id,
   'automatic_tax[enabled]':'true',
   'billing_address_collection':'required',
   'allow_promotion_codes':'true',
   success_url:success,cancel_url:cancel
 };
 try{const created=await stripeRequest(env,'POST','/checkout/sessions',form);
  if(!/^https:\/\/checkout\.stripe\.com\//.test(created.url||''))return json({message:'Stripe Checkout was not available.'},502);
  return json({url:created.url});
 }catch{return json({message:'Could not start Wellness Checkout.'},502)}
}
export async function startPortal(req,env,session){
 if(!billingIsConfigured(env))return billingUnavailable();
 if(!session?.user?.id)return json({message:'Sign in first.'},401);
 try{
  const qs=new URLSearchParams({user_id:'eq.'+session.user.id,select:'stripe_customer_id',limit:'1'});
  const memberships=await privilegedRequest(env,'GET','wellness_memberships?'+qs.toString());
  const customer=memberships?.[0]?.stripe_customer_id;
  if(!customer||!/^cus_[A-Za-z0-9]+$/.test(customer))return json({message:'No active Wellness billing account found.'},404);
  const origin=new URL(env.WELLNESS_PUBLIC_ORIGIN).origin;
  const portal=await stripeRequest(env,'POST','/billing_portal/sessions',{customer,return_url:origin+'/#membership'});
  if(!/^https:\/\/billing\.stripe\.com\//.test(portal.url||''))return json({message:'Billing portal not available.'},502);
  return json({url:portal.url});
 }catch{return json({message:'Could not open billing management.'},502)}
}
function fromHex(s){if(!/^[a-fA-F0-9]{64}$/.test(s))return null;return Uint8Array.from(s.match(/../g),x=>parseInt(x,16))}
function equal32(a,b){if(!a||!b||a.length!==b.length)return false;let diff=0;for(let i=0;i<a.length;i++)diff|=a[i]^b[i];return diff===0}
export async function verifyStripeSignature(payload,header,secret,now=Math.floor(Date.now()/1000)){
 if(!header||!secret||payload.length>2_000_000)return false;
 const pairs=header.split(',').map(x=>x.trim().split('='));
 const t=Number(pairs.find(x=>x[0]==='t')?.[1]);
 const signatures=pairs.filter(x=>x[0]==='v1').map(x=>fromHex(x[1]));
 if(!Number.isSafeInteger(t)||Math.abs(now-t)>300||!signatures.length)return false;
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const expected=new Uint8Array(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(t+'.'+payload)));
 return signatures.some(s=>equal32(s,expected));
}
function subscriptionId(event){
 const obj=event?.data?.object;
 if(!obj)return null;
 if(event.type.startsWith('customer.subscription.'))return obj.id;
 if(event.type.startsWith('checkout.session.'))return typeof obj.subscription==='string'?obj.subscription:obj.subscription?.id;
 if(event.type.startsWith('invoice.'))return typeof obj.subscription==='string'?obj.subscription:
  (typeof obj.parent?.subscription_details?.subscription==='string'?obj.parent.subscription_details.subscription:null);
 return null;
}
export async function processStripeWebhook(req,env){
 if(!billingIsConfigured(env))return billingUnavailable();
 const raw=await req.text();
 const valid=await verifyStripeSignature(raw,req.headers.get('stripe-signature'),env.STRIPE_WEBHOOK_SECRET);
 if(!valid)return json({message:'Invalid Stripe webhook signature.'},400);
 let event;try{event=JSON.parse(raw)}catch{return json({message:'Invalid Stripe event.'},400)}
 if(!/^evt_[A-Za-z0-9]+$/.test(event.id||''))return json({message:'Invalid event ID.'},400);
 const supported=new Set(['checkout.session.completed','checkout.session.async_payment_succeeded',
 'customer.subscription.created','customer.subscription.updated','customer.subscription.deleted',
 'invoice.paid','invoice.payment_failed','invoice.payment_succeeded']);
 if(!supported.has(event.type))return json({received:true,ignored:true});
 const subId=subscriptionId(event);
 if(!/^sub_[A-Za-z0-9]+$/.test(subId||''))return json({received:true,ignored:true});
 try{
  // Fetch current Stripe status to resist out-of-order event replays.
  const sub=await stripeRequest(env,'GET','/subscriptions/'+encodeURIComponent(subId));
  const lines=sub.items?.data||[];
  const allowed=new Set([env.WELLNESS_MONTHLY_PRICE_ID,env.WELLNESS_ANNUAL_PRICE_ID]);
  const matched=lines.filter(line=>allowed.has(line.price?.id));
  if(matched.length!==1||lines.length!==1)return json({received:true,ignored:true});
  const userId=sub.metadata?.wellness_user_id;
  if(!uuid.test(userId||'')||sub.metadata?.wellness_product!=='wellness')return json({received:true,ignored:true});
  const customer=typeof sub.customer==='string'?sub.customer:sub.customer?.id;
  if(!/^cus_[A-Za-z0-9]+$/.test(customer||''))return json({message:'Invalid customer link.'},422);
  const status=sub.status;
  const interval=matched[0].price.recurring?.interval;
  const end=sub.current_period_end||matched[0].current_period_end;
  if(!Number.isSafeInteger(end)||end<=0)return json({message:'Subscription period was not verifiable.'},503);
  const applied=await privilegedRequest(env,'POST','rpc/wellness_apply_verified_subscription',{
   body:{p_event_id:event.id,p_event_type:event.type,p_user_id:userId,p_subscription_id:subId,
    p_customer_id:customer,p_status:status,p_interval:interval,p_period_end:new Date(end*1000).toISOString()}
  });
  return json({received:true,applied:applied===true});
 }catch{return json({message:'Could not reconcile Stripe subscription; retry later.'},503)}
}
