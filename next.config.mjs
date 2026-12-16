const headers = {
  'X-Content-Type-Options':'nosniff',
  'X-Frame-Options':'DENY',
  'Referrer-Policy':'no-referrer',
  'Permissions-Policy':'camera=(self), microphone=(), geolocation=()',
  'Content-Security-Policy':"base-uri 'self'; frame-ancestors 'none'; object-src 'none'; form-action 'self'"
};
export default {
  poweredByHeader:false,
  async headers(){
    return [{source:'/:path*',headers:Object.entries(headers).map(([key,value])=>({key,value}))}];
  }
};
