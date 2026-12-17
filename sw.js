const version='guanxiang-mxrnhk89'
const core=['/','/offline.html','/about/','/almanac/','/divination/','/tarot/','/topics/','/zen/','/wiki/','/gallery/','/geography/','/heritage/','/yearlight.js','/codex.js','/kin.js','/geography.js','/huangli/','/calendar/','/leaf/','/retreat/','/stars/','/dreams/','/shanhai/','/library/','/app.webmanifest','/icon192.png','/icon512.png','/favicon.svg','/logo.svg','/logo-night.svg','/lake.webp','/snow.webp','/seasons.webp',
...['spring','pulse','refine','visual','style','topics','garden','daybook','oracle','channels','nature','depth'].map(n=>'/'+n+'.css'),
...['spring','frequent','study','planner','catalog','shelf','finish','offline-books','pulse','astro','orbit','refine','visual','app','topics','today','lunar','reading','poster','install','garden','sounds','depth','daybook','nature'].map(n=>'/'+n+'.js')]
// Production bundles supersede individual source files. Hexo preview uses originals.
const assets={"removed":["/garden.css","/topics.css","/style.css","/oracle.css","/channels.css","/nature.css","/depth.css","/visual.css","/refine.css","/pulse.css","/spring.css","/catalog.js","/app.js","/reading.js","/poster.js","/nature.js","/visual.js","/refine.js","/pulse.js","/shelf.js","/finish.js","/spring.js","/seasons.webp"],"manifest":["/season-0.webp","/season-tile-0.webp","/season-1.webp","/season-tile-1.webp","/season-2.webp","/season-tile-2.webp","/season-3.webp","/season-tile-3.webp","/snow-small.webp","/gx-42966d394913d0.css","/gx-6dbe4968973ad1.css","/gx-61c2b830242893.js","/gx-e260aa516c4905.js","/brush.woff2","/oracle.js","/quiet.css","/quiet.js","/channels.js"]}
const offline=assets?core.filter(path=>!assets.removed.includes(path)).concat(assets.manifest):core
self.addEventListener('install',event=>event.waitUntil(caches.open(version).then(cache=>cache.addAll(offline))))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('guanxiang-')&&name!==version)await caches.delete(name)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url)
 if(req.method!=='GET'||u.origin!==location.origin||u.pathname==='/sw.js'||req.headers.has('range'))return
 let write=Promise.resolve()
 const responseTask=(async()=>{
   const cache=await caches.open(version)
   if(!u.search&&req.cache!=='reload'&&req.cache!=='no-cache'&&(/^\/gx-[a-f0-9]{14}\.(js|css)$/.test(u.pathname)||/\.(webp|woff2)$/.test(u.pathname)||/^\/(kangxi|pronounce|opencc|astro|lunar|ziwei-engine|qimen-engine|fly-data)\.js$/.test(u.pathname))){
     const hit=await cache.match(req)
     if(hit)return hit
   }
   const key=u.pathname.replace(/index\.html$/,'')
   try{
     const response=await fetch(req)
     if(!response.ok&&response.status>=500)throw Error('server')
     if(response.ok&&!response.redirected&&!key.startsWith('/covers/'))write=cache.put(key,response.clone()).catch(()=>{})
     return response
   }catch{
     return (await caches.match(key,{cacheName:'gx-books'}))||(await cache.match(key))||(req.mode==='navigate'?await cache.match('/offline.html'):Response.error())
   }
 })()
 event.respondWith(responseTask)
 // Store asynchronously while the response streams to the page.
 event.waitUntil(responseTask.then(()=>write,()=>{}))
})

self.addEventListener('message',event=>{
 if(event.data?.type==='activate'){event.waitUntil(self.skipWaiting());return}
 if(event.data?.type!=='remember')return
 event.waitUntil((async()=>{
   const cache=await caches.open(version)
   for(const path of new Set(event.data.urls)){
     if(!/^\/(?!\/)/.test(path)||new URL(path,location.origin).origin!==location.origin||path==='/sw.js')continue
     if(!await cache.match(path))try{await cache.add(path)}catch{}
   }
 })())
})
