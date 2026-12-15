export async function db(path,method='GET',query={},body) {
  const key=process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  const url=process.env.SUPABASE_URL;
  if (!key || !url || new URL(url).hostname==='bberhpcwqmaurifebswe.supabase.co') throw Error('Missing configuration');
  const headers={apikey:key,'Content-Type':'application/json',Prefer:'return=representation'};
  if(!key.startsWith('sb_secret_')) headers.Authorization='Bearer '+key;
  const result=await fetch(url+'/rest/v1/'+path+'?'+new URLSearchParams(query),{
    method,headers,cache:'no-store',body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(8000)
  });
  if(!result.ok) throw Error('Database operation failed');
  return result.json();
}
