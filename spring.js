(()=>{
 const root=document.documentElement
 const groups=[
  '今日黄历 huangli 万年历 calendar 天文年历 year 二十四节气 jieqi 组合择日 calendar/#choose 七日宜忌 huangli/#seven',
  '周易起卦 qigua 六十四卦 yijing 八字排盘 bazi 姓名笔画 studio/#s9 生肖关系 studio/#s10 象数研习 studio 梅花易数 meihua 小六壬 liuren',
  '塔罗占卜 tarot 雷诺曼 lenormand 星盘 natal 星宿馆 stars 如尼符文 runes 梦境录 dreams',
  '九题合读 connections 山海舆图 geography 风物百神 heritage 山海图鉴 shanhai 画卷 gallery 传统色 colors 文博 museum 人生一览 life 岁时长卷 scroll 东方艺文 arts 成语典故 arts/idiom',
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
  b.addEventListener('keydown',e=>{
   if(e.key==='ArrowDown'||(active===b&&e.key==='Tab'&&!e.shiftKey)){
    e.preventDefault();open(i,b);pop.querySelector('a')?.focus()
   }
  })
  b.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5"/></svg>'
  b.onclick=()=>{open(i,b);pop.firstElementChild.focus({preventScroll:true})}
  wrap.onmouseenter=()=>{if(matchMedia('(hover:hover)').matches)open(i,b)}
  wrap.onmouseleave=()=>{if(!pop.contains(document.activeElement))leave()}
 })
 pop.onmouseenter=()=>clearTimeout(timer);pop.onmouseleave=leave
 pop.addEventListener('keydown',e=>{
  if(e.key==='Tab'&&e.shiftKey&&e.target===pop.firstElementChild){
   e.preventDefault();active?.focus();close()
  }
 })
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
 const scenes='星河深夜 寒月静夜 黎明薄雾 朝霞飞鸟 晨光青山 晴空竹影 日照夏云 午后清风 斜阳远山 晚霞归鸟 暮色灯火 月色星空'.split(' ')
 const choose=document.createElement('select');choose.id='atmosphere';choose.ariaLabel='固定时辰氛围'
 choose.add(new Option('跟随设备时间',''))
 scenes.forEach((s,i)=>choose.add(new Option('子丑寅卯辰巳午未申酉戌亥'[i]+'时 · '+s,i)))
 try{const old=localStorage.getItem('gx.scene');if(old!==null&&/^([0-9]|1[01])$/.test(old))choose.value=old}catch{}
 const control=document.createElement('p'),toggle=document.createElement('button'),info=document.createElement('small')
 toggle.className='gxBtn';toggle.textContent=$('#motionSwitch').textContent
 toggle.onclick=()=>{$('#motionSwitch').click();toggle.textContent=$('#motionSwitch').textContent}
 $('#motionSwitch').addEventListener('click',()=>toggle.textContent=$('#motionSwitch').textContent)
 control.append(choose,' ',toggle);$('#gxPrefs p').after(info,control)
 choose.onchange=()=>{try{localStorage.setItem('gx.scene',choose.value)}catch{}light()}
 function light(){
  const now=new Date(),n=choose.value===''?Math.floor((now.getHours()+1)/2)%12:Number(choose.value)
  const season=Math.floor((now.getMonth()+10)%12/3)
  if(root.dataset.period==='子丑寅卯辰巳午未申酉戌亥'[n]&&root.dataset.climate==='春夏秋冬'[season])return
  root.dataset.period='子丑寅卯辰巳午未申酉戌亥'[n]
  root.dataset.climate='春夏秋冬'[season]
  root.style.setProperty('--light',['#415887','#525081','#755887','#ca7a55','#d29a50','#cfb352','#e8a34d','#bf8b46','#a9613f','#a85248','#585c89','#354d75'][n])
  root.style.setProperty('--leaf',['#cb8291','#529b7b','#ba7440','#7a9bb7'][season])
  root.dataset.hourArt=n
  info.textContent=root.dataset.period+'时 · '+scenes[n]+' · '+root.dataset.climate+'季色。仅改变画面，历法仍用北京时间。'
  sky()
 }
 function sky(){
  const hero=$('#daily')
  if(!hero)return
  const i=+root.dataset.hourArt
  hero.querySelector('.hourArt')?.remove()
  const stars=Array.from({length:68},(_,j)=>'<circle cx="'+(j*73%390)+'" cy="'+(18+(j*13%83)+Math.round(40*Math.sin(j*73%390/110)))+'" r="'+(j%3+1)*.48+'"/>').join('')
  const art=['<g fill="#fff5df">'+stars+'</g>','<path fill="#fff9e6" d="M238 24a36 36 0 1 0 31 52 34 34 0 0 1-31-52"/>','<path d="M15 105Q118 81 221 108T415 90M22 147Q105 104 298 149" stroke="white" opacity=".6" fill="none" stroke-width="20" style="filter:blur(10px)"/>','<circle cx="228" cy="108" r="29" fill="#ffb482"/>','<path d="M0 175L119 94 160 124 242 74 400 180" fill="#306d6155"/>','<path fill="#19483588" d="M310 0Q329 84 204 153Q283 85 310 0M290 57Q256 19 170 25Q230 55 290 57M273 83Q330 88 362 137Q301 118 273 83M231 123Q192 130 136 173Q159 128 231 123"/>','<path d="M135 100Q163 42 210 80Q240 20 279 84Q303 79 324 102" fill="#ffffff90"/>','<path d="M22 77Q156 49 234 73T356 40M104 112Q185 100 244 114T380 86" stroke="#fff9ea" fill="none" stroke-width="3"/>','<circle cx="253" cy="109" r="32" fill="#ed995e"/><path d="M0 180L225 105 259 125 314 88 400 164" fill="#51404777"/>','<circle fill="#fa805d" cx="194" cy="96" r="28"/>','<g fill="#ffdc84">'+[70,98,156,184,216,265,272,325].map(x=>'<circle cx="'+x+'" cy="'+(134+x%34)+'" r="3"/>').join('')+'</g>','<circle cx="215" cy="52" r="28" fill="#fff4d3"/><g fill="white">'+stars+'</g>']
  hero.insertAdjacentHTML('beforeend','<svg class="hourArt" viewBox="0 0 400 210" aria-hidden="true">'+art[i]+'</svg>')
 }
 light();setInterval(light,60000);window.addEventListener('gx-day',sky)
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

;(()=>{
 const pick=document.getElementById('inkPick')
 if(!pick)return
 const waiting=document.querySelectorAll('.gxWaitingArt')
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){
    entry.target.classList.remove('gxWaitingArt');observer.unobserve(entry.target)
   }
  },{rootMargin:'300px'})
  waiting.forEach(el=>observer.observe(el))
 }else waiting.forEach(el=>el.classList.remove('gxWaitingArt'))
 const names='松声 远寺 听雪 泛舟 寒江 晚照 山门 疏影 一苇 孤峰 月渡 林深 石径 云起 水镜 静岸 寻梅 烟岚 薄暮 秋汀 晨钟 澄怀 归帆 晴岫 霁色 潭心 溪桥 雁回 翠微 空山'.split(' ')
 const lines='松声落满径，风自岭头来|人闲听远寺，钟过半溪云|灯前书半卷，忽听竹枝低|轻舟随水转，山色入篷来|寒江收暮雪，一鸟下空汀|夕阳沿岸走，照遍打鱼人|山门开半扇，留与白云归|一枝横纸上，窗外月初升|苇叶随波去，春潮过石矶|四山都入暮，一峰犹带明|月落溪桥外，烟生古渡头|一径穿林去，归来衣上云|苔色深和浅，曾留几处痕|石上坐忘久，云从袖底生|小鱼翻水镜，摇碎半天青|无人惊宿鹭，岸柳自垂丝|隔溪闻暗香，踏雪不知远|山色分深浅，烟岚过几重|远村灯一点，已是晚归时|秋水连天碧，汀洲半是芦|一声穿晓雾，万木有回音|洗砚临清水，浮尘逐墨消|风送归帆近，潮平见故乡|雨收山骨秀，晴色满前川|檐滴声犹在，天光到竹间|潭深藏月影，石静听泉流|溪桥横两岸，花影自东西|长空留一字，寄与故园人|遥山青欲滴，岚气入衣襟|空山容我坐，松子落棋盘'.split('|')
 function painting(){
  const i=(Math.floor(Date.parse(date)/86400000)%names.length+names.length)%names.length
  pick.querySelector('em').textContent=lines[i]+'　· 观象题'
  pick.href='/gallery/zen/#plate-'+(i+1)
  pick.querySelector('img').src='/thumb/zen/'+(i+1)+'.webp'
  pick.querySelector('strong').textContent=names[i]
  const [tone,hex]=[['竹青','#789262'],['荷青','#1661ab'],['赭石','#9c5333'],['黛蓝','#354e6b']][+$('#daily').dataset.season]
  pick.querySelector('small').textContent='今日一画　·　'+tone
  pick.style.setProperty('--pigment',hex)
 }
 painting();window.addEventListener('gx-day',painting)
})()

