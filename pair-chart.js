(()=>{
 const form=$('#pairChart form'),out=$('#pairOutput'),inputs=form.querySelectorAll('input')
 const elements='木火土金水',branches='子丑寅卯辰巳午未申酉戌亥',stem='甲乙丙丁戊己庚辛壬癸'
 function chart(input,sect){
  const [y,m,d,h,i]=input.value.split(/[-T:]/).map(Number)
  const l=Solar.fromYmdHms(y,m,d,h,i,0).getLunar(),e=l.getEightChar()
  e.setSect(sect)
  const pillars=[e.getYear(),e.getMonth(),e.getDay(),e.getTime()]
  const counts=[0,0,0,0,0]
  for(const [gan,zhi] of pillars){
   counts[stem.indexOf(gan)>>1]++
   counts[elements.indexOf('水土木木土火火土金金土水'[branches.indexOf(zhi)])]++
  }
  return {pillars,counts,day:stem.indexOf(pillars[2][0])>>1,lunar:l.getMonthInChinese()+'月'+l.getDayInChinese()}
 }
 function relation(x,y){
  const a=branches.indexOf(x),b=branches.indexOf(y)
  return a===b?'同支':Math.abs(a-b)===6?'六冲':(a+b)%12===1?'六合':(a-b)%4===0?'同属三合组':'未见上述关系'
 }
 form.oninput=form.onreset=()=>out.replaceChildren()
 form.onsubmit=e=>{
  e.preventDefault()
  if(!form.reportValidity())return
  const sect=+form.querySelector('select').value
  const [a,b]=Array.from(inputs,v=>chart(v,sect))
  const row=arr=>'<div>'+arr.map(v=>'<span>'+v+'</span>').join('')+'</div>'
  const match=['同一五行','甲生乙','甲克乙','乙克甲','乙生甲'][(b.day-a.day+5)%5]
  out.innerHTML='<p>农历　甲 '+a.lunar+' · 乙 '+b.lunar+'</p><div class="pairRows">'+row(['四柱','甲方','乙方','地支关系'])+
   [...'年月日时'].map((label,i)=>row([label+'柱',a.pillars[i],b.pillars[i],relation(a.pillars[i][1],b.pillars[i][1])])).join('')+
   '</div><h3>日主　'+elements[a.day]+' 与 '+elements[b.day]+' · '+match+'</h3>'+
   [...elements].map((el,i)=>'<div class="pairBars">'+el+'<meter min="0" max="8" value="'+a.counts[i]+'"></meter>'+a.counts[i]+'<meter min="0" max="8" value="'+b.counts[i]+'"></meter>'+b.counts[i]+'</div>').join('')+
   '<p>左列为甲，右列为乙。相同柱位只看地支同支、六合、六冲与三合分组。两支同组不等于三合成局。</p>'+
   '<details><summary>比较晚子时两种算法</summary>'+Array.from(inputs,(v,i)=>'<p>'+['甲','乙'][i]+'方 · 零点换日 '+chart(v,2).pillars[2]+'，23 时换日 '+chart(v,1).pillars[2]+'</p>').join('')+'<small>此处只切换日柱口径。晚子时时柱沿用历库算法。</small></details>'
 }
})()
