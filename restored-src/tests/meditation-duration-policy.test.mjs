import test from 'node:test';
import assert from 'node:assert/strict';
import { MEDITATION_DURATION_PRESETS, normalizeMeditationMinutes, isFreeMeditationDuration } from '../src/lib/meditation-duration-policy.mjs';
test('all presets are free', () => {for(const m of MEDITATION_DURATION_PRESETS)assert.equal(isFreeMeditationDuration(m),true);});
test('long meditation sessions do not require membership', () => {for(const m of [30,45,60,90,120,240,1440])assert.equal(isFreeMeditationDuration(m),true);});
test('malformed durations cannot start an invalid timer',()=>{for(const m of [-1,0,1.5,NaN,Infinity,'abc',null,1441])assert.equal(normalizeMeditationMinutes(m),null);});
test('normalizes valid numeric input',()=>{assert.equal(normalizeMeditationMinutes('75'),75);assert.equal(normalizeMeditationMinutes(30),30);});
