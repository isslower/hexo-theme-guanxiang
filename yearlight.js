(()=>{
 const annual=$('#annual'),hero=$('#daily'),day=86400000
 const lunar=s=>Solar.fromYmdHms(...s.split('-').map(Number),12,0,0).getLunar()
 const plus=(s,i)=>new Date(Date.parse(s)+i*day).toISOString().slice(0,10)
 const panel=document.createElement('details')
 panel.className='gxSection';panel.id='yearLight'
 panel.innerHTML='<summary>年度节气 · 日照曲线与择日热力图</summary><h3></h3><small>节气时刻为北京时间。按城市中心估算，极昼、极夜及无成对升落的日期留空。</small><div class="sunBars"></div><h3>全年择日</h3><select aria-label="热力图事项"><option>嫁娶</option><option>入宅</option><option>开市</option><option>出行</option><option>动土</option><option>祭祀</option></select><p class="gxLegend">绿为宜，朱为忌，浅色为未列。民俗参考。</p><div class="heatMap"></div>'
 if(annual)annual.before(panel);else $('#ephemeris').after(panel)
 const choose=panel.querySelector('select'),map=panel.querySelector('.heatMap')
 let seq=0
 function refresh(){
  const token=++seq
  if(!panel.open)return
  const year=annual?+$('#yearPick').value:+date.slice(0,4)
  if(year<1901||year>2099)return
  let place
  try{place=JSON.parse(localStorage.getItem('gx.city'))}catch{}
  if($('#city')){
   const name=$('#city').selectedOptions[0].textContent
   if(!place||place.name!==name)place=window.gxObservation
  }
  place=window.gxObservation||place||{name:'北京',lat:39.904,lon:116.407}
  const observer=new Astro.Observer(place.lat,place.lon,0)
  panel.querySelector('h3').textContent=year+' 年 · '+place.name+' · 节气日照时长'
  const bars=panel.querySelector('.sunBars');bars.replaceChildren()
  let s=year+'-01-01'
  for(let i=0;i<24;i++){
   const q=lunar(s).getNextJieQi(true),t=q.getSolar(),ymd=t.toYmd()
   const start=new Date(ymd+'T00:00:00+08:00')
   const [up,down]=[1,-1].map(d=>Astro.SearchRiseSet('Sun',observer,d,start,1)?.date)
   const minutes=Math.round((down-up)/60000)
   const a=document.createElement('a');a.href='/huangli/?date='+ymd
   a.innerHTML='<b>'+q.getName()+'</b><small>'+t.toYmdHms().slice(5)+'</small><i></i><span>—</span>'
   if(minutes>0){a.querySelector('i').style.width=minutes/14.4+'%';a.lastChild.textContent=Math.floor(minutes/60)+'时'+minutes%60+'分'}
   bars.append(a);s=plus(ymd,1)
  }
  map.textContent='正在查历…'
  let m=1
  function month(){
   if(seq!==token)return
   if(m===1)map.replaceChildren()
   const row=document.createElement('div');row.append(m+'月')
   for(let d=1;d<=new Date(year,m,0).getDate();d++){
    const ymd=Solar.fromYmd(year,m,d).toYmd(),l=lunar(ymd),v=choose.value
    const suit=l.getDayJi().includes(v)?'忌':l.getDayYi().includes(v)?'宜':'未列'
    const a=document.createElement('a');a.href='/huangli/?date='+ymd;a.textContent=d;a.dataset.suit=suit
    a.ariaLabel=a.title=ymd+' '+v+' '+suit;row.append(a)
   }
   map.append(row);if(++m<=12)setTimeout(month,8)
  }
  month()
 }
 panel.ontoggle=choose.onchange=refresh
 for(const k of ['city','lat','lon','yearPick'])$('#'+k)?.addEventListener('change',refresh)
 window.addEventListener('gx-day',refresh)
 if(annual)return
 const nav=document.createElement('nav')
 nav.className='gxDayNav';hero.before(nav)
 for(const [i,label] of ['昨日','今日','明日'].entries()){
  const btn=document.createElement('button');btn.textContent=label;btn.dataset.day=plus(today,i-1)
  btn.onclick=()=>{const input=$('.daybar input');input.value=btn.dataset.day;input.onchange({target:input})}
  nav.append(btn)
 }
 const tear=document.createElement('button')
 gxLabel(tear,'scroll','撕下一页');tear.onclick=()=>{
  if(date===max)return
  if(!document.documentElement.classList.contains('still')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   hero.animate([{transform:'perspective(700px) rotateX(-45deg)',opacity:.2},{transform:'none',opacity:1}],{duration:420})
  }
  hero.querySelector('[data-step="1"]').click()
 }
 nav.append(tear)
 const horizon=document.createElement('details')
 horizon.id='gxHorizon'
 horizon.innerHTML='<summary>未来七天 · 日照变化</summary><small>北京时间，按所选城市估算。日长变化与前一天比较。</small><div></div>'
 $('#ephem').after(horizon)
 function sunlight(){
  if(!horizon.open||!window.gxObservation)return
  const {name,lat,lon}=window.gxObservation,o=new Astro.Observer(lat,lon,0)
  const grid=horizon.querySelector('div')
  grid.replaceChildren()
  horizon.querySelector('summary').textContent=name+' · 七日日照'
  let previous
  for(let i=-1;i<7;i++){
   const s=plus(date,i)
   if(!valid(s))continue
   const start=new Date(s+'T00:00:00+08:00')
   const [up,down]=[1,-1].map(d=>Astro.SearchRiseSet('Sun',o,d,start,1)?.date)
   const minutes=down>up?Math.round((down-up)/60000):null
   if(i>=0){
    const row=document.createElement('a');row.href='/huangli/?date='+s+'#ephemeris'
    const diff=minutes&&previous?minutes-previous:null
    const time=t=>t?new Date(+t+28800000).toISOString().slice(11,16):'—'
    for(const val of [s.slice(5),time(up)+' – '+time(down),minutes?Math.floor(minutes/60)+'时'+minutes%60+'分':'跨日或无升落',diff===null?'—':(diff>0?'+':'')+diff+'分']){
     const span=document.createElement('span');span.textContent=val;row.append(span)
    }
    grid.append(row)
   }
   previous=minutes
  }
 }
 horizon.ontoggle=sunlight
 for(const k of ['city','lat','lon'])$('#'+k).addEventListener('change',sunlight)
 window.addEventListener('gx-day',sunlight)
 const week=choose.cloneNode(true);week.ariaLabel='一周事项'
 const hint=document.createElement('p')
 $('#seven h2').after(week,hint)
 function compare(){
  for(const b of nav.querySelectorAll('[data-day]'))b.setAttribute('aria-pressed',b.dataset.day===date)
  const hits=[]
  document.querySelectorAll('#seven .gxTile').forEach((card,i)=>{
   const s=plus(date,i),l=lunar(s)
   const yes=l.getDayYi().includes(week.value)&&!l.getDayJi().includes(week.value)
   card.classList.toggle('gxMatch',yes)
   if(yes)hits.push(s.slice(5))
  })
  hint.textContent='宜'+week.value+'　'+(hits.join('、')||'本周未列出')
 }
 compare();week.onchange=compare;window.addEventListener('gx-day',compare)
 const wide=document.createElement('button');gxLabel(wide,'landscape','下载桌面壁纸')
 $('#signSave').after(wide)
 wide.onclick=async()=>{
  if(!$('#signSave').hasAttribute('href'))await window.gxDrawPaper()
  const forDate=date,canvas=document.createElement('canvas')
  canvas.width=2560;canvas.height=1440
  const ctx=canvas.getContext('2d'),img=new Image()
  img.src='/art/term/'+((LunarUtil.JIE_QI.indexOf(lunar(forDate).getPrevJieQi(true).getName())+21)%24+1)+'.webp'
  ctx.fillStyle='#24574b';ctx.fillRect(0,0,2560,1440)
  try{await img.decode();const w=1440*img.width/img.height;ctx.drawImage(img,(2560-w)/2,0,w,1440)}catch{}
  if(date!==forDate)return
  ctx.fillStyle='#14262655';ctx.fillRect(0,0,2560,1440)
  ctx.drawImage($('#dayPrint'),1390,120,900,1200)
  canvas.toBlob(blob=>{if(!blob)return;const a=document.createElement('a');a.download='观象壁纸-'+forDate+'.jpg';a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)},'image/jpeg',.92)
 }
})()
