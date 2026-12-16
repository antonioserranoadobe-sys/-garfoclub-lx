import {readFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const dir='supabase/migrations/';
const checks=JSON.parse(readFileSync('tests/migrations017.json','utf8'));
const migrations=Object.entries(checks).map(([name,checksum])=>{
  const sql=readFileSync(dir+name,'utf8');
  assert.equal(createHash('sha256').update(sql).digest('hex'),checksum);
  const local=sql.replace(/^begin;$/m,'').replace(/^commit;$/m,'').replaceAll('public.','theyep_test_017.');
  assert.doesNotMatch(local,/commit;|public\./i);
  return local;
}).join('\n');
const fixture=readFileSync('tests/supabase-fixture.sql','utf8').replaceAll('theyep_test_008','theyep_test_017');
const extra=readFileSync('tests/recovery-fixture.sql','utf8');
assert.ok(fixture.trimEnd().endsWith('rollback;'));
process.stdout.write(fixture.replace('-- MIGRATION',()=>migrations).replace('select count(*) as synthetic_orders',()=>extra+'\nselect count(*) as synthetic_orders'));
