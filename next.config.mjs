import {readFileSync} from 'node:fs';
const {version}=JSON.parse(readFileSync(new URL('./package.json',import.meta.url),'utf8'));
const headers = {
  'X-TheYep-Version':version,
  'X-Content-Type-Options':'nosniff',
  'X-Frame-Options':'DENY',
  'Referrer-Policy':'no-referrer',
  'Permissions-Policy':'camera=(self), microphone=(), geolocation=()',
  'Content-Security-Policy':"base-uri 'self'; frame-ancestors 'none'; object-src 'none'; form-action 'self'"
};
const publicOrigin = process.env.VERCEL_ENV === 'production' ? 'https://theyepapp.com' : '';
export default {
  // Installation dialogs must receive restaurant-specific metadata in the first HTML head.
  htmlLimitedBots: /.*/,
  env: {THEYEP_PUBLIC_ORIGIN:publicOrigin},
  async redirects(){
    if(!publicOrigin) return [];
    return ['garfoclub-lx-njt1.vercel.app','www.theyepapp.com'].map(host=>({
      source:'/:path*',
      has:[{type:'host',value:host.replaceAll('.', '[.]')}],
      destination:publicOrigin+'/:path*',
      permanent:false
    }));
  },
  poweredByHeader:false,
  async headers(){
    return [{source:'/:path*',headers:Object.entries(headers).map(([key,value])=>({key,value}))},
      {source:'/sw.js',headers:[{key:'Cache-Control',value:'no-cache, no-store, must-revalidate'}]}];
  }
};

