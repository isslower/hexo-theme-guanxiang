(()=>{
 const A=Astro,day=86400000
 const local=t=>new Date(+t+28800000).toISOString()
 
 function folk(l){
  const arr=[l.getFu()?.toString(),l.getShuJiu()?.toString(),...l.getFestivals(),...l.getSolar().getFestivals()]
  if(l.getDayGan()==='戊')for(const term of ['立春','立秋']){
   const delta=l.getSolar().subtract(l.getJieQiTable()[term])
   if(delta>40&&delta<=50)arr.push(term[1]+'社')
  }
  return arr.filter(Boolean).join(' · ')
 }
 if($('#annual')){
  const pick=$('#yearPick')
  pick.value=date.slice(0,4)
  function year(){
   const y=+pick.value
   if(!pick.checkValidity()||!y)return
   let t=new Date(Date.UTC(y,0,1,-8)),moons={}
   for(let i=0;i<14;i++){
    const full=A.SearchMoonPhase(180,t,35).date,stamp=local(full)
    if(+stamp.slice(0,4)!==y)break
    moons[stamp.slice(0,10)]=stamp.slice(11,16)
    t=new Date(+full+24*day)
   }
   let html='<h2>满月时刻</h2><div class="volumes">'+Object.entries(moons).map(([k,v])=>'<a href="/huangli/?date='+k+'">'+k.slice(5)+' '+v+'</a>').join('')+'</div><div class="months">'
   for(let m=1;m<=12;m++){
    html+='<section><h2>'+m+' 月</h2><div class="week">'+[...'日一二三四五六'].map(s=>'<small>'+s+'</small>').join('')
    let list=[]
    for(let d=1;d<=new Date(y,m,0).getDate();d++){
     const s=Solar.fromYmd(y,m,d),l=s.getLunar(),k=s.toYmd(),fest=folk(l),term=l.getJieQi(),holiday=HolidayUtil.getHoliday(k)
     if(d===1)html+='<span></span>'.repeat(s.getWeek())
     if(term||fest&&!/九第|伏第/.test(fest))list.push(d+'日 '+[term,fest].filter(Boolean).join(' '))
     html+='<a class="'+(moons[k]?'fullMoon':'')+'" href="/huangli/?date='+k+'">'+d+(holiday?(holiday.isWork()?'班':'休'):term?'·':'')+'</a>'
    }
    html+='</div><small>'+list.join('　')+'</small></section>'
   }
   $('#annual').innerHTML=html+'</div>'
  }
  pick.onchange=year;year();return
 }
 const cities=[['北京',39.904,116.407],['上海',31.23,121.47],['广州',23.13,113.27],['深圳',22.54,114.06],['杭州',30.27,120.15],['成都',30.57,104.07],['西安',34.34,108.94],['香港',22.32,114.17],['乌鲁木齐',43.83,87.62],['南京',32.06,118.8],['天津',39.12,117.2],['重庆',29.56,106.55],['武汉',30.59,114.31],['长沙',28.23,112.94],['福州',26.08,119.3],['厦门',24.48,118.09],['济南',36.65,117.12],['青岛',36.07,120.38],['郑州',34.75,113.62],['合肥',31.82,117.23],['太原',37.87,112.55],['昆明',25.04,102.71],['贵阳',26.65,106.63],['南宁',22.82,108.37],['南昌',28.68,115.86],['兰州',36.06,103.83],['西宁',36.62,101.78],['银川',38.49,106.23],['呼和浩特',40.84,111.75],['石家庄',38.04,114.51],['沈阳',41.8,123.43],['长春',43.82,125.32],['哈尔滨',45.8,126.54],['大连',38.91,121.61],['拉萨',29.65,91.12],['海口',20.04,110.34],['三亚',18.25,109.51],['澳门',22.2,113.54],['台北',25.04,121.56],['宁波',29.87,121.55],['自定经纬度',0,0]]
 $('#city').innerHTML=cities.map(([name],i)=>'<option value="'+i+'">'+name+'</option>').join('')
 try{
  const stored=JSON.parse(localStorage.getItem('gx.city'))
  if(stored){
   const i=cities.findIndex(c=>c[0]===stored.name)
   if(i>=0)$('#city').value=i
   if(stored.custom){$('#lat').value=stored.lat;$('#lon').value=stored.lon}
  }
 }catch{}
 function draw(){
  const custom=+$('#city').value===cities.length-1
  $('#coords').hidden=!custom
  const [,lat,lon]=custom?['',+$('#lat').value,+$('#lon').value]:cities[+$('#city').value]
  if(custom&&['#lat','#lon'].some(id=>!$(id).checkValidity())){$('#ephem').textContent='请核对经纬度';return}
  window.gxObservation={name:cities[+$('#city').value][0],lat,lon,custom}
  try{localStorage.setItem('gx.city',JSON.stringify({name:cities[+$('#city').value][0],lat,lon,custom}))}catch{}
  const observer=new A.Observer(lat,lon,0),start=new Date(date+'T00:00:00+08:00')
  const times=['Sun','Moon'].flatMap(body=>[1,-1].map(dir=>A.SearchRiseSet(body,observer,dir,start,1)?.date))
  if(date===new Date(Date.now()+28800000).toISOString().slice(0,10))try{
   if(times[0]&&times[1])localStorage.setItem('gx.sun',JSON.stringify([date,...times.slice(0,2).map(v=>local(v).slice(11,16))]))
   else localStorage.removeItem('gx.sun')
   syncTheme()
  }catch{}
  const dur=Math.round((times[1]-times[0])/60000),fmt=t=>!Number.isFinite(t)||t<0?'跨日或无升落':Math.floor(t/60)+'时'+t%60+'分'
  const now=date===local(Date.now()).slice(0,10)?Date.now():+start+day/2
  const l=Solar.fromYmdHms(...date.split('-').map(Number),...local(now).slice(11,19).split(':').map(Number)).getLunar()
  const prev=l.getPrevJieQi(),next=l.getNextJieQi(),stamp=q=>q.getSolar().toYmdHms(),ms=q=>Date.parse(stamp(q).replace(' ','T')+'+08:00')
  const percent=100*(now-ms(prev))/(ms(next)-ms(prev)),f=l.getFoto(),tao=l.getTao()
  const phase=A.MoonPhase(new Date(now))
  $('#ephem').innerHTML='<div class="gxCells" style="--cols:3">'+times.map((v,i)=>'<div>'+['日出','日落','月升','月落'][i]+'<br>'+(v?local(v).slice(11,16):'当日无')+'</div>').join('')+'<div>昼长<br>'+fmt(dur)+'</div><div>夜长<br>'+fmt(1440-dur)+'</div></div><small>北京时间 · 城市中心的地平线估算，未计地形遮挡。由 Astronomy Engine 计算。</small><p>'+prev.getName()+' '+stamp(prev)+' 至 '+next.getName()+' '+stamp(next)+'</p><progress max="100" value="'+percent+'"></progress> '+percent.toFixed(1)+'% · '+l.getWuHou()+'<p>岁时　'+(folk(l)||'平日')+'</p><p>佛历　'+[...fasts(f),...f.getFestivals().map(v=>v.toString()),...f.getOtherFestivals()].join(' · ').replace(/^$/,'平日')+'</p><p>道历　'+(tao.getFestivals().map(v=>v.toString()).join(' · ')||'平日')+'</p>'
  $('#lunaRange').value=phase
  moon()
 }
 function moon(){
  const a=+$('#lunaRange').value,rad=a*Math.PI/180,c=Math.cos(rad),curve=39*Math.abs(c)
  $('#lunaPreview').innerHTML='<svg width="80" height="80" viewBox="0 0 80 80"><circle cx="40" cy="40" r="39" fill="#1d3141"/><path fill="#ebcd8f" d="M40 1A39 39 0 0 '+(a<180?1:0)+' 40 79A'+curve+' 39 0 0 '+((c<0)===(a<180)?1:0)+' 40 1"/></svg> 照明比例约 '+Math.round(50*(1-c))+'%'
 }
 let timer
 $('#lunaPlay').onclick=()=>{if(timer){clearInterval(timer);timer=null}else timer=setInterval(()=>{$('#lunaRange').value=(+$('#lunaRange').value+2)%360;moon()},70);$('#lunaPlay').textContent=timer?'暂停':'播放月相'}
 $('#lunaRange').oninput=moon
 $('#lat').onchange=$('#lon').onchange=$('#city').onchange=draw
 function tick(){
  const t=new Date(Date.now()+28800000),h=t.getUTCHours(),i=Math.floor((h+1)/2),left=(2*i+1-h)*3600-t.getUTCMinutes()*60-t.getUTCSeconds()
  document.querySelectorAll('[data-hour]').forEach(b=>b.classList.toggle('realHour',+b.dataset.hour===i&&date===t.toISOString().slice(0,10)))
  $('#clockNow').textContent='此刻 · '+'子丑寅卯辰巳午未申酉戌亥'[i%12]+'时　距下一时辰 '+new Date(left*1000).toISOString().slice(11,19)
 }
 window.addEventListener('gx-day',()=>{draw();tick()})
 draw();tick();setInterval(tick,1000);setInterval(()=>{if(!timer&&date===local(Date.now()).slice(0,10))draw()},60000)
})()
