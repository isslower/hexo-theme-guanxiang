(()=>{
 const read=(key,empty)=>{try{return JSON.parse(localStorage.getItem(key))||empty}catch{return empty}}
 const save=(key,v)=>{try{localStorage.setItem(key,JSON.stringify(v));return true}catch{return false}}
 const wishes=read('gx.lamps',[])
 function lamps(){
  const list=$('#wishes');list.textContent=wishes.length?'':'还没有留存的河灯。'
  wishes.forEach((w,i)=>{
   const p=document.createElement('p'),b=document.createElement('button')
   p.textContent=w+'　';b.textContent='移除'
   b.onclick=()=>{wishes.splice(i,1);lamps();if(!save('gx.lamps',wishes))alert('无法更新本机记录')}
   p.append(b);list.append(p)
  })
 }
 lamps()
 $('#floatLamp').addEventListener('click',()=>{
  if(!$('#keepWish').checked)return
  wishes.unshift(today+' · '+($('#wish').value.trim()||'平安'))
  if(!save('gx.lamps',wishes)){wishes.shift();alert('无法保存本机记录')}
  $('#keepWish').checked=false;lamps()
 },true)
 let breath
 $('#breathe').addEventListener('click',()=>{
  clearInterval(breath)
  const guide=$('#breathGuide'),start=Date.now()
  guide.textContent=''
  if(!$('#lotus').classList.contains('open'))return
  const step=()=>{guide.textContent=((Date.now()-start)%9000<4500?'轻轻吸气':'慢慢呼气')+'　·　以舒适为宜'}
  step();breath=setInterval(step,250)
 })
 const month=$('#mMonth'),grid=$('#mGrid'),feel=$('#mFeel'),note=$('#mNote'),out=$('#mStatus')
 const diary=read('gx.moods',{})
 let day=today
 month.max=month.value=today.slice(0,7);month.min='1901-01'
 function render(){
  const m=day.slice(0,7),[year,n]=m.split('-').map(Number)
  grid.replaceChildren()
  for(const c of '一二三四五六日'){const el=document.createElement('small');el.textContent=c;grid.append(el)}
  for(let i=1;i<=new Date(year,n,0).getDate();i++){
   const date=m+'-'+String(i).padStart(2,'0'),b=document.createElement('button'),s=document.createElement('small')
   if(i===1)b.style.gridColumnStart=(new Date(year,n-1,1).getDay()+6)%7+1
   b.disabled=date>today;b.textContent=i;s.textContent=diary[date]?.feel||'　';b.append(s)
   b.setAttribute('aria-pressed',date===day)
   b.onclick=()=>{day=date;out.textContent='';render();grid.children[i+6].focus()}
   grid.append(b)
  }
  $('#monthInfo').textContent='本月已记录 '+Object.keys(diary).filter(d=>d.startsWith(m+'-')).length+' 日'
  $('#mDay').textContent=day;feel.value=diary[day]?.feel||'平静';note.value=diary[day]?.note||''
  $('#mRemove').disabled=!diary[day]
 }
 month.onchange=()=>{if(!month.value||!month.checkValidity()){month.value=day.slice(0,7);return}day=month.value+'-01';out.textContent='';render()}
 function update(remove){
  const next={...diary}
  if(remove)delete next[day];else next[day]={feel:feel.value,note:note.value}
  if(!save('gx.moods',next)){out.textContent='存储不可用，未保存';return}
  if(remove)delete diary[day];else diary[day]=next[day]
  out.textContent=remove?'已删除':'已保存到本机';render()
 }
 $('#mForm').onsubmit=e=>{e.preventDefault();update(false)}
 $('#mRemove').onclick=()=>{if(confirm('删除这一天的心境与随笔？'))update(true)}
 render()
 const verses=[
 ['王维 · 鹿柴','空山不见人，但闻人语响。','返景入深林，复照青苔上。','听一听，屋里最远的声音在哪里？'],
 ['孟浩然 · 宿建德江','移舟泊烟渚，日暮客愁新。','野旷天低树，江清月近人。','把今日的牵挂留在岸边，明早再拾起。'],
 ['刘长卿 · 送灵澈上人','苍苍竹林寺，杳杳钟声晚。','荷笠带斜阳，青山独归远。','想象最后一声钟响，等它慢慢散尽。'],
 ['王维 · 竹里馆','独坐幽篁里，弹琴复长啸。','深林人不知，明月来相照。','给自己留一段无人打扰的空白。'],
 ['李白 · 静夜思','床前明月光，疑是地上霜。','举头望明月，低头思故乡。','想起一扇熟悉的窗，和窗内温暖的灯。'],
 ['柳宗元 · 江雪','千山鸟飞绝，万径人踪灭。','孤舟蓑笠翁，独钓寒江雪。','不急着填满每一处安静。'],
 ['王维 · 鸟鸣涧','人闲桂花落，夜静春山空。','月出惊山鸟，时鸣春涧中。','回想今天一个微小而美好的瞬间。']]
 let index=Date.parse(today)/86400000
 function turn(){
  const [name,a,b,c]=verses[index++%verses.length]
  $('#verse').innerHTML='<small>'+name+'</small><p>'+a+'<br>'+b+'</p><small>夜读随想 · '+c+'</small>'
 }
 turn();$('#turnVerse').onclick=turn
 const clock=$('#landClock')
 let interval
 function time(){
  const now=new Date()
  $('#landClock time').textContent=now.toTimeString().slice(0,8)
  $('#landClock p').textContent=now.toLocaleDateString('zh-CN',{dateStyle:'full'})+' · '+'子丑寅卯辰巳午未申酉戌亥'[Math.floor((now.getHours()+1)/2)%12]+'时'
  $('#landClock small').textContent=$('#clockface').textContent+' · 静心计时'
 }
 $('#viewClock').onclick=()=>{
  clock.style.backgroundImage='linear-gradient(#071d24aa,#10242abf),url(/medium/term/'+(new Date().getMonth()*2+1)+'.webp)'
  clock.showModal();time();interval=setInterval(time,1000)
  document.documentElement.requestFullscreen?.().then(()=>clock.dataset.full='yes').catch(()=>{})
 }
 $('#closeClock').onclick=()=>clock.close()
 clock.onclose=()=>{clearInterval(interval);if(clock.dataset.full&&document.fullscreenElement)document.exitFullscreen();delete clock.dataset.full}
})()
