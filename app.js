const $ = s => document.querySelector(s)
const catalog = JSON.parse($('#catalog').textContent)
const today = new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'})
const min='1901-01-01', max='2099-12-31'
function valid(s){
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && s>=min && s<=max &&
    !isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s)
}
const requested = new URLSearchParams(location.search).get('date')
let date = valid(requested)?requested:today
const symbol = bits => '<span class="symbol">'+[...bits].map(b=>'<i class="'+(b==='0'?'broken':'')+'"></i>').join('')+'</span>'
function fasts(f){
 return [f.isDayZhaiShuoWang()?'朔望日':'',f.isDayZhaiSix()?'六斋日':'',f.isDayZhaiTen()?'十斋日':''].filter(Boolean)
}
function moonIcon(day){
 const phase=(day-1)/29.53, x=Math.abs(19*Math.cos(phase*2*Math.PI))
 const edge=phase<.5?1:0,sweep=phase<.25||phase>=.75?1-edge:edge
 return '<svg aria-hidden="true" viewBox="0 0 42 42"><circle cx="21" cy="21" r="19" fill="#27334a" stroke="#b09b72" stroke-width=".6"/><path fill="#f8dda1" stroke="none" d="M21 2 A19 19 0 0 '+edge+' 21 40 A'+x+' 19 0 0 '+sweep+' 21 2"/></svg>'
}
function applyTheme(dark){
 document.documentElement.classList.toggle('night',dark)
 $('#theme').textContent=dark?'☀':'☾'
 $('#theme').ariaLabel=dark?'切换宣纸模式':'切换玄夜模式'
}
function syncTheme(){
 $('#autoMode').hidden=!gxMode()
 applyTheme(gxMode()?gxMode()==='night':gxAutoNight())
}
syncTheme()
setInterval(syncTheme,60000)
window.addEventListener('storage',syncTheme)
$('#autoMode').onclick=()=>{try{localStorage.removeItem('gx.theme')}catch{} syncTheme()}
$('#theme').onclick=()=>{
 const dark=!document.documentElement.classList.contains('night')
 applyTheme(dark)
 try{localStorage.setItem('gx.theme',dark?'night':'paper');$('#autoMode').hidden=false}catch{}
}
function render(){
  const [y,m,d]=date.split('-').map(Number)
  const solar=Solar.fromYmdHms(y,m,d,12,0,0)
  const l=solar.getLunar()
  const prev=l.getPrevJieQi(true), next=l.getNextJieQi(true)
  const month=l.getMonthInChinese()+'月'+l.getDayInChinese()
  const yi=l.getDayYi(), ji=l.getDayJi()
  const link='/huangli/?date='+date
  const termIndex=(LunarUtil.JIE_QI.indexOf(prev.getName())+21)%24
  $('#daily').dataset.season=Math.floor(termIndex/6)
  $('#daily').innerHTML=`
    <a class="seasonTag" href="/jieqi/${termIndex+1}/">${prev.getName()}<i>观象</i></a><div class="daybar"><button aria-label="前一天" data-step="-1" ${date===min?'disabled':''}>‹</button>
    <label>${y} 年 ${m} 月 <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6m10-6v6M3 11h18"/></svg>
    <input type="date" aria-label="选择日期" min="${min}" max="${max}" value="${date}"></label>
    <button aria-label="后一天" data-step="1" ${date===max?'disabled':''}>›</button>
    ${date===today?'':'<button id="today">今天</button>'}</div>
    <div class="date"><strong>${d}</strong><div><b>农历${month}</b><div>星期${solar.getWeekInChinese()}　·　属${l.getYearShengXiao()}</div></div></div>
    <div class="stems">${l.getYearInGanZhi()}年　${l.getMonthInGanZhi()}月　${l.getDayInGanZhi()}日</div>
    <div class="luck"><b>宜</b>${yi.slice(0,5).join('　')}</div>
    <div class="luck avoid"><b>忌</b>${ji.slice(0,5).join('　')}</div>
    <a class="cta" href="${$('#detail')?'#detail':link}">查看完整黄历　⟶</a>`
  function change(value){
    if(!valid(value))return
    date=value
    history.replaceState(null,'',location.pathname+(date===today?'':'?date='+date))
    render()
    window.dispatchEvent(new Event('gx-day'))
  }
  $('.daybar input').onchange=e=>change(e.target.value)
  $('.daybar label').onclick=e=>{if(e.target.tagName!=='INPUT' && $('.daybar input').showPicker){e.preventDefault();$('.daybar input').showPicker()}}
  document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>change(solar.next(+b.dataset.step).toYmd()))
  if($('#today'))$('#today').onclick=()=>change(today)
  if($('#detail')){
    daybook({solar,l,month,yi,ji,prev,next})
    return
  }
  const n=(Date.parse(date)/86400000-Date.parse('2026-12-16')/86400000+64000)%64
  const [title,path,quote,bits]=catalog[n]
  $('#pick').innerHTML=`<a href="${path}"><div class="medal">${symbol(bits)}</div><div><small>第 ${n+1} 卦</small><h3>${title}</h3><p>${quote.split('用九：')[0]}</p></div></a>`
  const term=prev.getName()
  $('.season').classList.toggle('winter',/立冬|小雪|大雪|冬至|小寒|大寒/.test(term))
  $('#term').innerHTML=`<a href="/jieqi/${(LunarUtil.JIE_QI.indexOf(term)+21)%24+1}/?date=${prev.getSolar().toYmd()}"><h3>${term}</h3><p>${l.getHou().split(' ').pop()}　·　${l.getWuHou()}</p><small>距${next.getName()}还有 ${next.getSolar().subtract(solar)} 天</small></a>`
}
if($('#daily')) render()

function list(node,items,empty){
  node.textContent=items.length?'':empty
  for(const [title,path] of items){
    const a=document.createElement('a')
    a.href=path;a.className='post';a.textContent=title
    node.append(a)
  }
}
const dialog=$('#siteSearch'),field=$('dialog input')
field.oninput=()=>list($('#results'),catalog.filter(([title,,body])=>(title+body).includes(field.value.trim())),'未找到匹配内容')
$('#search').onclick=()=>{field.value='';field.oninput();dialog.showModal();field.focus()}
