(()=>{
 const compact=s=>s.toLowerCase().replace(/[一-鿿]/g,c=>window.gxSimplify[c]||c).replace(/[^\p{L}\p{N}]/gu,'')
 const corrections={'冬节':'冬至','长至节':'冬至','履长节':'冬至','日南至':'冬至','dongzhi':'冬至','黄道吉日':'择日','周异':'周易','黄厉':'黄历','皇历':'黄历','塔罗排':'塔罗','星坐':'星座','山海精':'山海经','愚者':'愚人','斗栱':'斗拱','靑龍':'青龙','龍':'龙','應龍':'应龙','東至':'冬至','东至':'冬至','占卜牌':'塔罗','四柱':'八字','斗拱':'古建筑构件','青龙':'角木蛟'}
 const query=v=>{
  const word=compact(v.normalize('NFKC'))
  return corrections[word]||word.replace(/黃歷|黄曆|黄厉|皇历/g,'黄历').replace(/塔罗排/g,'塔罗牌').replace(/周异/g,'周易').replace(/山海精/g,'山海经').replace(/道德径/g,'道德经').replace(/紫薇斗数/g,'紫微斗数')
 }
 const extra=[
 ['冬至 · 节令饮食与古籍','/connections/#read-3','冬至 汤圆 饺子 东京梦华录'],
 ['冬至 · 一阳来复','/yijing/24/','冬至 复卦 地雷复'],
 ['冬至 · 蚯蚓结、麋角解、水泉动','/jieqi/22/','冬至 三候 物候'],
 ['冬至 · 数九与节俗','/festivals/11/','冬至 九九'],
 ['冬至 · 岁时长卷','/scroll/#t22','冬至 节食 传统色 月相'],
 ['冬至 · 节令画卷','/gallery/term/#plate-22','冬至 山水'],
 ['九题合读 · 万物之间','/connections/','应龙 冬至 青龙 斗拱 月色 女娲 塔罗 复卦'],
 ['搬家 · 入宅择日','/calendar/?yi=入宅','移徙 搬迁 搬家 乔迁 banjia'],
 ['结婚 · 嫁娶择日','/calendar/?yi=嫁娶','婚礼 结婚 订婚 jiehun'],
 ['开业 · 开市择日','/calendar/?yi=开市','开店 kaiye'],
 ['八字排盘','/bazi/','算命 生辰 bazi'],['静心阁','/retreat/','睡不着 失眠 冥想'],
 ['观音灵签','/lots/','抽签 求签'],['月老灵签','/yuelao/','抽签 求签'],['关帝灵签','/guandi/','抽签 求签'],
 ['西方本命星盘','/natal/','星座 上升 月亮星座 太阳 行星 宫位 natal xingpan'],['雷诺曼卡','/lenormand/','雷诺曼牌 雷诺曼 lenormand leinuoman'],['八字流月','/studio/#s6','起运 流年 大运'],['三方四正','/studio/#s1','对宫'],
 ...'六爻排盘 紫微斗数 时家奇门遁甲 河图洛书 八卦罗盘 六十甲子 八字进阶 五行生克 称骨歌'.split(' ').map((v,i)=>[v,'/studio/#s'+i,['liuyao','ziwei 算命','qimen 年家奇门 遁甲','hetu','luopan','jiazi','bazi','wuxing','chenggu 算命'][i]]),
 ...['人间百问','文化百科','观象博物馆','东方美学馆','神话宇宙'].map((v,i)=>[v,'/'+['questions','culture','museum','aesthetics','myths'][i]+'/',v])
 ]
 const entries=[...extra,...catalog.map(([t,p,b],i)=>[t,p,b,window.gxSounds[i]])]
 const results=$('#results'),status=$('#searchInfo'),scope=$('#scope'),past=$('#searchPast')
 const key='gx.searches'
 let history=[]
 try{history=JSON.parse(localStorage.getItem(key))||[]}catch{}
 function remember(v){
  history=v?[v,...history.filter(h=>h!==v)].slice(0,6):[]
  try{localStorage.setItem(key,JSON.stringify(history))}catch{}
 }
 $('#forget').onclick=()=>{remember('');search()}
 results.addEventListener('click',e=>{if(e.target.closest('a')){
  const path=e.target.closest('a').pathname
  if(/^\/library\/\w+\/\d+\/$/.test(path))try{sessionStorage.setItem('gx.seek',JSON.stringify([path,query(field.value.trim()),Date.now()]))}catch{}
  if(field.value.trim())remember(field.value.trim().slice(0,70));dialog.close()}})
 const cache={},pending={},fail=new Set()
 let indexLoaded=false
 field.addEventListener('focus',()=>{
  if(indexLoaded)return
  indexLoaded=true
  fetch('/lookup.json').then(r=>r.json()).then(rows=>{entries.push(...rows);search()}).catch(()=>indexLoaded=false)
 })
 let generation=0,deepActive=false,worker
 function stopScan(){worker?.terminate();worker=null;generation++}
 function progress(n,total){
  status.textContent=status.textContent.split(' · 典籍检索')[0]+' · 典籍检索 '+n+'/'+total
 }
 async function scanLibrary(deep=false){
  const q=query(field.value.trim())
  if(!q||(!deep&&cache.library)||pending.library)return
  fail.delete('library')
  const id=++generation,rows=[]
  pending.library=true;deepActive=deep
  try{
   if(window.Worker){
    try{
     worker=new Worker('/scan.js')
     worker.onmessage=({data})=>{
      if(id!==generation)return
      const key=deep?'expanded':'library'
      if(data.error||data.end){
       worker.terminate();worker=null;delete pending.library;deepActive=false
       if(data.error)fail.add('library')
       else fail.delete('library')
       cache[key]=rows;search();return
      }
      rows.push(...data.rows)
      if(data.rows.length){cache[key]=rows;search()}
      progress(data.done,data.total)
     }
     worker.onerror=()=>worker?.onmessage({data:{error:true}})
     worker.postMessage({q,map:window.gxSimplify,deep})
     return
    }catch{worker?.terminate();worker=null}
   }
   const start=deep?16:0,stop=deep?80:16
   for(let i=start;i<stop;i++){
    const res=await fetch('/search-shelf-'+i+'.json')
    if(!res.ok)throw Error()
    const data=await res.json()
    if(id!==generation)return
    for(const [t,p,b] of data){
     const key=compact(b)
     if(key.includes(q)||compact(t).includes(q))rows.push([t,p,b,'',key])
    }
    if(i%4===3){cache[deep?'expanded':'library']=rows;search()}
    if(i<stop-1)progress(i+1-start,stop-start)
   }
   fail.delete('library');search()
  }catch{
   if(id===generation){delete cache[deep?'expanded':'library'];fail.add('library');status.textContent='部分典籍未加载，请联网重试。'}
  }finally{if(id===generation&&!worker){delete pending.library;deepActive=false;search()}}
 }
 function load(part){
  if(part==='library')return scanLibrary()
  if(part.startsWith('book-')){
   if(cache[part]||pending[part])return
   const book=part.slice(5)
   pending[part]=(async()=>{
    const res=await fetch('/search-books.json')
    if(!res.ok)throw Error()
    const ids=(await res.json())[book]
    if(!ids?.length)throw Error()
    const rows=[]
    // The long volumes remain opt-in, including for title suggestions.
    for(const i of ids.filter(n=>n<16)){
     const chunk=await fetch('/search-shelf-'+i+'.json')
     if(!chunk.ok)throw Error()
     for(const [t,p,b] of await chunk.json())if(p.startsWith('/library/'+book+'/'))rows.push([t,p,b,'',compact(b)])
    }
    cache[part]=rows;fail.delete(part);search()
   })().catch(()=>{fail.add(part);status.textContent='本书索引未加载，可继续搜索目录。'}).finally(()=>delete pending[part])
   return
  }
  if(cache[part]||pending[part])return
  pending[part]=fetch('/search-'+part+'.json').then(r=>r.json()).then(async data=>{
   const rows=[]
   for(let i=0;i<data.length;i++){
    const [t,p,b]=data[i];rows.push([t,p,b,'',compact(b)])
    if(i%100===99)await new Promise(resolve=>setTimeout(resolve,0))
   }
   cache[part]=rows;fail.delete(part);search()}).catch(()=>{fail.add(part);status.textContent='部分正文未加载，可继续搜索目录。'}).finally(()=>delete pending[part])
 }
 function search(){
  const raw=field.value.trim(),q=query(raw),s=scope.value
  past.replaceChildren();results.replaceChildren()
  if(!q&&!s){
    for(const word of history){const b=document.createElement('button');b.textContent=word;b.onclick=()=>{field.value=word;field.oninput()};const del=document.createElement('button')
    del.textContent='×';del.setAttribute('aria-label','删除搜索记录 '+word)
    del.onclick=()=>{history=history.filter(h=>h!==word);try{localStorage.setItem(key,JSON.stringify(history))}catch{}search()}
    const pair=document.createElement('span');pair.append(b,del);past.append(pair)}
    list(results,extra.slice(0,14),'');status.textContent='可输入拼音、首字母、关键词或正文';return
  }
  const matches=new Map()
  for(const [title,path,body='',py='',normalized,initials=''] of [...entries,...Object.values(cache).flat()]){
   if(s&&!path.startsWith('/'+s+'/'))continue
   const name=compact(title),hit=name.includes(q),pos=hit?0:(normalized||compact(body)).indexOf(q)
   const sound=q.length>1&&/^[a-z]+$/.test(q)&&(py.includes(q)||initials.includes(q))
   if(!hit&&!sound&&pos<0)continue
   let score=name===q||initials===q?0:name.startsWith(q)&&path.split('/').length===3?0.5:hit||sound?1:2
   if(path==='/tarot/'&&q==='塔罗')score=-1
   if(path.includes('#s')||path.includes('?yi='))score-=1
   if(matches.has(path)&&matches.get(path).score<=score)continue
   matches.set(path,{title,path,body,pos,score})
  }
  const items=[...matches.values()].sort((a,b)=>a.score-b.score)
  const groups={yijing:'易经',scroll:'岁时',gallery:'画卷',heritage:'文博',myths:'神话',festivals:'节日',library:'典籍',poem:'诗词',tarot:'塔罗',jieqi:'节气',connections:'合读'}
  if(q&&!s){
   const nav=document.createElement('nav');nav.className='gxRelated';nav.setAttribute('aria-label','跨栏目阅读')
   const used=new Set()
   for(const {title,path} of items){
    const group=groups[path.split('/')[1]]
    if(!group||used.has(group))continue
    used.add(group)
    const a=document.createElement('a');a.href=path;a.textContent=group+' · '+title.split(' · ')[0].slice(0,14);nav.append(a)
   }
   if(used.size>1)results.append(nav)
  }
  status.textContent=(q!==compact(raw)?'按「'+q+'」查找 · ':'')+items.length+' 条结果'+(fail.size?' · 部分索引未加载':'')
  function mark(el,v){
   let i=raw?v.indexOf(raw):-1,word=raw
   if(i<0&&q){
    const parts=[...v.matchAll(/[\p{L}\p{N}]/gu)]
    const at=parts.map(m=>compact(m[0])).join('').indexOf(q)
    if(at>=0&&parts[at+q.length-1]){
     i=parts[at].index
     word=v.slice(i,parts[at+q.length-1].index+1)
    }
   }
   if(i<0){el.textContent=v;return}
   const m=document.createElement('mark');m.textContent=word;el.append(v.slice(0,i),m,v.slice(i+word.length))
  }
  let shown=0
  function more(){
   for(const {title,path,body,pos,score} of items.slice(shown,shown+30)){
    const a=document.createElement('a');a.className='post';a.href=path;mark(a,title)
    if(body){
     const sub=document.createElement('small')
     let start=0
     if(score===2&&pos>14){let count=0;for(const m of body.matchAll(/[\p{L}\p{N}]/gu))if(++count===pos-13){start=m.index;break}}
     mark(sub,(start?'…':'')+body.slice(start,start+70)+(body.length>start+70?'…':''));a.append(sub)
    }
    results.append(a)
   }
   shown+=30
   if(items.length>shown){let b=document.createElement('button');b.textContent='显示更多 ›';b.onclick=()=>{b.remove();more()};results.append(b)}
  }
  more()
  if(!items.length&&q.length>=3&&q.length<=16){
   const suggestions=new Set()
   const near=(x,y)=>{
    if(Math.abs(x.length-y.length)>1)return false
    if(x.length>y.length)return near(y,x)
    let i=0
    while(i<x.length&&x[i]===y[i])i++
    if(i===x.length)return true
    return x.slice(i+Number(x.length===y.length))===y.slice(i+1)||
      (x[i]===y[i+1]&&x[i+1]===y[i]&&x.slice(i+2)===y.slice(i+2))
   }
   for(const [title,path,,py] of entries){
    if(s&&!path.startsWith('/'+s+'/'))continue
    const label=title.split(' · ')[0]
    if(near(q,compact(label))||(py&&near(q,py)))suggestions.add(label)
    if(suggestions.size===4)break
   }
   for(const label of suggestions){
    const btn=document.createElement('button');btn.textContent='试试「'+label+'」'
    btn.onclick=()=>{field.value=label;field.oninput()};results.append(btn)
   }
  }
  if(!items.length&&q){
   const blank=document.createElement('div');blank.className='gxBlank'
   blank.textContent='未找到匹配内容，试试缩短关键词或切换范围。';results.append(blank)
  }
  if(q&&(!s||s==='library')&&!cache.expanded&&!deepActive&&!pending.library){
   const deep=document.createElement('button')
   deep.textContent='另检索史记、通鉴、元曲等增补卷 · 约 20 MB'
   deep.onclick=()=>scanLibrary(true);results.append(deep)
  }
  if(!s&&q&&['main','tools','library'].some(k=>!cache[k])){
   const full=document.createElement('button');full.textContent='检索全部正文 ›'
   full.onclick=()=>['main','tools','library'].forEach(load);results.append(full)
  }
 }
 let timer
 scope.onchange=field.oninput=()=>{
  stopScan();deepActive=false;delete pending.library;delete cache.library;delete cache.expanded
  search();clearTimeout(timer)
  if(field.value.trim()||scope.value)timer=setTimeout(()=>{
   const parts=scope.value? [scope.value==='library'?'library':['tarot','yijing'].includes(scope.value)?'tools':'main']:['main','tools','library']
   const q=query(field.value.trim())
   if(!scope.value&&entries.some(([t])=>compact(t)===q))return
   if(!scope.value&&(q.length<=1||(/^[a-z]+$/.test(q)&&results.querySelector('.post'))))return
   if(!scope.value&&q.length>1&&entries.some(([t,p])=>p.startsWith('/library/')&&compact(t).includes(q))){
    const books=new Set(entries.filter(([t,p])=>p.startsWith('/library/')&&compact(t).includes(q)).map(([,p])=>p.split('/')[2]).filter(Boolean))
    if(books.size&&books.size<=2){books.forEach(id=>load('book-'+id));return}
   }
   if(!scope.value&&entries.some(([t,,b])=>compact(t+' '+(b||'')).includes(q)))return
   parts.forEach(load)
  },140)
 }
 dialog.addEventListener('close',()=>{clearTimeout(timer);stopScan();deepActive=false;delete pending.library;delete cache.library;delete cache.expanded;scope.value=''})
 const article=$('main article')
 if(!article||!/^\/((?:heritage\/(?:people|patterns)|questions|museum|culture|myths|aesthetics)\/\d+|library\/\w+\/\d+|yijing\/\d+|tarot\/\d+|shuyuan\/.+|poem\/\d+|guandi\/\d+|yuelao\/\d+|lots\/\d+|about|bagua|(?:mind|things|mountains|festivals|sages|spirits|academy)\/\d+)\/$/.test(location.pathname))return
 if(article.matches('.reader')&&!location.hash)try{
  const [path,q,stamp]=JSON.parse(sessionStorage.getItem('gx.seek')||'[]')
  sessionStorage.removeItem('gx.seek')
  if(path===location.pathname&&q&&Date.now()-stamp<30000){
   const para=[...article.querySelectorAll('p[id^="para-"]')].find(p=>compact(p.textContent).includes(q))
   if(para)historyJump(para)
  }
 }catch{}
 function historyJump(p){
  window.history.replaceState(null,'','#'+p.id)
  p.classList.add('gxFound')
  requestAnimationFrame(()=>p.scrollIntoView({block:'center'}))
 }
 const bar=document.createElement('div')
 bar.id='readTools'
 bar.innerHTML='<button id="focusRead">沉浸阅读</button><select aria-label="字号" id="fontSize"><option value="16">小字</option><option value="19">标准</option><option value="22">大字</option><option value="26">特大</option></select><select id="leading" aria-label="行距"><option value="1.6">紧凑</option><option value="2">常规</option><option value="2.5">宽松</option></select><button id="writing">竖排</button><button id="scriptMode">繁体</button><small role="status"></small>'
 article.before(bar);article.classList.add('bookText')
 const opts={size:'19',line:'2',vertical:false,trad:false}
 try{Object.assign(opts,JSON.parse(localStorage.getItem('gx.reader')))}catch{}
 const save=()=>{try{localStorage.setItem('gx.reader',JSON.stringify(opts))}catch{}}
 $('#fontSize').value=opts.size;$('#leading').value=opts.line
 function update(){
   opts.size=$('#fontSize').value;opts.line=$('#leading').value
   article.style.setProperty('--size',opts.size+'px');article.style.setProperty('--leading',opts.line)
   article.classList.toggle('vertical',opts.vertical)
   $('#writing').textContent=opts.vertical?'横排':'竖排'
   $('#writing').setAttribute('aria-pressed',opts.vertical);save()
 }
 $('#fontSize').onchange=$('#leading').onchange=update
 $('#writing').onclick=()=>{opts.vertical=!opts.vertical;update()}
 $('#focusRead').onclick=e=>{
   const on=document.documentElement.classList.toggle('focusRead')
   e.target.textContent=on?'退出沉浸':'沉浸阅读'
   if(on)bar.scrollIntoView()
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.documentElement.classList.contains('focusRead'))$('#focusRead').click()})
 const walker=document.createTreeWalker(article,NodeFilter.SHOW_TEXT),nodes=[]
 while(walker.nextNode()){
   const n=walker.currentNode
   if(n.data.trim()&&!n.parentElement.closest('svg,script,style'))nodes.push([n,n.data])
 }
 let convert
 async function script(trad){
   const button=$('#scriptMode')
   button.disabled=true
   try{
     if(trad&&!convert){
       if(!window.OpenCC)await new Promise((resolve,reject)=>{
         const el=document.createElement('script')
         el.src='/opencc.js';el.onload=resolve;el.onerror=reject;document.head.append(el)
       })
       convert=OpenCC.Converter({from:'cn',to:'tw'})
     }
     for(const [node,value] of nodes)node.data=trad?convert(value):value
     opts.trad=trad;save()
     button.textContent=trad?'简体':'繁体'
     bar.querySelector('small').textContent=trad?'自动转写，专名请核对底本。':''
   }catch{bar.querySelector('small').textContent='转换未加载，请联网重试。'}
   button.disabled=false
 }
 $('#scriptMode').onclick=()=>script(!opts.trad)
 update();if(opts.trad)script(true)
})()
