(()=>{
 const day=86400000
 const plus=(s,i)=>new Date(Date.parse(s)+day*i).toISOString().slice(0,10)
 const lunar=s=>Solar.fromYmdHms(...s.split('-').map(Number),12,0,0).getLunar()
 const week='日一二三四五六'
 function tile(s){
  const l=lunar(s)
  return '<a class="gxTile" href="/huangli/?date='+s+'"><b>'+s+'　周'+week[l.getSolar().getWeek()]+'</b><small>'+l.getMonthInChinese()+'月'+l.getDayInChinese()+' · '+l.getDayInGanZhi()+'日 · 冲'+l.getDayChongShengXiao()+'</small><span class="good">宜　'+l.getDayYi().join('、')+'</span><span class="avoid">忌　'+l.getDayJi().join('、')+'</span></a>'
 }
 if($('#annual')){
  const box=document.createElement('details')
  box.id='phaseBook';box.className='gxSection'
  box.innerHTML='<summary>全年月相 · 朔、上弦、望、下弦</summary><div class="gxTiles"></div><small>主要月相时刻按北京时间估算。点击日期查看当日月相与日月升落。</small>'
  $('#annual').before(box)
  function phases(){
   const y=+$('#yearPick').value
   if(!box.open||y<1901||y>2099||!Number.isInteger(y))return
   const rows=Array.from({length:12},()=>[])
   for(const [i,name] of ['朔','上弦','望','下弦'].entries()){
    let start=new Date(Date.UTC(y,0,1,-8))
    for(let n=0;n<14;n++){
     const when=Astro.SearchMoonPhase(i*90,start,35).date
     const stamp=new Date(+when+28800000).toISOString()
     if(+stamp.slice(0,4)!==y)break
     rows[+stamp.slice(5,7)-1].push([stamp,name])
     start=new Date(+when+day*20)
    }
   }
   box.querySelector('.gxTiles').innerHTML=rows.map((r,i)=>'<div class="gxTile"><b>'+ (i+1)+' 月</b>'+r.sort().map(([t,name])=>'<a href="/huangli/?date='+t.slice(0,10)+'">'+t.slice(8,10)+' 日　'+name+'　'+t.slice(11,16)+'</a>').join('')+'</div>').join('')
  }
  box.ontoggle=phases;$('#yearPick').addEventListener('change',phases)
 }
 if($('#activity')){
  const initial=date.slice(0,7)+'-01'
  const options=$('#activity').innerHTML
  $('#perpetual').insertAdjacentHTML('afterend','<section id="choose" class="gxSection"><h2>组合择日</h2><form class="gxTiles"><label>起始日期<input required id="planStart" type="date" min="'+min+'" max="'+max+'"></label><label>结束日期<input required id="planEnd" type="date" min="'+min+'" max="'+max+'"></label><label>事项<select id="planTask">'+options+'</select></label><label>同时宜<select id="planAlso">'+options.replace("全部日期","不限")+'</select></label><label>星期<select id="planWeek"><option>不限</option><option>周六、周日</option><option>周一至周五</option></select></label><label>避开相冲生肖<select id="planAvoid"><option value="">不限</option>'+[...'鼠牛虎兔龙蛇马羊猴鸡狗猪'].map(n=>'<option>'+n+'</option>').join('')+'</select></label><button class="cta">筛选日期</button></form><small>一次可查 366 天。所选事项均须在宜中且不在忌中，结果仅供民俗参考。</small><p role="status"></p><div id="planHits" class="gxTiles"></div></section>')
  $('#planStart').value=initial;$('#planEnd').value=plus(initial,29)>max?max:plus(initial,29)
  $('#planTask').value=new URLSearchParams(location.search).get('yi')||'嫁娶'
  if($('#planTask').selectedIndex<0)$('#planTask').selectedIndex=0
  $('#activity').addEventListener('change',()=>$('#planTask').value=$('#activity').value)
  $('#choose form').onsubmit=async e=>{
   e.preventDefault()
   const start=$('#planStart').value,end=$('#planEnd').value,span=(Date.parse(end)-Date.parse(start))/day
   const task=[$('#planTask').value,$('#planAlso').value].filter(Boolean),mode=$('#planWeek').selectedIndex,avoid=$('#planAvoid').value
   const msg=$('#choose p'),hits=$('#planHits'),button=e.target.querySelector('button')
   hits.replaceChildren()
   if(!valid(start)||!valid(end)||span<0||span>365){msg.textContent='请检查日期顺序和范围，最多 366 天。';return}
   button.disabled=true;msg.textContent='正在查历…'
   let results=[]
   try{
    for(let i=0;i<=span;i++){
     if(i%24===0)await new Promise(r=>setTimeout(r,0))
     const s=plus(start,i),weekend=[0,6].includes(new Date(s).getUTCDay())
     if(mode===1&&!weekend||mode===2&&weekend)continue
     const l=lunar(s)
     if(l.getDayChongShengXiao()===avoid||!task.every(t=>l.getDayYi().includes(t)&&!l.getDayJi().includes(t)))continue
     results.push(tile(s))
    }
    hits.innerHTML=results.join('');msg.textContent='符合条件 '+results.length+' 天'
   }finally{button.disabled=false}
  }
 }
 if(!$('#dateDesk'))return
 $('#dateDesk .dateActions').insertAdjacentHTML('beforeend','<a href="#seven">七日对照</a><a href="/calendar/#choose">组合择日</a><a href="/year/">全年节日与月相</a>')
 $('#everyday').insertAdjacentHTML('beforebegin','<section id="seven" class="gxSection"><h2>七日宜忌</h2><small>从所选日期起，点击查看完整历注。仅供民俗参考。</small><div class="gxTiles"></div></section>')
 $('#diff').insertAdjacentHTML('afterend','<div id="comparison" class="gxTiles"></div>')
 function compare(){
  const pair=[$('#fromDay').value,$('#toDay').value]
  $('#comparison').innerHTML=pair.every(valid)?pair.map(tile).join(''):'可对照 1901 至 2099 年的历注。'
 }
 new MutationObserver(compare).observe($('#diff'),{childList:true})
 $('#timeMeter').insertAdjacentHTML('afterend','<div id="dialBox"><svg id="gxClock" viewBox="-110 -110 220 220" aria-label="北京时间十二时辰"><circle r="103" fill="none" stroke="var(--rule)"/><circle r="69" fill="none" stroke="var(--rule)"/><line id="gxNeedle" y2="-66" stroke="var(--red)" stroke-width="2"/><circle r="4" fill="var(--red)"/></svg><div><b id="clockName"></b><p id="clockHour"></p><small>北京时间 · 点选地支查看所选日期的时辰宜忌</small><p id="gxHou"></p><progress id="houMeter" max="100"></progress></div></div>')
 const names='子丑寅卯辰巳午未申酉戌亥'
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6
  $('#gxClock').insertAdjacentHTML('beforeend','<g transform="translate('+85*Math.sin(a)+' '+(-85*Math.cos(a))+')" role="button" aria-label="'+names[i]+'时" tabindex="0"><circle r="15"/><text text-anchor="middle" y="5">'+names[i]+'</text></g>')
  const g=$('#gxClock').lastElementChild
  g.onclick=()=>$('#timeRail [data-slot="'+i+'"]').click()
  g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();g.onclick()}}
 }
 function tick(){
  const n=new Date(Date.now()+28800000),h=n.getUTCHours(),i=Math.floor((h+1)/2)%12
  $('#gxNeedle').setAttribute('transform','rotate('+15*(h+n.getUTCMinutes()/60+n.getUTCSeconds()/3600)+')')
  $('#clockName').textContent='此刻 · '+names[i]+'时'
  $('#clockHour').textContent=n.toISOString().slice(11,19)
  Array.from($('#gxClock').querySelectorAll('g')).forEach((g,k)=>g.classList.toggle('current',k===i))
 }
 function hou(){
  const stamp=date===today?new Date(Date.now()+28800000):new Date(date+'T12:00Z')
  const l=Solar.fromYmdHms(...date.split('-').map(Number),stamp.getUTCHours(),stamp.getUTCMinutes(),stamp.getUTCSeconds()).getLunar()
  const ms=q=>Date.parse(q.getSolar().toYmdHms().replace(' ','T')+'Z')
  const start=ms(l.getPrevJieQi()),end=ms(l.getNextJieQi())
  const index=Math.min(2,Math.floor((stamp-start)/(5*day)))
  const begin=start+index*5*day,progress=Math.max(0,Math.min(100,100*(stamp-begin)/((index===2?end:begin+5*day)-begin)))
  $('#gxHou').textContent=l.getPrevJieQi().getName()+' · '+['初候','二候','三候'][index]+' '+l.getWuHou()+'　'+progress.toFixed(1)+'%'
  $('#houMeter').value=progress;$('#houMeter').title='自交节起每五日一候，末候到下次交节。非今日取正午。'
 }
 function draw(){
  $('#seven .gxTiles').innerHTML=Array.from({length:7},(_,i)=>plus(date,i)).filter(valid).map(tile).join('')
  const k='甲乙丙丁戊己庚辛壬癸'.indexOf(lunar(date).getDayGan())>>1
  const p=$('#lifeToday p')
  if(p)for(const c of [['#426e5a','#d6ecf0'],['#ad4031','#f6efda'],['#985c40','#edcc86'],['#aeb3b8','#fffdf3'],['#233849','#6cb9cc']][k]){
   const dot=document.createElement('i');dot.className='cloth';dot.style.background=c;p.append(dot)
  }
  compare();hou()
 }
 draw();tick();setInterval(tick,1000);setInterval(hou,60000);window.addEventListener('gx-day',draw)
})()
