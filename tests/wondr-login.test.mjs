import test from 'node:test';
import assert from 'node:assert/strict';
import {CLIENT} from '../app/client.mjs';

test('Wellness script compiles with independent Wondr authorization',()=>{
 assert.doesNotThrow(()=>new Function(CLIENT));
 assert.match(CLIENT,/Continue with Wondr/);
 assert.match(CLIENT,/WELLNESS_WONDR_CLIENT/);
 assert.match(CLIENT,/code_challenge_method:'S256'/);
 assert.match(CLIENT,/grant_type:'authorization_code'/);
 assert.match(CLIENT,/grant_type:'refresh_token'/);
 assert.match(CLIENT,/state\.wondrSub\?wellnessRefreshWondr\(\):centralSession\(\)/);
});
test('Wondr sign-out keeps legacy central account logout independent',()=>{
 assert.match(CLIENT,/if\(wasWondr\)\{renderLogin\(\);return;\}/);
 assert.match(CLIENT,/location\.assign\(accountUrl\('\/logout'\)\)/);
});
