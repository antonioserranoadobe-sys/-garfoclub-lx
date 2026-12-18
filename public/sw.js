/* Notifications only: do not cache pages, APIs, sessions, or change branding. */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('push',event=>{
 let data={};
 try{data=event.data?.json()||{}}catch{}
 const title=typeof data.title==='string'?data.title:'TheYep';
 const body=typeof data.body==='string'?data.body:'TheYep';
 const path=typeof data.path==='string' && (data.path==='/?business=1'||/^\/r\/[^/?#]+$/.test(data.path)) ? data.path : '/';
 event.waitUntil(self.registration.showNotification(title,{body,icon:'/api/manifest/icon?size=192',data:{path}}));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil((async()=>{
   const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
   const path=event.notification.data?.path||'/';
   const target=new URL(path,self.location.origin);
   if(target.origin!==self.location.origin)return;
   const app=windows.find(c=>{const u=new URL(c.url);return u.origin===target.origin&&u.pathname===target.pathname&&u.search===target.search});
   if(app){await app.focus();return;}
   // Use the installed app's existing entry/session; never trust a payload URL.
   await self.clients.openWindow(target.href);
 })());
});
