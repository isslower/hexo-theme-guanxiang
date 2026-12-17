(()=>{
 let seal
 window.loadSeal=()=>seal??=new Promise(resolve=>{const s=document.createElement('script');s.src='/stamp.js';s.onload=s.onerror=resolve;document.head.append(s)})
 const get=k=>{try{return JSON.parse(localStorage.getItem('gx.'+k))}catch{return null}}
 const set=(k,v)=>{try{localStorage.setItem('gx.'+k,JSON.stringify(v))}catch{}}
 const dialog=document.createElement('dialog');dialog.id='gxPrefs'
 dialog.innerHTML='<button aria-label="关闭">关闭</button><h2>显示与导航</h2><p>自动明暗使用首页计算的所选城市日出日落，无当日记录时采用 6 时与 18 时。</p><button id="resetTheme">恢复自动明暗</button><div id="arrange"></div>'
 dialog.insertAdjacentHTML('beforeend','<p><label><input id="liteMode" type="checkbox"> 省流量模式 · 减少动画、使用小图与串行下载</label></p><small>系统节流或 2G 网络下自动开启，手动切换会刷新页面。</small>')
 document.body.append(dialog)
 const lite=$('#liteMode')
 lite.checked=!!document.documentElement.dataset.lite
 lite.onchange=()=>{try{localStorage.setItem('gx.lite',lite.checked?'1':'0');location.reload()}catch{lite.checked=!lite.checked}}
 if(lite.checked)for(const img of document.querySelectorAll('img[loading=lazy][srcset*="/thumb/"]'))img.sizes='240px'
 dialog.querySelector('button').onclick=()=>dialog.close()
 $('#resetTheme').onclick=()=>{$('#autoMode').click();dialog.close()}
 $('#displayPrefs').onclick=()=>dialog.showModal()
 for(const [s,k,name] of [['.dock','dockOrder','手机底栏'],['.quick','quickOrder','首页快捷入口']]){
  const box=$(s);if(!box)continue
  const original=[...box.children],old=get(k)
  if(Array.isArray(old))for(const p of old){const a=original.find(a=>a.pathname===p);if(a)box.append(a)}
  const row=document.createElement('div');row.className='hallFind'
  const title=document.createElement('b');title.textContent=name;row.append(title)
  const list=document.createElement('select');list.ariaLabel=name;row.append(list)
  function sync(){list.replaceChildren(...[...box.children].filter(a=>a.pathname).map(a=>new Option(a.textContent.trim(),a.pathname)))}
  sync()
  for(const [label,delta] of [['前移',-1],['后移',1],['还原',0]]){
   const b=document.createElement('button');b.textContent=label
   b.onclick=()=>{
    const i=list.selectedIndex,a=box.children[i],before=box.children[i+delta]?.pathname?box.children[i+delta]:null
    if(!delta)box.prepend(...original)
    else if(before)delta<0?before.before(a):before.after(a)
    set(k,[...box.children].filter(a=>a.pathname).map(a=>a.pathname));sync();list.value=a.pathname
   };row.append(b)
  }
  $('#arrange').append(row)
 }
 if($('.quick')){const b=document.createElement('button');b.textContent='调整入口顺序';b.onclick=()=>dialog.showModal();$('.quick').after(b)}
 if($('#readTools')){
  const paper=document.createElement('select');paper.ariaLabel='阅读纸色'
  for(const p of ['随主题','宣纸','竹青','羊皮纸','玄夜'])paper.add(new Option(p,p))
  paper.querySelector('[value=竹青]').textContent='竹青 · 护眼绿'
  paper.value=get('paper')||'随主题'
  paper.onchange=()=>{set('paper',paper.value);$('.bookText').dataset.paper=paper.value}
  paper.onchange();$('#readTools').append(paper)
 }
 if(window.Solar){
  const term=Solar.fromYmd(...today.split('-').map(Number)).getLunar().getPrevJieQi(true).getName()
  const i='立春 雨水 惊蛰 春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至 小寒 大寒'.split(' ').indexOf(term)
  if(i>=0)set('accent',[today,'52764b 507b70 63814d 977050 507759 467a71 307262 64732c 86752f 25635c 976032 9c5040 956238 a26b35 a85532 97592f 98402e 8c443c 506572 496e86 506183 445978 495367 485866'.split(' ')[i]])
 }
 const [day,accent]=get('accent')||[]
 if(day===today&&/^[a-f0-9]{6}$/.test(accent))document.documentElement.style.setProperty('--seasonInk','#'+accent)
})()
