import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';

const hour=3600000;
const endpoint='https://api.supabase.com/v1/projects/bberhpcwqmaurifebswe/database/backups';
export async function backup(token,now=Date.now()){
 if(!token?.trim())return 'unverified';
 try{
  const response=await fetch(endpoint,{method:'GET',redirect:'error',cache:'no-store',
   signal:AbortSignal.timeout(10000),headers:{Authorization:'Bearer '+token}});
  if(!response.ok)return 'unverified';
  const data=await response.json();
  if(!Array.isArray(data.backups))return 'unverified';
  const completed=data.backups.filter(b=>b.status==='COMPLETED');
  const times=completed.map(b=>Date.parse(b.inserted_at));
  const physical=data.physical_backup_data;
  if(data.pitr_enabled===true && Number.isSafeInteger(physical?.latest_physical_backup_date_unix)
    && physical.latest_physical_backup_date_unix>0)
    times.push(physical.latest_physical_backup_date_unix*1000);
  if(!times.length)return 'no_evidence';
  if(times.some(t=>!Number.isFinite(t)||t>now))return 'unverified';
  return now-Math.max(...times)>36*hour?'stale':'recent';
 }catch{return 'unverified'}
}

// Input is one JSON row from scripts/check-database.sql, never customer data.
export function maintenance(row,now=Date.now()){
 if(row?.retention_jobs!==1)return 'check_schedule';
 if(!row.last_run)return 'no_run';
 if(!['succeeded','running','starting'].includes(row.last_run))return 'check_run';
 const time=Date.parse(row.last_success);
 if(!Number.isFinite(time)||time>now)return 'unverified';
 if(now-time>26*hour)return 'stale';
 return row.last_run==='succeeded'?'recent':'in_progress';
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
 const backups=await backup(process.env.THEYEP_BACKUPS_TOKEN);
 let retention='unverified';
 try{
  if(process.argv[2]){
   const result=JSON.parse(readFileSync(process.argv[2],'utf8'));
   retention=maintenance(Array.isArray(result)?result[0]:result);
  }
 }catch{}
 console.log(JSON.stringify({backups,retention}));
 if(backups!=='recent'||retention!=='recent')process.exitCode=1;
}
