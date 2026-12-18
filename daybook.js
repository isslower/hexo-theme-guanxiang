// Calendar annotations use the civil date in China. Only the hour panel depends on the selected time.
const daybook=(()=>{
 const sayings=[
 ['欲知山中路，须问过来人。','山路','梦中走到岔路口，可以想想最近有哪件事需要请教别人。'],
 ['水深不语，人稳不言。','清泉','水面映照心境。今天给自己几分钟，看看有哪些念头慢慢浮上来。'],
 ['一分耕耘，一分收获。','稻穗','成熟的稻穗让人想到收获，哪件小事已到了收尾的时候？'],
 ['路遥知马力，日久见人心。','远行','记住同行的人。你最想和谁分享路上的见闻？'],
 ['春种一粒粟，秋收万颗子。','种子','若梦到播种，试着把一件想做的事写成可以迈出的第一步。'],
 ['风来疏竹，风过而竹不留声。','竹林','竹叶随风，停风又静。今天有哪件事可以暂时放下？'],
 ['行到水穷处，坐看云起时。','云海','云层会变，换一个角度看，眼前的难处还有哪些解法？'],
 ['水面有光，且看水下的流向。','游鱼','留意鱼在哪一片水里游动。什么样的环境能让你感到自在？'],
 ['长风破浪会有时，直挂云帆济沧海。','帆船','想想船要去的方向。重新确认一件事的目的，再安排下一步。'],
 ['千里之行，始于足下。','石阶','一层层台阶让人想到日积月累，哪一种练习值得继续？'],
 ['不识庐山真面目，只缘身在此山中。','雾气','雾里看不清的景物，等一等也许会更明朗。先区分事实和猜想。'],
 ['海上生明月，天涯共此时。','月亮','你在梦里与谁一同望月？给久未联系的人捎去一句问候。']
 ]
 const animals='鼠牛虎兔龙蛇马羊猴鸡狗猪'
 const pad=n=>String(n).padStart(2,'0')
 const cycle=(n,m)=>(n%m+m)%m
 const entries=rows=>'<dl>'+rows.map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')+'</dl>'
 const part=(title,body,cls='')=>'<section class="folio '+cls+'"><h2>'+title+'</h2>'+body+'</section>'
 function compass(star){
   // South at top, north at bottom. The center star advances along the Luo Shu sequence.
   const palace=[9,2,7,6,1,8,3,4]
   const labels=['南','西南','西','西北','北','东北','东','东南']
   return '<svg class="wheel" role="img" aria-label="后天八卦与日飞星，上南下北" viewBox="-125 -125 250 250"><circle r="120"/><circle r="95"/><circle r="51"/>'+
     palace.map((p,i)=>{
       const angle=i*45
       const bits=['101','000','011','111','010','100','001','110'][i]
       const s=NineStar.fromIndex(cycle(star.getIndex()+p-5,9))
       const at=(y,t)=>'<text y="'+y+'" transform="rotate('+(-angle)+' 0 '+y+')">'+t+'</text>'
       return '<g transform="rotate('+angle+')"><path d="M0 -51V-120" transform="rotate(22.5)"/>'+
       at(-107,labels[i])+at(-62,'离坤兑乾坎艮震巽'[i])+at(-39,s.getNumber()+s.getColor())+
       [...bits].map((b,j)=>'<path class="yao" d="M-14 '+(-87+j*7)+(b==='1'?'h28':'h11m6 0h11')+'"/>').join('')+'</g>'
     }).join('')+'<circle r="22" class="white"/><path class="black" d="M0 -22A22 22 0 0 1 0 22A11 11 0 0 1 0 0A11 11 0 0 0 0 -22"/><circle class="white" cy="11" r="3"/><circle class="black" cy="-11" r="3"/></svg>'
 }
 let station='QUB',time='',loadId=0
 async function tides(){
   const out=$('#tideData'),version=++loadId,sel=$('#port')
   const year=+date.slice(0,4)
   const info=JSON.parse($('#stations').textContent)
   station=sel.value
   try{localStorage.setItem('gx.port',station)}catch{}
   const years=info[station].years
   const zone=info[station].zone
   out.title=year+' 年 · '+(zone?'NOAA CO-OPS':'香港天文台')
   $('#tideSource').innerHTML=(zone?'按站点当地标准时 '+zone+'，全年不加夏令时。潮高基准为平均低低潮面 MLLW。<a href="https://tidesandcurrents.noaa.gov/noaatidepredictions.html?id='+station+'">NOAA CO-OPS · '+station+'</a>':'香港时间 UTC+8，潮高以海图基准面计。<a href="https://data.gov.hk/en-data/dataset/hk-hko-rss-times-and-heights-of-high-and-low-tides">香港天文台 · 天文潮预测</a>')+'。仅供参考，不作航行依据。'
   let coverage=$('#gxCoverage')
   if(!coverage){coverage=document.createElement('small');coverage.id='gxCoverage';sel.parentElement.after(coverage)}
   coverage.textContent=year+' 年 · 收录 '+years.length+' 年（'+Math.min(...years)+'—'+Math.max(...years)+'）'
   if(!info[station]?.years.includes(year)){
     out.textContent='该站暂无 '+year+' 年潮汐表，请切换日期或站点。'
     return
   }
   out.textContent='正在读取潮汐表…'
   try{
     const response=await fetch('/tides/'+station+year+'.json')
     if(!response.ok)throw Error()
     const data=await response.json()
     if(version!==loadId)return
     if(!data[date.slice(5)]){out.textContent="当日潮时数据异常，暂不显示。";return}
     out.innerHTML=data[date.slice(5)].map(([when,h,label])=>'<div><small>'+label+'</small><b>'+when+'</b>'+Number(h).toFixed(2)+' 米</div>').join('')
   }catch{if(version===loadId)out.textContent='潮汐表读取失败，请稍后重试。'}
 }
 function renderDetail({solar,l,month,yi,ji,prev,next}){
   const y=solar.getYear(),m=solar.getMonth(),day=l.getDay(),d=solar.getDay()
   const len=new Date(Date.UTC(y,m,0)).getUTCDate()
   const lunarLen=LunarMonth.fromYm(l.getYear(),l.getMonth()).getDayCount()
   const en=['month','weekday'].map(k=>new Date(date+'T00:00:00Z').toLocaleDateString('en-US',{[k]:'long',timeZone:'UTC'}).toUpperCase()).join(' · ')
   const [saying,dream,note]=sayings[(day-1)%sayings.length]
   const q=next.getSolar(),ql=q.getLunar(),term=prev.getName()
   const termPath='/jieqi/'+((LunarUtil.JIE_QI.indexOf(term)+21)%24+1)+'/?date='+prev.getSolar().toYmd()
   const star=l.getDayNineStar(),gan=l.getDayGan(),zhi=l.getDayZhi(),z=l.getDayZhiIndex()
   const clash=l.getDayChongGan()+l.getDayChong()
   const age=cycle(l.getYear()-4-LunarUtil.getJiaZiIndex(clash),60)+1
   const ages=i=>Array.from({length:49},(_,n)=>n+1).filter(n=>cycle(l.getYearZhiIndex()-n+1,12)===i)
   const peers=[(z+4)%12,(z+8)%12],lucky=peers.flatMap(ages).sort((a,b)=>a-b)
   try{station=localStorage.getItem('gx.port')||station}catch{}
   const signs=Object.entries(JSON.parse($('#stations').textContent))
   const times=l.getTimes()
   const original=Date.now()+28800000
   if(!time)time=new Date(original).toISOString().slice(11,16)
   const cal=entries([
    ['公历',y+' 年 '+m+' 月 · '+(len===31?'大月':len===30?'小月':'二月')+' '+len+' 天'],
    ['农历',l.getYearInGanZhi()+'年 '+l.getMonthInChinese()+'月'+(lunarLen===30?'大':'小')+' · '+day+' 日（'+l.getDayInChinese()+'）'],
    ['生肖',l.getYearShengXiao()+'年 · '+l.getMonthShengXiao()+'月 · '+l.getDayShengXiao()+'日'],
    ['物候','<a href="'+termPath+'">'+l.getHou()+' · '+l.getWuHou()+'　›</a>'],
    ['下一节气',next.getName()+' · '+q.toYmdHms().slice(0,16)+'<br>农历'+ql.getMonthInChinese()+'月'+ql.getDayInChinese()+' · 还有 '+q.subtract(solar)+' 天'],
    ['佛历',l.getFoto().toString()+' · '+l.getYueXiang()+'<br>'+[...fasts(l.getFoto()),...l.getFoto().getOtherFestivals()].join(' ')+' <a href="/almanac/?date='+date+'">月相斋日 ›</a>']
   ])
   const fortune=entries([['喜神',l.getDayPositionXiDesc()],['财神',l.getDayPositionCaiDesc()],['福神',l.getDayPositionFuDesc()],['阳贵人',l.getDayPositionYangGuiDesc()],['阴贵人',l.getDayPositionYinGuiDesc()],['吉门本位','休门正北 · 生门东北 · 开门西北']])
   const facts=entries([
    ['天干地支',gan+'属'+LunarUtil.WU_XING_GAN[gan]+' · '+zhi+'属'+LunarUtil.WU_XING_ZHI[zhi]],
    ['纳音',l.getDayNaYin()],['二十八宿',l.getXiu()+'宿 · '+l.getXiuLuck()],['十二建除',l.getZhiXing()+'日'],
    ['值神',l.getDayTianShen()+' · '+l.getDayTianShenType()+' · '+l.getDayTianShenLuck()],
    ['日九星',star.getNumber()+star.getColor()+' · '+star.getWuXing()+' · '+star.getNameInXuanKong()],
    ['胎神占方',l.getDayPositionTai()],['彭祖百忌',l.getPengZuGan()+'，'+l.getPengZuZhi()]
   ])
   $('#detail').innerHTML=`
    <div class="motto"><small>${en} · ${y}</small><strong>${saying}</strong><span>一日一语</span></div>
    <div class="leaves">${part('历日与节候',cal)}
    ${part('每日宜忌','<p class="advice"><b>宜</b>'+yi.join('　')+'</p><p class="advice avoid"><b>忌</b>'+ji.join('　')+'</p>'+entries([['吉神宜趋',l.getDayJiShen().join('、')],['凶神宜忌',l.getDayXiongSha().join('、')]]))}
    ${part('十二时辰','<div class="hourclock"><label>四柱八字 · 北京时间　<input aria-label="排盘时间" type="time" id="hourInput" value="'+time+'"></label><strong id="pillars"></strong></div><div class="hours">'+times.map((t,i)=>'<div><button data-hour="'+i+'"><b>'+t.getGanZhi()+'</b><span class="'+(t.getTianShenLuck()==='吉'?'good':'bad')+'">'+t.getTianShenLuck()+'</span><small>'+t.getMinHm()+'<br>'+t.getMaxHm()+'</small></button></div>').join('')+'</div><p id="hourInfo"></p><small>点击时段切换四柱。早子、晚子分列，晚子时日柱不换日。四柱按节令排月，可能与农历月份不同。</small>','full')}
    ${part('吉神方位','<div class="directions">'+compass(star)+fortune+'</div><small>上南下北。日星入中，按洛书顺排。吉门标注后天八卦本位，非时家奇门盘。</small>')}
    ${part('干支与历注',facts)}
    ${part('生肖与冲煞',entries([['日冲',l.getDayShengXiao()+'日冲'+l.getDayChongShengXiao()+'（'+clash+'）· 煞'+l.getDaySha()],['逢冲虚岁',age+' 岁 · 每六十年一轮'],['三合',peers.map(i=>animals[i]).join('、')],['六合',animals[cycle(1-z,12)]],['民俗吉数',lucky.map(pad).join('　')]])+'<details><summary>十二生肖虚岁对照</summary><div class="agegrid">'+[...animals].map((a,i)=>'<a href="/shengxiao/'+(i+1)+'/">'+a+'　'+ages(i).map(pad).join(' ')+'</a>').join('')+'</div></details><small>虚岁从一岁算，正月初一换年。本站取三合的两个生肖在 1 至 49 虚岁内的数列作民俗吉数。</small>')}
    ${part('潮汐时刻','<label>潮汐站点　<select id="port">'+signs.map(([key,s])=>'<option value="'+key+'" '+(key===station?'selected':'')+'>'+s.name+'</option>').join('')+'</select></label><div id="tideData" aria-live="polite"></div><small id="tideSource"></small>')}
    </div><div class="motto"><span>梦见 · ${dream}</span><strong>${note}</strong><small>原创梦境随想</small></div>
    <p class="notice">历注取自 lunar-javascript，传统口径因历本而异。宜忌、胎神、吉凶及梦境文字仅供民俗阅读。</p>`
   function setTime(value){
     if(!value)return
     time=value
     const [h,min]=value.split(':').map(Number)
     const index=Math.floor((h+1)/2),t=times[index]
     $('#hourInput').value=value
     $('#pillars').textContent=Solar.fromYmdHms(y,m,d,h,min,0).getLunar().getEightChar().toString()
     document.querySelectorAll('[data-hour]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.hour===index)))
     $('#hourInfo').textContent=t.getZhi()+'时 · '+t.getTianShen()+'　宜 '+t.getYi().join('、')+'　忌 '+t.getJi().join('、')
   }
   $('#hourInput').onchange=e=>setTime(e.target.value)
   document.querySelectorAll('[data-hour]').forEach(b=>b.onclick=()=>setTime(times[+b.dataset.hour].getMinHm()))
   setTime(time)
   $('#port').onchange=tides
   tides()
 }
 return renderDetail
})()

