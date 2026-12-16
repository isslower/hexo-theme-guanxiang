(()=>{
 const status=s=>{const el=document.getElementById('cacheState');if(el)el.textContent=s}
 if(!('serviceWorker' in navigator)){status('此浏览器或当前连接不支持离线访问。');return}
 window.addEventListener('beforeinstallprompt',event=>{
   const btn=document.getElementById('installApp')
   if(!btn)return
   event.preventDefault();btn.hidden=false
   btn.onclick=async()=>{btn.hidden=true;await event.prompt()}
 })
 window.addEventListener('load',async()=>{
   try{
     status('正在准备离线页面…')
     const first=!navigator.serviceWorker.controller
     const r=await navigator.serviceWorker.register('/sw.js')
     const update=()=>{
      if(!r.waiting||!navigator.serviceWorker.controller||document.getElementById('gxUpdate'))return
      const btn=document.createElement('button');btn.id='gxUpdate';btn.className='cta';btn.textContent='新版已就绪 · 刷新'
      btn.onclick=()=>{navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});r.waiting?.postMessage({type:'activate'})}
      document.body.append(btn)
     }
     update()
     r.addEventListener('updatefound',()=>r.installing?.addEventListener('statechange',update))
     if(r.installing)r.installing.addEventListener('statechange',e=>{
       if(e.target.state==='redundant'&&!r.active)status('离线缓存未完成，请联网后刷新。')
     })
     await navigator.serviceWorker.ready
     status('常用页面已可离线使用。')
     if(first&&r.active)r.active.postMessage({type:'remember',urls:[location.pathname,...performance.getEntriesByType('resource').filter(e=>e.name.startsWith(location.origin+'/')).map(e=>new URL(e.name).pathname)]})
   }catch{status('未启用离线访问，请检查网络与浏览器设置。')}
 })
})()
