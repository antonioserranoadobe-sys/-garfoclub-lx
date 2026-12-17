import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compareRestore} from '../scripts/compare-restore.mjs';

const original={format_version:1,tables:13,missing_rls:0,direct_access:0,
 structure_hash:'a'.repeat(64),counts_hash:'b'.repeat(64)};
test('compare one inventory from each database',()=>{
 assert.equal(compareRestore([original],{...original}),'inventory_matches');
 for(const bad of [null,[],[original,original],{...original,tables:14},{...original,counts_hash:''}])
   assert.equal(compareRestore(original,bad),'invalid_inventory');
});
test('refuse changes and unsafe permissions even on the source',()=>{
 for(const bad of [{missing_rls:1},{direct_access:1},{direct_access:null}]){
  assert.equal(compareRestore({...original,...bad},original),'check_permissions');
  assert.equal(compareRestore(original,{...original,...bad}),'check_permissions');
 }
 assert.equal(compareRestore(original,{...original,structure_hash:'c'.repeat(64)}),'check_structure');
 assert.equal(compareRestore(original,{...original,counts_hash:'c'.repeat(64)}),'check_counts');
});
