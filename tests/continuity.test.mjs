import test from 'node:test';
import assert from 'node:assert/strict';
import {incident,operation} from '../app/api/operations.mjs';
import {backup,maintenance} from '../scripts/continuity.mjs';

const now=Date.parse('2026-12-17T20:00:00Z');
const ago=h=>new Date(now-h*3600000).toISOString();
test('backup evidence is recent, completed and read-only or explicitly unverified',async t=>{
 let payload,options,target;
 t.mock.method(globalThis,'fetch',async(url,init)=>{
  target=url;options=init;
  if(payload===null)throw Error('private');
  return Response.json(payload);
 });
 assert.equal(await backup('',now),'unverified');
 assert.equal(target,undefined);
 const run=()=>backup('fixture',now);
 payload={backups:[{status:'FAILED',inserted_at:ago(1)}]};
 assert.equal(await run(),'no_evidence');
 assert.equal(options.method,'GET');
 assert.equal(options.redirect,'error');
 assert.equal(new URL(target).origin,'https://api.supabase.com');
 payload.backups.push({status:'COMPLETED',inserted_at:ago(37)});
 assert.equal(await run(),'stale');
 payload.backups.push({status:'COMPLETED',inserted_at:ago(3)});
 assert.equal(await run(),'recent');
 payload.backups[2].inserted_at=ago(-1);
 assert.equal(await run(),'unverified');
 payload={pitr_enabled:true,backups:[],physical_backup_data:{latest_physical_backup_date_unix:now/1000-60}};
 assert.equal(await run(),'recent');
 payload=null;
 assert.equal(await run(),'unverified');
});
test('retention cannot pass with no run, a failed job or a stale success',()=>{
 const row={retention_jobs:1,last_run:'succeeded',last_success:ago(23)};
 assert.equal(maintenance(row,now),'recent');
 for(const [patch,status] of [[{retention_jobs:2},'check_schedule'],[{last_run:null},'no_run'],
  [{last_run:'failed'},'check_run'],[{last_success:ago(27)},'stale'],
  [{last_success:null},'unverified'],[{last_run:'running'},'in_progress']])
  assert.equal(maintenance({...row,...patch},now),status);
});
test('incident logs use a closed vocabulary and cannot break requests',t=>{
 const logs=[];
 t.mock.method(console,'error',value=>logs.push(value));
 for(const [input,expected] of [[{action:'client_login'},'login'],[{table:'orders'},'order'],
  [{action:'billing_summary'},'billing'],[{action:'request_email_reset'},'recovery'],[{action:'private'},'database']]){
  incident(operation({...input,body:'private'}));
  assert.deepEqual(JSON.parse(logs.at(-1)),{source:'theyep',severity:'error',event:expected});
 }
 incident('private');
 assert.ok(!logs.join('').includes('private'));
 t.mock.method(console,'error',()=>{throw Error()});
 assert.doesNotThrow(()=>incident('order'));
});
