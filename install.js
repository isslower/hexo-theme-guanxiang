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
     const r=await navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'})
     const update=()=>{
      if(!r.waiting||!navigator.serviceWorker.controller||document.getElementById('gxUpdate'))return
      const btn=document.createElement('button');btn.id='gxUpdate';btn.className='cta';btn.textContent='新版已就绪 · 刷新'
      btn.onclick=()=>{navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});r.waiting?.postMessage({type:'activate'})}
      document.body.append(btn)
     }
     update()
     r.addEventListener('updatefound',()=>r.installing?.addEventListener('statechange',update))
     let checked=Date.now()
     document.addEventListener('visibilitychange',()=>{if(!document.hidden&&navigator.onLine&&Date.now()-checked>3600000){checked=Date.now();r.update().catch(()=>{})}})
     if(r.installing)r.installing.addEventListener('statechange',e=>{
       if(e.target.state==='redundant'&&!r.active)status('离线缓存未完成，请联网后刷新。')
     })
     await navigator.serviceWorker.ready
     status('常用页面已可离线使用。')
     const info=document.getElementById('cacheState')
     if(info&&window.caches){
      const inspect=document.createElement('button'),out=document.createElement('output')
      inspect.textContent='检查离线缓存'
      inspect.onclick=async()=>{
       try{
        const ids=(await caches.keys()).filter(k=>k.startsWith('guanxiang-'))
        const sizes=await Promise.all(ids.map(async k=>(await (await caches.open(k)).keys()).length))
        const usage=(await navigator.storage?.estimate?.())?.usage
        const visits=sizes.reduce((sum,n,i)=>sum+(ids[i].endsWith('-visits')?n:0),0)
        const books=(await (await caches.open('gx-books')).keys()).filter(k=>/\/library\/[a-z]+\/\d+\/$/.test(new URL(k.url).pathname)).length
        out.textContent=' 常用资源 '+(sizes.reduce((x,y)=>x+y,0)-visits)+' 项 · 临时缓存 '+visits+' 项 · 离线章节 '+books+' 篇'+(usage?' · 本站总占用约 '+(usage/1048576).toFixed(1)+' MB':'')
       }catch{out.textContent=' 浏览器未允许读取缓存信息。'}
      }
      const clear=document.createElement('button'),updateNow=document.createElement('button')
      clear.textContent='清理临时缓存'
      clear.onclick=async()=>{
       if(!confirm('清理后，未下载的已读页面及插画需联网重载。已下载古籍、批注和设置会保留。'))return
       try{for(const id of await caches.keys())if(/^guanxiang-[a-z0-9]+-visits$/.test(id))await caches.delete(id)
        await inspect.onclick()
       }catch{out.textContent='清理未完成，请检查浏览器存储权限。'}
      }
      updateNow.textContent='检查新版'
      updateNow.onclick=async()=>{
       try{await r.update();update();out.textContent=r.waiting?'新版已就绪':r.installing?'正在缓存新版…':'已是最新版本'}
       catch{out.textContent='检查失败，请联网后重试。'}
      }
      const controls=document.createElement('div');controls.className='dateActions';controls.append(inspect,clear,updateNow)
      info.after(controls,out)
     }
     if(first&&r.active)r.active.postMessage({type:'remember',urls:[location.pathname,...performance.getEntriesByType('resource').filter(e=>e.name.startsWith(location.origin+'/')).map(e=>new URL(e.name).pathname)]})
   }catch{status('未启用离线访问，请检查网络与浏览器设置。')}
 })
})()
