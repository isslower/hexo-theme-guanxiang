(()=>{
 const box=$('#dreams')||$('#beasts')
 if(box){
   const query=$('#dreamQuery')
   function filter(){
     const q=query?.value.trim().replace(/^我?梦(见|到)/,'')||''
     for(const el of box.children){
       el.hidden=!!(($('#gx0').value&&el.dataset.region!==$('#gx0').value)||($('#gx1')?.value&&el.dataset.type!==$('#gx1').value)||!el.textContent.includes(q))
     }
     if(query){
       const hits=[...box.children].filter(node=>!node.hidden)
       let shown=0
       const more=$('#dreamMore')
       const page=()=>{shown+=18;hits.forEach((node,i)=>node.hidden=i>=shown);more.hidden=shown>=hits.length;more.textContent='继续浏览 · 余 '+Math.max(0,hits.length-shown)+' 条'}
       more.onclick=page;page()
     }
     $('#noItems').hidden=!!box.querySelector('section:not([hidden])')
   }
   document.querySelectorAll('.gxControls input,.gxControls select').forEach(el=>el.oninput=filter)
 }
 if($('#dreams'))$('#dreamQuery').oninput()
 if($('#starDate')){
   const field=$('#starDate')
   field.value=date
   field.oninput=()=>{
     $('#myStar').hidden=!valid(field.value)
     document.querySelectorAll('.litStar').forEach(e=>e.classList.remove('litStar'))
     $('#starLine').textContent=''
     if(!valid(field.value)){$('#starResult').textContent='请输入 1901 至 2099 年的日期';return}
     const solar=Solar.fromYmd(...field.value.split('-').map(Number)),l=solar.getLunar(),x=l.getXiu(),s=solar.getXingZuo()
     $('#starResult').textContent=x+'宿　·　'+s+'座'
     $('#starLine').textContent=l.getGong()+'方'+l.getShou()+'　'+x+l.getZheng()+l.getAnimal()+'　/　'+l.getDayInGanZhi()+'日　星期'+solar.getWeekInChinese()
     $('#myStar').href='#sky-'+x;$('#myStar').textContent='查看'+x+'宿星图　›'
     for(const name of [s,x])$('#x'+name).classList.add('litStar')
   }
   field.oninput()
 }
 if($('#leaf')){
   const quotes=['上善若水。|道德经 · 八章','知人者智，自知者明。|道德经 · 三十三章','千里之行，始于足下。|道德经 · 六十四章','大音希声，大象无形。|道德经 · 四十一章','合抱之木，生于毫末。|道德经 · 六十四章','知足者富。|道德经 · 三十三章','致虚极，守静笃。|道德经 · 十六章','夫唯不争，故天下莫能与之争。|道德经 · 二十二章','图难于其易，为大于其细。|道德经 · 六十三章','大巧若拙，大辩若讷。|道德经 · 四十五章','善行无辙迹。|道德经 · 二十七章','江海所以能为百谷王者，以其善下之。|道德经 · 六十六章','天长地久。|道德经 · 七章']
   const poems=JSON.parse($('#poets').textContent)
   function show(s){
     if(!valid(s))return
     date=s
     history.replaceState(null,'','?date='+s)
     const n=Date.parse(s)/86400000+80000,p=poems[n%poems.length], [line,origin]=quotes[n%quotes.length].split('|')
     $('#leafDate').textContent=s.replaceAll('-',' · ')
     $('#leaf h1').textContent=p.title
     $('#poet').textContent='唐 · '+p.author
     $('#poetry').textContent=p.body.replaceAll('。','。\n').trim()
     $('#saying').textContent=line
     $('#origin').textContent=origin
     $('#origin').href='/library/dao/'+[8,33,64,41,64,33,16,22,63,45,27,66,7][n%quotes.length]+'/'
     $('#prevLeaf').disabled=s===min
     $('#nextLeaf').disabled=s===max
   }
   const step=n=>show(new Date(Date.parse(date)+86400000*n).toISOString().slice(0,10))
   $('#prevLeaf').onclick=()=>step(-1)
   $('#nextLeaf').onclick=()=>step(1)
   $('#todayLeaf').onclick=()=>show(today)
   show(date)
 }
})()
