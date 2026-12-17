(()=>{
 const sliders=[...document.querySelectorAll('.slider input')],minutes=$('#minutes'),start=$('#listen')
 let attempt=0
 let ctx,buses=[],timer,end,remaining,playing=false
 function mix(){
   sliders.forEach((s,i)=>{
     s.nextElementSibling.textContent=s.value+'%'
     if(ctx)buses[i].gain.setTargetAtTime((s.value/100)**1.5*.5,ctx.currentTime,.06)
   })
 }
 function adjust(values){
  sliders.forEach((el,i)=>el.value=values[i]);mix()
  try{localStorage.setItem('gx.mix',JSON.stringify(sliders.map(el=>+el.value)))}catch{}
 }
 sliders.forEach(s=>s.oninput=()=>adjust(sliders.map(x=>x.value)))
 const scenes=[[34,0,0,30,0,0],[0,40,0,0,23,0],[0,0,12,0,0,35],[0,0,0,0,0,0]]
 document.querySelectorAll('#mixes button').forEach((el,i)=>el.onclick=()=>adjust(scenes[i]))
 try{const old=JSON.parse(localStorage.getItem('gx.mix'));if(Array.isArray(old)&&old.length===6)adjust(old)}catch{}
 let phase='',rounds=0
 function prepare(mode){
   phase=mode;minutes.value=mode==='专注'?25:5;stop(true)
   start.textContent='开始'+mode
   $('#round').textContent='本页已完成 '+rounds+' 轮专注'
 }
 $('#focus25').onclick=()=>prepare('专注')
 $('#break5').onclick=()=>prepare('小憩')
 function note(track,hz,duration,volume,delay=0){
   const osc=ctx.createOscillator(),env=ctx.createGain(),t=ctx.currentTime+delay
   osc.frequency.value=hz
   env.gain.setValueAtTime(0,t)
   env.gain.linearRampToValueAtTime(volume,t+.015)
   env.gain.exponentialRampToValueAtTime(.0001,t+duration)
   osc.connect(env).connect(buses[track])
   osc.start(t);osc.stop(t+duration)
 }
 let beat=0
 function phrase(){
   const seq=[196,220,293.66,329.63,392,440,392,293.66,246.94,220]
   const f=seq[beat%seq.length]
   if(beat%3===0)for(const ratio of [1,2.71,4.1])note(2,f*3*ratio,4,.24/ratio)
   for(const ratio of [1,2,3,4,5])note(3,f*ratio,3/Math.sqrt(ratio),.45/ratio)
   beat++
 }
 function setup(){
   const Audio=window.AudioContext||window.webkitAudioContext
   ctx=new Audio()
   const current=ctx
   current.onstatechange=()=>{
    if(ctx===current&&playing&&['suspended','interrupted'].includes(current.state)){
     stop(false)
     $('#soundStatus').textContent='设备中断了声音，点继续恢复静坐。'
    }
   }
   buses=sliders.map(()=>{const b=ctx.createGain();b.connect(ctx.destination);return b})
   mix()
   const noise=ctx.createBuffer(1,ctx.sampleRate*6,ctx.sampleRate),data=noise.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
   for(const i of [0,1,4,5]){
     const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
     source.buffer=noise;source.loop=true;source.playbackRate.value=i?.78:1
     filter.type=i?'lowpass':'bandpass';filter.frequency.value=[2600,550,0,0,1450,330][i]
     const wave=ctx.createOscillator(),amp=ctx.createGain()
     wave.frequency.value=[.09,.31,0,0,.16,.055][i];amp.gain.value=i===5?145:i?230:400
     wave.connect(amp).connect(filter.frequency);wave.start()
     source.connect(filter).connect(buses[i]);source.start()
   }
 }
 function display(){
   const n=Math.ceil(remaining/1000)
   $('#clockface').textContent=[Math.floor(n/60),n%60].map(v=>String(v).padStart(2,'0')).join(':')
 }
 function stop(reset,done=false){
   $('#still').classList.remove('burn')
   if(done&&phase!=='小憩')recordSit()
   attempt++;start.disabled=false;clearInterval(timer)
   if(playing)remaining=Math.max(0,end-Date.now())
   playing=false
   if(reset||done){
     if(ctx){ctx.onstatechange=null;ctx.close().catch(()=>{})}
     ctx=null;minutes.disabled=false
     remaining=done?0:+minutes.value*60000
   }else if(ctx&&ctx.state==='running')ctx.suspend().catch(()=>{})
   start.textContent=reset||done?'开始静坐':'继续'
   $('#soundStatus').textContent=done?'静坐结束，慢慢睁开眼睛。':reset?'可混合六种声音，也可以全静音。':'已暂停'
   display()
 }
 start.onclick=async()=>{
   if(playing){stop(false);return}
   if(!remaining)remaining=+minutes.value*60000
   const token=++attempt
   start.disabled=true
   try{
     if(!ctx)setup()
     await ctx.resume()
     if(token!==attempt)return
     $('#soundStatus').textContent='' + (phase||'静坐')+'中　·　自然呼吸'
   }catch{
     if(token!==attempt)return
     if(ctx){ctx.close().catch(()=>{});ctx=null}
     $('#soundStatus').textContent='当前设备无法播放声音，计时仍可使用。'}
   start.disabled=false
   minutes.disabled=true;playing=true;start.textContent='暂停'
   end=Date.now()+remaining
   let next=0
   function tick(){
     remaining=Math.max(0,end-Date.now())
     if(!remaining){
       stop(false,true)
       if(phase){
         if(phase==='专注')rounds++
         prepare(phase==='专注'?'小憩':'专注')
         $('#soundStatus').textContent='本段已结束，准备好后开始'+phase+'。'
       }
       return
     }
     if(ctx&&ctx.state==='running'&&Date.now()>=next){phrase();next=Date.now()+2800}
     display()
   }
   timer=setInterval(tick,250);tick()
 }
 $('#resetTime').onclick=minutes.onchange=()=>{phase='';stop(true)}
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&playing){stop(false);$('#soundStatus').textContent='已切到后台，静坐暂停，返回后点继续。'}
  else if(document.hidden&&start.disabled)stop(true)
 })
 window.addEventListener('pagehide',()=>stop(true))
 mix();stop(true)
 const month=$('#stillMonth');month.value=today.slice(0,7)
 let log={}
 try{log=JSON.parse(localStorage.getItem('gx.sit')||'{}')}catch{}
 function report(){
  const totals=Object.entries(log).filter(([d])=>d.startsWith(month.value)).sort()
  $('#stillDays').textContent=totals.map(([d,n])=>d.slice(-2)+' 日 · '+n+' 分钟').join('　')||'这个月尚无记录。'
  const i=(Object.keys(log).length-1*(today in log))%7
  $('#sevenDay').textContent='第 '+(i+1)+' 日 · '+['听一段雨声，分清远近。','观察莲瓣开合，放松肩膀。','写一个心字，留意笔锋。','想起一份善意，送出感谢。','让一个尚无答案的问题随灯远去。','静坐片刻，只听钟声的尾音。','回想这一周，留下最喜欢的练习。'][i]
 }
 month.onchange=report;report()
 function recordSit(){
  log[today]=(log[today]||0)+Number(minutes.value)
  try{localStorage.setItem('gx.sit',JSON.stringify(log))}catch{}
  report()
 }
 for(const [s,f] of [['#gong',293],['#drum',91]])$(s).onclick=async()=>{
  const a=new AudioContext();await a.resume()
  for(const ratio of [1,2.01,3.79]){
   const o=a.createOscillator(),g=a.createGain();o.frequency.value=f*ratio
   const t=a.currentTime,d=f===91?.64:4
   if(f===91)o.frequency.exponentialRampToValueAtTime(48*ratio,t+.25)
   g.gain.setValueAtTime(.15/ratio,t);g.gain.exponentialRampToValueAtTime(.0001,t+d)
   o.connect(g).connect(a.destination);o.start();o.stop(t+d)
  }
  setTimeout(()=>a.close(),5000)
 }
 $('#floatLamp').onclick=()=>{
  const el=$('#lightBoat');el.textContent=$('#wish').value||'平安';$('#wish').value=''
  el.classList.remove('float');void el.offsetWidth;el.classList.add('float')
  el.onanimationend=()=>{el.textContent='';el.classList.remove('float')}
 }
 $('#scent').onclick=()=>{if(!playing)start.click();$('#still').classList.add('burn');$('#stillInfo').textContent='香已点燃 · 时间见上方计时器'}
 $('#breathe').onclick=e=>{const on=$('#lotus').classList.toggle('open');e.target.textContent=on?'停止开合':'莲花呼吸'}
 const pad=$('#inkPad'),pen=pad.getContext('2d'),letters='观自在菩萨行深般若波罗蜜多时照见五蕴皆空度一切苦厄'
 let pos=0,undo=[]
 function progress(){
   $('#inkNo').textContent=(pos+1)+' / '+letters.length
   try{localStorage.setItem('gx.inkPos',pos)}catch{}
 }
 try{pos=Math.max(0,Math.min(letters.length-1,parseInt(localStorage.getItem('gx.inkPos'))||0))}catch{}
 $('#prevInk').onclick=()=>{pos=(pos+letters.length-1)%letters.length;clear()}
 $('#undoInk').onclick=()=>{if(undo.length)pen.putImageData(undo.pop(),0,0)}
 $('#saveInk').onclick=()=>{const a=document.createElement('a');a.download='观象-'+letters[pos]+'.png';a.href=pad.toDataURL();a.click()}
 function clear(){undo=[];progress()
  pen.fillStyle='#fcf3da';pen.fillRect(0,0,520,520);pen.textAlign='center';pen.textBaseline='middle';pen.font='410px KaiTi,serif';pen.fillStyle='#dcb7a5';pen.fillText(letters[pos],260,275)
  pen.strokeStyle='#25483c';pen.lineWidth=13;pen.lineCap='round'
 }
 clear();$('#cleanInk').onclick=clear;$('#nextInk').onclick=()=>{pos=(pos+1)%letters.length;clear()}
 pad.onpointerdown=e=>{if(!e.isPrimary)return;undo.push(pen.getImageData(0,0,520,520));if(undo.length>12)undo.shift();pad.setPointerCapture(e.pointerId);pen.beginPath();pen.moveTo(e.offsetX*520/pad.clientWidth,e.offsetY*520/pad.clientHeight)}
 pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId)){pen.lineWidth=5+18*(e.pressure||.5);pen.lineTo(e.offsetX*520/pad.clientWidth,e.offsetY*520/pad.clientHeight);pen.stroke();pen.beginPath();pen.moveTo(e.offsetX*520/pad.clientWidth,e.offsetY*520/pad.clientHeight)}}

})()
