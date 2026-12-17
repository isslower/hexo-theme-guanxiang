(()=>{
 const path=location.pathname,key='gx.completed',year=new Date().getFullYear()
 const read=(k,init={})=>{try{return JSON.parse(localStorage.getItem(k))||init}catch{return init}}
 const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
 const done=read(key),log=read('gx.readYears')
 for(const a of document.querySelectorAll('.contents a'))if(done[a.pathname])a.append('　✓')
 if($('#myShelf')){
  const report=document.createElement('details')
  report.innerHTML='<summary>年度阅读小结</summary><small>按本机打开的不同章节、标记完成的章节统计，自本版本起记录。</small>'
  for(const y of [...new Set([year+'',...Object.keys(log)])].sort().reverse()){
   const rows=Object.keys(log[y]||{}),p=document.createElement('p')
   p.textContent=y+' 年　读过 '+new Set(rows.map(x=>x.split('/')[2])).size+' 部 · '+rows.length+' 篇　标记读完 '+rows.filter(x=>String(done[x]).startsWith(y)).length+' 篇'
   report.append(p)
  }
  $('#myShelf h2').after(report)
 }
 const chapter=$('article.reader')
 if(!chapter)return
 const paras=Array.from(chapter.querySelectorAll('.gxOriginal p[id]'))
 if(!paras.length)return
 ;(log[year]??={})[path]=true;save('gx.readYears',log)
 const bar=document.createElement('div')
 bar.className='gxPageBar'
 bar.innerHTML='<button id="openLeaves">线装翻页</button><button id="lex">查字词</button><button id="markRead"></button><output></output>'
 $('#readTools').after(bar)
 gxLabel($('#openLeaves'),'book','线装翻页');gxLabel($('#lex'),'search','查字词')
 const mark=$('#markRead')
 function sync(){mark.textContent=done[path]?'已读完 ✓':'标记读完';mark.setAttribute('aria-pressed',!!done[path])}
 sync()
 mark.onclick=()=>{if(done[path])delete done[path];else done[path]=year+'-'+Date.now();if(!save(key,done))return alert('本机存储不可用');sync()}
 const outline=document.createElement('select')
 outline.ariaLabel='段落目录'
 paras.forEach((p,i)=>outline.add(new Option((i+1)+'　'+p.textContent.slice(0,12),i)))
 outline.onchange=()=>paras[outline.selectedIndex].scrollIntoView({block:'center',inline:'center'})
 bar.prepend(outline)
 const total=paras.reduce((s,p)=>s+p.textContent.length,0)
 function report(percent){
  bar.querySelector('output').textContent=percent+'% · 约余 '+Math.ceil(total*(100-percent)/30000)+' 分钟'
 }
 let queued=false
 function scroll(){
  if(queued)return
  queued=true;requestAnimationFrame(()=>{
   queued=false
   const vertical=chapter.classList.contains('vertical'),rect=$('.gxOriginal').getBoundingClientRect()
   const n=paras.findIndex(p=>{const r=p.getBoundingClientRect();return vertical?r.left<innerWidth*.8:r.bottom>innerHeight*.28})
   if(document.activeElement!==outline)outline.selectedIndex=n<0?paras.length-1:n
   const pct=vertical?(innerWidth-rect.left)/Math.max(1,rect.width):(innerHeight-rect.top)/Math.max(1,rect.height)
   report(Math.max(0,Math.min(100,Math.round(100*pct))))
  })
 }
 document.addEventListener('scroll',scroll,true);scroll()
 const dictionary={女:'nǚ · 女子。告女的女通汝，读 rǔ',說:'shuō · 说的繁体，游说读 shuì，通悦读 yuè',說符:'shuō fú · 列子篇名',見:'jiàn · 见的繁体，显现义可读 xiàn',数:'shù · 数目，shǔ · 计数，shuò · 屡次',長:'cháng · 长的繁体，生长读 zhǎng',爲:'wéi · 为的异体，替或因为读 wèi',徵:'zhēng · 征召，五音之一读 zhǐ',行:'xíng · 行走、实践，háng · 行列',瞀:'mào · 昏乱，也作人名',幡:'fān · 狭长的旗',偈:'jì · 佛经中的韵文',颛:'zhuān · 颛顼，古帝名',顼:'xū · 见颛顼',篝:'gōu · 可笼火的竹笼',谒:'yè · 请见、请教',觞:'shāng · 酒杯',胄:'zhòu · 头盔，亦指后代',祀:'sì · 祭祀',赭:'zhě · 赤褐色',璩:'qú · 古代玉环，也作人名',笾:'biān · 盛放果实等的竹制礼器',徇:'xùn · 徇齐，敏捷聪慧',枢:'shū · 门轴，引申为关键',炁:'qì · 同气',巽:'xùn · 八卦之一，象风',艮:'gèn · 八卦之一，象山',乾:'qián · 卦名，象天。又读 gān',兑:'duì · 卦名，象泽',坤:'kūn · 卦名，象地',兮:'xī · 语气助词',矣:'yǐ · 句末助词',盍:'hé · 何不',鲲:'kūn · 庄子笔下的大鱼',鵬:'péng · 传说中的大鸟',圜:'huán 或 yuán · 环绕或圆形',爻:'yáo · 组成卦的横画',彖:'tuàn · 论断卦义的文字',蹇:'jiǎn · 行走困难',姤:'gòu · 相遇，卦名',夔:'kuí · 古代传说中的异兽或人名',窈窕:'yǎo tiǎo · 文静美好的样子',蒹葭:'jiān jiā · 芦苇',蒹:'jiān · 未长穗的芦苇',葭:'jiā · 初生的芦苇',寤:'wù · 睡醒',寐:'mèi · 睡着',逑:'qiú · 配偶',孰:'shú · 谁，哪一个',骈:'pián · 并列',饕:'tāo · 贪食',餮:'tiè · 贪食',夙:'sù · 早',彷徨:'páng huáng · 犹豫不定'}
 const lex=document.createElement('dialog')
 lex.className='gxLex';lex.innerHTML='<form method="dialog"><button>关闭</button></form><h2>字词小笺</h2><input maxlength="18" aria-label="所查字词"><p></p><a target="_blank" rel="noreferrer">到汉典查阅 ›</a>'
 document.body.append(lex)
 const word=lex.querySelector('input')
 function explain(){
  const w=word.value.trim()
  lex.querySelector('p').textContent=w?(Object.hasOwn(dictionary,w)?dictionary[w]:'本地小笺暂未收录。可点下方链接前往汉典。'):'选中原文后查词，或输入字词。'
  lex.querySelector('a').hidden=!w
  lex.querySelector('a').href='https://www.zdic.net/hans/'+encodeURIComponent(w)
 }
 word.oninput=explain
 async function lookup(w){
  word.value=w.slice(0,18);explain();lex.showModal()
  if(w&&!Object.hasOwn(dictionary,w)){
   try{
    if(!window.pinyinPro)await new Promise((ok,fail)=>{const script=document.createElement('script');script.src='/pronounce.js';script.onload=ok;script.onerror=fail;document.head.append(script)})
    if(word.value===w)lex.querySelector('p').prepend(pinyinPro.pinyin(w)+'（自动注音） ')
   }catch{}
  }
 }
 document.addEventListener('click',e=>{
  const ruby=e.target.closest('.soundText ruby')
  if(ruby)lookup(ruby.firstChild.textContent)
 })
 $('#lex').onmousedown=e=>e.preventDefault()
 $('#lex').onclick=()=>lookup(getSelection().toString().trim())
 chapter.addEventListener('click',e=>{
  if(!e.target.closest('.gxOriginal p')||e.target.closest('button')||!getSelection().isCollapsed)return
  const pos=document.caretPositionFromPoint?.(e.clientX,e.clientY),range=document.caretRangeFromPoint?.(e.clientX,e.clientY)
  const node=pos?.offsetNode||range?.startContainer,i=pos?.offset??range?.startOffset
  if(!node||node.nodeType!==3)return
  for(const n of [i,i-1]){
   const c=node.textContent[n]
   if(!c||!/[一-鿿]/.test(c))continue
   const r=document.createRange();r.setStart(node,n);r.setEnd(node,n+1)
   const rect=r.getBoundingClientRect()
   if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)continue
   if(Object.hasOwn(dictionary,c)||window.gxFrequent&&!gxFrequent.includes(c))lookup(c)
   break
  }
 })
 const leafKey='gx.leaves:'+path
 const book=document.createElement('dialog')
 book.id='gxCodex';book.setAttribute('aria-label','线装书')
 book.innerHTML='<header><button>退出</button><strong></strong><button>竖排</button></header><section><div></div><div></div></section><footer><button>上一页</button><output></output><button>下一页</button><button>卷首</button></footer>'
 document.body.append(book)
 const [close,mode,prev,next,first]=book.querySelectorAll('button'),leaves=[...book.querySelectorAll('section div')]
 let offset=0,end=0,starts=[],str='',vertical=false,spans=[]
 function page(){
  if(!book.open)return
  let i=offset
  book.classList.toggle('upright',vertical)
  mode.textContent=vertical?'横排':'竖排'
  for(const leaf of leaves){
   if(!leaf.clientWidth){leaf.textContent='';continue}
   let lo=i,hi=Math.min(i+3500,str.length)
   while(lo<hi){
    const mid=Math.ceil((lo+hi)/2)
    leaf.textContent=str.slice(i,mid).join('')
    if(leaf.scrollHeight>leaf.clientHeight+1||leaf.scrollWidth>leaf.clientWidth+1)hi=mid-1
    else lo=mid
   }
   leaf.textContent=str.slice(i,lo).join('');i=lo
  }
  end=i
  save(leafKey,{offset,vertical,starts,length:str.length})
  const j=spans.reduce((n,x,k)=>x<=offset?k:n,0)
  const progress=read('gx.progress.v1',[]),base=path.split('/').slice(0,3).join('/')+'/'
  save('gx.progress.v1',[{href:path+'#'+paras[j].id,title:document.title.replace(/ · 观象$/,'')+' · 第 '+(j+1)+' 段'},...progress.filter(x=>!x.href.startsWith(base))])
  prev.disabled=!offset;next.disabled=end===str.length||end===offset
  book.querySelector('output').textContent=Math.round(end*100/str.length)+'% · '+(starts.length+1)+' 面'
 }
 first.onclick=()=>{offset=0;starts=[];page()}
 close.onclick=()=>book.close()
 mode.onclick=()=>{vertical=!vertical;page()}
 next.onclick=()=>{starts.push(offset);offset=end;page()}
 prev.onclick=()=>{offset=starts.pop()||0;page()}
 book.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();((e.key==='ArrowRight')!==vertical?next:prev).click()}}
 window.addEventListener('resize',page)
 $('#openLeaves').onclick=()=>{
  book.querySelector('strong').textContent=chapter.querySelector('h1').textContent
  vertical=chapter.classList.contains('vertical')
  book.style.setProperty('--size',$('#fontSize').value+'px')
  book.style.setProperty('--leading',$('#leading').value)
  str=[];spans=[];starts=[]
  for(const p of paras){spans.push(str.length);str.push(...Array.from(p.textContent+'\n'))}
  offset=spans[Math.max(0,outline.selectedIndex)]||0
  const last=read(leafKey)
  if(last.length===str.length&&last.offset>0&&last.offset<str.length&&Array.isArray(last.starts)){
   offset=last.offset;starts=last.starts;vertical=!!last.vertical
  }
  mode.textContent=vertical?'横排':'竖排';book.showModal();page()
 }
 book.onclose=()=>{
  const i=spans.reduce((n,x,j)=>x<=offset?j:n,0)
  paras[i].scrollIntoView({block:'center',inline:'center'})
 }
})()
