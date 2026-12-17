(()=>{
 const day=86400000,ymd=v=>new Date(v).toISOString().slice(0,10)
 const phase=at=>Astro.MoonPhase(new Date(at))
 if($('#lifeForm')){
  const data=JSON.parse($('#lifeData').textContent),birth=$('#lifeDate'),out=$('#profile'),download=$('#downloadLife')
  birth.max=today
  $('#lifeForm').oninput=()=>{download.hidden=true;out.replaceChildren()}
  $('#lifeForm').onsubmit=e=>{
   e.preventDefault()
   const s=birth.value,time=$('#lifeTime').value
   if(!valid(s)||s>today||Date.parse(s+'T'+time+'+08:00')>Date.now()){out.textContent='请填写已经过去的出生时间。';return}
   const [y,m,d]=s.split('-').map(Number),[h,n]=time.split(':').map(Number)
   const solar=Solar.fromYmdHms(y,m,d,h,n,0),l=solar.getLunar(),ec=l.getEightChar()
   ec.setSect(2)
   const gz=[ec.getYear(),ec.getMonth(),ec.getDay(),ec.getTime()],elements=gz.map(g=>'木木火火土土金金水水'['甲乙丙丁戊己庚辛壬癸'.indexOf(g[0])]+'水土木木土火火土金金土水'['子丑寅卯辰巳午未申酉戌亥'.indexOf(g[1])]).join('')
   const count=[...'木火土金水'].map(c=>c+(elements.split(c).length-1))
   const term=data.terms.find(r=>r.name===l.getPrevJieQi().getName()),flower=data.flowers[Math.abs(l.getMonth())-1]
   const angle=phase(s+'T'+time+':00+08:00'),age=(Date.parse(today)-Date.parse(s))/day
   const lunarNow=Solar.fromYmd(...today.split('-').map(Number)).getLunar()
   function next(isLunar){
    for(let year=isLunar?lunarNow.getYear():+today.slice(0,4);year<2105;year++){
     const mo=isLunar&&(LunarMonth.fromYm(year,l.getMonth())||LunarMonth.fromYm(year,Math.abs(l.getMonth())))
     const dt=isLunar?Lunar.fromYmd(year,mo.getMonth(),Math.min(l.getDay(),mo.getDayCount())).getSolar().toYmd():ymd(Date.UTC(year,m-1,Math.min(d,new Date(Date.UTC(year,m,0)).getUTCDate())))
     if(dt>=today)return dt+(dt===today?' · 今天':'')
    }
   }
   const rows=[
    ['公历出生',s+' '+time+'　星期'+solar.getWeekInChinese()+' · '+l.getTimeZhi()+'时'],
    ['农历出生',l.getYearInGanZhi()+'年 '+l.getMonthInChinese()+'月'+l.getDayInChinese()+' · 属'+l.getYearShengXiao()],
    ['节令物候',term.name+' · '+l.getWuHou()],['星座与月相',solar.getXingZuo()+'座 · '+['新月','蛾眉月','上弦','盈凸月','满月','亏凸月','下弦','残月'][Math.round(angle/45)%8]+' · 亮面约 '+Math.round(50*(1-Math.cos(angle*Math.PI/180)))+'%'],
    ['四柱八字',gz.join('　')],['明字五行',count.join('　')],['月令生日花',flower[0]+' · '+flower[1]],['节令配色',term.color+' #'+term.hex],
    ['已过日数',age+' 天 · 按北京时间日期差'],['万日纪念',ymd(Date.parse(s)+10000*day)+' · 出生满万天'],['下次公历生日',next(false)],['下次农历生日',next(true)],[term.poet,term.verse]]
   out.innerHTML='<div class="gxTiles">'+rows.map(([a,b],i)=>'<div class="gxTile"><small>'+a+'</small><b>'+(i===7?'<i class="cloth" style="background:#'+term.hex+'"></i> ':'')+b+'</b></div>').join('')+'</div>'
   download.hidden=false
   download.onclick=()=>{
    const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=2100
    const c=canvas.getContext('2d');c.fillStyle='#faf4e6';c.fillRect(0,0,1080,2100);c.strokeStyle='#bda979';c.strokeRect(38,38,1004,2024)
    c.fillStyle='#'+term.hex;c.beginPath();c.arc(863,172,84,0,2*Math.PI);c.fill()
    c.fillStyle='#1c483e';c.font='64px serif';c.fillText('观象 · 人生一览',110,175)
    rows.forEach(([a,b],i)=>{c.fillStyle='#9c412d';c.font='31px serif';c.fillText(a,110,310+i*128);c.fillStyle='#203d37';c.font='43px serif';c.fillText(b,110,374+i*128,880)})
    c.font='26px serif';c.fillText('gx.dosbat.com　·　'+today+'　·　民俗文化参考',110,2010)
    const a=document.createElement('a');a.href=canvas.toDataURL();a.download='观象人生一览.png';a.click()
   }
  }
 }else{
  const rail=$('#yearScroll'),months=[...rail.children],tabs=[...$('#monthLinks').children],pick=$('#scrollYear')
  let index=+today.slice(5,7)-1
  if(/^#t([1-9]|1\d|2[0-4])$/.test(location.hash))index=months.indexOf($(location.hash).closest('.monthLeaf'))
  function mark(i){
   index=i;tabs.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
   $('#leftMonth').disabled=i===0;$('#rightMonth').disabled=i===11
  }
  function move(i){mark(i);rail.scrollLeft=months[i].offsetLeft-months[0].offsetLeft}
  tabs.forEach((b,i)=>b.onclick=()=>move(i))
  $('#leftMonth').onclick=()=>move(Math.max(index-1,0));$('#rightMonth').onclick=()=>move(Math.min(index+1,11))
  rail.onscroll=()=>mark(Math.min(11,Math.round(rail.scrollLeft/(months[1].offsetLeft-months[0].offsetLeft))))
  function draw(){
   if(!pick.value||!pick.checkValidity())return
   const y=+pick.value,table=Solar.fromYmd(y,6,1).getLunar().getJieQiTable()
   const dates=Object.values(table).filter(v=>v.getYear()===y)
   rail.querySelectorAll('time').forEach((t,i)=>t.textContent=dates[i].toYmdHms().slice(5,16))
   months.forEach((box,i)=>{
    const days=[],events=[]
    for(let d=1;d<=new Date(y,i+1,0).getDate();d++){
     const solar=Solar.fromYmd(y,i+1,d),l=solar.getLunar(),s=solar.toYmd(),fest=l.getFestivals().concat(solar.getFestivals())
     if(fest.length)events.push(d+'日 '+fest.join('、'))
     const a=phase(s+'T12:00:00+08:00')
     days.push('<a href="/huangli/?date='+s+'" title="'+s+' · 亮面约 '+Math.round(50*(1-Math.cos(a*Math.PI/180)))+'%">'+moonIcon(a/360*29.53+1)+d+'</a>')
    }
    box.querySelector('.monthSky').innerHTML='<div>'+days.join('')+'</div><small>'+(events.join(' · ')||'本月可循节气读物候')+'</small>'
   })
   move(index)
  }
  pick.value=today.slice(0,4);pick.onchange=draw;draw()
  window.addEventListener('hashchange',()=>{
   if(/^#t([1-9]|1\d|2[0-4])$/.test(location.hash))move(months.indexOf($(location.hash).closest('.monthLeaf')))
  })
  window.addEventListener('resize',()=>move(index))
 }
})()
