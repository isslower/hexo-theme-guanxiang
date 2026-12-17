(()=>{
 const routes=JSON.parse($('#routeData').textContent),params=new URLSearchParams(location.search),map=$('#landMap'),list=$('#geoList'),select=$('#geoPath')
 let current=0,idx=0
 function btn(label,fn){const el=document.createElement('button');el.textContent=label;el.onclick=fn;return el}
 function show(i){
  const r=routes[current],rows=r.items
  idx=Math.max(0,Math.min(rows.length-1,i))
  const [id,name,text,dir]=rows[idx]
  $('#geoTitle').textContent=(idx+1)+' / '+rows.length+'　'+(idx&&dir?'向'+dir+' · ':'')+name
  $('#geoText').textContent=text
  $('#geoLink').href='/library/shan/'+r.ch+'/#para-'+id
  $('#geoPrev').disabled=idx===0;$('#geoNext').disabled=idx===rows.length-1
  Array.from(list.children).forEach((b,j)=>b.setAttribute('aria-pressed',j===idx))
  map.querySelectorAll('g').forEach(node=>{const j=+node.dataset.stop;node.classList.toggle('active',j===idx);if(j===idx){const a=node.getBoundingClientRect(),v=map.parentElement.getBoundingClientRect();map.parentElement.scrollLeft+=a.left-v.left-v.width/2;map.parentElement.scrollTop+=a.top-v.top-v.height/2}})
  history.replaceState(null,'','?ch='+r.ch+'&p='+id)
 }
 function open(j,i=0){
  current=j;select.value=j
  document.querySelectorAll('[data-volume]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.volume===routes[j].ch))
  const r=routes[j],points=[],indices=[],busy=new Set()
  let x=0,y=0
  list.replaceChildren()
  r.items.forEach(([id,label,body,d,end],k)=>{
   list.append(btn((k+1)+' '+label,()=>show(k)))
   if(end)return
   if(r.ch>5){x=Math.floor(k/6)%2?5-k%6:k%6;y=Math.floor(k/6)}
   else if(k){
    x+=d.includes('西')?-1:d.includes('东')?1:0
    y+=d.includes('北')?-1:d.includes('南')?1:0
    while(busy.has(x+','+y)){if(/[东西]/.test(d))y++;else x++}
   }
   busy.add(x+','+y);indices.push(k);points.push([x*140,y*85])
  })
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
  if(!points.length){map.replaceChildren();map.style.height="0";show(i);return}
  const w=Math.max(...xs)-Math.min(...xs)+200,h=Math.max(...ys)-Math.min(...ys)+116
  map.setAttribute('viewBox',[Math.min(...xs)-100,Math.min(...ys)-50,w,h].join(' '))
  map.style.width=w+'px';map.style.height=h+'px'
  const svg=(name,attrs,parent=map)=>{const el=document.createElementNS('http://www.w3.org/2000/svg',name);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);parent.append(el);return el}
  map.replaceChildren()
  svg('polyline',{points:points.join(' '),stroke:'currentColor','stroke-dasharray':'5 6',fill:'none'})
  points.forEach(([x,y],point)=>{
   const k=indices[point]
   const g=svg('g',{transform:'translate('+x+' '+y+')','data-stop':k,tabindex:0,role:'button','aria-label':r.items[k][1]})
   svg('circle',{r:14},g);svg('text',{y:5,'text-anchor':'middle',fill:'white'},g).textContent=k+1
   svg('text',{y:37,'text-anchor':'middle',fill:'currentColor'},g).textContent=Array.from(r.items[k][1]).slice(0,8).join('')
   g.onclick=()=>show(k);g.onkeydown=e=>{if(e.key==='Enter')show(k)}
  })
  show(i)
 }
 document.querySelectorAll('[data-volume]').forEach(b=>b.onclick=()=>{
  open(routes.findIndex(r=>r.ch===+b.dataset.volume));select.scrollIntoView({block:'start'})
 })
 $('#geoPrev').onclick=()=>show(idx-1);$('#geoNext').onclick=()=>show(idx+1)
 select.onchange=()=>open(+select.value)
 $('#geoWord').oninput=e=>{
  const q=e.target.value.trim(),hits=$('#geoHits');hits.replaceChildren();if(!q)return
  const found=[]
  routes.forEach((r,j)=>r.items.forEach(([id,label,text],k)=>{if(text.includes(q))found.push(btn(r.title+' · '+label+'（'+id+'）',()=>open(j,k)))}))
  hits.append('共 '+found.length+' 段　',...found)
 }
 const ch=Number(params.get('ch')),p=Number(params.get('p')),j=Math.max(0,routes.findIndex(r=>r.ch===ch&&(!p||r.items.some(row=>row[0]===p))))
 open(j,Math.max(0,routes[j].items.findIndex(row=>row[0]===p)))
})()
