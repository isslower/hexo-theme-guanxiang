(()=>{
 const load=src=>new Promise((ok,fail)=>{
  const s=document.createElement('script')
  s.src=src;s.onload=ok;s.onerror=fail;document.head.append(s)
 })
 function search(){
  $('#search').click();$('#scope').value='library';$('#scope').onchange()
 }
 if($('#flying')){
  $('#libraryFind').onclick=search
  const status=$('#flyStatus'),list=$('#flyChoices'),word=$('#flyWord'),line=$('#flyLine')
  const strip=s=>s.replace(/[^\p{Script=Han}]/gu,'')
  const used=new Set()
  let pool,pending
  word.oninput=()=>{used.clear();pool=null;status.textContent='';list.replaceChildren()}
  async function reply(hint){
   list.replaceChildren()
   if(!/^\p{Script=Han}$/u.test(word.value.trim())){status.textContent='请输入一个汉字。';return}
   try{
    if(!window.gxVerseBank){status.textContent='正在翻阅诗词…';await (pending??=load('/fly-data.js'))}
    const token=word.value.trim()
    if(!pool){
     pool=[]
     for(const [title,url,body] of gxVerseBank){
      const lines=body.split(/[，。？！、；！：,!?]/u).map(strip).filter(Boolean)
      lines.forEach((v,i)=>{
       if(v.includes(token))pool.push([v,url,title,false])
       if(i&&(lines[i-1]+v).includes(token))pool.push([lines[i-1]+v,url,title,true])
      })
     }
    }
    function display([v,url,title]){
     const a=document.createElement('a'),small=document.createElement('small')
     a.href=url;a.className='gxTile';small.textContent=title;a.append(v,small);list.append(a)
    }
    const free=([v])=>![...used].some(s=>s.includes(v)||v.includes(s))
    if(hint){
     const options=pool.filter(r=>!r[3]&&free(r))
     status.textContent='已接 '+used.size+' 句 · 可参考 '+options.length+' 条'
     options.slice(0,6).forEach(display);return
    }
    const answer=strip(line.value),row=pool.find(([v])=>v===answer)
    if(!row){status.textContent='选本里没有找到这句，请核对令字和原文。';return}
    if(!free(row)){status.textContent='这句已用过，换一句试试。';return}
    used.add(answer);status.textContent='接对了 · 已接 '+used.size+' 句';display(row);line.value=''
   }catch{pending=null;status.textContent='诗词库未能加载，请联网后重试。'}
  }
  $('#flying form').onsubmit=e=>{e.preventDefault();reply(false)}
  $('#flyHint').onclick=()=>reply(true)
 }
 const article=$('article.reader'),bar=$('#readTools')
 if(!article||!bar)return
 const notes=$('.verseNotes'),paras=Array.from(article.querySelectorAll('[id^="para-"]'))
 if(!paras.length)return
 const tools=document.createElement('div')
 tools.className='gxFlex studyLine'
 tools.innerHTML=(notes?'<button id="splitRead" aria-pressed="false">分栏对读</button>':'')+'<select id="pronunciation" aria-label="注音方式"><option>隐藏注音</option><option>全文注音</option><option>生僻字注音</option></select><button id="speak">朗读原文</button><button id="quiet" hidden>停止</button><select id="speakRate" aria-label="朗读速度"><option value=".75">慢读</option><option value="1" selected>常速</option><option value="1.3">快读</option></select><button id="findClassics">古籍检索</button><a href="/library/#flying">飞花令</a><small role="status"></small>'
 bar.append(tools)
 const say=tools.querySelector('small')
 $('#findClassics').onclick=search
 if(notes){
  const split=$('#splitRead')
  split.onclick=()=>{
   if(article.classList.contains('vertical'))$('#writing').click()
   const active=article.classList.toggle('splitRead')
   split.setAttribute('aria-pressed',active)
   split.textContent=active?'单栏阅读':'分栏对读'
  }
  $('#writing').addEventListener('click',()=>{if(article.classList.contains('splitRead')){article.classList.remove('splitRead');split.textContent='分栏对读';split.setAttribute('aria-pressed','false')}})
 }
 const pronunciation=$('#pronunciation')
 const pane=notes?notes.querySelector('details'):document.createElement('details')
 if(!notes){
  pane.innerHTML='<summary>展开原文注音</summary><small>现代普通话自动注音，专名、多音字与异体字请对照原文。</small>'
  $('.gxOriginal').after(pane)
 }
 pane.classList.add('soundText')
 const tip=document.createElement('small')
 tip.textContent='按站内唐宋选本统计，常见前 1200 字以外的字暂作生僻字。'
 pane.querySelector('small').after(tip)
 let built=!!notes
 const label=()=>pane.querySelectorAll('ruby').forEach(r=>r.classList.toggle('known',window.gxFrequent?.includes(r.firstChild.textContent)))
 const source=p=>p.lastChild.textContent
 async function phonetics(mode){
  if(!mode){pane.open=false;return}
  pronunciation.disabled=true
  const old=pane.querySelector('summary')
  try{
   if(!built){
    say.textContent='正在生成注音…'
    if(!window.pinyinPro)await load('/pronounce.js')
    const fragment=document.createDocumentFragment()
    for(const [i,p] of paras.entries()){
     const s=source(p),sounds=pinyinPro.pinyin(s,{type:'array',toneSandhi:false,nonZh:'spaced'})
     const div=document.createElement('div')
     ;[...s].forEach((c,k)=>{
      const py=sounds[k]
      if(!py||py===c){div.append(c);return}
      const r=document.createElement('ruby'),rt=document.createElement('rt')
      rt.textContent=py;r.append(c,rt);div.append(r)
     })
     fragment.append(div)
     if(i%25===24)await new Promise(ok=>setTimeout(ok,0))
    }
    pane.append(fragment);built=true;say.textContent=''
   }
   if(!pane.dataset.marked){label();pane.dataset.marked='yes'}
   pane.classList.toggle('rareOnly',mode===2);tip.hidden=mode!==2
   old.textContent=mode===2?'生僻字注音':'全文注音'
   pane.open=true
  }catch{say.textContent='注音库未载入，请联网后重试。';pane.open=false;pronunciation.selectedIndex=0}
  finally{pronunciation.disabled=false}
 }
 pane.ontoggle=()=>{
  if(!pane.open)pronunciation.selectedIndex=0
  else if(!pronunciation.selectedIndex){pronunciation.selectedIndex=1;phonetics(1)}
 }
 pronunciation.onchange=async()=>{
  await phonetics(pronunciation.selectedIndex)
  if(pane.open)pane.scrollIntoView({block:'start'})
 }
 if(!notes)new MutationObserver(()=>{
  built=false;pane.querySelectorAll('div').forEach(el=>el.remove());pane.open=false
 }).observe($('.gxOriginal'),{subtree:true,characterData:true})
 const synth=window.speechSynthesis,play=$('#speak'),stop=$('#quiet')
 let run=0,playing=false,paused=false
 function cancel(){
  run++;if(playing)synth.cancel();playing=false;paused=false
  play.textContent='朗读原文';stop.hidden=true
  article.querySelector('.voicing')?.classList.remove('voicing')
 }
 stop.onclick=cancel
 play.onclick=()=>{
  if(!synth||!window.SpeechSynthesisUtterance){say.textContent='当前浏览器不支持语音朗读。';return}
  if(playing){
   paused=!paused
   paused?synth.pause():synth.resume()
   play.textContent=paused?'继续':'暂停';return
  }
  const id=++run
  let index=Math.max(0,paras.findIndex(p=>'#'+p.id===location.hash)),chunks=[]
  playing=true;stop.hidden=false;play.textContent='暂停';say.textContent=''
  function next(){
   if(id!==run)return
   if(!chunks.length){
    article.querySelector('.voicing')?.classList.remove('voicing')
    if(index>=paras.length){cancel();return}
    const p=paras[index++];p.classList.add('voicing')
    chunks=source(p).match(/[^。！？；\n]{1,100}[。！？；\n]?/gu)||[' ']
   }
   const u=new SpeechSynthesisUtterance(chunks.shift())
   u.lang='zh-CN';u.rate=+$('#speakRate').value;u.onend=next
   u.onerror=()=>{if(id===run){cancel();say.textContent='朗读不可用，请检查系统中文语音包。'}}
   synth.speak(u)
  }
  next()
 }
 window.addEventListener('pagehide',cancel)
 const dialog=$('#noteDialog')
 if(dialog){
  const save=document.createElement('button')
  save.textContent='保存摘录图';save.className='gxBtn';dialog.append(save)
  save.onclick=()=>{
   const quote=dialog.querySelector('p').textContent
   const lines=quote.slice(0,2200).match(/.{1,16}/gu)||[]
   if(quote.length>2200){save.textContent='请选取 2200 字以内的摘录';return}
   const c=document.createElement('canvas');c.width=1080;c.height=Math.max(1080,480+lines.length*86)
   const ctx=c.getContext('2d');ctx.fillStyle='#fcf7e9';ctx.fillRect(0,0,c.width,c.height)
   ctx.strokeStyle='#af9664';ctx.lineWidth=2;ctx.strokeRect(45,45,990,c.height-90)
   ctx.fillStyle='#a34231';ctx.font='42px serif';ctx.fillText('观象　·　摘句',110,158)
   ctx.fillStyle='#22473a';ctx.font='52px serif'
   lines.forEach((s,i)=>ctx.fillText(s,110,300+i*86,860))
   ctx.font='32px serif';ctx.fillText(article.querySelector('h1').textContent,110,c.height-176,860)
   ctx.fillText('gx.dosbat.com',110,c.height-108)
   c.toBlob(blob=>{
    if(!blob){save.textContent='图片过长，请缩短选文';return}
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='观象摘录.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
   })
  }
 }
})()
