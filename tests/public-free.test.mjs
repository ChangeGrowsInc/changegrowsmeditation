import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../app/worker.mjs';
import {CLIENT} from '../app/client.mjs';
import {GUIDED_PRACTICES} from '../app/practices.mjs';
const env={WELLNESS_PUBLIC_FREE:'true',SUPABASE_URL:'https://example.supabase.co',SUPABASE_PUBLISHABLE_KEY:'sb_publishable_example'};
const url='https://wellness.changegrowsinc.com';
test('anonymous visitor can load the entire Wellness page and the public launch health',async()=>{
 const [home,health]=await Promise.all([worker.fetch(new Request(url+'/'),env),worker.fetch(new Request(url+'/health'),env)]);
 assert.equal(home.status,200);assert.match(await home.text(),/ChangeGrows Wellness/);
 const d=await health.json();assert.equal(d.stage,'public-free');
});
test('only free guided sessions are exposed before billing launch',async()=>{
 const r=await worker.fetch(new Request(url+'/api/guided-list'),env);
 assert.equal(r.status,200);const records=await r.json();
 assert.deepEqual(records.map(x=>x.id),GUIDED_PRACTICES.filter(x=>!x.member).map(x=>x.id));
 const paid=GUIDED_PRACTICES.find(x=>x.member);
 assert.equal((await worker.fetch(new Request(url+'/api/guided/'+paid.id),env)).status,404);
});
test('private API, journals, memberships, and Stripe are unavailable to anonymous customers',async()=>{
 for(const path of ['/api/session','/api/membership','/api/legacy/requests','/api/billing/checkout','/api/data/wellness_journal_entries','/api/data/wellness_saved_content']){
  assert.equal((await worker.fetch(new Request(url+path),env)).status,403,path);
 }
});
test('public library requests use Supabase anon RLS instead of the failing Worker data proxy',()=>{
 assert.ok(CLIENT.includes("new URL('/rest/v1/'+part,state.config.url)"));
 assert.ok(CLIENT.includes("headers:{apikey:state.config.key}"));
 assert.ok(CLIENT.includes("const more=[['Affirmations'"));
 assert.ok(CLIENT.includes("if(!state.config?.publicFree)more.push"));
 assert.ok(CLIENT.includes("cg-wellness-more"));
 assert.ok(CLIENT.includes('const publicTabs=new Set('));
});
