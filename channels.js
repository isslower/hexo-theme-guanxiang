(()=>{
const json=id=>JSON.parse($(id).textContent)
const pick=n=>Math.floor(Math.random()*n)
if($('#sky')){
 const month=$('#month')
 function show(d){
   date=d
   month.value=d.slice(0,7)
   const [y,m,day]=d.split('-').map(Number)
   const length=new Date(Date.UTC(y,m,0)).getUTCDate()
   let html=Array.from('日一二三四五六',x=>'<small>'+x+'</small>').join('')
   for(let i=1;i<=length;i++){
     const s=Solar.fromYmd(y,m,i),l=s.getLunar(),f=l.getFoto(),marks=fasts(f),fest=f.getOtherFestivals()
     if(i===1)html+='<span></span>'.repeat(s.getWeek())
     const icon=moonIcon(l.getDay())
     const desc=[...marks,...fest].join(' ')
     html+='<button data-date="'+s.toYmd()+'" aria-pressed="'+(i===day)+'" title="'+desc+'">'+icon+i+'<small>'+l.getDayInChinese()+'</small><span>'+(marks.length?'●':'')+(fest.length?'<em>●</em>':'')+'</span></button>'
     if(i===day)$('#sky').innerHTML=icon+'<div><small>'+d+'　佛历 '+f.toString()+'</small><h3>'+l.getYueXiang()+'</h3><p>'+(desc||'今日无特别标注')+'</p><a href="/huangli/?date='+d+'">查看当天黄历　›</a></div>'
   }
   $('#calendar').innerHTML=html
   history.replaceState(null,'','?date='+d)
 }
 month.onchange=()=>{if(valid(month.value+'-01'))show(month.value+'-01')}
 $('#calendar').onclick=e=>{const b=e.target.closest('button');if(b)show(b.dataset.date)}
 show(date)
}
if($('#strike')){
 let audio,mode='wood',sound=true
 const counts={wood:0,beads:0}
 const fallback=()=>$('#storage').textContent='存储不可用，本次计数仅保留至页面关闭。'
 for(const key in counts)try{counts[key]=Number(localStorage.getItem('gx.'+key))||0}catch{fallback()}
 function update(){
   $('#counter').textContent=(mode==='wood'?'敲击 ':'拨珠 ')+counts[mode]+' 次'
   try{localStorage.setItem('gx.'+mode,counts[mode])}catch{fallback()}
 }
 for(const key in counts)$('#'+key).onclick=()=>{
   mode=key
   $('#fish').style.display=key==='wood'?'':'none'
   $('#strand').style.display=key==='beads'?'':'none'
   $('#strike').ariaLabel=key==='wood'?'敲木鱼':'拨念珠'
   for(const id in counts)$('#'+id).setAttribute('aria-pressed',String(key===id))
   update()
 }
 $('#sound').onclick=()=>{sound=!sound;$('#sound').textContent=sound?'声音开':'声音关'}
 $('#clear').onclick=()=>{counts[mode]=0;update()}
 $('#strike').onclick=()=>{
   counts[mode]++;update()
   const tag=document.createElement('span')
   tag.textContent=mode==='wood'?'功德 +1':'烦恼 −1'
   $('#strike').append(tag)
   setTimeout(()=>tag.remove(),800)
   if(!sound)return
   try{
     audio??=new AudioContext()
     if(audio.state==='suspended')audio.resume()
     const t=audio.currentTime
     for(const [freq,amp,decay] of mode==='wood'?[[620,.21,.24],[1040,.09,.11],[1740,.04,.04]]:[[1220,.09,.075],[1860,.05,.03]]){
       const o=audio.createOscillator(),v=audio.createGain()
       o.frequency.value=freq*Number($("#timbre").value)
       v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(amp,t+.003);v.gain.exponentialRampToValueAtTime(.0001,t+decay)
       o.connect(v).connect(audio.destination);o.start(t);o.stop(t+decay)
     }
   }catch{$('#sound').textContent='声音不可用';sound=false}
 }
 update()
 const verses=['观自在菩萨，行深般若波罗蜜多时。','照见五蕴皆空，度一切苦厄。','色不异空，空不异色。','色即是空，空即是色。','受想行识，亦复如是。','不生不灭，不垢不净，不增不减。','心无罣碍，无罣碍故，无有恐怖。']
 let index=Date.parse(today)/86400000%verses.length
 const input=$('#copy textarea'),clean=s=>s.replace(/[，。！？、,.\s]/g,'')
 input.oninput=()=>{
   const target=clean(verses[index]),typed=clean(input.value)
   $('#written').textContent=typed===target?'抄写完成':target.startsWith(typed)?typed.length+' / '+target.length+' 字':'请对照原文再读一遍'
 }
 function verse(){$('#sutra').textContent=verses[index];input.value='';input.oninput()}
 $('#another').onclick=()=>{index=(index+1)%verses.length;verse()}
 verse()
}
if($('#shake')){
 const lots=json('#lotdata'),shake=$('#shake'),cast=$('#cast'),msg=$('#message')
 let lot
 shake.onclick=()=>{
   shake.disabled=true;cast.hidden=true
   $('#answer').replaceChildren();$('#cups').replaceChildren()
   $('#pot').classList.add('rock');msg.textContent='摇签中…'
   setTimeout(()=>{
     lot=lots[pick(lots.length)]
     $('#pot').classList.remove('rock')
     msg.textContent='第 '+lot.lot+' 签，请掷筊确认。'
     shake.disabled=false;shake.textContent='重新摇签';cast.hidden=false
   },650)
 }
 cast.onclick=()=>{
   const a=pick(2),b=pick(2)
   $('#cups').innerHTML=[a,b].map(n=>'<span class="cup'+n+'">'+(n?'凸':'平')+'</span>').join('')
   cast.hidden=a!==b||!!a
   msg.textContent=a!==b?'圣筊 · 第 '+lot.lot+' 签':a?'阴筊 · 请重新摇签':'笑筊 · 可再掷一次'
   if(a!==b)$('#answer').innerHTML='<section><h2>第 '+lot.lot+' 签 · '+lot.rank+'</h2><p>'+lot.poem.join('，')+'。</p><p>'+lot.note+'。</p><a href="/lots/'+lot.lot+'/">打开签文页　›</a></section>'
 }
}
if($('#choose')){
 const cards=document.querySelectorAll('.runes section')
 const size=$('#runeCount'),target=$('#rune')
 size.onchange=()=>{target.replaceChildren();$('#choose').textContent='抽取'+({1:'一',3:'三',5:'五'})[size.value]+'枚'}
 $('#choose').onclick=()=>{
  const pool=Array.from(cards)
  target.replaceChildren(...({1:['此刻'],3:['来路','当下','下一步'],5:['所问','阻力','资源','可尝试的行动','回看与调整']})[size.value].map(label=>{
   const item=pool.splice(pick(pool.length),1)[0].cloneNode(true)
   item.querySelector('h2').prepend(label+' · ');return item
  }))
 }
}
if($('#calc')){
 const form=$('#calc'),kind=form.dataset.kind,instant=$('#instant')
 if(kind!=='bazi')instant.value=new Date(Date.now()+8*3600000).toISOString().slice(0,16)
 form.oninput=()=>{$('#answer').replaceChildren();document.querySelectorAll('.elements .dayMaster').forEach(el=>el.classList.remove('dayMaster'))}
 if($('#method'))$('#method').onchange=()=>{
   const digits=$('#method').value==='digits'
   instant.disabled=$('#moment').hidden=digits
   $('#nums').hidden=!digits
   document.querySelectorAll('#nums input').forEach(x=>x.disabled=!digits)
 }
 form.onsubmit=e=>{
   e.preventDefault()
   let l,values,result
   if(instant.disabled)values=[...document.querySelectorAll('#nums input')].map(x=>x.valueAsNumber)
   else{
     const [y,m,d,h,min]=instant.value.split(/[-T:]/).map(Number)
     l=Solar.fromYmdHms(y,m,d,h,min,0).getLunar()
     values=[Math.abs(l.getMonth()),l.getDay(),l.getTimeZhiIndex()+1]
   }
   const [m,d,h]=values
   if(kind==='liuren'){
     const names=['大安','留连','速喜','赤口','小吉','空亡']
     const note=['稳住节奏，先完成熟悉的事。','若有拖延，看看还缺哪一步。','收到消息时，记得及时回应。','分歧之中，先把话听完。','留意一次小小的合作机会。','暂时没有答案，可以先留白。']
     let pos=0
     const steps=values.map(n=>{pos=(pos+n-1)%6;return names[pos]})
     result='<h2>'+names[pos]+'</h2><p>'+note[pos]+'</p><p>'+values.join('、')+'　→　'+steps.join(' → ')+'</p><small>从大安数一，后两轮从上次落宫起一，依次循环 '+names.join('、')+'。</small>'
   }else if(kind==='meihua'){
     const tri=json('#tri'),book=json('#hex')
     const year=l.getYearZhiIndex()+1,sum=year+m+d,total=sum+h
     const up=tri[(sum-1)%8],down=tri[(total-1)%8],n=(total-1)%6+1
     const bits=up.bits+down.bits, change=[...bits]
     change[6-n]=1-change[6-n]
     const a=book.find(g=>g.bits===bits),b=book.find(g=>g.bits===change.join(''))
     result='<h2>'+a.title+' 之 '+b.title+'</h2><p>年支、农历月、日相加为 '+year+' + '+m+' + '+d+' = '+sum+'，再加时支序数 '+h+' 得 '+total+'。分别除八取余，得上'+up.name+'、下'+down.name+'。总数除六取余，第 '+n+' 爻动。余零取满数。</p><div class="compare">'+[a,b].map(g=>'<a href="/yijing/'+g.id+'/">'+g.title+symbol(g.bits)+g.body[0]+'</a>').join('')+'</div><p>'+a.body[n]+'</p>'
     const phases='木火土金水',elem=t=>({乾:'金',兑:'金',离:'火',震:'木',巽:'木',坎:'水',艮:'土',坤:'土'})[t.name]
     const desc=g=>{
      const pair=[g.bits.slice(0,3),g.bits.slice(3)].map(x=>tri.find(t=>t.bits===x))
      const [ti,yong]=n<=3?pair:pair.reverse()
      const step=(phases.indexOf(elem(yong))-phases.indexOf(elem(ti))+5)%5
      return g.title+' · 体 '+ti.name+elem(ti)+'，用 '+yong.name+elem(yong)+' · '+['比和','体生用','体克用','用克体','用生体'][step]
     }
     const middle=book.find(g=>g.bits===bits.slice(1,4)+bits.slice(2,5))
     result+='<h3>体用与互卦</h3><p>采用梅花易数常见动静分体用法。动爻所在经卦为用，静侧为体。互卦取三四五爻为上、二三四爻为下。互变沿用原来的体用位置。仅供民俗研习。</p>'+[a,middle,b].map((g,j)=>'<p><a href="/yijing/'+g.id+'/">'+['本','互','变'][j]+' · '+desc(g)+'</a></p>').join('')
   }else{
     const ec=l.getEightChar();ec.setSect(2)
     const cols=['Year','Month','Day','Time']
     const read=(c,s)=>ec['get'+c+s]()
     const elements=cols.map(c=>read(c,'WuXing')).join('')
     document.querySelectorAll('.elements text').forEach(node=>node.classList.toggle('dayMaster',node.textContent===elements[4]))
     result='<h2>四柱 · '+l.toString()+'</h2><p>日主　'+ec.getDayGan()+' · '+elements[4]+'　<a href="#five">看五行生克与十神　›</a></p><table><tr><th>项目</th><th>年柱</th><th>月柱</th><th>日柱</th><th>时柱</th></tr>'+
       Object.entries({干支:'',五行:'WuXing',藏干:'HideGan',干神:'ShiShenGan',支神:'ShiShenZhi',纳音:'NaYin'}).map(([label,s])=>'<tr><th>'+label+'</th>'+cols.map(c=>'<td>'+[read(c,s)].flat().join('<br>')+'</td>').join('')+'</tr>').join('')+'</table><h2>八字五行计数</h2>'+
       [...'木火土金水'].map(x=>{const n=elements.split(x).length-1;return '<div class="meter">'+x+' <meter value="'+n+'" max="8"></meter> '+n+'</div>'}).join('')
   }
   $('#answer').innerHTML='<section>'+result+'</section>'
 }
}
})()

