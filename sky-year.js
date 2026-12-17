(()=>{
 const A=window.Astro,sel=document.querySelector('#skyYear'),day=86400000
 const label=t=>new Date(+t+28800000).toISOString().slice(0,16).replace('T',' ')
 const names={total:'全食',annular:'环食',partial:'偏食',penumbral:'半影食',hybrid:'全环食'}
 function render(){
  const y=Number(sel.value),start=new Date(Date.UTC(y,0,1)-28800000),end=Date.UTC(y+1,0,1)-28800000,rows=[]
  for(const [type,title] of [['GlobalSolar','日'],['Lunar','月']]){
   for(let r=A['Search'+type+'Eclipse'](start);+r.peak.date<end;r=A['Next'+type+'Eclipse'](r.peak)){
    if(r.peak.date>=start)rows.push([label(r.peak.date),title+(names[r.kind]||r.kind)])
   }
  }
  for(const [body,title] of [['Venus','金星'],['Mercury','水星']]){
   let t=start
   for(let i=0;i<10;i++){
    const r=A.SearchMaxElongation(body,t)
    if(+r.time.date>=end)break
    rows.push([label(r.time.date),title+(r.visibility==='morning'?'西大距 · 晨':'东大距 · 昏')+' '+r.elongation.toFixed(1)+'°'])
    t=new Date(+r.time.date+day*3)
   }
  }
  document.querySelector('#skyEvents').innerHTML=rows.sort().map(([s,e])=>'<p><a href="/huangli/?date='+s.slice(0,10)+'">'+s+'</a>　'+e+'</p>').join('')
  document.querySelector('#polar').innerHTML=[5,11].map(m=>{
   const d=new Date(Date.UTC(y,m,21))
   return '<p>'+(m+1)+' 月 21 日　'+[80,-80].map(lat=>{
    const o=new A.Observer(lat,0,0),noon=new Date(+d+day/2),v=A.Equator('Sun',noon,o,true,true)
    const up=A.Horizon(noon,o,v.ra,v.dec).altitude>0
    const crossing=[1,-1].some(dir=>A.SearchRiseSet('Sun',o,dir,d,1))
    return (lat>0?'北':'南')+'纬 '+(crossing?'有升落':up?'极昼':'极夜')
   }).join(' · ')+'</p>'
  }).join('')
 }
 sel.value=new Date().getFullYear();sel.onchange=render;render()
})()
