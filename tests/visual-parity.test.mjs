import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {CLIENT} from '../app/client.mjs';
import {STYLES} from '../app/styles.mjs';
const originalHome=readFileSync(new URL('../legacy-source/src/components/wellness/WellnessHome.jsx',import.meta.url),'utf8');
const originalCSS=readFileSync(new URL('../legacy-source/src/components/wellness/wellness-home.css',import.meta.url),'utf8');
const originalNavigation=readFileSync(new URL('../legacy-source/src/components/wellness/WellnessNavigation.jsx',import.meta.url),'utf8');
const originalAppearance=readFileSync(new URL('../legacy-source/src/components/brand/ProductAppearance.jsx',import.meta.url),'utf8');
test('original Base44 homepage scene and typography are restored without Base44 media dependencies',()=>{
 assert.ok(originalHome.includes('Make space for yourself.'));
 assert.ok(originalCSS.includes('min-height:clamp(420px,61vh,660px)'));
 assert.ok(CLIENT.includes('Make space for yourself.'));
 assert.ok(CLIENT.includes('wellness-home-hero-veil'));
 assert.ok(STYLES.includes('61vh,660px'));
 assert.ok(STYLES.includes("url('/media/scenes/sage.jpg')"));
 assert.ok(!STYLES.slice(-19000).includes('media.base44.com'));
});
test('hero and session structure match the original without substitute dashboard sections',()=>{
 for(const label of ['Meditation','Breathwork','Soundscapes','Unwind']){
  assert.ok(originalHome.includes(label));assert.ok(CLIENT.includes(label));
 }
 for(const className of ['wellness-home-hero-inner','wellness-home-shortcuts','wellness-home-filters','wellness-home-session-grid','wellness-home-footer']){
  assert.ok(CLIENT.includes(className),className);
 }
 assert.ok(!CLIENT.slice(CLIENT.indexOf('function renderHome(){'),CLIENT.indexOf('const presets=')).includes('class="mini-stats"'));
 assert.ok(CLIENT.includes('cgHomeCategory'));
});
test('original 5 navigation items, More menu and seven appearance themes are present',()=>{
 for(const label of ['Home','Meditate','Breathe','Listen','Quote Library']){
  assert.ok(originalNavigation.includes('label:"'+label+'"'));
  assert.ok(CLIENT.includes("['"+label+"'"));
 }
 for(const label of ['Affirmations','Gathas','Read','Saved','8 Pillars'])assert.ok(CLIENT.includes("['"+label+"'"));
 for(const label of ['Signature','Eucalyptus','Desert','Lavender','Ocean','Cocoa','Midnight forest']){
  assert.ok(originalAppearance.includes('label:"'+label+'"'));
  assert.ok(CLIENT.includes("'"+label+"'"));
 }
 assert.ok(CLIENT.includes('cg-wellness-wordmark-main'));
 assert.ok(CLIENT.includes('cg-wellness-more'));
 assert.ok(CLIENT.includes('cg-product-appearance'));
 assert.ok(CLIENT.includes('localStorage.setItem(appearanceKey,id)'));
});
test('restored client JS compiles and retains free guest practices',()=>{
 assert.doesNotThrow(()=>new vm.Script(CLIENT));
 assert.ok(CLIENT.includes('cg-product-appearance:wellness'));
 assert.ok(CLIENT.includes("state.config?.publicFree"));
 assert.ok(CLIENT.includes('Custom minutes · always free'));
 assert.ok(CLIENT.includes('function renderGenerator(') || CLIENT.includes('async function renderGenerator('));
});
