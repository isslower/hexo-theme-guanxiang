(()=>{
 const path=location.pathname,chapter=$('article.reader'),bar=$('#readTools'),home=$('#myShelf'),book=$('#bookResume')
 if(!home&&!bar&&!book)return
 const title=document.title.replace(/ · 观象$/,'')
 const key='gx.saved.v1',last='gx.progress.v1'
 function read(k){
  try{
   const a=JSON.parse(localStorage.getItem(k))
   if(Array.isArray(a))return a.filter(x=>x&&typeof x.href==='string'&&/^\/[a-z0-9_/-]+\/(#para-\d+)?$/i.test(x.href)&&typeof x.title==='string')
  }catch{}
  return []
 }
 function put(k,a){
  try{localStorage.setItem(k,JSON.stringify(a));return true}catch{return false}
 }
 function link(v){
  const a=document.createElement('a');a.href=v.href;a.textContent=v.title;return a
 }
 function button(s,f){const b=document.createElement('button');b.textContent=s;b.onclick=f;return b}
 if(home||book){
  const category=document.createElement('select')
  category.ariaLabel='收藏分类'
  for(const c of ['所有收藏','整篇收藏','段落书签','选文摘抄','含有批注','松青 · 摘记','朱砂 · 待考','赤金 · 心得'])category.add(new Option(c))
  if(home){$('#shelfQuery').after(category);category.onchange=()=>render()}
  const render=()=>{
   const box=book||$('#continueBooks')
   box.replaceChildren()
   const progress=read(last).filter(x=>!book||x.href.startsWith(path))
   if(progress.length){
    const h=document.createElement('h3');h.textContent='接着读';box.append(h)
    for(const v of progress){const row=document.createElement('div');row.className='savedRow';row.append(link(v),button('移除',()=>{if(put(last,read(last).filter(x=>x.href!==v.href)))render()}));box.append(row)}
   }
   if(book)return
   const list=$('#myNotes'),q=$('#shelfQuery').value.trim().toLowerCase(),all=read(key)
   list.replaceChildren()
   $('#saveNotes').disabled=!all.length
   for(const v of all.filter(v=>[true,!v.href.includes('#'),v.href.includes('#')&&!v.excerpt,v.excerpt,v.note,v.color==='松青',v.color==='朱砂',v.color==='赤金'][category.selectedIndex]).filter(v=>[v.title,v.note,v.quote].join(' ').toLowerCase().includes(q))){
    const row=document.createElement('div');row.className='savedRow'
    const info=document.createElement('div');info.append(link(v))
    for(const s of [v.quote,v.note])if(s){const p=document.createElement('p');p.textContent=s;info.append(p)}
    row.append(info,button('删除',()=>{if(confirm('从本机删除这条收藏和批注？')&&put(key,read(key).filter(x=>x.href!==v.href)))render()}))
    list.append(row)
   }
   list.classList.toggle('gxBlank',!list.children.length)
   if(!list.children.length)list.textContent=q?'没有匹配的收藏。':'在文章中点「收藏本篇」，或点古籍段落旁的序号做批注。'
  }
  if(home){
   $('#backupShelf').onclick=()=>{
    try{localStorage.setItem('gx.backupDate',Date.now())}catch{}
    const blob=new Blob([JSON.stringify({schema:'gx-shelf-1',saved:read(key),progress:read(last)})],{type:'application/json'})
    const el=document.createElement('a');el.href=URL.createObjectURL(blob);el.download='观象书架.json';el.click();setTimeout(()=>URL.revokeObjectURL(el.href),2000)
   }
   $('#restoreShelf').onchange=async e=>{
    const f=e.target.files[0],msg=$('#restoreMsg')
    if(!f)return
    try{
     if(f.size>8000000)throw Error()
     const data=JSON.parse(await f.text())
     if(data.schema!=='gx-shelf-1')throw Error()
     function merge(k,rows){
      const dest=read(k),id=v=>k===key?v.href:v.href.split('/').slice(0,3).join('/'),seen=new Set(dest.map(id))
      if(!Array.isArray(rows))throw Error()
      for(const v of rows){
       if(!v||typeof v.href!=='string'||!/^\/[a-z0-9_-]+(?:\/[a-z0-9_-]+)*\/(?:#para-\d+)?$/i.test(v.href)||typeof v.title!=='string'||[v.quote,v.note].some(s=>s!=null&&typeof s!=='string'))throw Error()
       if(k===last&&!/^\/library\/\w+\/\d+\/#para-\d+$/.test(v.href))throw Error()
       if(!seen.has(id(v))){dest.push({href:v.href,title:v.title,note:v.note,quote:v.quote,color:["松青","朱砂","赤金"].includes(v.color)?v.color:"松青",excerpt:v.excerpt===true});seen.add(id(v))}
      }
      return dest
     }
     const saved=merge(key,data.saved),progress=merge(last,data.progress)
     msg.textContent=put(key,saved)&&put(last,progress)?'合并完成，现有 '+saved.length+' 条收藏。':'存储空间不足，请检查本机记录。'
     render()
    }catch{msg.textContent='无法读取，请使用观象书架的 JSON 备份。'}
    e.target.value=''
   }
   $('#shelfQuery').oninput=render
   $('#saveNotes').onclick=()=>{
    const text=read(key).map(v=>[v.title,location.origin+v.href,v.quote,v.note].filter(Boolean).join('\n')).join('\n\n')
    const a=document.createElement('a');a.download='观象读书笔记.txt';a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
   }
  }
  render();window.addEventListener('pageshow',render);window.addEventListener('storage',render);return
 }
 const star=button('',()=>{
  const a=read(key),has=a.some(x=>x.href===path)
  if(!put(key,has?a.filter(x=>x.href!==path):[{href:path,title},...a]))return alert('本机存储不可用，请检查浏览器设置。')
  sync()
 })
 star.id='saveArticle'
 bar.append(star,link({href:'/library/#myShelf',title:'我的书架'}))
 let selected=null
 const paras=chapter?[...chapter.querySelectorAll('p[id^=para-]')]:[]
 function sync(){
  const active=new Set(read(key).map(x=>x.href))
  const on=active.has(path)
  star.textContent=on?'取消收藏':'收藏本篇';star.setAttribute('aria-pressed',on)
  const colors=new Map(read(key).map(v=>[v.href,v.color||'松青']))
  for(const p of paras){
   const href=path+'#'+p.id
   p.classList.toggle('annotated',active.has(href))
   p.dataset.ink=colors.get(href)||''
  }
  if(paras.length&&window.CSS?.highlights&&window.Highlight){
   const marks=new Highlight()
   for(const v of read(key)){
    if(!v.excerpt||!v.href.startsWith(path+'#para-')||!v.quote)continue
    const node=document.getElementById(v.href.split('#')[1])?.lastChild
    if(node?.nodeType!==3)continue
    const i=node.data.indexOf(v.quote)
    if(i<0)continue
    const r=new Range();r.setStart(node,i);r.setEnd(node,i+v.quote.length);marks.add(r)
   }
   CSS.highlights.set('noted',marks)
  }
 }
 if(paras.length){
  const dialog=document.createElement('dialog')
  dialog.id='noteDialog';dialog.setAttribute('aria-label','段落书签')
  dialog.innerHTML='<h2>段落书签</h2><p></p><textarea aria-label="我的批注" maxlength="1800" rows="4" placeholder="写下批注，留空即可只存书签"></textarea><div class="hallFind"><button class="cta">保存书签</button><button>取消</button><button>移除书签</button></div>'
  document.body.append(dialog)
  const [save,cancel,remove]=dialog.querySelectorAll('button'),note=dialog.querySelector('textarea')
  const color=document.createElement('select')
  color.ariaLabel='批注分类'
  for(const [v,label] of [['松青','摘记'],['朱砂','待考'],['赤金','心得']])color.add(new Option(v+' · '+label,v))
  note.before(color)
  cancel.onclick=()=>dialog.close()
  const clip=button('摘录选文',()=>{
   const s=window.getSelection()
   if(!s.rangeCount||s.isCollapsed)return alert('请先在同一段内选中要摘录的文字，再点摘录选文。')
   const r=s.getRangeAt(0),p=paras.find(p=>p.contains(r.startContainer)&&p.contains(r.endContainer))
   if(!p||!s.toString().trim())return alert('请在同一段内选取文字。')
   selected=s.toString().trim()
   p.querySelector('.paraIndex').click();selected=null
  })
  clip.id='excerpt';clip.onmousedown=e=>e.preventDefault();bar.append(clip)
  document.addEventListener('selectionchange',()=>{
   const s=window.getSelection()
   clip.classList.toggle('hasSelection',!!s&&!s.isCollapsed&&chapter.contains(s.anchorNode))
  })
  paras.forEach((p,i)=>{
   const b=button('',()=>{
    const href=path+'#'+p.id,stored=read(key).find(v=>v.href===href)
    const raw=p.lastChild.textContent.trim(),excerpt=!!selected||!!stored?.excerpt
    const quote=selected||(stored?.excerpt?stored.quote:raw.slice(0,130)+(raw.length>130?'…':''))
    dialog.querySelector('h2').textContent=(excerpt?'选文摘录':'段落书签')+' · 第 '+(i+1)+' 段'
    dialog.querySelector('p').textContent=quote;color.value=stored?.color||'松青';note.value=stored?.note||'';remove.hidden=!stored
    function commit(add){
     const rest=read(key).filter(x=>x.href!==href)
     if(add)rest.unshift({href,title:title+' · 第 '+(i+1)+' 段',quote,excerpt,color:color.value,note:note.value.trim()})
     if(!put(key,rest))return alert('未能保存，请检查本机存储空间。')
     dialog.close();sync()
    }
    save.onclick=()=>commit(true);remove.onclick=()=>commit(false);dialog.showModal()
   })
   b.className='paraIndex';b.dataset.index=i+1;b.setAttribute('aria-label','第 '+(i+1)+' 段书签与批注');p.prepend(b)
  })
  new MutationObserver(sync).observe(chapter,{characterData:true,subtree:true})
  const base=path.split('/').slice(0,3).join('/')+'/'
  let timer
  function progress(){
   const vert=chapter.classList.contains('vertical'),r=chapter.getBoundingClientRect()
   if(r.top>innerHeight||r.bottom<0)return
   if(document.querySelector('#gxCodex[open]'))return
   const idx=paras.findIndex(p=>{const v=p.getBoundingClientRect();return vert?v.left<r.right-35:v.bottom>Math.max(110,innerHeight*.24)})
   const i=idx<0?paras.length-1:idx
   if(!paras.length)return
   put(last,[{href:path+'#'+paras[i].id,title:title+' · 第 '+(i+1)+' 段'},...read(last).filter(v=>!v.href.startsWith(base))])
  }
  const schedule=()=>{clearTimeout(timer);timer=setTimeout(progress,350)}
  for(const el of [window,chapter])el.addEventListener('scroll',schedule,{passive:true})
  window.addEventListener('pagehide',()=>{clearTimeout(timer);progress()})
  if(location.hash.startsWith('#para-'))requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'start',inline:'nearest'}))
  const width=button('窄栏',()=>{
   const on=chapter.classList.toggle('narrowBook');width.textContent=on?'标准栏':'窄栏'
   try{localStorage.setItem('gx.narrow',String(on))}catch{}
  })
  bar.append(width)
  try{if(localStorage.getItem('gx.narrow')==='true')width.click()}catch{}
 }
 sync();window.addEventListener('pageshow',sync);window.addEventListener('storage',sync)
})()
