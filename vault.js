(()=>{
 const pass=$('#vaultPass'),file=$('#vaultFile'),plan=$('#vaultPlan'),msg=$('#vaultStatus'),replace=$('#vaultReplace')
 const utf=new TextEncoder(),schema='guanxiang.local.v1'
 const groups={
  '书院':['saved.v1','progress.v1','completed','readYears','reader','narrow'],
  '黄历':['bdays','city','port'],
  '静心':['wood','beads','inkPos','mix','lamps','moods','sit'],
  '星牌':['tarot','len.v1'],
  '偏好':['theme','still','scene','searches','colors','recentTools','dockOrder','quickOrder']
 }
 const group=k=>/^gx\.leaves:\/library\/[a-z]+\/\d+\/$/.test(k)?'书院':Object.keys(groups).find(g=>groups[g].some(v=>'gx.'+v===k))
 const encode=a=>{
  let s='';const bytes=new Uint8Array(a)
  for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192))
  return btoa(s)
 }
 const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
 async function derive(salt){
  const raw=await crypto.subtle.importKey('raw',utf.encode(pass.value),'PBKDF2',false,['deriveKey'])
  return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt},raw,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 }
 let pending=null
 function reset(){pending=null;plan.hidden=true;replace.checked=false;msg.textContent=''}
 pass.oninput=file.onchange=reset
 function bind(selector,run){
  const btn=$(selector)
  btn.onclick=async()=>{
   if(!window.crypto?.subtle){msg.textContent='请用支持 Web Crypto 的浏览器通过 HTTPS 访问。';return}
   if(pass.value.length<8){msg.textContent='请输入至少 8 位的口令。';return}
   const controls=[...$('#dataVault').querySelectorAll('button,input')]
   controls.forEach(el=>el.disabled=true)
   msg.textContent='正在本机处理…'
   try{await run()}catch{msg.textContent='操作未完成，请检查口令、备份格式及本机存储空间。'}
   finally{controls.forEach(el=>el.disabled=false)}
  }
 }
 bind('#vaultSave',async()=>{
  reset()
  const rows=Object.keys(localStorage).filter(group).map(k=>[k,localStorage.getItem(k)])
  if(!rows.length){msg.textContent='还没有可备份的记录。';return}
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12))
  const bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv},await derive(salt),utf.encode(JSON.stringify({rows,created:Date.now()})))
  const data=JSON.stringify({schema,salt:encode(salt),iv:encode(iv),body:encode(bytes)})
  const link=document.createElement('a')
  link.download='观象本机备份-'+today+'.json'
  link.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),3000)
  msg.textContent='已生成 '+rows.length+' 项加密备份。请妥善保管文件与口令。';pass.value=''
 })
 bind('#vaultRead',async()=>{
  reset()
  const f=file.files[0]
  if(!f||f.size>24000000)throw Error()
  const data=JSON.parse(await f.text())
  if(data.schema!==schema)throw Error()
  const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(data.iv)},await derive(decode(data.salt)),decode(data.body))
  const {rows,created}=JSON.parse(new TextDecoder().decode(bytes))
  if(!Array.isArray(rows)||!rows.length||!Number.isFinite(created))throw Error()
  const names=new Set(),counts=new Map()
  let conflicts=0
  for(const [k,v] of rows){
   const g=group(k)
   if(!g||typeof v!=='string'||names.has(k))throw Error()
   names.add(k);counts.set(g,(counts.get(g)||0)+1)
   if(localStorage.getItem(k)!==null&&localStorage.getItem(k)!==v)conflicts++
  }
  plan.querySelector('p').textContent=new Date(created).toLocaleString('zh-CN')+' · '+[...counts].map(([k,n])=>k+' '+n+' 项').join(' / ')+'。冲突 '+conflicts+' 项。默认跳过本机已有项，同类记录按整个存储项恢复。'
  plan.hidden=false;pending=rows;msg.textContent='请核对后恢复。'
 })
 bind('#vaultApply',async()=>{
  if(!pending)return
  const writes=pending.filter(([k,v])=>localStorage.getItem(k)===null||replace.checked&&localStorage.getItem(k)!==v)
  const previous=[]
  try{
   for(const [k,v] of writes){
    const old=localStorage.getItem(k);localStorage.setItem(k,v);previous.push([k,old])
   }
  }catch(e){
   for(const [k,v] of previous.reverse())if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)
   throw e
  }
  pass.value='';reset();msg.textContent='已恢复 '+writes.length+' 项。刷新后生效。'
 })
})()
