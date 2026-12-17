import {db} from '../app/api/db/store.mjs';
import {databaseConfig} from '../app/api/db/config.mjs';

// Abort the production build before promotion. No customer rows are requested.
if(process.env.VERCEL_ENV==='production'){
  try {
    databaseConfig();
    for(const [table,select] of Object.entries({
      restaurants:'id,team_digest,team_version,plan,paid_until,color,logo,session_version,recovery_digest',
      clients:'id,last_draw,session_version,recovery_digest',
      items:'id,price',orders:'id,table_number,request_key,request_digest',
      request_windows:'bucket',subscription_events:'event_key'
    })){
      const rows=await db(table,'GET',{select,limit:0});
      if(!Array.isArray(rows)||rows.length)throw Error();
    }
    console.log('Production schema check passed');
  }catch{
    console.error('Production configuration or schema check failed. Deployment stopped.');
    process.exitCode=1;
  }
}
