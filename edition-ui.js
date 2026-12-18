(()=>{
 const get=k=>{try{return localStorage.getItem(k)}catch{}}
 const put=(k,v)=>{try{localStorage.setItem(k,v)}catch{}}
 const lite=()=>document.documentElement.hasAttribute('data-lite')
 function preload(url){
  if(lite()||!url||document.hidden)return
  const node=document.createElement('link')
  node.rel='prefetch';node.href=url;document.head.append(node)
 }
 if($('#usual')){
  const more=$('#moreQuick'),brief=$('#briefCover')
  more.onclick=()=>{
   $('#usual').open=true
   const on=$('#usual').classList.toggle('allQuick')
   more.textContent=on?'收起工具':'全部工具'
   more.setAttribute('aria-expanded',on)
  }
  function toggle(on){
   $('#fullCover').hidden=on
   brief.textContent=on?'完整首页':'简洁首页'
   brief.setAttribute('aria-pressed',on)
  }
  toggle(get('gx.cover')==='short'&&!location.hash)
  brief.onclick=()=>{toggle(!$('#fullCover').hidden);put('gx.cover',$('#fullCover').hidden?'short':'full')}
  addEventListener('hashchange',()=>{if(location.hash)toggle(false)})
  const last=$('#gxRecent a')
  if(last&&get('gx.cover')!=='short')setTimeout(()=>preload(last.href),5000)
 }
 if($('#dateDesk')){
  const hero=$('#daily'),desk=$('#dateDesk')
  desk.insertAdjacentHTML('afterbegin','<div class="daySwitch"><button id="paperDay">纸历</button><a id="lockDay">锁屏壁纸</a></div>')
  function refresh(){
   $('#lockDay').href='/wallpapers/?date='+date
  }
  refresh();addEventListener('gx-day',refresh)
  const paper=on=>{hero.classList.toggle('paperDay',on);$('#paperDay').setAttribute('aria-pressed',on)}
  paper(get('gx.paperDay')==='1')
  $('#paperDay').onclick=()=>{paper(!hero.classList.contains('paperDay'));put('gx.paperDay',hero.classList.contains('paperDay')?'1':'0')}
  let start
  hero.addEventListener('touchstart',e=>{start=e.touches.length===1&&!e.target.closest('button,input,label,a')?e.touches[0]:null},{passive:true})
  hero.addEventListener('touchend',e=>{
   if(!start||e.touches.length)return
   const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
   if(Math.abs(dx)>65&&Math.abs(dx)>2*Math.abs(dy))$(dx<0?'[data-step="1"]':'[data-step="-1"]').click()
   start=null
  },{passive:true})
  const dial=$('#dialBox')
  if(dial){
   dial.insertAdjacentHTML('afterend','<button id="zoomDial" aria-expanded="false">放大时辰盘</button>')
   $('#zoomDial').onclick=e=>{
    const on=dial.classList.toggle('largeDial')
    e.target.textContent=on?'收起时辰盘':'放大时辰盘';e.target.setAttribute('aria-expanded',on)
   }
  }
  const links=[...desk.querySelectorAll('a[href^="#"]')]
  for(const a of links)a.addEventListener('click',()=>{
   for(const link of links)link.removeAttribute('aria-current')
   a.setAttribute('aria-current','location')
  })
 }
 if(!location.pathname.startsWith('/library/'))return
 const chapter=$('article.reader'),tools=$('#readTools'),bar=$('.gxPageBar')
 const day=()=>new Date().toLocaleDateString('sv-SE')
 const times=()=>{try{return JSON.parse(get('gx.minutes.v1'))||{}}catch{return {}}}
 if($('#myShelf')){
  const report=document.createElement('p'),logs=Object.entries(times()).filter(([k])=>k.slice(0,4)===day().slice(0,4))
  report.textContent='今年在此设备阅读 '+logs.length+' 天 · 约 '+Math.floor(logs.reduce((s,[,v])=>s+Number(v),0)/60)+' 分钟'
  $('#myShelf').append(report)
 }
 if(!chapter||!tools||!bar)return
 const find=document.createElement('input')
 find.type='search';find.placeholder='本篇查找';find.ariaLabel='本篇查找';find.size=10
 const jump=document.createElement('button');jump.textContent='下一处'
 const status=document.createElement('small');status.setAttribute('aria-live','polite')
 tools.append(find,jump,status)
 let cursor=-1
 const normalize=s=>s.toLowerCase().replace(/[一-鿿]/g,c=>window.gxSimplify[c]||c).replace(/[^\p{L}\p{N}]/gu,'')
 find.oninput=()=>{cursor=-1;status.textContent=''}
 jump.onclick=()=>{
  const q=normalize(find.value)
  chapter.querySelector('.gxLocalHit')?.classList.remove('gxLocalHit')
  if(!q)return
  const hits=[...chapter.querySelectorAll('p[id^="para-"]')].filter(p=>normalize(p.textContent).includes(q))
  if(!hits.length){status.textContent='本篇未找到';return}
  cursor=(cursor+1)%hits.length
  status.textContent=(cursor+1)+' / '+hits.length+' 段'
  hits[cursor].classList.add('gxLocalHit')
  hits[cursor].scrollIntoView({block:'center',inline:'center'})
 }
 find.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)jump.click()}
 const mobile=matchMedia('(max-width:720px)')
 tools.insertAdjacentHTML('beforebegin','<div class="readStrip"><button aria-expanded="false" aria-controls="readTools">阅读设置</button><button>翻页读</button><span></span></div>')
 const strip=$('.readStrip'),toggle=strip.firstElementChild
 toggle.onclick=()=>{
  const on=tools.classList.toggle('openTools')
  toggle.setAttribute('aria-expanded',on)
  toggle.textContent=on?'收起设置':'阅读设置'
 }
 const leaves=$('#openLeaves')
 function layout(){
  if(mobile.matches)strip.children[1].replaceWith(leaves)
  else if(strip.contains(leaves)){leaves.replaceWith(document.createElement('button'));bar.querySelector('select').after(leaves)}
 }
 layout();mobile.addEventListener('change',layout)
 const report=bar.querySelector('output')
 strip.lastElementChild.textContent=report.textContent
 new MutationObserver(()=>strip.lastElementChild.textContent=report.textContent).observe(report,{childList:true})
 tools.insertAdjacentHTML('afterbegin','<button class="closeTools">完成</button>')
 $('.closeTools').onclick=()=>{getSelection().removeAllRanges();tools.classList.remove('openTools');toggle.setAttribute('aria-expanded','false');toggle.textContent='阅读设置'}
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&tools.classList.contains('openTools'))toggle.click()})
 chapter.addEventListener('click',e=>{
  if(!mobile.matches||!e.target.closest('p')||e.target.closest('button,a')||!getSelection().isCollapsed)return
  if(e.clientX>innerWidth*.25&&e.clientX<innerWidth*.75)toggle.click()
 })
 let active=Date.now(),tick=active
 for(const event of ['pointerdown','scroll','keydown','visibilitychange'])document.addEventListener(event,()=>active=Date.now(),{passive:true})
 function record(){
  const now=Date.now(),elapsed=Math.min(20,Math.floor((now-tick)/1000));tick=now
  if(!elapsed||document.hidden||now-active>120000)return
  const log=times(),k=day();log[k]=(log[k]||0)+elapsed;put('gx.minutes.v1',JSON.stringify(log))
 }
 setInterval(record,15000)
 const next=$('.jumpBook [aria-current="page"] + a')
 if(next&&'IntersectionObserver'in window&&/\/\d+\/$/.test(next.pathname)){
  const obs=new IntersectionObserver(entries=>{
   if(entries.some(e=>e.isIntersecting)){preload(next.href);obs.disconnect()}
  },{rootMargin:'300px'})
  obs.observe(chapter.querySelector('.gxOriginal p:last-of-type')||chapter.lastElementChild)
 }
})()
