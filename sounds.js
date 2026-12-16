(()=>{
 const sliders=[...document.querySelectorAll('.slider input')],minutes=$('#minutes'),start=$('#listen')
 let ctx,buses=[],timer,end,remaining,playing=false
 function mix(){
   sliders.forEach((s,i)=>{
     s.nextElementSibling.textContent=s.value+'%'
     if(ctx)buses[i].gain.setTargetAtTime((s.value/100)**1.5*.5,ctx.currentTime,.06)
   })
 }
 sliders.forEach(s=>s.oninput=mix)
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
   ctx=new AudioContext()
   buses=sliders.map(()=>{const b=ctx.createGain();b.connect(ctx.destination);return b})
   mix()
   const noise=ctx.createBuffer(1,ctx.sampleRate*6,ctx.sampleRate),data=noise.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
   for(const i of [0,1]){
     const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
     source.buffer=noise;source.loop=true;source.playbackRate.value=i?.78:1
     filter.type=i?'lowpass':'bandpass';filter.frequency.value=i?550:2600
     const wave=ctx.createOscillator(),amp=ctx.createGain()
     wave.frequency.value=i?.31:.09;amp.gain.value=i?230:400
     wave.connect(amp).connect(filter.frequency);wave.start()
     source.connect(filter).connect(buses[i]);source.start()
   }
 }
 function display(){
   const n=Math.ceil(remaining/1000)
   $('#clockface').textContent=[Math.floor(n/60),n%60].map(v=>String(v).padStart(2,'0')).join(':')
 }
 function stop(reset,done=false){
   clearInterval(timer)
   if(playing)remaining=Math.max(0,end-Date.now())
   playing=false
   if(reset||done){
     if(ctx)ctx.close()
     ctx=null;minutes.disabled=false
     remaining=done?0:+minutes.value*60000
   }else ctx?.suspend()
   start.textContent=reset||done?'开始静坐':'继续'
   $('#soundStatus').textContent=done?'静坐结束，慢慢睁开眼睛。':reset?'可混合四种声音，也可以全静音。':'已暂停'
   display()
 }
 start.onclick=async()=>{
   if(playing){stop(false);return}
   if(!remaining)remaining=+minutes.value*60000
   start.disabled=true
   try{
     if(!ctx)setup()
     await ctx.resume()
     $('#soundStatus').textContent='静坐中　·　自然呼吸'
   }catch{$('#soundStatus').textContent='当前设备无法播放声音，计时仍可使用。'}
   start.disabled=false
   minutes.disabled=true;playing=true;start.textContent='暂停'
   end=Date.now()+remaining
   let next=0
   function tick(){
     remaining=Math.max(0,end-Date.now())
     if(!remaining){stop(false,true);return}
     if(ctx&&Date.now()>=next){phrase();next=Date.now()+2800}
     display()
   }
   timer=setInterval(tick,250);tick()
 }
 $('#resetTime').onclick=minutes.onchange=()=>stop(true)
 window.addEventListener('pagehide',()=>stop(true))
 mix();stop(true)
})()
