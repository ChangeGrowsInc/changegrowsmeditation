import test from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { billingIsConfigured, verifyStripeSignature, processStripeWebhook, startCheckout, startPortal } from '../app/billing.mjs';
import {CLIENT} from '../app/client.mjs';
import {STYLES} from '../app/styles.mjs';
import {MARKUP} from '../app/markup.mjs';
import {readFileSync} from 'node:fs';

globalThis.crypto ||= webcrypto;
const env={
 STRIPE_SECRET_KEY:'sk_live_integration_example_only',
 STRIPE_WEBHOOK_SECRET:'whsec_integration_example_only',
 SUPABASE_SERVICE_ROLE_KEY:'service_role_fake_for_integration_test',
 SUPABASE_URL:'https://example.supabase.co',
 WELLNESS_MONTHLY_PRICE_ID:'price_monthlyWellnessTest',
 WELLNESS_ANNUAL_PRICE_ID:'price_yearlyWellnessTest',
 WELLNESS_PUBLIC_ORIGIN:'https://wellness-preview.changegrowsinc.com'
};
function authUser(){return {user:{id:'12fa781b-300a-40af-89b2-acfac1e83911',email:'test@example.invalid',email_confirmed_at:new Date().toISOString()}}}
test('billing stays closed without ALL live-only bindings',()=>{
 assert.equal(billingIsConfigured({}),false);
 assert.equal(billingIsConfigured({...env,STRIPE_SECRET_KEY:'sk_test_fake'}),false);
 assert.equal(billingIsConfigured({...env,STRIPE_WEBHOOK_SECRET:null}),false);
 assert.equal(billingIsConfigured(env),true);
});
test('unsigned or stale Stripe webhooks are never accepted',async()=>{
 const payload=JSON.stringify({id:'evt_sample1',type:'invoice.paid'});
 const now=1712345600;
 const secret='whsec_signature_example';
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const bytes=new Uint8Array(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(now+'.'+payload)));
 const hex=Array.from(bytes).map(x=>x.toString(16).padStart(2,'0')).join('');
 assert.equal(await verifyStripeSignature(payload,'t='+now+',v1='+hex,secret,now),true);
 assert.equal(await verifyStripeSignature(payload+'a','t='+now+',v1='+hex,secret,now),false);
 assert.equal(await verifyStripeSignature(payload,'t='+now+',v1='+hex,secret,now+301),false);
 assert.equal(await verifyStripeSignature(payload,'v1='+hex,secret,now),false);
});
test('Checkout and portal cannot run before Stripe credentials and verified prices exist',async()=>{
 const r=await startCheckout(new Request('https://staging.invalid/api/billing/checkout',{method:'POST',body:'{"interval":"month"}'}),{},authUser());
 const portal=await startPortal(new Request('https://staging.invalid/api/billing/portal',{method:'POST'}),{},authUser());
 const webhook=await processStripeWebhook(new Request('https://staging.invalid/api/stripe/webhook',{method:'POST',body:'{}'}),{});
 assert.equal(r.status,503);assert.equal(portal.status,503);assert.equal(webhook.status,503);
});
test('Checkout ignores visitor supplied prices, uses approved Wellness-only price and turns tax on',async()=>{
 const old=globalThis.fetch;
 let sent=null;
 try{
  globalThis.fetch=async (url,opts)=>{
   assert.equal(url,'https://api.stripe.com/v1/checkout/sessions');
   sent=new URLSearchParams(opts.body);
   return Response.json({url:'https://checkout.stripe.com/c/pay/sample'});
  };
  const req=new Request('https://staging.invalid/api/billing/checkout',
   {method:'POST',headers:{'content-type':'application/json'},
    body:JSON.stringify({interval:'month',price:'price_intruder',user_id:'intruder'})});
  const res=await startCheckout(req,env,authUser());
  assert.equal(res.status,200);
  assert.equal(sent.get('line_items[0][price]'),env.WELLNESS_MONTHLY_PRICE_ID);
  assert.equal(sent.get('automatic_tax[enabled]'),'true');
  assert.equal(sent.get('client_reference_id'),authUser().user.id);
  assert.ok(!sent.toString().includes('price_intruder'));
 }finally{globalThis.fetch=old}
});
test('browser never receives a Stripe secret or Supabase service-role credential',()=>{
 for(const s of [CLIENT,STYLES,MARKUP]){
  assert.ok(!s.includes('sk_live_'));
  assert.ok(!s.includes('SUPABASE_SERVICE_ROLE_KEY'));
 }
 assert.ok(STYLES.includes('@media(max-width:370px)'));
});
test('account recovery and paid entitlements are explicit, not client-authorized writes',()=>{
 const worker=readFileSync(new URL('../app/worker.mjs',import.meta.url),'utf8');
 assert.match(worker,/wellness_request_legacy_link/);
 assert.match(worker,/wellness_member_state/);
 assert.match(worker,/processStripeWebhook/);
 assert.ok(!worker.includes('SERVICE_ROLE_KEY='));
});
