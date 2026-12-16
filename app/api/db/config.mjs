const production='https://bberhpcwqmaurifebswe.supabase.co';
export function databaseConfig(env=process.env){
  const key=env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY;
  const url=env.SUPABASE_URL?.replace(/\/$/,'');
  if(!key || !url)throw Error('Missing configuration');
  const parsed=new URL(url);
  if(parsed.origin!==url)throw Error('Invalid database origin');
  if(url===production || env.VERCEL_ENV==='production'){
    const origin=new URL(env.APP_ORIGIN);
    if(url!==production || env.VERCEL_ENV!=='production' || env.THEYEP_DB_RELEASE!=='020' ||
       origin.protocol!=='https:' || origin.origin!==env.APP_ORIGIN ||
       !env.SESSION_SECRET || env.SESSION_SECRET.length<32 || env.SESSION_SECRET===key ||
       !env.RESEND_API_KEY || !(env.EMAIL_FROM||env.FROM_EMAIL) ||
       !(key.startsWith('sb_secret_') || key.startsWith('eyJ')))throw Error('Release not configured');
  } else if(!/^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(url) &&
            !(parsed.hostname==='127.0.0.1' && !env.VERCEL_ENV)){
    throw Error('Unknown database');
  }
  return {key,url};
}
