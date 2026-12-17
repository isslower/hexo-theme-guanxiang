(()=>{
 const box=$('#dreams')||$('#beasts')
 if(box){
   const query=$('#dreamQuery')
   let scenes,loading
   async function loadScenes(offset=0){
    if(scenes||loading)return
    loading=true
    try{
     const r=await fetch('/dream-scenes.json')
     if(!r.ok)throw Error()
     scenes=await r.json();filter(offset)
    }catch{$('#sceneCount').textContent='情境练习未加载，联网后再试。'}
    finally{loading=false}
   }
   function filter(offset=0){
     const q=query?.value.trim().replace(/^我?梦(见|到)/,'')||''
     for(const el of box.children){
       el.hidden=!!(($('#gx0').value&&el.dataset.region!==$('#gx0').value)||($('#gx1')?.value&&el.dataset.type!==$('#gx1').value)||!el.textContent.includes(q))
     }
     if(query){
       const hits=[...box.children].filter(node=>!node.hidden)
       for(const old of box.querySelectorAll('[data-scene]'))old.remove()
       const base=hits.filter(el=>!el.dataset.scene)
       const add=!$('#gx0').value||$('#gx0').value==='情境练习'
       if(add&&(q||$('#gx0').value)&&!scenes&&!loading)loadScenes()
       const related=add&&scenes?scenes.filter(r=>r.join('').includes(q)):[]
       const total=base.length+related.length
       $('#sceneCount').textContent=(scenes||!add?total+' 条':q?'正在检索情境…':'共 1,000 条')
       let shown=Number.isInteger(offset)?offset:0
       const more=$('#dreamMore')
       const page=async()=>{
        if(!scenes&&add&&shown+18>=base.length&&shown){await loadScenes(shown);return}
        const start=shown;shown+=18
        base.forEach((node,i)=>node.hidden=i>=shown)
        for(let n=Math.max(base.length,start);n<Math.min(shown,total);n++){
         const section=document.createElement('section'),div=document.createElement('div')
         section.dataset.scene='1';section.dataset.region='情境练习'
         related[n-base.length].forEach((txt,i)=>{const el=document.createElement(['small','h2','p','em'][i]);el.textContent=txt;div.append(el)})
         section.append(div);box.append(section)
        }
        more.hidden=shown>=total&&(!!scenes||!add)
        more.textContent='继续浏览'+(scenes||!add?' · 余 '+Math.max(0,total-shown)+' 条':'')
       }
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
