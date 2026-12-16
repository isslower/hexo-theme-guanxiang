(()=>{
 if($('#take')){
   const button=$('#take')
   button.onclick=()=>{
     const n=+button.dataset.count,current=Number(button.dataset.index)
     let i=Math.floor(Math.random()*(isNaN(current)?n:n-1))
     if(i>=current)i++
     location.href=(isNaN(current)?'./':'../')+(i+1)+'/'
   }
 }
 if($('#koan')){
   const n=Math.floor(Date.parse(today)/86400000)%48
   const link=$('#koan a')
   link.href='/library/zen/'+(n+1)+'/'
   fetch('/koans.json').then(r=>r.json()).then(data=>{
     const [name,text]=data[n]
     link.textContent=name+'　›'
     $('#koan p').textContent=text
   }).catch(()=>{link.textContent='阅读今日公案　›'})
 }
 if(!$('#perpetual'))return
 const input=$('#calMonth'),filter=$('#activity'),solar=$('#solarIn'),year=$('#ly'),month=$('#lm'),day=$('#ld')

 const fromDate=s=>Solar.fromYmd(...s.split('-').map(Number))
 function draw(){
   if(!valid(input.value+'-01'))return
   const [y,m]=input.value.split('-').map(Number)
   const first=Solar.fromYmd(y,m,1)
   const task=filter.value,found=[]
   const url=new URL(location.href)
   url.searchParams.set('date',solar.value.slice(0,7)===input.value ? solar.value : input.value+'-01')
   if(task)url.searchParams.set('yi',task);else url.searchParams.delete('yi')
   history.replaceState(null,'',url)
   let html=[...'日一二三四五六'].map(s=>'<b>'+s+'</b>').join('')+'<i></i>'.repeat(first.getWeek())
   for(let d=1;d<=new Date(Date.UTC(y,m,0)).getUTCDate();d++){
     const s=Solar.fromYmd(y,m,d),l=s.getLunar(),iso=s.toYmd()
     const ok=task&&l.getDayYi().includes(task)&&!l.getDayJi().includes(task)
     const href='/huangli/?date='+iso
     if(ok)found.push('<a href="'+href+'">'+m+' 月 '+d+' 日 · 星期'+s.getWeekInChinese()+'　›</a>')
     const label=l.getJieQi()||l.getFestivals()[0]||(l.getDay()===1?l.getMonthInChinese()+'月':l.getDayInChinese())
     html+='<a href="'+href+'" class="'+(ok?'fits':task?'faint':'')+(iso===today?' now':'')+'">'+d+'<small>'+label+'</small></a>'
   }
   $('#monthGrid').innerHTML=html
   $('#matches').innerHTML=found.join('')
   $('#matchCount').textContent=task?'本月符合 '+found.length+' 天':'点选日期查看完整黄历'
   $('#lastM').disabled=input.value==='1901-01'
   $('#nextM').disabled=input.value==='2099-12'
 }
 input.value=date.slice(0,7)
 filter.value=new URLSearchParams(location.search).get('yi')||''
 if(filter.selectedIndex<0)filter.selectedIndex=0
 filter.onchange=input.onchange=draw
 $('#lastM').onclick=()=>{input.stepDown();draw()}
 $('#nextM').onclick=()=>{input.stepUp();draw()}
 $('#nowM').onclick=()=>{input.value=today.slice(0,7);filter.value='';sync(today);draw()}
 for(let i=1900;i<=2099;i++)year.add(new Option(i+' 年',i))
 function months(m){
   month.replaceChildren()
   for(const item of LunarYear.fromYear(+year.value).getMonthsInYear()){
     const n=item.getMonth()
     month.add(new Option((n<0?'闰':'')+Math.abs(n)+' 月',n))
   }
   month.value=m
   if(month.selectedIndex<0)month.value=Math.abs(m)
 }
 function days(d){
   day.replaceChildren()
   const n=LunarMonth.fromYm(+year.value,+month.value).getDayCount()
   for(let j=1;j<=n;j++)day.add(new Option(j+' 日',j))
   day.value=Math.min(d,n)
 }
 function display(l){
   const iso=l.getSolar().toYmd(),ok=valid(iso)
   $('#conversion').textContent=ok?iso+'　↔　'+l.toString():'超出公历范围，请调整日期。'
   $('#gotoDate').hidden=!ok
   if(ok)$('#gotoDate').href='/huangli/?date='+iso
 }
 function sync(s){
   if(!valid(s)){$('#conversion').textContent='请填写完整的有效公历日期。';$('#gotoDate').hidden=true;return}
   const l=fromDate(s).getLunar()
   solar.value=s;year.value=l.getYear();months(l.getMonth());days(l.getDay());display(l)
 }
 solar.onchange=()=>sync(solar.value)
 year.onchange=month.onchange=day.onchange=e=>{
   if(e.target===year)months(month.value)
   if(e.target!==day)days(+day.value)
   const l=Lunar.fromYmd(+year.value,+month.value,+day.value)
   solar.value=l.getSolar().toYmd();display(l)
 }
 sync(date);draw()
})()
