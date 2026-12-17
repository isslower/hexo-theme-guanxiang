(()=>{
 const root=document.documentElement
 const groups=[
  '今日黄历 huangli 万年历 calendar 天文年历 year 二十四节气 jieqi 组合择日 calendar/#choose 七日宜忌 huangli/#seven',
  '周易起卦 qigua 六十四卦 yijing 八字排盘 bazi 象数研习 studio 梅花易数 meihua 小六壬 liuren',
  '塔罗占卜 tarot 雷诺曼 lenormand 星盘 natal 星宿馆 stars 如尼符文 runes 梦境录 dreams',
  '山海舆图 geography 风物百神 heritage 山海图鉴 shanhai 画卷 gallery 传统色 colors 文博 museum',
  '静心阁 retreat 电子木鱼 zen 每日一笺 leaf 观音灵签 lots 月老灵签 yuelao 关帝灵签 guandi',
  '典籍书架 library 唐诗 library/tang 宋词 library/song 飞花令 library/#flying 我的书架 library/#myShelf 书院 shuyuan'
 ]
 const links=group=>group.split(' ').map((s,i,words)=>i%2?'<a href="/'+s+(s.includes('#')?'':'/')+'">'+words[i-1]+'</a>':'').join('')
 const nav=[...document.querySelectorAll('header nav a')].slice(1)
 const pop=document.createElement('div')
 pop.id='gxDrop';pop.hidden=true;document.querySelector('header').append(pop)
 let active,timer
 function close(){
  active?.setAttribute('aria-expanded','false');active=null;pop.hidden=true
 }
 function open(i,b){
  clearTimeout(timer);close();active=b;b.setAttribute('aria-expanded','true')
  pop.innerHTML=links(groups[i]);pop.hidden=false
  const r=b.parentElement.getBoundingClientRect()
  pop.style.left=Math.max(8,Math.min(innerWidth-pop.offsetWidth-10,r.left+r.width/2-pop.offsetWidth/2))+'px'
  pop.style.top=(r.bottom+scrollY+6)+'px'
 }
 function leave(){timer=setTimeout(close,220)}
 nav.forEach((a,i)=>{
  const wrap=document.createElement('span'),b=document.createElement('button')
  a.before(wrap);wrap.className='gxNav';wrap.append(a,b)
  b.setAttribute('aria-label',a.textContent+'子菜单');b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',pop.id)
  b.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5"/></svg>'
  b.onclick=()=>{open(i,b);pop.firstElementChild.focus({preventScroll:true})}
  wrap.onmouseenter=()=>{if(matchMedia('(hover:hover)').matches)open(i,b)}
  wrap.onmouseleave=()=>{if(!pop.contains(document.activeElement))leave()}
 })
 pop.onmouseenter=()=>clearTimeout(timer);pop.onmouseleave=leave
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('.gxNav,#gxDrop'))close()})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active){active.focus();close()}})
 document.addEventListener('focusin',e=>{if(active&&!pop.contains(e.target)&&e.target!==active)close()})
 window.addEventListener('resize',close)
 const sheet=document.createElement('dialog'),more=document.createElement('button')
 sheet.id='gxSections';sheet.setAttribute('aria-label','全部栏目')
 sheet.innerHTML='<div class="row"><strong>全部栏目</strong><button aria-label="关闭"></button></div>'+nav.map((a,i)=>'<section><h3>'+a.outerHTML+'</h3><div>'+links(groups[i])+'</div></section>').join('')
 document.body.append(sheet)
 const x=sheet.querySelector('button');gxIcon(x,'close');x.onclick=()=>sheet.close()
 sheet.onclick=e=>{if(e.target.closest('a'))sheet.close()}
 more.id='gxMore';more.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg>全部'
 more.onclick=()=>sheet.showModal();$('.dock').append(more)
 function light(){
  const now=new Date(Date.now()+28800000),n=Math.floor((now.getUTCHours()+1)/2)%12
  const season=Math.floor((now.getUTCMonth()+10)%12/3)
  if(root.dataset.period==='子丑寅卯辰巳午未申酉戌亥'[n]&&root.dataset.climate==='春夏秋冬'[season])return
  root.dataset.period='子丑寅卯辰巳午未申酉戌亥'[n]
  root.dataset.climate='春夏秋冬'[season]
  root.style.setProperty('--light',['#415887','#525081','#755887','#ca7a55','#d29a50','#cfb352','#e8a34d','#bf8b46','#a9613f','#a85248','#585c89','#354d75'][n])
  root.style.setProperty('--leaf',['#cb8291','#529b7b','#ba7440','#7a9bb7'][season])
 }
 light();setInterval(light,60000)
 const info=document.createElement('small')
 info.textContent='此时为'+root.dataset.period+'时 · '+root.dataset.climate+'季色。背景按北京时间随十二时辰和四季变化。'
 $('#gxPrefs p')?.after(info)
 document.addEventListener('click',e=>{
  if(!e.target.closest('#enlargeChart'))return
  const panel=document.createElement('dialog')
  panel.id='magnifyChart';panel.setAttribute('aria-label','放大星盘')
  panel.innerHTML='<div class="row"><span>星盘细读 · 可左右移动</span><button class="gxBtn">关闭</button></div><div class="wheelPane"></div>'
  panel.lastElementChild.append($('.natalWheel').cloneNode(true));document.body.append(panel)
  panel.querySelector('button').onclick=()=>panel.close();panel.onclose=()=>panel.remove();panel.showModal()
  const view=panel.lastElementChild;view.scrollLeft=(view.scrollWidth-view.clientWidth)/2
 })
 const images='main img:not(.navMark)'
 function loaded(img){
  if(!img.matches(images))return
  img.classList.remove('gxFade')
  img.nextElementSibling?.matches('.retryImg')&&img.nextElementSibling.remove()
 }
 function failed(img){
  if(img.closest('picture')&&!img.currentSrc)return
  if(!img.matches(images)||img.nextElementSibling?.matches('.retryImg'))return
  img.classList.remove('gxFade')
  const b=document.createElement('button');b.className='retryImg';b.textContent='配图未载入 · 重试'
  b.onclick=e=>{e.preventDefault();e.stopPropagation();b.remove();img.src=img.currentSrc||img.src}
  img.after(b)
 }
 document.addEventListener('load',e=>{if(e.target instanceof HTMLImageElement)loaded(e.target)},true)
 document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement)failed(e.target)},true)
 document.querySelectorAll(images).forEach(i=>{if(!i.complete)i.classList.add('gxFade');else if(i.currentSrc&&!i.naturalWidth)failed(i)})
})()
