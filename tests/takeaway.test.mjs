import test from 'node:test';
import assert from 'node:assert/strict';
import {alcoholAllowed,validGroup,validClock,alcoholic} from '../app/takeaway.mjs';
const rule={alcohol_zone:'Europe/Lisbon',alcohol_start:'11:00',alcohol_end:'23:00',delivery_minutes:40};
const at=(s,hour)=>alcoholAllowed(s,Date.parse('2026-07-12T'+hour+':00Z'));
test('cutoff uses summer time and excludes exact ETA at closing',()=>{
 assert.ok(at(rule,'21:19'));
 assert.ok(!at(rule,'21:20'));
 assert.ok(!at(rule,'09:59'));
 assert.ok(at(rule,'10:00'));
 assert.ok(!at({...rule,alcohol_end:null},'15:00'));
});
test('overnight window and long trips across a short closure',()=>{
 const night={...rule,alcohol_start:'18:00',alcohol_end:'02:00'};
 assert.ok(at(night,'22:50'));
 assert.ok(at(night,'00:19'));
 assert.ok(!at(night,'00:20'));
 assert.ok(!at({...night,alcohol_start:'02:15'},'00:50'));
});
test('groups and clocks',()=>{
 assert.ok(validGroup('custom:Piatti vegani'));
 assert.ok(!validGroup('custom: '));
 assert.ok(!validClock('24:00'));
 for(const key of ['beer','wine','spirits'])assert.ok(alcoholic(key));
 assert.ok(!alcoholic('soft'));
});
