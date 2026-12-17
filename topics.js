(()=>{
 const data=id=>JSON.parse($(id).textContent)
 const solar=s=>Solar.fromYmd(...s.split('-').map(Number))
 if($('#inHistory')){
   const dates=data('#dates'),field=$('#inHistory')
   field.value=date
   field.onchange=()=>{
     const d=field.value
     $('#daySource').hidden=!valid(d);$('#onDay').textContent=''
     if(!valid(d)){$('#born').textContent='请输入 1901 至 2099 年的日期。';return}
     const [year,name,job]=dates[d.slice(5)],day=+d.slice(5,7)+'月'+ +d.slice(8)+'日'
     $('#born').innerHTML='<small>'+year+' 年 '+day+' · 诞辰</small><h1>'+name+'</h1><p>'+job+'</p>'
     $('#onDay').textContent=dates[d.slice(5)][3]||''
     $('#daySource').href='https://zh.wikipedia.org/zh-cn/'+day
     history.replaceState(null,'','?date='+d)
   }
   document.querySelectorAll('.monthEvent').forEach(link=>link.onclick=()=>{field.value=(field.value||today).slice(0,4)+'-'+link.dataset.md;field.onchange()})
   field.onchange()
 }
 if($('#festYear')){
   const field=$('#festYear');field.value=date.slice(0,4)
   field.oninput=()=>{
     const y=+field.value,els=[...document.querySelectorAll('.festDate')]
     if(!Number.isInteger(y)||y<1901||y>2099){els.forEach(el=>el.textContent='年份范围 1901–2099');return}
     const terms=Solar.fromYmd(y,6,1).getLunar().getJieQiTable()
     function md(m,d){
       return [y-1,y].map(yr=>Lunar.fromYmd(yr,m,d).getSolar()).filter(a=>a.getYear()===y)
     }
     const dates=[md(1,1),md(1,15),md(2,2),md(3,3),[terms['清明']],md(5,5),md(7,7),md(7,15),md(8,15),md(9,9),[terms.DONG_ZHI],md(12,8),[...md(12,23),...md(12,24)],[Lunar.fromYmd(y,1,1).getSolar().next(-1)]]
     els.forEach((e,i)=>e.textContent=dates[i].map(s=>s.toYmd()).join(' / ')||'该公历年无此节期')
   }
   field.oninput()
 }
 if($('#favorites')){
   const fav=$('#favorites'),info=$('#colorMsg')
   let saved=[],only=false
   try{saved=JSON.parse(localStorage.getItem('gx.colors')||'[]')}catch{}
   function refresh(){
     for(const el of document.querySelectorAll('.swatches section')){
       const on=saved.includes(el.id),b=el.querySelector('.collect')
       if(!b.firstElementChild)gxIcon(b,'heart');b.setAttribute('aria-pressed',on)
       el.hidden=(only&&!on)||!el.textContent.toLowerCase().includes($('#findColor').value.trim().toLowerCase())
     }
     fav.textContent=only?'查看全部':'只看收藏'
     info.textContent=only&&!saved.length?'点击心形收藏喜欢的颜色。':'已收藏 '+saved.length+' 色'
   }
   $('#findColor').oninput=refresh
   fav.onclick=()=>{only=!only;refresh()}
   document.querySelectorAll('.collect').forEach(b=>b.onclick=()=>{
     const id=b.closest('section').id
     saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id]
     try{localStorage.setItem('gx.colors',JSON.stringify(saved))}catch{}
     refresh()
   })
   document.querySelectorAll('.paint').forEach(b=>b.onclick=async()=>{
     try{await navigator.clipboard.writeText(b.dataset.color);info.textContent='已复制 '+b.dataset.color}catch{info.textContent='色值为 '+b.dataset.color}
   })
   refresh()
 }
 if(!$('#wall'))return
 const d=data('#wallInfoData'),canvas=$('#wall'),ctx=canvas.getContext('2d'),day=$('#wallDate'),scene=$('#scene'),tint=$('#tint'),input=$('#inscription')
 const query=new URLSearchParams(location.search)
 const initial=Date.parse(date)/86400000+80000
 day.value=date
 function preset(name,el,fallback){
   const v=query.get(name)
   el.value=v!==null&&/^\d+$/.test(v)&&Number(v)<el.options.length?v:fallback
 }
 preset('scene',scene,initial%11);preset('color',tint,initial%d.colors.length)
 let rev=0
 async function paint(){
   const version=++rev,b=$('#downloadWall')
   b.disabled=true
   if(!valid(day.value)){$('#wallInfo').textContent='请选择有效日期。';return}
   const n=Date.parse(day.value)/86400000+80000,k=+scene.value,l=solar(day.value).getLunar()
   const [name,hex]=d.colors[+tint.value],beast=n%d.beasts.length
   const star=d.stars.find(a=>a.name===l.getXiu()),term=d.seasons.find(a=>a.name===l.getPrevJieQi(true).getName())
   const img=new Image()
   img.src=k===7?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent($('#animalsArt').content.querySelectorAll('svg')[beast].outerHTML):k===1?'/snow.webp':k>=2&&k<=5?'/seasons.webp':'/lake.webp'
   try{await img.decode()}catch{$('#wallInfo').textContent='请联网加载画面。';return}
   if(rev!==version)return
   const night=k===8
   ctx.fillStyle=night?'#112334':'#f7f1df';ctx.fillRect(0,0,1080,1920)
   ctx.fillStyle='#'+hex;ctx.globalAlpha=.23;ctx.fillRect(0,0,1080,1920);ctx.globalAlpha=1
   if(night){
     ctx.strokeStyle='#bca474';ctx.fillStyle='#ffe5ad';ctx.lineWidth=3
     for(const line of star.lines){
       ctx.beginPath()
       for(const id of line){const [x,y]=star.dots[id];ctx.lineTo(x*3+90,980+y*3)}
       ctx.stroke()
     }
     for(const [x,y,r] of star.dots){ctx.beginPath();ctx.arc(x*3+90,980+y*3,r*3,0,Math.PI*2);ctx.fill()}
   }else if(k===7)ctx.drawImage(img,0,1060,1080,581)
   else{
     const split=k>=2&&k<=5,w=img.width/(split?2:1),h=img.height/(split?2:1)
     const side=Math.min(w,h),x=(split?(k-2)%2*w:0)+(w-side)*.65,y=(split?Math.floor((k-2)/2)*h:0)+(h-side)/2
     ctx.drawImage(img,x,y,side,side,0,840,1080,1080)
     const wash=ctx.createLinearGradient(0,840,0,1270)
     wash.addColorStop(0,'#f7f1df');wash.addColorStop(1,'#f7f1df00')
     ctx.fillStyle=wash;ctx.fillRect(0,840,1080,430)
     const fade=ctx.createLinearGradient(0,560,0,840);fade.addColorStop(0,'#f7f1df00');fade.addColorStop(1,'#f7f1df')
     ctx.fillStyle=fade;ctx.fillRect(0,560,1080,280)
   }
   const title=[ '湖山入梦','江雪初晴','春山有信','荷风徐来','秋林尽染','寒江独钓',term.name,d.beasts[beast][0],star.symbol,l.getYearShengXiao()+'年 · '+l.getYearInGanZhi(),d.wisdom[n%d.wisdom.length][0]][k]
   ctx.strokeStyle=night?'#bea97d':'#847453';ctx.lineWidth=2;ctx.strokeRect(42,42,996,1836)
   ctx.fillStyle=night?'#fff5d8':'#223934';ctx.textAlign='center'
   const write=(txt,size,y)=>{ctx.font=size+'px SimSun,serif';ctx.fillText(txt,540,y,895)}
   write(day.value.replaceAll('-','  ·  '),48,390)
   write(input.value||title,104,605)
   write(k===6?term.verse:k===8?star.palace+' · '+star.alias:k===7?d.beasts[beast][2]:k===10?d.wisdom[n%d.wisdom.length][1]:l.getMonthInChinese()+'月'+l.getDayInChinese()+'　·　'+term.name+'　·　'+name,40,740)
   ctx.fillStyle='#ab402f';ctx.fillRect(495,817,90,122);ctx.fillStyle='#fff4d4';write('观',44,869);write('象',44,920)
   b.disabled=false;$('#wallInfo').textContent='1080 × 1920　·　PNG'
 }
 for(const el of [input,day,scene,tint])el.oninput=paint
 $('#downloadWall').onclick=()=>{const a=document.createElement('a');a.download='观象-'+day.value+'.png';a.href=canvas.toDataURL('image/png');a.click()}
 paint()
})()
