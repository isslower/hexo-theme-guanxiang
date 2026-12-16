(()=>{
 const byName=name=>(LunarUtil.JIE_QI.indexOf(name)+21)%24
 const year=Number(date.slice(0,4))
 const url=(i,y)=>'/jieqi/'+(i+1)+'/?date='+y+'-01-01'
 if($('#terms')){
   const input=$('#termYear')
   for(let y=1901;y<=2099;y++)input.add(new Option(y+' 年',y,false,y===year))
   function table(y){
     const all=Solar.fromYmd(y,6,1).getLunar().getJieQiTable()
     $('#terms').innerHTML=Object.entries(all).filter(([,v])=>v.getYear()===y).map(([k,v])=>{
       const name=k==='DONG_ZHI'?'冬至':k
       return '<div class="trow"><a class="post" href="/huangli/?date='+v.toYmd()+'">'+name+'<span>'+v.toYmdHms()+'　›</span></a><a href="'+url(byName(name),y)+'">读三候　›</a></div>'
     }).join('')
     document.querySelectorAll('.scrolls a').forEach(a=>a.search='?date='+y+'-01-01')
   }
   input.onchange=()=>{table(+input.value);history.replaceState(null,'','?date='+input.value+'-01-01')}
   table(year)
 }
 if($('#arrival')){
   const i=+$('#arrival').dataset.index
   const name=LunarUtil.JIE_QI[(i+3)%24]
   const at=Solar.fromYmd(year,6,1).getLunar().getJieQiTable()[name==='冬至'?'DONG_ZHI':name]
   $('#arrival').innerHTML='交节 · 北京时间 '+at.toYmdHms()+'　<a href="/huangli/?date='+at.toYmd()+'">当天黄历 ›</a>'
   $('#backSeason').search='?date='+at.toYmd()
   document.querySelectorAll('[data-step-year]').forEach(a=>{
     const step=+a.dataset.stepYear
     const target=year+((i===21&&step===1)||(i===22&&step===-1)?step:0)
     if(target<1901||target>2099)a.hidden=true
     else a.href=url((i+step+24)%24,target)
   })
 }
 if($('#birthday')){
   const input=$('#birthday')
   input.value=date
   input.oninput=()=>{
     if(!valid(input.value)){$('#zresult').textContent='请选择 1901 至 2099 年的日期。';return}
     const l=Solar.fromYmd(...input.value.split('-').map(Number)).getLunar()
     $('#zresult').innerHTML='<h3>属'+l.getYearShengXiao()+'</h3><p>农历 '+l.toString()+' · '+l.getYearInGanZhi()+'年</p><a href="/shengxiao/'+(l.getYearZhiIndex()+1)+'/">阅读生肖小景　›</a>'
   }
   input.oninput()
   const update=()=>{
     const hour=(new Date().getUTCHours()+8)%24
     const i=Math.floor((hour+1)/2)%12
     document.querySelectorAll('.zgrid a').forEach((a,n)=>a.classList.toggle('now',i===n))
     $('#clockNow').textContent='当前为'+$('.zgrid .now strong').textContent
   }
   update();setInterval(update,30000)
 }
 if($('#cycles')){
   const i=+$('#cycles').dataset.id
   let html=''
   for(let y=1901;y<=2099;y++){
     if((y-4)%12!==i)continue
     const l=Lunar.fromYmd(y,1,1)
     html+='<a href="/huangli/?date='+l.getSolar().toYmd()+'">'+l.getYearInGanZhi()+'　'+l.getSolar().toYmd()+'</a>'
   }
   $('#cycles').innerHTML=html
 }
})()
