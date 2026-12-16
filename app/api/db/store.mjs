import {databaseConfig} from './config.mjs';
export async function db(path,method='GET',query={},body) {
  const {key,url}=databaseConfig();
  const headers={apikey:key,'Content-Type':'application/json',Prefer:'return=representation'};
  if(!key.startsWith('sb_secret_')) headers.Authorization='Bearer '+key;
  const result=await fetch(url+'/rest/v1/'+path+'?'+new URLSearchParams(query),{
    method,headers,redirect:'error',cache:'no-store',body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(8000)
  });
  if(!result.ok) throw Error('Database operation failed');
  return result.json();
}
