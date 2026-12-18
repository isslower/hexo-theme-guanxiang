(()=>{
 const names='六爻排盘 紫微斗数 奇门遁甲 河图洛书 八卦罗盘 六十甲子 八字进阶 五行生克 称骨歌 姓名笔画 生肖关系'.split(' ')
 const gz=i=>'甲乙丙丁戊己庚辛壬癸'[i%10]+'子丑寅卯辰巳午未申酉戌亥'[i%12]
 const cycle=Array.from({length:60},(_,i)=>gz(i))
 const els='木火土金水',rel=['兄弟','子孙','妻财','官鬼','父母'],zhi='子丑寅卯辰巳午未申酉戌亥',wx='水土木木土火火土金金土水'
 const tri=['坤','震','坎','兑','艮','离','巽','乾']
 const cells=(a,n=3)=>'<div class="gxCells" style="--cols:'+n+'">'+a.map(v=>'<div>'+v+'</div>').join('')+'</div>'
 const choose=(id,arr,i)=>'<select aria-label="'+id+'" id="'+id+'">'+arr.map((a,j)=>'<option value="'+j+'" '+(j===i?'selected':'')+'>'+a+'</option>').join('')+'</select>'
 const arr=(n,f)=>Array.from({length:n},(_,i)=>f(i))
 let tab=0,lines=[1,1,1,1,1,1],flip=false,phase=0,num=0,stem=0
 $('#ziDate').value=today;$('#birth').value=today
 $('#studios').innerHTML=names.map((v,i)=>'<a href="#s'+i+'">'+v+'</a>').join('')
 window.Charts={}
 const loading={}
 function extras(k){
  const board=$('#board')
  if(k===9){
   board.innerHTML='<h2>康熙姓名笔画</h2><p>依 shunshi-kangxi-core 的康熙笔画表查字，简体映射依资料库，异体与同形字请核对原书。只在本页内存查找，民俗参考。<a href="/arts/sources/">授权</a></p><input id="nameChars" maxlength="32" placeholder="输入姓名或单字" aria-label="本地查字"><div id="charInfo"></div><button id="lexLoad">展开原书释义 · 首次下载约 5 MB</button><div id="lexText"></div><small>五行演示采用笔画尾数法，一二木、三四火、五六土、七八金、九零水。与按字义或偏旁分类的结果可能不同。<a href="https://github.com/hoveychen/guwen-reader/blob/91c771e527005a5d3ee5dd970c998c5c59a62b0a/markdown/儒藏/小学/康熙字典.md">康熙字典转录</a>仅摘录字头前段，□ 为缺字。</small>'
   const input=$('#nameChars'),info=$('#charInfo')
   const show=()=>{
    if(!window.gxKangxi)return
    const list=[...input.value].filter(v=>/\p{Script=Han}/u.test(v)),rows=list.map(c=>gxKangxi[c])
    info.innerHTML=cells(rows.map((v,i)=>'<b>'+list[i]+'</b><br>'+(v?'康熙 '+v[0]+' 画 · '+'水木木火火土土金金水'[v[0]%10]+'<br>'+v[1]+'部 '+(v[2]?'· '+v[2]:''):'未收录')),2)
    info.append(list.length&&rows.every(Boolean)?'合计 '+rows.reduce((s,r)=>s+r[0],0)+' 画':'仅统计本地表中收录的汉字。')
    if(window.gxDictionary){
     display.replaceChildren()
     for(const c of new Set(list)){
      const s=window.gxDictionary[c],p=document.createElement('p')
      p.textContent=c+'　'+(s?s.join(' '):'此字头暂无释文，可查繁体。')
      display.append(p)
     }
    }
   }
   const display=$('#lexText'),load=$('#lexLoad')
   load.hidden=!!window.gxDictionary
   load.onclick=()=>{
    load.disabled=true;load.textContent='正在加载释文…'
    const script=document.createElement('script');script.src='/kangxi-text.js'
    script.onload=()=>{load.hidden=true;show()}
    script.onerror=()=>{load.disabled=false;load.textContent='释文未能载入，点此重试'}
    document.head.append(script)
   }
   input.oninput=show
   if(!window.gxKangxi){
    info.textContent='正在加载本地字表…'
    const s=document.createElement('script');s.src='/kangxi.js';s.onload=show;s.onerror=()=>info.textContent='字表未加载，请联网后重试。';document.head.append(s)
   }else show()
  }else{
   const animals='鼠牛虎兔龙蛇马羊猴鸡狗猪'
   board.innerHTML='<h2>生肖关系图</h2><p>按地支传统配对。三合每隔四支，六冲隔六支，六合依子丑、寅亥等配对。仅作民俗参考，不评价人际关系。</p>'+choose('animalSign',[...animals],0)+'<div id="animalRelations"></div>'
   const display=()=>{
    const i=+$('#animalSign').value,paint=['#338775','#bc8734','#be543f'],sets=[[i,(i+4)%12,(i+8)%12,i],[i,(13-i)%12],[i,(i+6)%12]]
    const point=k=>[150+Math.sin(k*Math.PI/6)*125,150-Math.cos(k*Math.PI/6)*125]
    $('#animalRelations').innerHTML='<svg style="width:100%;max-width:360px;stroke:none" viewBox="0 0 300 300">'+sets.map((v,j)=>'<polyline fill="none" stroke="'+paint[j]+'" stroke-width="2" points="'+v.map(point).join(' ')+'"/>').join('')+arr(12,k=>'<g transform="translate('+point(k)+')"><circle r="19" fill="var(--sheet)"/><text text-anchor="middle" y="6" fill="var(--ink)" font-size="15">'+zhi[k]+animals[k]+'</text></g>').join('')+'</svg>'+cells(sets.map((v,j)=>'<b style="border-bottom:2px solid '+paint[j]+'">'+['三合','六合','六冲'][j]+'</b><br>'+v.slice(1,3).map(k=>animals[k]).join('、')))
   }
   $('#animalSign').onchange=display;display()
  }
 }
 function render(){
  tab=Number(location.hash.match(/^#s([0-9]|10)$/)?.[1]||0)
  document.querySelectorAll('#studios a').forEach((a,i)=>a.setAttribute('aria-current',i===tab?'page':'false'))
  if(tab>=9){extras(tab);return}
  if(!valid($('#birth').value)||!$('#birthTime').value){$('#board').textContent='请选择 1901 至 2099 年内的日期和时刻';return}
  let day=$('#birth').value,clock=$('#birthTime').value
  $('#effectiveTime').textContent=''
  if([1,6].includes(tab)&&$('#historical').checked){
   const f=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'})
   const raw=Date.parse(day+'T'+clock+'Z')
   const matches=[8,9].filter(h=>f.format(raw-h*3600000).replace(',','')===day+' '+clock)
   if(matches.length!==1){$('#board').textContent='该时刻存在跳时、重叠或历史偏移，请核实后改用 UTC+8。';return}
   const fmt=new Date(raw+(8-matches[0])*3600000).toISOString()
   day=fmt.slice(0,10);clock=fmt.slice(11,16)
   $('#effectiveTime').textContent='上海民用时 UTC+'+matches[0]+' → 北京标准时 '+day+' '+clock
  }
  if([1,6].includes(tab)&&$('#solarClock').checked){
   const input=$('#solarLongitude')
   if(!input.value||!input.checkValidity()){$('#board').textContent='请填写有效经度';return}
   if(!window.Astro){
    $('#board').textContent='正在加载太阳时计算…'
    if(!loading.sun){
     const script=document.createElement('script');loading.sun=script
     script.src='/astro.js';script.onload=render
     script.onerror=()=>{delete loading.sun;if($('#solarClock').checked&&[1,6].includes(tab))$('#board').textContent='天文库未加载，请联网后重新勾选太阳时。'}
     document.head.append(script)
    }
    return
   }
   const lon=Number(input.value),t=new Date(day+'T'+clock+':00+08:00')
   const apparent=(Astro.HourAngle('Sun',t,new Astro.Observer(0,lon,0))+12)%24
   const approx=t.getTime()+lon*240000,raw=new Date(approx).toISOString().slice(0,10)
   let stamp=Date.parse(raw)+apparent*3600000
   stamp+=Math.round((approx-stamp)/86400000)*86400000
   const mean=$('#sunMethod').value==='mean'
   const fmt=new Date(mean?approx:stamp).toISOString()
   day=fmt.slice(0,10);clock=fmt.slice(11,16)
   if(!valid(day)){$('#board').textContent='校正后超出历库范围';return}
   $('#effectiveTime').textContent+=(mean?' 当地平太阳时约 ':' 当地视太阳时约 ')+day+' '+clock
  }
  const [y,m,d]=day.split('-').map(Number),[h,min]=clock.split(':').map(Number),sex=$('#sex').value
  const l=Solar.fromYmdHms(y,m,d,h,min,0).getLunar(),ec=l.getEightChar(),hour=Math.floor((h+1)/2)
  let out='',introZi='',initial=0,showPal,flow
  const intro=['京房八宫纳甲 · 自初爻向上录入，老阴老阳为动爻。六神按当日日干起。模拟起卦每爻取三枚钱，每枚按二或三计，自下而上合成六至九。','紫微斗数 · 按农历生日和时辰安命，闰月按 iztro 默认分月法。空宫保留，不借对宫。','年家按公历年份，时家按所填北京时间，采用 3meta 默认定局法。南上北下，宫内依次列九星、八门、八神及天地盘干。','宋以来常见图式 · 河图一六水、二七火、三八木、四九金、五十土。洛书纵横斜各十五。','传统堪舆图式 · 南上北下，切换卦序时二十四山方位保持不变。','传统纪时 · 天干十位、地支十二位同步前进，六十步复归甲子。','子平四柱 · 节令分月，晚子日柱不换，起运采用历库第一种折算法。展开大运查看流年。','五行比类 · 点选五行，沿环相生，隔位相克。','旧俗称骨 · 通行四表，以农历年计，闰月按同名月，早晚子同重。不同传本歌诀有异。'][tab]
  if(tab===0){
   const bits=lines.reduce((s,v,i)=>s|((v===1||v===3?1:0)<<i),0)
   const pos=[0,1,3,7,15,31,23,16].findIndex(mask=>((bits^mask)&7)===((bits^mask)>>3))
   const palace=(bits^[0,1,3,7,15,31,23,16][pos])&7,shi=[5,0,1,2,3,4,3,2][pos]
   const base='土木水金土火木金'[palace],god=[0,0,1,1,2,3,4,4,5,5][l.getDayGanIndex()]
   const lookup=b=>catalog.find(x=>x[3]===b.toString(2).padStart(6,'0'))
   const result=lookup(bits),change=lookup(bits^lines.reduce((a,v,i)=>a|((v===0||v===3?1:0)<<i),0))
   out='<p>'+tri[palace]+'宫属'+base+'　<a href="'+result[1]+'">'+result[0]+'</a> → <a href="'+change[1]+'">'+change[0]+'</a></p>'
   const moving=lines.flatMap((v,i)=>v===0||v===3?[('初二三四五上'[i])+'爻 · '+(v?'阳变阴':'阴变阳')]:[])
   out+='<p>月建 '+ec.getMonthZhi()+' · 日辰 '+ec.getDay()+' · 旬空 '+ec.getDayXunKong()+'</p><p>'+(moving.join('　')||'静卦 · 六爻皆不变')+'</p><button id="castSix">模拟三钱起卦</button>'
   const pairs=[]
   out+=arr(6,i=>{
    const t=(bits>>(i<3?0:3))&7
    const stem=(i<3?'乙庚戊丁丙己辛甲':'癸庚戊丁丙己辛壬')[t],z='未巳卯丑亥酉 子寅辰午申戌 寅辰午申戌子 巳卯丑亥酉未 辰午申戌子寅 卯丑亥酉未巳 丑亥酉未巳卯 子寅辰午申戌'.split(' ')[t][i],el=wx[zhi.indexOf(z)]
    pairs.push(stem+z)
    return '<p>'+choose('line'+i,['六 老阴','七 少阳','八 少阴','九 老阳'],lines[i])+' '+(bits>>i&1?'━━━':'━　━')+' '+stem+z+el+' '+rel[(els.indexOf(el)-els.indexOf(base)+5)%5]+' '+['青龙','朱雀','勾陈','螣蛇','白虎','玄武'][(god+i)%6]+' '+(i===shi?'世':i===(shi+3)%6?'应':'')+'</p>'
   }).reverse().join('')
   const links=[]
   pairs.forEach((x,i)=>pairs.slice(i+1).forEach((y,k)=>{
    const j=i+k+1,u=zhi.indexOf(x[1]),v=zhi.indexOf(y[1])
    const reasons=[]
    if(Math.abs('甲乙丙丁戊己庚辛壬癸'.indexOf(x[0])-'甲乙丙丁戊己庚辛壬癸'.indexOf(y[0]))===5)reasons.push('干合')
    if(Math.abs(u-v)===6)reasons.push('支冲')
    if((u+v)%12===1)reasons.push('支合')
    if(j-i===3&&[i,j].includes(shi))reasons.push('世应')
    if(reasons.length)links.push('<p>'+('初二三四五上'[i])+x+' <svg aria-hidden="true" width="34" height="12"><path d="M0 7 Q17 0 34 7" fill="none" stroke="currentColor"/></svg> '+('初二三四五上'[j])+y+' · '+reasons.join('、')+'</p>')
   }))
   out+='<details><summary>本卦干支连线 · '+links.length+' 组</summary>'+links.join('')+'</details>'
  }
  if(tab===0)out+='<details><summary>纳甲、六亲、世应与六神</summary><p>按内外经卦给每爻配干支。六亲以卦宫五行为我，同我兄弟，我生子孙，我克妻财，克我官鬼，生我父母。世定位自身，应在相隔三爻处，代对方或所问之事。</p><p>日干起六神，由下向上轮布。青龙取喜庆，朱雀取言语，勾陈取牵连，螣蛇取疑虑，白虎取严厉，玄武取隐情。传统象意不能独立断事。</p></details>'
  if((tab===1&&!Charts.astro)||(tab===2&&!Charts.QimenChart)){
   const k=tab
   $('#board').textContent='正在载入'+names[k]+'…'
   if(!loading[k]){
    const el=document.createElement('script');loading[k]=el
    el.src=k===1?'/ziwei-engine.js':'/qimen-engine.js'
    el.onload=()=>{if(tab===k)render()}
    el.onerror=()=>{delete loading[k];if(tab===k){$('#board').innerHTML='<button>加载未完成，点击重试</button>';$('#board button').onclick=render}}
    document.head.append(el)
   }
   return
  }
  if(tab===1){
   const a=Charts.astro.bySolar(day,hour,sex,true,'zh-CN')
   const target=$('#ziDate').value
   if(valid(target)&&target>=day){
    const hz=a.horoscope(target)
    introZi=[hz.decadal,hz.yearly].map(x=>x.name+' · '+x.heavenlyStem+x.earthlyBranch+' · 本命'+(a.palaces[x.index]?.name||'未入限')+'<br>'+x.mutagen.map((v,j)=>v+'化'+'禄权科忌'[j]).join('　')).join('<br>')
   }else introZi='请选出生后有效的观察日期'
   const major=p=>p.majorStars.filter(x=>x.type==='major').map(x=>x.name+(x.mutagen?'化'+x.mutagen:'')).join('、')||'无主星'
   out=cells(a.palaces.map(p=>p.heavenlyStem+p.earthlyBranch+' · '+p.name+(p.isBodyPalace?' 身':'')+'<br>'+ (p.majorStars.filter(x=>x.type==='major').map(x=>x.name).join(' ')||'无主星')))
   out+='<details><summary>读辅星与四化</summary><p>读到天魁、天钺，可以问哪些机会来自引荐。遇到文昌、文曲，可分看条理和表达。左辅、右弼提示协作关系，擎羊、陀罗常借来讨论突发阻力与反复拖延。</p><p>顺着星名后的标记读：化禄看资源汇入，化权看主导与责任，化科看名声与条理，化忌看挂碍。先辨生年与流年，再对照本宫、三合、对宫。这里依 iztro 排列，仅作民俗阅读。</p></details>'
   out+='<h3>三方四正 · 选宫对读</h3><p>从本宫出发，左右各数四宫取三合，隔六宫取对宫。星名后标生年四化。</p><div class="volumes">'+a.palaces.map((p,i)=>'<button data-pal="'+i+'">'+p.name+'</button>').join('')+'</div><div id="companions"></div>'
   showPal=i=>{
    document.querySelectorAll('[data-pal]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.pal===i))
    $('#companions').innerHTML=cells([0,4,8,6].map((n,j)=>{const p=a.palaces[(i+n)%12];return ['本宫','三合','三合','对宫'][j]+' · '+p.name+' '+p.earthlyBranch+'<br>'+major(p)+'<br><small>辅曜 '+(p.minorStars.map(x=>x.name).join('、')||'无')+'</small>'}),2)
   }
   out+='<h3>大限与流年 · '+target+'</h3><p>'+introZi+'</p>'
   out+='<details><summary>读十二宫与星曜</summary><p>命宫观自身，兄弟观手足，夫妻观伴侣，子女观后辈，财帛观收支，疾厄观身心，迁移观外缘，仆役观同伴，官禄观事业，田宅观居处，福德观精神，父母观长辈。</p><p>主星定主题，辅星补充。紫微重统筹，天机重谋划，太阳重外显，武曲重执行，天同重调和，廉贞重准则，天府重积蓄，太阴重涵养，贪狼重才艺，巨门重言辩，天相重协调，天梁重庇护，七杀重决断，破军重变动。</p><p>左辅右弼看协力，文昌文曲看文辞，天魁天钺看助缘。生年天干引出四化，禄取滋养，权取掌理，科取声名，忌取牵挂。同一颗星要结合宫位阅读。</p></details>'
   initial=a.palaces.findIndex(p=>p.name==='命宫')
  }
  const luo=[4,9,2,3,5,7,8,1,6]
  if(tab===2){
   const time=$('#birth').value+' '+$('#birthTime').value+':00'
   const q=Charts.QimenChart.byDatetime(time)
   const a=Charts.nianJiaGenerate(y)
   const factors=[q.timeInfo.chineseYear,q.timeInfo.chineseMonth,q.timeInfo.chineseTime].map(s=>zhi.indexOf(s.at(-1))+1)
   factors.splice(2,0,l.getDay())
   const rem=factors.reduce((s,v)=>s+v,0)%9||9
   const term=l.getPrevJieQi().getName()
   const check='<details><summary>展开定局对照</summary><p>本盘取 '+q.timeInfo.chineseDay+' 日，属'+q.yuan+'，查'+q.timeInfo.solarTerm+'节气表为'+q.ju.number+'局。</p><p>另按本盘年月时支及历库农历日试算，子为一，亥为十二。'+factors.join(' + ')+'，除九取余，余零记九，得 '+rem+' 局。仅演示取数差异，不换用另一套宫盘。</p>'+(term===q.timeInfo.solarTerm?'':'<p>交节提示　此刻历库按时刻取 '+term+'，本盘取 '+q.timeInfo.solarTerm+'，请留意交节边界。</p>')+'</details>'
   out='<h3>时家 · '+q.timeInfo.solarTerm+' '+q.yuan+' '+q.ju.type+q.ju.number+'局</h3><p>'+[q.timeInfo.chineseYear,q.timeInfo.chineseMonth,q.timeInfo.chineseDay,q.timeInfo.chineseTime].join('　')+' · 值符'+q.zhiFu.star+' · 值使'+q.zhiShi.gate+'</p>'+cells(luo.map(i=>{const p=q.palaces.find(v=>v.position===i);return i+' '+p.trigram+'<br>'+[p.star,p.gate,p.deity].join(' ')+'<br>'+p.heavenlyStem+' / '+p.earthlyStem}))+'<small>3meta 按日干支分上、中、下元，再查阴阳遁节气表。@yhjs/dunjia 默认时家局将年支序、月支序、农历日数、时支序相加除以九，整除取九。两套算法的取数依据不同。例如 2026 年 12 月 16 日午时，3meta 得阴遁四局，@yhjs/dunjia 默认盘为阴遁七局。以 2026 年每月 16 日 6 时和 18 时共 24 例对照，两库节气同名 23 例，阴阳遁与局数相同 4 例。本站展示 3meta 结果，未将两种算法视为等价。</small>'+check+'<h3>年家 · '+y+' 年</h3>'+cells(luo.map(i=>{const p=a.palaces.find(p=>p.palaceNumber===i);return i+' '+p.palaceName+'<br>'+[p.star,p.door,p.god].filter(Boolean).join(' ')+'<br>'+(p.skyStem||'')+' / '+(p.earthStem||'')}))
  }
  if(tab===3||tab===4){
   out='<button id="flipChart">'+(tab===3?(flip?'洛书':'河图'):(flip?'先天':'后天'))+' · 点击切换</button>'
   if(tab===3)out+=cells((flip?luo:[0,2,0,3,5,4,0,1,0]).map(v=>v?'<b>'+(flip?v:v+' · '+(v+5))+'</b><br>'+(flip?'水土木木土金金土火':'水火木金土')[v-1]:''))
   else out+='<div class="compass">'+['丙午丁','未坤申','庚酉辛','戌乾亥','壬子癸','丑艮寅','甲卯乙','辰巽巳'].map((v,i)=>'<span style="--turn:'+i*45+'deg">'+v+'<br>'+(flip?'乾巽坎艮坤震离兑':'离坤兑乾坎艮震巽')[i]+'</span>').join('')+'</div>'
  }
  if(tab===5)out=choose('stem',cycle,stem)+cells(arr(60,j=>{let i=(j+stem)%60;return gz(i)+' · '+LunarUtil.NAYIN[gz(i)]+'<br>'+els[Math.floor(i%10/2)]+wx[i%12]}))
  if(tab===5){
   const a=els[Math.floor(stem%10/2)],b=wx[stem%12]
   out='<p>天干属'+a+'，地支属'+b+'。'+['干支比和','干生支','干克支','支克干','支生干'][(els.indexOf(b)-els.indexOf(a)+5)%5]+'。纳音按两干支一组另取，不等同干支本气。</p>'+out
  }
  if(tab===6)out=cells(['Year','Month','Day','Time'].map(k=>ec['get'+k]()+' '+ec['get'+k+'ShiShenGan']()+'<br>藏 '+ec['get'+k+'HideGan']().map((v,i)=>v+ec['get'+k+'ShiShenZhi']()[i]).join(' ')),2)+ec.getYun(sex==='男'?1:0).getDaYun().slice(1).map(a=>'<details><summary>'+a.getStartYear()+' 年起 · '+a.getGanZhi()+'</summary>'+a.getLiuNian().map(x=>x.getYear()+x.getGanZhi()).join('　')+'</details>').join('')
  if(tab===6){
   const part=[ec.getYear(),ec.getMonth(),ec.getDay(),ec.getTime()].map(g=>els[Math.floor('甲乙丙丁戊己庚辛壬癸'.indexOf(g[0])/2)]+wx[zhi.indexOf(g[1])]).join('')
   out+='<h3>明字五行</h3>'+[...els].map(v=>{const c=part.split(v).length-1;return '<p>'+v+' <progress max="8" value="'+c+'"></progress> '+c+'</p>'}).join('')+'<h3>大运时间轴 · 选运看流年</h3><div class="flowStrip">'+ec.getYun(sex==='男'?1:0).getDaYun().slice(1).map((v,i)=>'<button class="gxBtn" data-yun="'+i+'">'+v.getStartYear()+'<br>'+v.getGanZhi()+'</button>').join('')+'</div><div id="yunDetail"></div>'
   const pillars=[ec.getYear(),ec.getMonth(),ec.getDay(),ec.getTime()],relations=[]
   const rules={'干合':'甲己 乙庚 丙辛 丁壬 戊癸','六合':'子丑 寅亥 卯戌 辰酉 巳申 午未','六冲':'子午 丑未 寅申 卯酉 辰戌 巳亥','六害':'子未 丑午 寅巳 卯辰 申亥 酉戌','相刑':'子卯 辰辰 午午 酉酉 亥亥'}
   pillars.forEach((p,i)=>pillars.slice(0,i).forEach((q,j)=>{
    for(const [label,list] of Object.entries(rules)){
     const a=p[+(label!=='干合')],b=q[+(label!=='干合')]
     if(list.split(' ').some(v=>v===a+b||v===b+a))relations.push('年月日时'[j]+b+' ↔ '+'年月日时'[i]+a+' · '+label)
    }
   }))
   for(const set of ['寅巳申','丑戌未'])if([...set].every(z=>pillars.some(p=>p[1]===z)))relations.push(set+' · 三刑')
   const weight=[0,0,0,0,0],stemIndex=g=>'甲乙丙丁戊己庚辛壬癸'.indexOf(g)>>1
   const hidden=['Year','Month','Day','Time'].map((part,i)=>{
    const list=ec['get'+part+'HideGan'](),w=[[],[100],[70,30],[60,30,10]][list.length]
    weight[stemIndex(pillars[i][0])]+=100
    list.forEach((g,j)=>weight[stemIndex(g)]+=w[j])
    return pillars[i][1]+'藏'+list.map((g,j)=>g+w[j]+'%').join('、')
   })
   const season=els.indexOf(wx[zhi.indexOf(ec.getMonthZhi())])
   out+='<h3>藏干加权与月令</h3><p>'+hidden.join('；')+'</p>'+[...els].map((v,i)=>'<p>'+v+' · '+['旺','相','死','囚','休'][(i-season+5)%5]+' <meter max="800" value="'+weight[i]+'"></meter> '+(weight[i]/8).toFixed(1)+'%</p>').join('')+'<small>示例权重，四干各一份，每支按藏干次序分一份。旺相休囚死按月支本气与生克另列，土月从土。未计透出、合化或调候，不能据此判定用神。</small>'
   out+='<h3>四柱关系</h3><p>'+(relations.join('<br>')||'未见表列关系')+'</p><small>列天干五合、地支六合六冲六害、子卯刑和自刑，三刑按三支齐备展示，不断化局。</small>'
   const yun=ec.getYun(sex==='男'?1:0)
   out+='<h3>流月推演</h3><p>'+yun.getStartSolar().toYmd()+' 起运 · '+(yun.isForward()?'顺排':'逆排')+' · 日主 '+ec.getDayGan()+'</p><p>按节令列出十二月，首月始于立春。起运前的年份不列入大运。</p>'
   const years=yun.getDaYun().slice(1).flatMap(a=>a.getLiuNian().map(n=>[a,n]))
   const idx=Math.max(0,years.findIndex(([,n])=>n.getYear()===+today.slice(0,4)))
   out+=choose('flowYear',years.map(([a,n])=>n.getYear()+' '+n.getGanZhi()+' · '+a.getGanZhi()+'运'),idx)+'<div id="flowMonths"></div>'
   flow=()=>{$('#flowMonths').innerHTML=cells(years[+$('#flowYear').value][1].getLiuYue().map((v,i)=>'立春 惊蛰 清明 立夏 芒种 小暑 立秋 白露 寒露 立冬 大雪 小寒'.split(' ')[i]+'起<br>'+v.getGanZhi()))}
  }
  if(tab===7)out='<div class="compass five">'+[...els].map((v,i)=>'<button data-wu="'+i+'" style="--turn:'+72*i+'deg">'+v+'</button>').join('')+'<strong>'+els[phase]+'生'+els[(phase+1)%5]+'<br>'+els[phase]+'克'+els[(phase+2)%5]+'</strong></div>'
  if(tab===8){
   const parts=[[12,9,6,7,12,5,9,8,7,8,15,9,16,8,8,19,12,6,8,7,5,15,6,16,15,7,9,12,10,7,15,6,5,14,14,9,7,7,9,12,8,7,13,5,14,5,9,17,5,7,8,8,9,8,6,19,6,8,16,10][cycle.indexOf(l.getYearInGanZhi())],[6,7,18,9,5,16,9,15,18,8,9,5][Math.abs(l.getMonth())-1],[5,10,8,15,16,15,8,16,8,16,9,17,8,17,10,8,9,18,5,15,10,9,8,9,15,18,7,8,16,6][l.getDay()-1],[16,6,7,10,9,16,10,8,8,9,6,6][hour%12]]
   const total=parts.reduce((a,b)=>a+b)
   out='<p>'+l.toString()+'　'+l.getTimeZhi()+'时</p>年月日时各 '+parts.join(' + ')+' 钱<h2>'+Math.floor(total/10)+' 两 '+total%10+' 钱</h2><blockquote>'+(JSON.parse($('#songs').textContent)[total]||'此底本未见该档，暂不配诗。')+'</blockquote><small>据《大杂字不求人》影印本第 17–21 页简体整理，个别异字待校。旧俗中的贫富与亲缘说法并非事实。<a href="https://upload.wikimedia.org/wikipedia/commons/6/6e/NTUL-9900007270_%E5%A4%A7%E9%9B%9C%E5%AD%97%E4%B8%8D%E6%B1%82%E4%BA%BA.pdf#page=17">影印本 ↗</a></small><details><summary>本地歌诀五十档</summary>'+Object.entries(JSON.parse($('#songs').textContent)).map(([k,v])=>'<p>'+Math.floor(k/10)+'两'+k%10+'钱　'+v+'</p>').join('')+'</details>'
  }
  if(tab===8)out+='<details><summary>版本与校勘说明</summary><p>以《大杂字不求人》竖排旧刊为底本，按从右至左的题签排列。转写采用简体，补入现代标点，个别异体字待复核。第十七页从二两二钱起，第二十一页止于七两一钱。本表没有二两一钱与七两二钱的题签，不挪用相邻档次。</p><p>四项重量按本站通行表换算，歌诀按旧刊查档。两份材料各有来源，不能当作旧刊算法的整本复刻。</p></details>'
  $('#board').innerHTML='<h2>'+names[tab]+'</h2><p>'+intro+'</p>'+out
  $('#board').querySelectorAll('select').forEach(el=>el.onchange=()=>{if(el.id==='stem')stem=+el.value;else lines[+el.id.slice(4)]=+el.value;render()})
  if(tab===6){
   const cycles=ec.getYun(sex==='男'?1:0).getDaYun().slice(1)
   document.querySelectorAll('[data-yun]').forEach(el=>el.onclick=()=>{
     const list=cycles[+el.dataset.yun].getLiuNian()
     $('#yunDetail').innerHTML=cells(list.map(x=>x.getYear()+' '+x.getGanZhi()),2)
     document.querySelectorAll('[data-yun]').forEach(b=>b.setAttribute('aria-pressed',b===el))
   })
   $('[data-yun]')?.click()
  }
  if(flow){$('#flowYear').onchange=flow;flow()}
  if(showPal){document.querySelectorAll('[data-pal]').forEach(b=>b.onclick=()=>showPal(+b.dataset.pal));showPal(Math.max(0,initial))}
  if($('#castSix'))$('#castSix').onclick=()=>{lines=Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>(v&1)+(v>>1&1)+(v>>2&1));render()}
  if(tab===2||tab===3){
   const box=document.createElement('p');box.id='squareInfo';box.setAttribute('role','status')
   const grid=$('#board .gxCells');grid.after(box)
   const show=(el,i)=>{
    for(const node of grid.children)node.setAttribute('aria-pressed',node===el)
    const pos=luo[i]
    if(tab===2){
     const sector=['中','坎北·水','坤西南·土','震东·木','巽东南·木','中宫·土','乾西北·金','兑西·金','艮东北·土','离南·火'][pos]
     const gate=el.innerText.match(/[休生伤杜景死惊开]门/)?.[0]
     const notes={休:'休整',生:'生发',伤:'损耗',杜:'闭藏',景:'显现',死:'终止',惊:'惊动',开:'开启'}
     box.textContent=sector+'。'+(gate?gate+'取'+notes[gate[0]]+'之象。':'中宫依排法看寄宫。')+'上列宫位，中列九星、八门与八神，下列天盘干和地盘干。'
    }else{
     const number=flip?pos:[0,2,0,3,5,4,0,1,0][i]
     box.textContent=flip?'洛书 · '+number+' 属'+'水土木木土金金土火'[number-1]+'，本行 '+luo.slice(Math.floor(i/3)*3,Math.floor(i/3)*3+3).join(' + ')+' = 15，本列 '+luo.filter((v,j)=>j%3===i%3).join(' + ')+' = 15。':'河图 · '+number+' 与 '+(number+5)+' 同属'+'水火木金土'[number-1]+'，生数与成数相隔五。'
    }
   }
   ;[...grid.children].forEach((el,i)=>{
    if(!el.textContent.trim())return
    el.setAttribute('role','button');el.tabIndex=0
    el.onclick=()=>show(el,i)
    el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(el,i)}}
   })
   grid.querySelector('[role=button]').click()
  }
  if(tab===4){
   const compass=$('#board .compass')
   compass.insertAdjacentHTML('beforebegin','<label>手动旋转 <input id="turnRing" type="range" min="-180" max="180" step="15" value="0"> <output id="bearing"></output></label><p>上方所指 · 每山十五度，南为起点，仅演示方位。</p>')
   const turn=$('#turnRing')
   turn.oninput=()=>{
    compass.style.transform='rotate('+turn.value+'deg)'
    $('#bearing').textContent=turn.value+'° · '+'午丁未坤申庚酉辛戌乾亥壬子癸丑艮寅甲卯乙辰巽巳丙'[(24-turn.value/15)%24]+'山'
   };turn.oninput()
  }
  if($('#flipChart'))$('#flipChart').onclick=()=>{flip=!flip;render()}
  document.querySelectorAll('[data-wu]').forEach(el=>el.onclick=()=>{phase=+el.dataset.wu;render()})
 }
 window.addEventListener('hashchange',render)
 for(const s of ['#birth','#birthTime','#sex','#solarClock','#solarLongitude','#ziDate','#historical','#sunMethod'])$(s).onchange=render
 render()
})()
