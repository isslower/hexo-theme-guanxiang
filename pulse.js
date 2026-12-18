(()=>{
 const root=document.documentElement,all=s=>[...document.querySelectorAll(s)],path=location.pathname
 const btn=document.createElement('button')
 btn.id='backTop';gxIcon(btn,'up');btn.ariaLabel='回到顶部';btn.hidden=true;btn.onclick=()=>window.scrollTo(0,0);document.body.append(btn)
 const progress=document.createElement('div');progress.id='readLine';document.body.append(progress)
 const scroll=()=>{btn.hidden=scrollY<innerHeight;progress.style.width=Math.min(100,scrollY/Math.max(1,root.scrollHeight-innerHeight)*100)+'%'}
 window.addEventListener('scroll',scroll,{passive:true});scroll()
 if($('#facets')){
  const items=all('.hallList [data-topic]'),buttons=all('#facets button')
  let active=0,shown=[]
  function filter(){
   const term=$('#hallQuery').value.trim().toLowerCase()
   buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===active))
   shown=items.filter(a=>{
    a.hidden=!!((active&&a.dataset.topic!==buttons[active].textContent)||!(a.textContent+a.dataset.keywords).toLowerCase().includes(term))
    return !a.hidden
   })
   $('#hallCount').textContent=shown.length?'共 '+shown.length+' 篇':'未找到，试试其他词或选择全部'
   $('#hallPick').disabled=!shown.length
  }
  buttons.forEach((b,i)=>b.onclick=()=>{active=i;filter()})
  $('#hallQuery').oninput=filter
  $('#hallPick').onclick=()=>shown[Math.floor(Math.random()*shown.length)]?.click()
  filter()
 }
 if($('#atlas')&&$('#oracle')){
  const tabs=$('.tarotTabs')
  const atlasView=document.createElement('div');atlasView.className='atlasView'
  const atlasTitle=$('#atlas').parentElement
  atlasTitle.before(atlasView)
  for(const el of [atlasTitle,$('.filters'),$('#artMode'),$('.gallery')])if(el)atlasView.append(el)
  const choose=flag=>{
    atlasView.hidden=!flag
    root.classList.toggle('showAtlas',flag)
    tabs.children[0].setAttribute('aria-pressed',String(!flag));tabs.children[1].setAttribute('aria-pressed',String(flag))
  }
  tabs.children[0].onclick=()=>{history.replaceState(null,'',location.pathname);choose(false)};tabs.children[1].onclick=()=>choose(true)
  if(location.hash==='#atlas')choose(true)
  window.addEventListener('hashchange',()=>choose(location.hash==='#atlas'))
  document.querySelectorAll('a[href="#atlas"]').forEach(a=>a.addEventListener('click',()=>choose(true)))
 }
 if($('#starDate')){
  const n=document.createElement('div');n.className='dateActions'
  n.innerHTML='<a href="#starDate">查值宿</a><a href="#signGrid">十二星座</a><a href="#atlasSky">二十八宿</a><a href="/gallery/sky/">神兽画卷</a>'
  $('.zodiac').id='signGrid';$('#starDate').closest('.gxControls').before(n)
  const stars=all('.starAtlas section')
  const group=document.createElement('div');group.className='dateActions'
  for(const [i,title] of ['东方苍龙','北方玄武','西方白虎','南方朱雀'].entries()){
    const b=document.createElement('button');b.textContent=title
    b.onclick=()=>{stars.forEach((s,j)=>s.hidden=Math.floor(j/7)!==i);[...group.children].forEach(t=>t.setAttribute('aria-pressed',String(t===b)))}
    group.append(b)
  }
  $('.starAtlas').before(group)
  const show=()=>{const id=decodeURIComponent(location.hash.slice(1)),i=stars.findIndex(e=>e.id===id);group.children[i<0?0:Math.floor(i/7)].click();if(i>=0)stars[i].scrollIntoView()}
  show();window.addEventListener('hashchange',show)
 }
 if(!$('#daily'))return
 const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
 const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
 const day=86400000,ymd=t=>new Date(t).toISOString().slice(0,10),pad=n=>String(n).padStart(2,'0')
 const lunar=s=>Solar.fromYmdHms(...s.split('-').map(Number),12,0,0).getLunar()
 const names='子丑寅卯辰巳午未申酉戌亥'
 const clock=()=>new Date(Date.now()+28800000)
 const period=()=>Math.floor((clock().getUTCHours()+1)/2)%12
 if($('#nowStrip')){
  const home=()=>{
   const l=lunar(date)
   $('#nowStrip').innerHTML='<a href="/huangli/?date='+date+'">'+(date===today?'此刻 · '+names[period()]+'时':l.getDayInGanZhi()+'日')+'</a><a href="/jieqi/">'+l.getPrevJieQi(true).getName()+' · '+l.getWuHou()+' · '+l.getYueXiang()+'</a><a href="/huangli/?date='+date+'#signDay">保存日签 ›</a>'
   if(window.Astro){
    let city={name:'北京',lat:39.904,lon:116.407}
    try{
     const saved=JSON.parse(localStorage.getItem('gx.city'))
     if(saved&&Number.isFinite(saved.lat)&&Number.isFinite(saved.lon)&&Math.abs(saved.lat)<=90&&Math.abs(saved.lon)<=180)city=saved
    }catch{}
    const o=new Astro.Observer(city.lat,city.lon,0),start=new Date(date+'T00:00:00+08:00')
    const times=[1,-1].map(d=>{
     const t=Astro.SearchRiseSet('Sun',o,d,start,1)?.date
     return t?new Date(+t+28800000).toISOString().slice(11,16):'—'
    })
    if(date===today&&times.every(t=>t!=='—'))try{localStorage.setItem('gx.sun',JSON.stringify([date,...times]));syncTheme()}catch{}
    const sun=document.createElement('a')
    sun.href='/huangli/?date='+date+'#ephemeris';sun.textContent=city.name+' · 日出 '+times[0]+'　日落 '+times[1]
    $('#nowStrip').append(sun)
   }
   document.querySelectorAll('.quick a').forEach(a=>{if(['huangli','calendar'].includes(a.pathname.split('/')[1]))a.search='?date='+date})
  }
  const loadSun=()=>{
   if(window.Astro)return
   const script=document.createElement('script')
   script.src='/astro.js';script.onload=home;document.head.append(script)
  }
  if(document.readyState==='complete')loadSun()
  else window.addEventListener('load',loadSun,{once:true})
  window.addEventListener('storage',e=>{if(e.key==='gx.city')home()})
  window.addEventListener('pageshow',e=>{if(e.persisted)home()})
  home();setInterval(home,60000);window.addEventListener('gx-day',home);return
 }
 if(!$('#dateDesk'))return
 const desk=$('#dateDesk'),hero=$('#daily'),ep=$('.ephemeris')
 const links=$('main>.paths');if(links)$('#dates h2').after(links)
 ep.id='ephemeris';hero.after(desk);desk.after(ep);ep.after($('#detail'))
 const dock=document.createElement('select')
 dock.ariaLabel='黄历章节';desk.querySelector('.dateActions').append(dock)
 const simple=on=>{root.classList.toggle('simpleDay',on);$('#simpleDay').textContent=on?'专业版':'简洁版';$('#simpleDay').setAttribute('aria-pressed',String(on));dock.hidden=on}
 const deep=()=>/^#(ephemeris|detail|part-|timeRail)/.test(location.hash)
 simple(!deep()&&read('gx.brief')===true)
 window.addEventListener('hashchange',()=>{if(deep()){simple(false);document.getElementById(location.hash.slice(1))?.scrollIntoView()}})
 $('#simpleDay').onclick=()=>{const next=!root.classList.contains('simpleDay');simple(next);write('gx.brief',next)}
 const titles={'吉神':'传统历书列出的当日吉神名目。','凶神':'历书中提醒趋避的神煞名目。','财神':'传统历书中与财帛相关的象征方位。','喜神':'民俗中迎喜所取的象征方位。','福神':'传统祈福时所取的方位。','三合':'十二地支按相隔四位组成的四组三支关系。','六合':'地支两两相合的六组配对。','三煞':'按地支三合局推得的民俗方位。','建除':'按月建轮排建、除、满、平等十二日序。','胎神':'旧俗中的方位符号，不作健康判断。','值神':'历书为日期或时辰轮排的神名。','冲煞':'地支相隔六位称冲，煞指民俗方位。','彭祖':'以天干地支排列的民间禁忌歌诀。','纳音':'六十甲子两两配合，共三十组传统称谓。','九星':'按洛书次序轮转的传统九星。'}
 const mount=()=>{
  dock.innerHTML='<option value="">跳转章节</option>'
  all('#detail .folio').forEach((s,i)=>{
   s.id='part-'+i;dock.add(new Option(s.querySelector('h2').textContent,s.id))
  })
  dock.onchange=()=>{document.getElementById(dock.value)?.scrollIntoView();dock.selectedIndex=0}
  all('#detail dt,#detail .folio b').forEach(b=>{
   const k=Object.keys(titles).find(t=>b.textContent.includes(t))
   if(k&&!b.closest('button')){const hint=document.createElement('button');hint.textContent=' ？';hint.ariaLabel='解释'+k;hint.onclick=()=>{let msg=b.parentElement.querySelector('.explain');if(msg){msg.remove();return}msg=document.createElement('small');msg.className='explain';msg.textContent=titles[k];b.after(msg)};b.append(hint)}
  })
  const l=lunar(date)
  const conflict=document.createElement('small');conflict.className='briefConflict';conflict.textContent='冲'+l.getDayChongShengXiao()+' · 煞'+l.getDaySha()
  hero.querySelector('.cta').before(conflict)
  hero.querySelector('.cta').onclick=()=>{simple(false);write('gx.brief',false)}
 }
 let qi,expires=0,lastDate
 function tick(){
  const now=clock(),h=period(),cur=date===ymd(+now)
  if(lastDate!==date||+now>=expires){
   lastDate=date
   const l=cur?Solar.fromYmdHms(...date.split('-').map(Number),now.getUTCHours(),now.getUTCMinutes(),now.getUTCSeconds()).getLunar():lunar(date)
   qi=l.getNextJieQi()
   expires=cur?Date.parse(qi.getSolar().toYmdHms().replace(' ','T')+'Z'):Infinity
  }
  const stamp=qi.getSolar().toYmdHms(),s=Math.floor((Date.parse(stamp.replace(' ','T')+'Z')-(cur?+now:Date.parse(date)+day/2))/1000)
  $('#nextInstant').textContent=(cur?'距':'以当日正午计，距')+qi.getName()+' '+Math.floor(s/86400)+'天 '+[Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].map(pad).join(':')+'　'+stamp
  const key=date+h
  if($('#timeRail').dataset.key!==key){
   $('#timeRail').dataset.key=key
   $('#timeRail').innerHTML=[...names].map((n,i)=>'<button data-slot="'+i+'" class="'+(cur&&i===h?'now':'')+'">'+n+'</button>').join('')
   all('[data-slot]').forEach(b=>b.onclick=()=>{simple(false);const i=+b.dataset.slot;const target=$('[data-hour="'+(cur&&i===0&&now.getUTCHours()===23?12:i)+'"]');target.click();target.scrollIntoView({block:'center'})})
  }
  $('#timeMeter').textContent=cur?'当前 '+names[h]+'时　下一时辰 '+names[(h+1)%12]+'时':'点选时辰查看宜忌'
 }
 const from=$('#fromDay'),to=$('#toDay'),offset=$('#addDays')
 const diff=()=>{const n=(Date.parse(to.value)-Date.parse(from.value))/day;$('#diff').textContent=Number.isFinite(n)?'相差 '+Math.abs(n)+' 天 · 含首尾 '+(Math.abs(n)+1)+' 天':'请填写两个有效日期'}
 const plus=()=>{if(!from.value||!offset.value||!offset.checkValidity())return;to.value=ymd(Date.parse(from.value)+day*Number(offset.value));diff()}
 from.onchange=to.onchange=()=>{if(from.value&&to.value)offset.value=(Date.parse(to.value)-Date.parse(from.value))/day;diff()}
 offset.oninput=plus
 const solarAnn=(s,y)=>{const [,m,d]=s.split('-').map(Number);return ymd(Date.UTC(y,m-1,Math.min(d,new Date(Date.UTC(y,m,0)).getUTCDate())))}
 all('[data-plus]').forEach(b=>b.onclick=()=>{
  if(b.dataset.plus==='today')from.value=today
  if(b.dataset.plus==='year'&&from.value){to.value=solarAnn(from.value,+from.value.slice(0,4)+1);to.onchange();return}
  if(b.dataset.plus==='100')offset.value=99
  plus()
 })
 function nextLunar(m,d,start){
  const year=lunar(start).getYear()
  for(let y=year;y<=year+5;y++){
   const month=LunarMonth.fromYm(y,m)||LunarMonth.fromYm(y,Math.abs(m))
   const v=Lunar.fromYmd(y,month.getMonth(),Math.min(d,month.getDayCount())).getSolar().toYmd()
   if(v>=start)return v
  }
 }
 const upcoming=[]
 const birthdays=read('gx.bdays')||[]
 function listBirth(){
  $('#birthAlert')?.remove();upcoming.length=0;const list=$('#birthList');list.replaceChildren()
  birthdays.forEach(([name,s,type],i)=>{
   const l=lunar(s),start=s>today?s:today,y=+start.slice(0,4)
   let next=type.startsWith('农历')?nextLunar(l.getMonth(),l.getDay(),start):solarAnn(s,y)
   if(next<start)next=solarAnn(s,y+1)
   if(Date.parse(next)-Date.parse(today)<=7*day){
    if(!$('#birthAlert'))$('#dateDesk').insertAdjacentHTML('afterbegin','<a id="birthAlert" href="#birthList">近期提醒　</a>')
    $('#birthAlert').append(name+' · '+(next===today?'今天':next)+'　')
   }
   upcoming.push([name,next,type]);const row=document.createElement('p'),del=document.createElement('button')
   const years=type.startsWith('农历')?lunar(next).getYear()-l.getYear():+next.slice(0,4)-Number(s.slice(0,4))
   row.textContent=name+' · '+(years>0?years+' 周年 · ':'')+type+' '+(type.startsWith('农历')?l.getMonthInChinese()+'月'+l.getDayInChinese():s.slice(5))+' · '+next+'（还有 '+((Date.parse(next)-Date.parse(today))/day)+' 天）'
   del.textContent='移除';del.onclick=()=>{birthdays.splice(i,1);write('gx.bdays',birthdays);listBirth()};row.append(del);list.append(row)
  })
 }
 $('#birthForm').onsubmit=e=>{e.preventDefault();if(!valid($('#born').value)||!$('#who').value.trim())return
 birthdays.push([$('#who').value.trim(),$('#born').value,$('#repeat').value]);listBirth();if(!write('gx.bdays',birthdays))$('#birthList').append('浏览器不允许保存，本次仅临时显示。');e.target.reset()}
 listBirth()
 function festivals(){
  const year=+date.slice(0,4)
  const items=[['春节',nextLunar(1,1,date)],['元宵',nextLunar(1,15,date)],['端午',nextLunar(5,5,date)],['中秋',nextLunar(8,15,date)],['国庆',(date.slice(5)>'10-01'?year+1:year)+'-10-01'],['元旦',(date.slice(5)==='01-01'?year:year+1)+'-01-01']]
  $('#festNear').textContent='从 '+date+' 算起，'+items.sort((a,b)=>a[1].localeCompare(b[1])).map(([name,d])=>name+' '+(Date.parse(d)-Date.parse(date))/day+' 天').join('　')
 }
 const canvas=$('#dayPrint'),ctx=canvas.getContext('2d'),poems=JSON.parse($('#verses').textContent)
 let revision=0,text='',visible=false
 async function card(){
  const seq=++revision,l=lunar(date),n=Math.floor(Date.parse(date)/day)+80000
  const [title,author,body]=poems[n%poems.length],poem=body.split(/[。！？]/)[0]+'。'
  const y='宜　'+l.getDayYi().slice(0,5).join('　'),j='忌　'+l.getDayJi().slice(0,5).join('　')
  const stamp=date+'　'+l.getMonthInChinese()+'月'+l.getDayInChinese()+'　'+l.getDayInGanZhi()+'日'
  text=[stamp,y,j,poem,author+'《'+title+'》','观象 · 民俗参考'].join('\n')
  if(!visible)return
  const kind=$('#paperKind').selectedIndex
  const [bg,ink,accent]=[['#faf4e5','#19392e','#a33826'],['#f8ecd5','#632820','#b33421'],['#111e31','#fff0d5','#e3b971']][kind]
  const img=new Image();img.src='/medium/'+['term/1','beast/7','hou/7','gua/2','beast/2','sign/12','gua/1'][n%7]+'.webp'
  try{await img.decode()}catch{}
  if(seq!==revision)return
  ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1440)
  if(img.naturalWidth)ctx.drawImage(img,0,0,1080,555)
  ctx.strokeStyle=accent;ctx.lineWidth=3;ctx.strokeRect(34,34,1012,1372)
  ctx.textAlign='center'
  function line(v,h,size,col=ink){ctx.fillStyle=col;ctx.font=size+'px KaiTi,serif';ctx.fillText(v,540,h,930)}
  line('观 象　 ·　 '+l.getPrevJieQi(true).getName()+'　 /　 '+l.getWuHou(),635,36,accent)
  line(stamp,763,69);line(y,894,44);line(j,973,44,accent);line(poem,1114,51);line(author+'《'+title+'》',1204,34);line('gx.dosbat.com　·　历注仅供民俗参考',1350,26)
  if(window.loadSeal)await window.loadSeal()
  if(seq!==revision)return
  window.GXstamp?.(ctx,location.origin+'/huangli/?date='+date,860,1235,142)
  $('#signSave').download='观象-'+date+'.png';$('#signSave').href=canvas.toDataURL('image/png')
 }
 new IntersectionObserver(entries=>{if(entries[0].isIntersecting&&!visible){visible=true;card()}},{rootMargin:'400px'}).observe(canvas)
 window.gxDrawPaper=()=>{visible=true;return card()}
 $('#paperKind').onchange=()=>{$('#signSave').removeAttribute('href');card()}
 for(const key of ['copyDay','copyLink'])$('#'+key).onclick=async()=>{
  const value=key==='copyDay'?text:location.origin+'/huangli/?date='+date+'#signDay'
  try{await navigator.clipboard.writeText(value);$('#copied').textContent='已复制'}catch{$('#copied').textContent=value}
 }
 const annual=JSON.parse($('#annualData').textContent)
 const flowers='梅 水仙 杏 山茶 桃 海棠 牡丹 紫藤 芍药 蔷薇 荷 栀子 睡莲 木槿 凤仙 玉簪 桂 木芙蓉 菊 芦花 茶梅 山菊 蜡梅 瑞香'.split(' ')
 const words='坚贞 清雅 初心 从容 欢喜 珍惜 丰盈 相思 惜别 热情 清净 纯真 安宁 温柔 灵巧 素雅 团圆 坚韧 高洁 守望 沉静 晚晴 暗香 祝愿'.split(' ')
 const meals='萝卜与粥 春笋与荠菜 青梅与绿豆 莲子与藕 梨与银耳 栗子与山药'.split(' ')
 function life(){
  const l=lunar(date),month=+date.slice(5,7),i=2*(month-1)+(+date.slice(-2)%2)
  const [year,who,job,event]=annual[date.slice(5)]||[]
  const k='甲乙丙丁戊己庚辛壬癸'.indexOf(l.getDayGan())>>1
  const outfit=['竹青配月白','朱砂配米白','赭石配杏黄','银灰配素白','玄青配湖蓝'][k]
  const lines=['五行穿衣 · 日干属'+'木火土金水'[k]+' · '+outfit+'（民俗配色）','月令花笺 · '+flowers[i]+' · '+words[i]+'（本站寄意）',l.getWuHou()+' · 时令食材 '+meals[Math.floor((month%12)/2)],year+' 年生 · '+who+' · '+job,event]
  $('#lifeToday').replaceChildren(...lines.filter(Boolean).map(s=>{const p=document.createElement('p');p.textContent=s;return p}))
  for(const shade of [['#789262','#d6ecf0'],['#b64132','#f9f4dc'],['#9c5333','#ffa631'],['#bacac6','#fffef9'],['#3d3b4f','#30dff3']][k]){
   const swatch=document.createElement('i');swatch.className='daySwatch';swatch.style.backgroundColor=shade
   $('#lifeToday p').append(swatch)
  }
  $('#briefPng').onclick=async()=>{
   visible=true;await card()
   const sheet=document.createElement('canvas');sheet.width=1080;sheet.height=2540
   const c=sheet.getContext('2d');c.fillStyle='#f7f1df';c.fillRect(0,0,1080,2540);c.drawImage(canvas,0,0)
   c.fillStyle='#22483c';c.font='36px serif';let y=1530
   const sky=[...document.querySelectorAll('#ephem .gxCells>div')].slice(0,4).map(el=>el.textContent).join('　')
   for(const s of [...lines,($('#city').selectedOptions[0]?.textContent||'')+' '+sky,'静心一刻 · '+['看一片叶的脉络，听一次风的来去。','慢饮一杯茶，让心回到杯中。','今日坐片刻，听见远处的声音。'][i%3]]){
    for(const piece of String(s||'').match(/.{1,24}/gu)||[]){c.fillText(piece,82,y,916);y+=55}y+=32
   }
   const a=document.createElement('a');a.download='观象早报-'+date+'.png';a.href=sheet.toDataURL();a.click()
  }
 }
 $('#convertMany').onclick=()=>{
  $('#converted').innerText=$('#batchDate').value.trim().split(/\r?\n/).map(row=>{
   try{
    const a=row.trim().split(/\s+/).map(Number)
    if(a.length!==3||!a.every(Number.isInteger)||a[0]<1901||a[0]>2099||!a[1]||Math.abs(a[1])>12||a[2]<1||a[2]>31)throw Error()
    if($('#convertMode').selectedIndex)return row+' → '+Lunar.fromYmd(...a).getSolar().toYmd()
    const d=Solar.fromYmd(...a);if(!valid(d.toYmd()))throw Error()
    return row+' → '+d.getLunar().toString()
   }catch{return row+' · 日期无效'}
  }).join('\n')
 }
 $('#exportDays').onclick=()=>{
  if(!upcoming.length)return alert('请先记下一条生日或纪念日。')
  const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
  const rows=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Guanxiang//Days//ZH']
  upcoming.forEach(([name,next,type],i)=>rows.push('BEGIN:VEVENT','UID:gx-'+next+'-'+i+'@dosbat.com','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+next.replaceAll('-',''),'SUMMARY:'+name.replace(/[\\;,]/g,'\\$&').replace(/[\r\n]/g,' ')+' '+(type.includes('纪念')?'纪念日':'生日'),'END:VEVENT'))
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([[...rows,'END:VCALENDAR',''].join('\r\n')],{type:'text/calendar'}));a.download='观象纪念日.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }
 const refresh=()=>{mount();tick();from.value=date;plus();festivals();life();$('#signSave').removeAttribute('href');card()}
 refresh();window.addEventListener('gx-day',refresh);setInterval(tick,1000)
 if(['#dates','#signDay','#ephemeris','#detail'].includes(location.hash))requestAnimationFrame(()=>$(location.hash)?.scrollIntoView())
})()
