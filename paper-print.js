document.addEventListener('click',async e=>{
 const btn=e.target.closest('[data-paper]')
 if(!btn)return
 btn.disabled=true
 const pic=new Image(),title=btn.dataset.paper
 try{
  pic.src=btn.closest('figure').querySelector('.zoomPlate').href
  await pic.decode()
  const c=document.createElement('canvas'),ctx=c.getContext('2d')
  c.width=2560;c.height=1440
  ctx.fillStyle='#f8f6ef';ctx.fillRect(0,0,2560,1440)
  const scale=Math.min(2150/pic.width,1310/pic.height),w=pic.width*scale,h=pic.height*scale
  ctx.imageSmoothingQuality='high';ctx.drawImage(pic,1140-w/2,720-h/2,w,h)
  ctx.strokeStyle='#b79558';ctx.lineWidth=2;ctx.strokeRect(38,38,2484,1364)
  ctx.fillStyle='#24574b';ctx.textAlign='center'
  const size=Math.min(80,940/title.length)
  ctx.font=size+'px STKaiti,KaiTi,serif'
  Array.from(title).forEach((s,i)=>ctx.fillText(s,2375,690+(i-(title.length-1)/2)*size*1.2))
  ctx.fillStyle='#b64132';ctx.fillRect(2334,1200,82,136)
  ctx.fillStyle='#fff';ctx.font='54px serif';ctx.fillText('观',2375,1256);ctx.fillText('象',2375,1316)
  const blob=await new Promise(r=>c.toBlob(r,'image/webp',.91))
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob);a.download=title+'-观象.'+(blob.type==='image/webp'?'webp':'png');a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }catch{btn.textContent='下载失败 · 重试'}finally{btn.disabled=false}
})
