(()=>{
 const section=location.pathname.split('/')[1]
 const live=['tarot','lots','poem'].includes(section)&&$('#answer')
 const chapter=section==='library'&&$('article.reader')
 const target=chapter||live||$('#leaf')||($('#detail')&&$('#daily'))||(['tarot','poem','lots','guandi','yuelao'].includes(section)&&$('article'))
 if(!target)return
 const line=document.createElement('div')
 line.className='posterLine'
 line.innerHTML='<button class="posterBtn">'+(section==='leaf'?'保存壁纸 / 分享海报':'生成分享海报')+'</button>'
 if(live){
   function check(){line.hidden=!live.querySelector('h2')}
   new MutationObserver(check).observe(live,{childList:true,subtree:true});check()
 }
 if(section==='leaf')target.append(line)
 else target.after(line)
 const button=line.firstChild
 const modal=document.createElement('dialog')
 modal.id='posterBox'
 modal.innerHTML='<form method="dialog"><button aria-label="关闭海报">×</button></form><img alt="海报预览"><a class="cta" download="观象.png">保存图片</a><button hidden>系统分享</button><p><small>也可以长按图片保存</small></p>'
 gxIcon(modal.querySelector('button'),'close')
 document.body.append(modal)
 let objectURL
 const val=s=>$(s)?.textContent.trim()||''
 const many=s=>[...document.querySelectorAll(s)].map(n=>n.textContent.trim())
 function material(){
   if(chapter){
    const title=document.title.replace(/ · 观象$/,'')
    const lines=Array.from(chapter.querySelectorAll('.gxOriginal p')).map(p=>p.lastChild.textContent.trim()).join('')
    return [title,[lines.slice(0,105)+(lines.length>105?'…':''),'','观象典籍书院 · 原文节选']]
   }
   if(section==='huangli')return [date,[val('.date b'),val('.stems'),...many('.luck')]]
   if(section==='leaf')return [val('#leaf h1'),[val('#poet'),...val('#poetry').split('\n'),'',val('#saying'),val('#origin'),val('#leafDate')]]
   if(live){
     if(section==='poem')return [val('#slip h3'),val('#slip p').split('。').filter(Boolean).map(l=>l+'。')]
     if(section==='tarot')return ['塔罗 · '+val('.modes [aria-pressed=true]'),many('#answer h2')]
     return [val('#answer h2'),many('#answer p')]
   }
   const title=val('article h1')
   if(section==='tarot')return [title,['正位　'+val('article p'),'逆位　'+many('article p')[1]]]
   if(section==='lots')return [val('.lot .center small'),[title,...many('.lot .center div')]]
   return [title,[val('article .center small'),...many('article .center p')]]
 }
 async function image(src){
   const im=new Image();im.src=src;await im.decode();return im
 }
 async function paint(){
   const [title,lines]=material()
   const canvas=document.createElement('canvas'),w=1080,h=section==='leaf'?1920:1536
   canvas.width=w;canvas.height=h
   const c=canvas.getContext('2d'),[bg,logo]=await Promise.all([image(chapter?'/medium/zen/'+(Number(location.pathname.split('/')[3])%30+1)+'.webp':'/lake.webp'),image('/logo.svg')])
   c.fillStyle='#faf6e9';c.fillRect(0,0,w,h)
   const scale=Math.max(w/bg.width,h*.5/bg.height)
   c.drawImage(bg,w-bg.width*scale,h-bg.height*scale,bg.width*scale,bg.height*scale)
   const wash=c.createLinearGradient(0,h*.50,0,h)
   wash.addColorStop(0,'#faf6e9');wash.addColorStop(.54,'#faf6e9bf');wash.addColorStop(1,'#faf6e926')
   c.fillStyle=wash;c.fillRect(0,0,w,h)
   c.strokeStyle='#988765';c.lineWidth=2;c.strokeRect(38,38,w-76,h-76)
   c.drawImage(logo,402,100,276,90)
   c.textAlign='center';c.fillStyle='#1d4139'
   const font=n=>{c.font=n+'px "Songti SC",SimSun,serif'}
   font(72);c.fillText(title,540,332,900)
   c.fillStyle='#a14332';c.fillRect(485,390,110,4)
   c.fillStyle='#253832'
   let y=496
   if(section==='tarot'){
     const cards=live?[...document.querySelectorAll('#spread a')]:[$('article img.rws')]
     const width=Math.min(188,854/cards.length)
     for(const [i,a] of cards.entries()){
       const im=await image(live?'/cards/'+a.getAttribute('href').split('/')[2]+'.webp':a.src)
       c.save();c.translate(540+(i-(cards.length-1)/2)*(width+12),y-35+width*.88)
       if(a.classList.contains('rev'))c.rotate(Math.PI)
       c.drawImage(im,-width/2,-width*.88,width,width*1.76);c.restore()
     }
     y+=width*1.76+55
   }
   let rows=[],size=section==='leaf'?51:46
   do{
     font(size);rows=[]
     for(const l of lines){
       let row=''
       for(const ch of l){
         if(c.measureText(row+ch).width>895){rows.push(row);row=''}
         row+=ch
       }
       rows.push(row)
     }
     if(y+rows.length*size*1.76<h-150)break
     size-=2
   }while(size>=24)
   c.shadowColor='#fff9e6';c.shadowBlur=8
   for(const row of rows){c.fillText(row,540,y);y+=size*1.76}
   c.shadowBlur=0
   c.fillStyle='#faf6e9e6';c.fillRect(308,h-155,464,66)
   c.fillStyle='#284940';font(30);c.fillText('gx.dosbat.com',540,h-110);window.GXstamp?.(c,location.origin+location.pathname,860,h-204,142)
   return new Promise(resolve=>canvas.toBlob(resolve))
 }
 button.onclick=async()=>{
   button.disabled=true
   try{
     if(!window.GXstamp)await window.loadSeal()
     const blob=await paint()
     if(objectURL)URL.revokeObjectURL(objectURL)
     objectURL=URL.createObjectURL(blob)
     modal.querySelector('img').src=modal.querySelector('a').href=objectURL
     const share=modal.querySelector('button[hidden],a + button')
     const data={files:[new File([blob],'观象.png',{type:'image/png'})]}
     share.hidden=!navigator.canShare?.(data)
     share.onclick=async()=>{try{await navigator.share(data)}catch(e){if(e.name!=='AbortError')modal.querySelector('small').textContent='请保存图片后分享'}}
     modal.showModal()
   }catch{button.textContent='图片未加载，请联网后重试'}finally{button.disabled=false}
 }
})()
