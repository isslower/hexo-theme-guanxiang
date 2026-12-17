(async()=>{
 const list=$('#offlineList'),save=$('#downloadBook'),state=$('#downloadStatus'),key='gx.downloads'
 try{
  if(list&&localStorage.getItem('gx.saved.v1')&&Date.now()-Number(localStorage.getItem('gx.backupDate')||0)>30*864e5)$('#backupHint').textContent='请定期下载书架备份，以免清理浏览器后丢失笔记。'
  if(!window.caches||!navigator.serviceWorker)throw Error()
  const cache=await caches.open('gx-books')
  const records=()=>JSON.parse(localStorage.getItem(key)||'{}')
  async function render(){
   list.replaceChildren()
   for(const [path,item] of Object.entries(records())){
    if(!/^\/library\/[a-z]+\/$/.test(path))continue
    const row=document.createElement('p'),a=document.createElement('a'),remove=document.createElement('button')
    a.href=path;a.textContent=item.title+' · '+item.n+' 篇 · '+(item.bytes/1048576).toFixed(1)+' MB　'
    remove.textContent='删除离线副本';remove.onclick=async()=>{
     if(!confirm('删除这本书的下载副本？收藏和批注保留。'))return
     for(const req of await cache.keys())if(new URL(req.url).pathname.startsWith(path))await cache.delete(req)
     const r=records();delete r[path];localStorage.setItem(key,JSON.stringify(r));render()
    }
    row.append(a,remove);list.append(row)
   }
   if(!list.children.length)list.textContent='暂无下载，在各书目录中可离线保存。'
   if(navigator.storage?.estimate){
    const {usage,quota}=await navigator.storage.estimate()
    list.append(document.createTextNode('本站存储总用量约 '+(usage/1048576).toFixed(1)+' MB，含临时缓存。可用约 '+Math.max(0,(quota-usage)/1048576).toFixed(0)+' MB。'))
   }
  }
  if(list)return await render()
  const path=location.pathname
  if(records()[path])save.textContent='更新离线副本'
  save.onclick=async()=>{
   save.disabled=true
   const urls=[path,...[...document.querySelectorAll('.contents a')].map(a=>a.pathname)]
   let count=0,bytes=0
   try{
    if(!navigator.serviceWorker.controller)await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(reject,8000))])
    // Reader scripts are part of the active worker's versioned core.
    const pending=urls.slice()
    const checks=JSON.parse($('#chapterHashes').textContent)
    async function valid(response,hash){
     if(!response||!response.ok)return false
     const digest=await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer())
     return Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')===hash
    }
    async function download(){while(pending.length){
     const url=pending.shift()
     state.textContent='正在保存 '+count+' / '+urls.length
     const hash=url===path?null:checks[Number(url.split('/').at(-2))-1]
     const cached=hash&&await cache.match(url)
     if(hash&&await valid(cached,hash)){bytes+=(await cached.blob()).size;count++;continue}
     const response=await fetch(url,{cache:'reload'})
     if(hash&&!await valid(response,hash))throw Error('digest')
     if(!response.ok||response.redirected||!(response.headers.get('content-type')||'').includes('text/html'))throw Error()
     const body=await response.clone().text()
     if(!body.includes('rel="canonical" href="https://gx.dosbat.com'+url+'"'))throw Error()
     bytes+=new Blob([body]).size
     await cache.put(url,response);count++
    }}
    const results=await Promise.allSettled(Array.from({length:document.documentElement.dataset.lite?1:3},download))
    if(results.some(r=>r.status==='rejected')||count!==urls.length)throw Error('incomplete')
    localStorage.setItem(key,JSON.stringify({...records(),[path]:{title:$('article h1').textContent,n:urls.length-1,bytes}}))
    state.textContent='已保存全书正文 · '+(urls.length-1)+' 篇';save.textContent='更新离线副本'
   }catch{state.textContent='保存中断。请联网、检查空间并刷新重试，已校验的章节会保留。'}
   finally{save.disabled=false}
  }
 }catch{(list||state).textContent='离线存储不可用，请检查浏览器设置。';if(save)save.disabled=true}
})()
