import {createECDH,randomBytes} from 'node:crypto';
// Run in a private terminal. Do not commit or share the output.
const key=createECDH('prime256v1');key.generateKeys();
const value=b=>b.toString('base64url');
console.log('THEYEP_WEB_PUSH=1');
console.log('VAPID_PUBLIC_KEY='+value(key.getPublicKey()));
console.log('VAPID_PRIVATE_KEY='+value(Buffer.concat([Buffer.alloc(32-key.getPrivateKey().length),key.getPrivateKey()])));
console.log('THEYEP_PUSH_CRON_SECRET='+value(randomBytes(32)));
console.log('VAPID_SUBJECT=mailto:YOUR_VERIFIED_CONTACT');
