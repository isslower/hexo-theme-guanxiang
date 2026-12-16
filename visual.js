(()=>{
 const box=document.querySelector('#lightbox')
 if(box){
  const links=[...document.querySelectorAll('.zoomPlate')]
  let index=0
  function open(i){
   index=(i+links.length)%links.length
   const image=links[index].querySelector('img')
   Object.assign(box.querySelector('img'),{alt:image.alt,src:links[index].href})
   box.querySelector('b').textContent=image.alt+'　'+(index+1)+' / '+links.length
   if(!box.open)box.showModal()
  }
  links.forEach((a,i)=>a.onclick=event=>{if(!event.ctrlKey&&!event.metaKey){event.preventDefault();open(i)}})
  box.querySelectorAll('[data-shift]').forEach(b=>b.onclick=()=>open(index+Number(b.dataset.shift)))
  box.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();open(index+(e.key==='ArrowRight'?1:-1))}}
  let x
  box.ontouchstart=e=>x=e.touches[0].clientX
  box.ontouchend=e=>{const d=e.changedTouches[0].clientX-x;if(Math.abs(d)>60)open(index+(d<0?1:-1))}
 }
 const done=()=>document.documentElement.classList.add('inkReady')
 window.addEventListener('load',done)
 window.addEventListener('pageshow',done)
 setTimeout(done,2400)
})()
