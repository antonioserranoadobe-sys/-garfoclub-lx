import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

export function compareRestore(before,after){
 const rows=[before,after].map(r=>Array.isArray(r)&&r.length===1?r[0]:r);
 for(const row of rows){
  if(row?.format_version!==1 || row.tables!==13 ||
     ![row.structure_hash,row.counts_hash].every(v=>typeof v==='string' && /^[a-f0-9]{64}$/.test(v)))
    return 'invalid_inventory';
  if(row.missing_rls!==0 || row.direct_access!==0)return 'check_permissions';
 }
 if(rows[0].structure_hash!==rows[1].structure_hash)return 'check_structure';
 if(rows[0].counts_hash!==rows[1].counts_hash)return 'check_counts';
 return 'inventory_matches';
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
 let status='invalid_input';
 try{
  const args=process.argv.slice(2);
  if(args.length===2 && args[0]!==args[1])
    status=compareRestore(...args.map(file=>JSON.parse(readFileSync(file,'utf8'))));
 }catch{ /* Never print paths or report contents. */ }
 console.log(status);
 if(status!=='inventory_matches')process.exitCode=1;
}
