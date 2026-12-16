(()=>{
 const compact=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
 let loaded,pending
 const shortIndex=catalog.map(r=>r.slice(0,3))
 const results=$('#results'),status=$('#searchInfo')
 function search(){
   const q=compact(field.value)
   if(!q){list(results,catalog,'');status.textContent='输入关键词可查正文，支持忽略标点。';return}
   const matches=new Map()
   for(const [title,path,body,normalized] of [...shortIndex,...(loaded||[])]){
     const hit=compact(title).includes(q)
     const pos=hit?0:(normalized||compact(body||'')).indexOf(q)
     if(pos<0)continue
     const score=compact(title)===q?0:hit?1:2
     if(matches.has(path)&&matches.get(path).score<=score)continue
     matches.set(path,{title,path,body,score,pos})
   }
   const items=[...matches.values()].sort((a,b)=>a.score-b.score)
   status.textContent=items.length+' 条结果'+(loaded?'':' · 正在加载全文索引')
   results.replaceChildren()
   let shown=0
   function more(){
     for(const {title,path,body,pos,score} of items.slice(shown,shown+35)){
       const a=document.createElement('a')
       a.className='post';a.href=path;a.textContent=title
       if(body){
         const blurb=document.createElement('small')
         let start=0
         if(score===2&&pos>14){
           let count=0
           for(const m of body.matchAll(/[\p{L}\p{N}]/gu))if(++count===pos-13){start=m.index;break}
         }
         blurb.textContent=(start?'…':'')+body.slice(start,start+70)+(body.length>start+70?'…':'')
         a.append(blurb)
       }
       results.append(a)
     }
     shown+=35
     if(items.length>shown){
       const btn=document.createElement('button')
       btn.textContent='显示更多　›';btn.onclick=()=>{btn.remove();more()};results.append(btn)
     }
   }
   more()
 }
 field.oninput=()=>{
   search()
   if(!loaded&&!pending&&field.value.trim()){
     pending=fetch('/fulltext.json').then(r=>r.json()).then(data=>{loaded=data.map(r=>[...r,compact(r[2])]);search()}).catch(()=>{pending=null;status.textContent='全文索引暂不可用，当前仅搜索目录。'})
   }
 }
 const article=$('main article')
 if(!article||!/^\/(library\/\w+\/\d+|yijing\/\d+|tarot\/\d+|shuyuan\/.+|poem\/\d+|guandi\/\d+|yuelao\/\d+|lots\/\d+|about|bagua|(?:mind|things|mountains|festivals|sages|spirits|academy)\/\d+)\/$/.test(location.pathname))return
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
