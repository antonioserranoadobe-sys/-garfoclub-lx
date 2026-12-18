import {checkSchema} from './release-schema.mjs';
import {db} from '../app/api/db/store.mjs';
import {databaseConfig} from '../app/api/db/config.mjs';

// Abort the production build before promotion. No customer rows are requested.
if(process.env.VERCEL_ENV==='production'){
  try {
    databaseConfig();
    await checkSchema(db);
    if(process.env.THEYEP_WEB_PUSH==='1'){
      const {serverConfig}=await import('../app/api/push/service.mjs');
      for(const table of ['push_subscriptions','push_outbox']){
        const rows=await db(table,'GET',{select:'id',limit:0});
        if(!Array.isArray(rows)||rows.length!==0)throw Error();
      }
      if(!await serverConfig())throw Error();
    }
    console.log('Production schema check passed');
  }catch{
    console.error('Production configuration or schema check failed. Deployment stopped.');
    process.exitCode=1;
  }
}