;(()=>{
 const tools={huangli:'今日黄历',calendar:'万年历',qigua:'周易起卦',tarot:'塔罗占卜',lots:'观音签',dreams:'梦境查询',zen:'静心木鱼',bazi:'八字',studio:'术数研习',liuren:'小六壬',meihua:'梅花易数',natal:'西方星盘',lenormand:'雷诺曼卡',runes:'符文',life:'人生一览',year:'天文年历',retreat:'静心阁',numbers:'数字起卦',leaf:'每日一笺'}
 const k=location.pathname.split('/')[1]
 const read=key=>{try{return JSON.parse(localStorage.getItem(key))||[]}catch{return []}}
 const recent=read('gx.recentTools')
 if(Object.hasOwn(tools,k)&&location.pathname==='/'+k+'/'){
  try{localStorage.setItem('gx.recentTools',JSON.stringify([k,...recent.filter(v=>v!==k)].slice(0,6)))}catch{}
 }
 if(!$('#dailyReading'))return
 const nav=$('#gxRecent')
 const link=(parent,url,label)=>{
  const a=document.createElement('a');a.href=url;a.textContent=label;parent.append(a)
 }
 for(const key of recent.slice(0,6))if(Object.hasOwn(tools,key))link(nav,'/'+key+'/',tools[key])
 if(nav.childElementCount){nav.prepend('最近使用');nav.hidden=false}
 const saved=read('gx.progress.v1').find(v=>/^\/library\/[a-z]+\/\d+\/#para-\d+$/.test(v.href)&&!read('gx.completed')[v.href.split('#')[0]])
 if(saved){
  const resume=$('#gxResume')
  link(resume,saved.href,'继续阅读　'+saved.title+' ›')
  $('#gxRecent').after(resume)
 }
 const box=$('#dailyReading'),[books,poems,idioms]=JSON.parse(box.dataset.titles)
 function draw(){
  const n=Math.floor(Date.parse(date)/864e5)+73000
  const [id,title,total]=books[n%books.length],i=Math.floor(n/books.length)%total+1
  box.replaceChildren()
  link(box,'/library/'+id+'/'+i+'/','古籍　'+title+' · 第 '+i+' 篇')
  if(window.gxLengths?.[id])box.lastElementChild.append('　约 '+window.gxLengths[id][i-1]+' 分钟')
  link(box,'/library/tang/'+(1+n%poems.length)+'/','唐诗　'+poems[n%poems.length])
  box.lastElementChild.append('　约 1 分钟')
  link(box,'/arts/idiom/#entry-'+(1+n%idioms.length),'典故　'+idioms[n%idioms.length])
  const l=Solar.fromYmd(...date.split('-').map(Number)).getLunar()
  const term=l.getPrevJieQi(true).getName(),index=(LunarUtil.JIE_QI.indexOf(term)+21)%24
  document.querySelector('.panel.season').style.setProperty('--scene','url(/thumb/term/'+(index+1)+'.webp)')
  box.lastElementChild.append('　约 1 分钟')
  const season=$('#gxInSeason')
  season.replaceChildren()
  link(season,'/jieqi/'+(index+1)+'/','当令 · '+term)
  link(season,'/gallery/hou/#plate-'+(index*3+1),'三候画卷')
  link(season,['/arts/','/colors/','/library/song/','/connections/'][Math.floor(index/6)],['春日花信','夏日色谱','秋声入词','冬至合读'][Math.floor(index/6)])
  const festival={'1-1':'春节','1-15':'元宵','5-5':'端午','7-7':'七夕','8-15':'中秋','9-9':'重阳'}[l.getMonth()+'-'+l.getDay()]
  if(festival){
   $('#daily').dataset.festival=festival
   $('#daily .gxMotto').textContent=festival+'　·　'+({春节:'新岁启封',元宵:'灯火上元',端午:'艾香满庭',七夕:'星河相望',中秋:'月满人间',重阳:'登高望远'})[festival]
  }else delete $('#daily').dataset.festival
 }
 draw();window.addEventListener('gx-day',draw)
})()
