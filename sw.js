// This worker only handles the launcher and icon under this game path.
// The launcher stores each release after the tablet opens it successfully.
const base=self.registration.scope
const store='sunset-shell-v2-'+new URL(base).pathname
const icon=new URL('icon.png',base).href
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
   const cache=await caches.open(store)
   await cache.addAll([new Request(base,{cache:'reload'}),icon])
   await self.skipWaiting()
 })())
})
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const u=new URL(event.request.url)
 if(event.request.method!=='GET'||u.origin!==self.location.origin)return
 const page=event.request.mode==='navigate'&&u.search!=='?account=1'&&[base,base+'index.html'].includes(u.origin+u.pathname)
 if(!page&&u.href!==icon)return
 const target=page?base:icon
 event.respondWith((async()=>{
   const cache=await caches.open(store)
   try{
     const res=await fetch(event.request,{cache:'no-cache'})
     if(res.ok){
       try{await cache.put(target,res.clone())}catch{}
       return res
     }
     return await cache.match(target)||res
   }catch{
     return await cache.match(target)||Response.error()
   }
 })())
})
