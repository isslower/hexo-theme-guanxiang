(()=>{
 const box=document.querySelector('#lightbox')
 if(box){
  const links=[...document.querySelectorAll('.zoomPlate')]
  let index=0
  function open(i){
   sequence++;index=(i+links.length)%links.length
   box.querySelector('img').style.transform='';box.querySelector('img').style.cursor='zoom-in'
   const image=links[index].querySelector('img')
   picture.src=image.currentSrc||image.src
   picture.alt=image.alt
   zoom.textContent='放大细看'
   download.href=links[index].href;download.download=image.alt+'.webp'
   read.href=links[index].closest('figure').querySelector('figcaption a:last-child').href
   if(!navigator.connection?.saveData)detail(links[index].href.replace('/art/','/medium/'))
   box.querySelector('b').textContent=image.alt+'　'+(index+1)+' / '+links.length
   if(!box.open)box.showModal()
  }
  links.forEach((a,i)=>a.onclick=event=>{if(!event.ctrlKey&&!event.metaKey){event.preventDefault();open(i)}})
  box.querySelectorAll('[data-shift]').forEach(b=>b.onclick=()=>open(index+Number(b.dataset.shift)))
  box.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();open(index+(e.key==='ArrowRight'?1:-1))}}
  const picture=box.querySelector('img')
  const zoom=box.querySelector('#artZoom'),download=box.querySelector('#artGet'),read=box.querySelector('#artRead')
  let sequence=0
  async function detail(url){
   const token=++sequence,current=index,im=new Image();im.src=url
   try{await im.decode();if(token===sequence&&index===current)picture.src=url}catch{}
  }
  zoom.onclick=()=>magnify(.5,.5)
  picture.style.cursor='zoom-in';picture.title='点击局部放大，再点还原'
  function magnify(x,y){
   const on=!picture.style.transform
   picture.style.transformOrigin=(x*100)+'% '+(y*100)+'%'
   picture.style.transform=on?'scale(2.3)':''
   picture.style.cursor=on?'zoom-out':'zoom-in'
   zoom.textContent=on?'还原全图':'放大细看'
   if(on)detail(links[index].href)
  }
  picture.onclick=e=>magnify(e.offsetX/picture.clientWidth,e.offsetY/picture.clientHeight)
  picture.onpointermove=e=>{
   if(!picture.style.transform||e.pointerType==='touch')return
   const r=picture.parentElement.getBoundingClientRect()
   picture.style.transformOrigin=((e.clientX-r.left)/r.width*100)+'% '+((e.clientY-r.top)/r.height*100)+'%'
  }
  let x
  box.ontouchstart=e=>x=e.touches[0].clientX
  box.ontouchend=e=>{const d=e.changedTouches[0].clientX-x;if(Math.abs(d)>60)open(index+(d<0?1:-1))}
 }
 const done=()=>document.documentElement.classList.add('inkReady')
 window.addEventListener('load',done)
 window.addEventListener('pageshow',done)
 setTimeout(done,2400)
})()
