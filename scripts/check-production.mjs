import {checkSchema} from './release-schema.mjs';
import {db} from '../app/api/db/store.mjs';
import {databaseConfig} from '../app/api/db/config.mjs';

// Abort the production build before promotion. No customer rows are requested.
if(process.env.VERCEL_ENV==='production'){
  try {
    databaseConfig();
    await checkSchema(db);
    console.log('Production schema check passed');
  }catch{
    console.error('Production configuration or schema check failed. Deployment stopped.');
    process.exitCode=1;
  }
}
