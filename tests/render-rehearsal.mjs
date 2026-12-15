// Print the isolated rehearsal only. No connection or credentials required.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const sql=read('../supabase/migrations/20261215193000_theyep.sql');
assert.equal(createHash('sha256').update(sql).digest('hex'),'5dc037bd63d747e6ea890c976040c87cba1a8de320149a168ccada42e23a39a4','Review the changed migration before replay');
const isolated=sql.replace(/^begin;$/m,'').replace(/^commit;$/m,'').replaceAll('public.','theyep_test_008.');
assert.doesNotMatch(isolated,/commit;|public\./i);
const fixture=read('./supabase-fixture.sql');
assert.ok(fixture.trimEnd().endsWith('rollback;'));
process.stdout.write(fixture.replace('-- MIGRATION',()=>isolated));
