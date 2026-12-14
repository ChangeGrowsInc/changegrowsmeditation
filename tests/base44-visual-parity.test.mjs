import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {CLIENT} from '../app/client.mjs';
import {STYLES} from '../app/styles.mjs';

test('Standalone Wellness script parses before deploying the replacement',()=> {
 assert.doesNotThrow(()=>new vm.Script(CLIENT));
});

test('Quote Library restores the original Base44 masthead and search controls',()=> {
 assert.ok(CLIENT.includes('cg-quote-hero-top'));
 assert.ok(CLIENT.includes('Quote library</h1>'));
 assert.ok(CLIENT.includes('Search quotes, authors or feelings'));
 assert.ok(CLIENT.includes('Browse by feeling'));
 assert.ok(CLIENT.includes('data-quote-topic'));
 assert.ok(CLIENT.includes('cg-quote-grid'));
 assert.ok(CLIENT.includes('cg-wellness-quote-card'));
 assert.ok(STYLES.includes('linear-gradient(135deg,#214b3d,#47766b)'));
});

test('Quote Library preserves pagination and stable share targets',()=> {
 assert.ok(CLIENT.includes('CG_QUOTE_PAGE_SIZE=12'));
 assert.ok(CLIENT.includes("data-action=\"load-more-quotes\""));
 assert.ok(CLIENT.includes('data-quote-id'));
 assert.ok(CLIENT.includes('cgQuotePage++'));
 assert.ok(CLIENT.includes("cgQuotePage=0;return renderQuotes()"));
});

test('Restoration leaves existing homepage and free timer in place',()=> {
 for(const required of ['function renderHome()','function renderPractice()','function renderBreathing()','function renderSounds()','function renderGuided()','function renderGenerator(kind)','function renderWellnessLibrary(type)'])assert.ok(CLIENT.includes(required),required);
 assert.ok(CLIENT.includes('const publicTabs=new Set('));
 assert.ok(CLIENT.includes('const CG_QUOTE_PAGE_SIZE=12'));
});
