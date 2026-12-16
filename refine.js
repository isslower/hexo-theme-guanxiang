(()=>{
 const root=document.documentElement,btn=$('#motionSwitch')
 function motion(off){
  root.classList.toggle('still',off)
  btn.textContent=off?'开启动效':'关闭动态效果'
 }
 try{motion(localStorage.getItem('gx.still')==='1')}catch{}
 btn.onclick=()=>{motion(!root.classList.contains('still'));try{localStorage.setItem('gx.still',root.classList.contains('still')?'1':'0')}catch{}}
 const scene=()=>{
  const hero=$('#daily')
  if(!hero)return
  const i=+hero.dataset.season
  const group=document.createElement('div')
  group.className='drift'
  group.ariaHidden='true'
  group.innerHTML='<svg viewBox="0 0 130 44" width="96" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 24Q14 21 21 32Q25 22 40 21M54 11Q67 8 73 18Q80 7 94 5M84 34Q97 33 102 40Q109 30 123 30"/></svg>'+Array.from({length:12},(_,j)=>'<i style="left:'+(j*8)+'%;animation-delay:-'+j*1.7+'s"></i>').join('')
  hero.append(group)
 }
 scene();window.addEventListener('gx-day',scene)
 const art={theme:'M16 3A10 10 0 1 0 21 17A10 10 0 0 1 16 3',back:'M15 4L7 12L15 20',next:'M9 4L17 12L9 20'}
 for(const [s,k] of [['[data-step="-1"]','back'],['[data-step="1"]','next']]){
  const update=()=>{if($(s))$(s).innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="'+art[k]+'"/></svg>'}
  update();window.addEventListener('gx-day',update)
 }
})()
