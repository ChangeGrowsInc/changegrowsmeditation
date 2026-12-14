import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import wellness from '../app/worker.mjs';
import {GENERATOR_DATA,AFFIRMATION_LIBRARY,GATHA_LIBRARY,WELLNESS_PILLARS} from '../app/generator-content.mjs';
import {CLIENT} from '../app/client.mjs';
import {STYLES} from '../app/styles.mjs';
const origin='https://wellness.changegrowsinc.com';
const env={WELLNESS_PUBLIC_FREE:'true',WELLNESS_PUBLIC_ORIGIN:origin,SUPABASE_URL:'https://example.supabase.co',SUPABASE_PUBLISHABLE_KEY:'sb_publishable_example'};
test('Original Base44 gatha and affirmation banks preserved',()=>{
 assert.equal(GENERATOR_DATA.gathas.length,21);
 assert.equal(Object.keys(GENERATOR_DATA.affirmations).length,6);
 for(const [focus,items] of Object.entries(GENERATOR_DATA.affirmations)){
  assert.equal(items.length,6,focus);
  assert.ok(items.every(x=>typeof x==='string'&&x.trim().length>5));
 }
 assert.ok(GENERATOR_DATA.gathas.every(x=>x.lines.length===3&&x.reflection&&x.moment));
});
test('The original generator UI has all three distinct palettes',()=>{
 for(const kind of ['quote','affirmation','gatha'])assert.ok(STYLES.includes('data-generator='+kind+']')||kind==='quote'&&STYLES.includes('data-generator=quote]'),kind);
 assert.ok(STYLES.includes('linear-gradient(115deg,#ed91bd'));
 assert.ok(STYLES.includes('linear-gradient(115deg,#78b9ed'));
 assert.ok(STYLES.includes('linear-gradient(125deg,#173e2b'));
});
test('Client generator uses source data and does not regress JS syntax',()=>{
 assert.doesNotThrow(()=>new vm.Script(CLIENT));
 for(const view of ['quote-generator','affirmation-generator','gatha-generator'])assert.ok(CLIENT.includes("'"+view+"'"));
 assert.ok(CLIENT.includes("'/api/generator-content'"));
 assert.ok(CLIENT.includes("function cgGenerateNext()"));
 assert.ok(CLIENT.includes("function cgCopyGenerator()"));
});
test('Anonymous generator data is available and contains original verses',async()=>{
 const r=await wellness.fetch(new Request(origin+'/api/generator-content'),env);
 assert.equal(r.status,200);
 const data=await r.json();assert.equal(data.gathas.length,21);
 assert.ok(data.affirmations.Rest.length>0);
});
test('Original generator paths redirect to their own pages',async()=>{
 for(const name of ['quote-generator','affirmation-generator','gatha-generator']){
  const r=await wellness.fetch(new Request(origin+'/'+name),env);
  assert.equal(r.status,302);
  assert.equal(r.headers.get('location'),origin+'/#'+name);
 }
});
test('Private content and identity endpoints remain unavailable to anonymous guests',async()=>{
 for(const pathname of ['/api/session','/api/membership','/api/data/wellness_journal_entries']){
  assert.equal((await wellness.fetch(new Request(origin+pathname),env)).status,403);
 }
});

test('Original Base44 libraries contain the preserved groups and moments',()=>{
 assert.equal(AFFIRMATION_LIBRARY.groups.length,4);
 assert.equal(AFFIRMATION_LIBRARY.confidenceGroup.items.length,6);
 assert.equal(GATHA_LIBRARY.length,24);
 assert.equal(GATHA_LIBRARY[0].moment,'Waking Up');
 assert.equal(GATHA_LIBRARY.at(-1).moment,'Before Sleep');
 assert.ok(CLIENT.includes('function renderWellnessLibrary('));
 assert.ok(CLIENT.includes('cgGathaQuery'));
 assert.ok(STYLES.includes('.cg-original-library .cg-affirmation-row'));
});
test('Affirmation and gatha libraries are public and read-only',async()=>{
 const response=await wellness.fetch(new Request(origin+'/api/wellness-library'),env);
 assert.equal(response.status,200);
 const data=await response.json();
 assert.equal(data.gathas.length,24);
 assert.equal(data.affirmations.groups[0].title,'Morning Grounding');
 for(const name of ['affirmations','gathas']){
  const redirect=await wellness.fetch(new Request(origin+'/'+name),env);
  assert.equal(redirect.status,302);
  assert.equal(redirect.headers.get('location'),origin+'/#'+name);
 }
 assert.equal((await wellness.fetch(new Request(origin+'/api/wellness-library',{method:'POST'}),env)).status,403);
});

test('Eight original pillars and restored navigation are present',async()=>{
 assert.equal(WELLNESS_PILLARS.length,8);
 assert.deepEqual(WELLNESS_PILLARS.map(x=>x.title),['Emotional','Physical','Social','Intellectual','Spiritual','Occupational','Financial','Environmental']);
 const r=await wellness.fetch(new Request(origin+'/api/wellness-library'),env);
 assert.equal((await r.json()).pillars.length,8);
 const redirect=await wellness.fetch(new Request(origin+'/eight-pillars'),env);
 assert.equal(redirect.status,302);
 assert.equal(redirect.headers.get('location'),origin+'/#eight-pillars');
 assert.ok(CLIENT.includes('function renderWellnessPillars()'));
 assert.ok(CLIENT.includes('class="cg-wellness-more"'));
});
