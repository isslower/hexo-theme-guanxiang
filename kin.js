(()=>{
 const [people,relations]=JSON.parse($('#kinData').textContent),map=$('#kinSvg'),who=$('#kinWho'),box=$('#kinCards')
 const lookup=new Map(people.map(x=>[x[0],x]))
 const q=new URLSearchParams(location.search).get('who')
 who.value=lookup.has(q)?q:'黄帝'
 function render(all=false){
  const main=who.value,edges=relations.filter(([a,b])=>a===main||b===main)
  const nodes=all?people.map(p=>p[0]):[...new Set([main,...edges.flatMap(([a,b])=>[a,b])])]
  box.replaceChildren()
  const link=document.createElement('a');link.href=lookup.get(main)[2];link.textContent=main+' · 阅读小传 ›';box.append(link)
  for(const [a,b,rel,src] of edges){
   const el=document.createElement('button');el.textContent=a+' → '+b+' · '+rel+'（'+src+'）'
   el.onclick=()=>{who.value=a===main?b:a;render()};box.append(el)
   const refs={'大荒北经':a==='夸父'?'17/15':'17/20','大荒东经':a==='帝俊'?'14/2':'14/35','大荒西经':'16/31','北山经':'3/67'}
   const ref=refs[src]
   if(ref&&['黄帝','蚩尤','女魃','应龙','帝俊','夸父','精卫','炎帝'].includes(a)){
    const [ch,n]=ref.split('/'),source=document.createElement('a')
    source.href='/library/shan/'+ch+'/#para-'+n;source.textContent='查《'+src+'》第 '+(+n+1)+' 段 ›';box.append(source)
   }
  }
  if(main==='炎帝'){
   const extra=document.createElement('a')
   extra.href='/library/shan/3/#para-67';extra.textContent='女娃化精卫 · 查《北山经》发鸠之山 ›';box.append(extra)
  }
  const w=all?3900:600,h=all?3900:395,r=all?1820:151
  map.setAttribute('viewBox',[-w/2,-h/2,w,h].join(' '));map.style.width=w+'px';map.style.height=h+'px';map.replaceChildren()
  const pts=new Map(nodes.map((n,i)=>{
   const a=2*Math.PI*(all?i:i-1)/(all?nodes.length:nodes.length-1)
   return [n,i===0&&!all?[0,0]:[Math.cos(a)*r*(all?1:1.46),Math.sin(a)*r]]
  }))
  function svg(tag,attrs,parent=map){const x=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,v);parent.append(x);return x}
  for(const [a,b] of all?relations:edges){
   const [x1,y1]=pts.get(a),[x2,y2]=pts.get(b),active=[a,b].includes(main)
   svg('line',{x1,x2,y1,y2,stroke:active?'var(--red)':'var(--pine)',opacity:active?1:.4})
  }
  for(const [name,[x,y]] of pts){
   const g=svg('g',{role:'button',tabindex:0,transform:'translate('+x+' '+y+')'})
   if(main===name)g.classList.add('active')
   svg('rect',{x:-48,y:-16,width:96,height:32,rx:12},g)
   svg('text',{y:5,'text-anchor':'middle',fill:'white'},g).textContent=name
   g.onclick=()=>{who.value=name;render()};g.onkeydown=e=>{if(e.key==='Enter')g.onclick()}
  }
  const pane=map.parentElement
  pane.scrollLeft=(w-pane.clientWidth)/2+pts.get(main)[0];pane.scrollTop=(h-pane.clientHeight)/2+pts.get(main)[1]
 }
 who.onchange=()=>render();$('#kinAll').onclick=()=>render(true);render()
})()
