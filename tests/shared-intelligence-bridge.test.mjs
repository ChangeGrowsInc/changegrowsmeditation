import test from 'node:test';
import assert from 'node:assert/strict';
import {recordChangeGrowsSignal,getChangeGrowsRecommendations} from '../original-react/src/changegrows-intelligence.js';
test('rejects unrecognized companies and private fields before network traffic',async()=>{
 assert.equal(await recordChangeGrowsSignal({company:'bogus',category:'general'}),false);
 assert.equal(await recordChangeGrowsSignal({company:'buzzi',category:'messages'}),false);
 assert.equal(await recordChangeGrowsSignal({company:'boho',category:'general',kind:'message_content'}),false);
 assert.deepEqual(await getChangeGrowsRecommendations('bogus'),[]);
});
