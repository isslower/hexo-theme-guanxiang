const version='guanxiang-mxsnu4hc'
const core=['/scan.js','/edition-ui.js','/edition-ui.css','/book-view.css','/day-view.css','/','/offline.html','/about/','/almanac/','/divination/','/tarot/','/topics/','/zen/','/wiki/','/gallery/','/geography/','/heritage/','/yearlight.js','/vault.js','/codex.js','/kin.js','/geography.js','/huangli/','/calendar/','/leaf/','/retreat/','/stars/','/dreams/','/shanhai/','/library/','/app.webmanifest','/icon192.png','/icon512.png','/favicon.svg','/logo.svg','/logo-night.svg','/lake.webp','/snow.webp','/seasons.webp',
...['spring','pulse','refine','visual','style','topics','garden','daybook','oracle','channels','nature','depth'].map(n=>'/'+n+'.css'),
...['spring','frequent','study','planner','catalog','shelf','finish','offline-books','pulse','astro','orbit','refine','visual','app','topics','today','lunar','reading','poster','install','garden','sounds','depth','daybook','nature'].map(n=>'/'+n+'.js')]
// Production bundles supersede individual source files. Hexo preview uses originals.
const assets={"removed":["/garden.css","/topics.css","/style.css","/oracle.css","/channels.css","/nature.css","/depth.css","/visual.css","/refine.css","/pulse.css","/spring.css","/catalog.js","/app.js","/reading.js","/nature.js","/visual.js","/refine.js","/pulse.js","/shelf.js","/finish.js","/spring.js","/seasons.webp","/lake.webp","/snow.webp","/today.js"],"manifest":["/snow-small.webp","/gx-base-42966d394913d0.css","/gx-theme-13e652c7a345e6.css","/gx-core-d5e3ac2a0d4bcd.js","/gx-ui-20f8385e340941.js","/brush-cover.woff2","/brush.woff2","/oracle.js","/quiet.css","/quiet.js","/channels.js","/gx-search-dac01906acdf1a.js","/gx-home-194e6f728f5ce2.js","/daily-86adfa13882c4b.js","/daily-dca037fa468471.js"],"revisions":{"/app.js":"a547609f30b01c240a2a","/apple-touch-icon.png":"39a16bc8a4eaf6e18d0f","/arts.js":"aabad0c11f1249f3db0a","/astro.js":"507c9a0c01e3899076a6","/book-view.css":"7570fb5204a07d763613","/brush-cover.woff2":"c39a2a848959124148f8","/brush.woff2":"ab78bafb087e1c2c0bb7","/catalog.js":"51aa75243f57a01122f5","/celeste.css":"6a4020be271cb786edd7","/change.js":"1ed42c0c4a69a4a496ed","/changwu1440.webp":"2cb01eaa9a0b1ff743cd","/changwu680.webp":"0296d04745c4db6d5056","/channels.css":"a624b69264814858f411","/channels.js":"3a2f0003d8a5edddea90","/codex.js":"e736de2014c571548afb","/cycles.js":"122249329d8538f21ee8","/daily-86adfa13882c4b.js":"86adfa13882c4b9433ae","/daily-dca037fa468471.js":"dca037fa468471ce2f94","/day-view.css":"37095f5dd39f747f011e","/daybook.css":"328b4c5aa72276b9a085","/daybook.js":"aec5eef159d5cfd39c38","/depth.css":"e60101da8b66ed02de12","/depth.js":"8acccd82c1e6fa9bc794","/edition-ui.css":"2d6398f76abf49772585","/edition-ui.js":"a75a6218e6c8ac2380af","/explore.js":"54a17e2548c36ae56940","/favicon.svg":"245459de7e21e9583457","/finish.js":"fcef9d69e14333d4e8a6","/fly-data.js":"c6204e8e45d8c82739aa","/frequent.js":"ff73aaa82a802d5fb78c","/garden.css":"ee9d674a72d375dcf29c","/garden.js":"1dce8aaefa1c0f8a6216","/geography.js":"9bbca72e48d89eaa2c75","/gx-base-42966d394913d0.css":"42966d394913d0384984","/gx-core-d5e3ac2a0d4bcd.js":"d5e3ac2a0d4bcd4f1e0d","/gx-home-194e6f728f5ce2.js":"194e6f728f5ce2ac6750","/gx-search-dac01906acdf1a.js":"dac01906acdf1aebdac1","/gx-theme-13e652c7a345e6.css":"13e652c7a345e6905023","/gx-ui-20f8385e340941.js":"20f8385e340941f10e8c","/icon192.png":"4bcb9c143be843a44998","/icon512.png":"e45b7ac63c348d5a3bef","/install.js":"be87267bc36b3883d23d","/kaiyuan1440.webp":"161c7de973592953aed3","/kaiyuan680.webp":"c8ed18c01a15a2e3b490","/kangxi-text.js":"a6d013fa61729121bbd1","/kangxi.js":"181788317f570d7b8439","/kin.js":"a824c393bb7f94416103","/lake.webp":"8a1d715f2f2ea559a99f","/lenormand.js":"bb0e05c2d97cc103432c","/logo-mono.svg":"3a834d1cec1a8a44cf32","/logo-night.svg":"abfde7154b6e945b55ca","/logo-seal.svg":"ce6e36bcd5533b1169de","/logo-stack.svg":"38b74330789469d4ca6b","/logo.svg":"e5d2c111ea6b0eb8e61f","/lunar.js":"8deb9fff773cb0b3a54b","/mark.svg":"cfe2d2e0b0f14ffe3dfc","/natal.js":"475bb47966485d2de7ae","/nature.css":"f13235a249a39791f447","/nature.js":"7c1f3b7c26dc31488a3e","/offline-books.js":"bdd8939d20a8d004d06c","/opencc.js":"6f8dc5cf43d72930a044","/oracle.css":"8eb5c27cbbf0edd056af","/oracle.js":"ec514d7d63ee1a2e6081","/orbit.js":"2c4b85285509506d2fb0","/pair-chart.js":"d4770dc122bfc84d28ed","/pair-view.css":"0056adcbe16e55ad0ff9","/paper-print.js":"16d6ce837763b7f9d7eb","/planner.js":"421cb0c4a2542482f27f","/poster.js":"030f3bad55ff8908f96c","/pronounce.js":"599a065bb66f03fb169a","/pulse.css":"42f2cdfac030a2ba8097","/pulse.js":"8d86667e27feb1cb294c","/qimen-engine.js":"d28e95d6353dfe893b6f","/quiet.css":"e9e6db0d5c13310cc397","/quiet.js":"8176477c688228cf8c8a","/reading.js":"4d8f8d6e5d4202c2359f","/refine.css":"f8a74575299571c7a575","/refine.js":"4b98e57241c3463ade3a","/scan.js":"6b0412f722b0b5975826","/season-0.webp":"969ea530a98475ea36e7","/season-1.webp":"342d9da2b695322d65a3","/season-2.webp":"fefaf741bf1295a14371","/season-3.webp":"80efbb19b43a1d853229","/season-mobile-0.webp":"279f7fb1a2772b3cb6fd","/season-mobile-1.webp":"8dd0f82a43ad3965f6d8","/season-mobile-2.webp":"3efd3166f327d6e7cf77","/season-mobile-3.webp":"57fa7683f178d4a2b560","/season-tile-0.webp":"ab05e1654524f203faa5","/season-tile-1.webp":"aa55327fe1903e9a7075","/season-tile-2.webp":"a209fc53505b2ea40eb7","/season-tile-3.webp":"f40f7d3da5c82168350a","/seasons.webp":"58d16bee1d996c636ebb","/shelf.js":"5d86b6d399c8eb75d31d","/sky-year.js":"9a645a38850447e471ca","/snow-small.webp":"80ec82ee3787796ce1c9","/snow.webp":"1eb1ab4da12d94d5cecd","/sounds.js":"11abe59dff96f356a265","/spring.css":"69e849a3f5368aa167c5","/spring.js":"726090dd939d7c79fee4","/stamp.js":"f6ec550e9671d1e0f03c","/studio.js":"387c9a626ae64f9347ee","/study.js":"b796fb2f5a8792d8f591","/style.css":"91ebaa4f1e36c45eedac","/today.js":"8f4344c0f450f0a31c90","/topics.css":"3f5591bb5ce18ffe0daf","/topics.js":"71d2729d7ef45e81da67","/vault.js":"e7f8e415aa06f17217fc","/visual.css":"ee90bf54e6d692df0a93","/visual.js":"576f30a906f851b72659","/yearlight.js":"6f57dac68c298b638558","/ziwei-engine.js":"cc2dd7a663f2a9656bb5"},"bundles":{"css:base":"/gx-base-42966d394913d0.css","css:theme":"/gx-theme-13e652c7a345e6.css","js:core":"/gx-core-d5e3ac2a0d4bcd.js","js:ui":"/gx-ui-20f8385e340941.js"},"order":{"css":["css:base","css:theme"],"js":["js:core","js:ui"]}}
const offline=assets?core.filter(path=>!assets.removed.includes(path)).concat(assets.manifest):core
const coreSet=new Set(offline)
const runtime=version+'-visits'
const immutable=/^\/(?:gx-(?:[a-z]+-)?|daily-)[a-f0-9]{14}\.(js|css)$/
const meta='/__gx_manifest__'
const maxVisits=150
async function install(){
 const cache=await caches.open(version)
 const ids=await caches.keys()
 const previous=ids.find(n=>/^guanxiang-[a-z0-9]+$/.test(n)&&n!==version)
 const old=previous&&await caches.open(previous)
 const known=old&&await old.match(meta)
 const hashes=known?await known.json():{}
 const revisions=assets?.revisions||{}
 // Limit competition with the page that triggered registration.
 const jobs=[...coreSet].sort((a,b)=>priority(a)-priority(b))
 function priority(p){return ['/', '/offline.html','/logo.svg','/huangli/'].includes(p)?0:/\.(css|js)$/.test(p)?1:2}
 async function take(){
  while(jobs.length){
   const path=jobs.shift()
   if(old&&(immutable.test(path)||(hashes[path]&&hashes[path]===revisions[path]))){
    const hit=await old.match(path)
    if(hit){await cache.put(path,hit);continue}
   }
   const res=await fetch(path,{cache:'no-cache'})
   if(!res.ok||res.redirected)throw Error('Missing offline resource '+path)
   await cache.put(path,res)
  }
 }
 try{
  await Promise.all(Array.from({length:navigator.connection?.saveData?1:4},take))
  await cache.put(meta,new Response(JSON.stringify(revisions)))
 }catch(error){await caches.delete(version);throw error}
}
self.addEventListener('install',e=>e.waitUntil(install()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('guanxiang-')&&name!==version&&name!==runtime)await caches.delete(name)
 if(self.registration.navigationPreload)await self.registration.navigationPreload.enable().catch(()=>{})
 await self.clients.claim()
})()))
let queue=Promise.resolve()
function saveVisit(key,response){
 if(!response.ok||response.status!==200||response.redirected||/^\/(covers|editions|art)\//.test(key)||/no-store/i.test(response.headers.get('cache-control')||''))return
 const copy=response.clone()
 queue=queue.then(async()=>{
  const cache=await caches.open(runtime)
  await cache.put(key,copy)
  const keys=await cache.keys()
  if(keys.length>maxVisits)await Promise.all(keys.slice(0,keys.length-maxVisits+10).map(k=>cache.delete(k)))
 }).catch(()=>{})
 return queue
}
// A saved chapter may refer to bundles from a previous deployment.
async function bookPage(key){
 const saved=await caches.match(key,{cacheName:'gx-books'})
 if(!saved||!assets||!key.endsWith('/'))return saved
 const map=assets.bundles||{}
 const legacy={
  css:(assets.order?.css||[]).map(k=>map[k]).filter(Boolean),
  js:(assets.order?.js||[]).map(k=>map[k]).filter(Boolean)
 }
 const html=(await saved.text()).replace(/((?:src|href)=")\/gx-(?:([a-z]+)-)?[a-f0-9]{14}\.(js|css)"/g,(all,prefix,slot,type)=>{
  const file=slot?map[type+':'+slot]:legacy[type]?.shift()
  return file?prefix+file+'"':all
 })
 return new Response(html,{headers:{'Content-Type':'text/html;charset=utf-8'}})
}
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url)
 if(req.method!=='GET'||u.origin!==location.origin||u.pathname==='/sw.js'||req.headers.has('range')||req.cache==='no-store')return
 const nav=req.mode==='navigate',key=u.pathname.replace(/index\.html$/,'')
 const fresh=req.cache==='reload'||req.cache==='no-cache'
 const staticFile=!nav&&!u.search&&(/\.(webp|woff2|png|svg|css|js)$/.test(key)||/^\/(tides\/\w+|dream-scenes|lookup|search-[\w-]+)\.json$/.test(key))
 let write
 const task=(async()=>{
  const core=await caches.open(version)
  const cached=async()=>await core.match(key)||await caches.match(key,{cacheName:runtime})
  if(staticFile&&!fresh){
   const hit=await cached()
   if(hit)return hit
  }
  try{
   const response=(nav&&await event.preloadResponse)||await fetch(req)
   if(response.status>=500)throw Error('server')
   if(response.status===200&&!response.redirected&&(nav||staticFile)){
    if(coreSet.has(key)){
     if(!nav||!u.search)write=core.put(key,response.clone()).catch(()=>{})
    }else if(!fresh||!key.startsWith('/library/'))write=saveVisit(key,response)
   }
   return response
  }catch{
   if(nav&&key.startsWith('/library/')){
    const saved=await bookPage(key)
    if(saved)return saved
   }
   return await cached()||(nav?await core.match('/offline.html'):Response.error())
  }
 })()
 event.respondWith(task)
 event.waitUntil(task.then(()=>write,()=>{}))
})
self.addEventListener('message',event=>{
 if(event.data?.type==='activate'){event.waitUntil(self.skipWaiting());return}
 if(event.data?.type!=='remember'||!Array.isArray(event.data.urls))return
 event.waitUntil((async()=>{
  const cache=await caches.open(runtime)
  for(const path of new Set(event.data.urls)){
   if(!/^\/(?!\/)[\w./-]+$/.test(path)||path.includes('..')||path==='/sw.js'||coreSet.has(path)||/^\/(art|editions|covers)\//.test(path))continue
   if(!await cache.match(path))try{await saveVisit(path,await fetch(path,{cache:'force-cache'}))}catch{}
  }
 })())
})
