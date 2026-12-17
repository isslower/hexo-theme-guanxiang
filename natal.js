(()=>{
 const A=window.Astro,form=$('#natForm'),place=$('#natPlace'),output=$('#natOutput'),status=$('#natStatus')
 const cities=[['北京',39.904,116.407,8],['上海',31.23,121.47,8],['广州',23.13,113.26,8],['深圳',22.54,114.06,8],['杭州',30.27,120.16,8],['南京',32.06,118.8,8],['成都',30.57,104.07,8],['重庆',29.56,106.55,8],['武汉',30.59,114.31,8],['西安',34.26,108.94,8],['香港',22.32,114.17,8],['台北',25.03,121.56,8],['东京',35.68,139.69,9],['新加坡',1.35,103.82,8],['伦敦',51.51,-.13,0],['纽约',40.71,-74.01,-5],['悉尼',-33.87,151.21,10]]
 const inputs=['#natLat','#natLon','#natZone'].map(s=>$(s))
 cities.forEach(([name],i)=>place.add(new Option(name,i)));place.add(new Option('自定义',''))
 place.onchange=()=>{if(place.value!=='')inputs.forEach((el,i)=>el.value=cities[+place.value][i+1])}
 inputs.slice(0,2).forEach(el=>el.oninput=()=>place.value='')
 place.onchange();$('#natDate').value=today
 const signs='白羊 金牛 双子 巨蟹 狮子 处女 天秤 天蝎 射手 摩羯 水瓶 双鱼'.split(' ')
 const traits='开拓 坚持 交流 照料 表达 梳理 协调 探究 探索 规划 创新 共情'.split(' ')
 const bodies='Sun Moon Mercury Venus Mars Jupiter Saturn Uranus Neptune Pluto'.split(' ')
 const names='日 月 水 金 火 木 土 天 海 冥 升 顶'.split(' '),full='太阳 月亮 水星 金星 火星 木星 土星 天王星 海王星 冥王星 上升 天顶'.split(' ')
 const themes='自我表达 情绪需要 思考方式 审美与关系 行动力 扩展视野 责任与边界 独立与变化 想象力 深层转变 第一印象 公共角色'.split(' ')
 const norm=a=>(a%360+360)%360,sign=a=>Math.floor(a/30),rad=Math.PI/180
 const fmt=a=>signs[sign(a)]+'座 '+Math.floor(a%30)+'°'+String(Math.floor(a*60)%60).padStart(2,'0')+'′'
 function angles(time,obs){
  const rot=A.CombineRotation(A.Rotation_HOR_EQD(time,obs),A.Rotation_EQD_ECT(time))
  // Horizon basis is north, west, zenith. Intersect each plane with z = 0.
  const up=rot.rot[2],east=rot.rot[1].map(v=>-v)
  function node(n,side){
   const [x,y]=[-n[1],n[0]],dot=x*side[0]+y*side[1]
   if(Math.abs(dot)<1e-10)throw Error('交点重合，请调整时间。')
   return norm(Math.atan2(y,x)/rad+(dot<0?180:0))
  }
  return [node(up,east),node(east,up)]
 }
 const aspects=[[0,8,'合','聚焦'],[60,4,'六合','互助'],[90,6,'刑','磨合'],[120,6,'拱','顺畅'],[180,8,'冲','平衡']]
 function wheel(deg,pairs){
  const xy=(angle,r)=>[230-r*Math.cos((angle-deg[10])*rad),230+r*Math.sin((angle-deg[10])*rad)]
  const line=(p,q,c,w=1)=>'<path d="M'+p+'L'+q+'" stroke="'+c+'" stroke-width="'+w+'"/>'
  const label=(p,v,c='#ede1be',size=13)=>'<text x="'+p[0]+'" y="'+p[1]+'" fill="'+c+'" font-size="'+size+'" text-anchor="middle" dy=".35em">'+v+'</text>'
  let s='<svg class="natalWheel" viewBox="0 0 460 460" role="img" aria-label="回归黄道星盘，详细度数见下表">'
  for(const r of [102,124,184,216,222])s+='<circle cx="230" cy="230" r="'+r+'" fill="none" stroke="#ad9763"/>'
  for(let j=0;j<360;j+=5)s+=line(xy(j,j%30?179:102),xy(j,j%30?184:216),'#a89368',.7)
  for(let i=0;i<12;i++)s+=label(xy(i*30+15,200),signs[i])+label(xy((i+sign(deg[10]))*30+15,113),i+1,'#adcfc4',11)
  for(const [i,j,k] of pairs)s+=line(xy(deg[i],101),xy(deg[j],101),['#e7c782','#8dd3ce','#e98c77','#8dd3ce','#e98c77'][k],.8)
  const used=[]
  deg.forEach((v,i)=>{
   let a=v
   for(let j=1;used.some(b=>Math.abs(norm(a-b+180)-180)<9);j++)a=v+Math.ceil(j/2)*(j%2?9:-9)
   used.push(a)
   const c=i>=10?'#ffad8c':i<2?'#ffdd82':'#f4edd9'
   s+=line(xy(v,101),xy(a,141),c)+label(xy(a,154),names[i],c,16)
  })
  return s+'</svg>'
 }
 function draw(){
  try{
   const [lat,lon,z]=inputs.map(e=>+e.value)
   const time=new Date(Date.parse($('#natDate').value+'T'+$('#natTime').value+'Z')-z*3600000)
   const deg=bodies.map(b=>norm(A.Ecliptic(A.GeoVector(b,time,true)).elon)).concat(angles(time,new A.Observer(lat,lon,0)))
   const phase=A.MoonPhase(time)
   $('#phaseBirth').textContent='生日月相 · '+['新月','峨眉月','上弦','盈凸月','满月','亏凸月','下弦','残月'][Math.round(phase/45)%8]+' · 亮面约 '+Math.round(A.Illumination('Moon',time).phase_fraction*100)+'%'
   $('#partnerDate').value||=today
   function compare(t,label){
    const links=[]
    bodies.forEach((body,j)=>{
     const v=A.Ecliptic(A.GeoVector(body,t,true)).elon
     deg.slice(0,10).forEach((u,i)=>{
      const d=Math.abs(norm(v-u+180)-180)
      for(const [angle,orb,aspect] of aspects)if(Math.abs(d-angle)<=orb)links.push([Math.abs(d-angle),'本命'+full[i]+' · '+label+full[j]+'　'+aspect,themes[i]+' × '+themes[j]+' · '+({0:'两个主题聚在一起，能否分别说出各自的需要？',60:'找一件可以分工的小事，试试彼此借力。',90:'节奏不同，先说清最难退让的一点。',120:'哪些默契值得延续，又有哪些习惯需要重新确认？',180:'换到另一端看一看，如何给两边都留出空间？'})[angle]])
     })
    })
    $('#pairResult').innerHTML='<small>'+t.toISOString().slice(0,16)+' UTC · 按偏差排列</small>'+links.sort((a,b)=>a[0]-b[0]).map(([n,s,hint])=>'<p>'+s+' · '+n.toFixed(2)+'°<br><small>'+hint+'</small></p>').join('')
   }
   $('#pairResult').replaceChildren()
   $('#transits').onclick=()=>compare(new Date(),'行运')
   $('#compareTwo').onclick=()=>{
    const d=$('#partnerDate').value,h=$('#partnerTime').value,z=$('#partnerZone')
    if(!valid(d)||!h||!z.value||!z.checkValidity())return alert('请检查日期、时刻和时区')
    compare(new Date(Date.parse(d+'T'+h+'Z')-Number(z.value)*36e5),'对方')
   }
   $('#transits').disabled=$('#compareTwo').disabled=false
   const pairs=[]
   for(let i=0;i<10;i++)for(let j=0;j<i;j++){
    const d=Math.abs(norm(deg[i]-deg[j]+180)-180)
    const k=aspects.findIndex(([angle,orb])=>Math.abs(d-angle)<=orb)
    if(k>=0)pairs.push([i,j,k,Math.abs(d-aspects[k][0])])
   }
   pairs.sort((a,b)=>a[3]-b[3])
   status.textContent='世界时 '+time.toISOString().slice(0,16).replace('T',' ')+' · 回归黄道 · 整宫制'
   output.innerHTML='<div class="natGrid">'+wheel(deg,pairs)+'<div><button type="button" class="gxBtn" id="enlargeChart">放大星盘</button><h2>日月与上升</h2>'+[0,1,10].map(i=>'<p>'+full[i]+' · '+fmt(deg[i])+'<br><small>'+themes[i]+'　/　'+traits[sign(deg[i])]+'</small></p>').join('')+'<small>盘面左侧为上升方向。引线内端标注实际位置，红线为刑冲，青线为拱与六合，金线为合相。</small></div></div><h2>落座与宫位</h2><div class="natRows">'+deg.map((v,i)=>'<p data-lon="'+v+'"><b>'+full[i]+'</b>　'+fmt(v)+' · '+((sign(v)-sign(deg[10])+12)%12+1)+' 宫<br><small>'+themes[i]+' · '+traits[sign(v)]+'</small></p>').join('')+'</div><h2>行星相位</h2><details><summary>角度、容许度与读法</summary><p>先取黄经差的较小夹角，再看它与标准角相差多少。按偏差从小到大排列，容许度为本站演示设置。</p>'+aspects.map(([angle,orb,label],k)=>'<p>'+label+' · '+angle+'° ± '+orb+'°　'+['两个主题同时出现，怎样分辨各自的需要？','哪些资源能够相互补充？','两种需求发生摩擦时，先处理哪一项？','哪些事做来顺手，却常被忽略？','能否分别听见两端的立场？'][k]+'</p>').join('')+'<small>星体位置由 Astronomy Engine 计算，象征问句由观象编写，仅作文化阅读。<a href="https://github.com/cosinekitty/astronomy">计算库源代码</a></small></details><div class="natRows">'+(pairs.map(([i,j,k,o])=>'<p>'+full[j]+' · '+full[i]+'　'+aspects[k][2]+' '+aspects[k][0]+'°<br><small>'+aspects[k][3]+' · 偏差 '+o.toFixed(2)+'°</small></p>').join('')||'无容许度内的主要相位')+'</div>'
  }catch(e){output.replaceChildren();status.textContent=A?e.message:'星历未加载，请刷新页面重试。'}
 }
 const one=$('#signOne'),two=$('#signTwo')
 function match(){
  const i=+one.value,j=+two.value,d=Math.abs(i-j)
  const describe=k=>signs[k]+'座（'+'火土风水'[k%4]+'象 · '+['基本','固定','变动'][k%3]+'）偏重'+traits[k]
  $('#signRead').textContent=describe(i)+'，'+describe(j)+'。'+['同座 · 相似的习惯也可能带来相同的盲点。','相邻 · 轮流讲讲自己做决定的顺序。','相隔两宫 · 试着从共同兴趣里分工。','相隔三宫 · 找到节奏冲突时各自能让出的一步。','同元素 · 哪些默契还需要说出口？','相隔五宫 · 用实例解释彼此陌生的习惯。','对宫 · 先交换角色，再讨论差异。'][Math.min(d,12-d)]
 }
 for(const el of [one,two]){signs.forEach((s,i)=>el.add(new Option(s+'座',i)));el.onchange=match}
 two.value=6;match()
 const date=$('#numberDay'),result=$('#numberRead')
 date.max=today
 const words={1:'开创 · 哪件事可以先迈一步？',2:'协作 · 谁的意见还没听到？',3:'表达 · 把想法写成三句话。',4:'秩序 · 试着整理一处小空间。',5:'变化 · 换条熟悉之外的路。',6:'照顾 · 今天也给自己留一点时间。',7:'探问 · 为判断找一条反例。',8:'资源 · 重新安排一小时的用途。',9:'完成 · 给一件旧事收尾。',11:'觉察 · 区分直觉与事实。',22:'构建 · 把愿景拆成可以执行的小事。',33:'分享 · 传给别人一项会用到的技巧。'}
 function reduceDigits(raw){
  let n=Number(raw),steps=[raw]
  while(n>9&&![11,22,33].includes(n)){
   const digits=String(n).split('')
   n=digits.reduce((s,c)=>s+Number(c),0)
   steps.push(digits.join(' + ')+' = '+n)
  }
  return '<b>'+n+'</b> · '+words[n]+'<br><small>'+steps.join(' → ')+'</small>'
 }
 date.oninput=()=>{result.innerHTML=date.value&&date.checkValidity()?'<p>生命灵数 '+reduceDigits(date.value.replaceAll('-',''))+'</p><p>生日数 '+reduceDigits(date.value.slice(-2))+'</p>':'请选择有效生日。'}
 form.oninput=()=>{$('#phaseBirth').textContent='';$('#pairResult').replaceChildren();$('#transits').disabled=$('#compareTwo').disabled=true;output.replaceChildren();status.textContent='输入已更新，请重新绘制星盘。'}
 form.onsubmit=e=>{e.preventDefault();draw()};draw()
})()
