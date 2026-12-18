// Verify every candidate against normalized chapter text off the UI thread.
onmessage=async({data:{q,map,deep}})=>{
 try{
  const compact=s=>s.toLowerCase().replace(/[一-鿿]/g,c=>map[c]||c).replace(/[^\p{L}\p{N}]/gu,'')
  const json=async url=>{
   const res=await fetch(url)
   if(!res.ok)throw Error()
   return res.json()
  }
  let mask=65535
  if(!deep&&q.length>1)try{
   const bytes=atob(await json('/search-filter.json'))
   if(bytes.length===262144)for(let i=1;i<q.length;i++){
    const k=2*((q.charCodeAt(i-1)*40503+q.charCodeAt(i))&131071)
    mask&=bytes.charCodeAt(k)|(bytes.charCodeAt(k+1)<<8)
   }
  }catch{mask=65535}
  const jobs=Array.from({length:deep?64:16},(_,i)=>deep?i+16:i).filter(i=>deep||(mask&(1<<i)))
  const total=jobs.length
  let done=0
  async function take(){
   while(jobs.length){
    const rows=[]
    for(const [t,p,b] of await json('/search-shelf-'+jobs.shift()+'.json')){
     const key=compact(b)
     if(key.includes(q)||compact(t).includes(q))rows.push([t,p,b,'',key])
    }
    postMessage({rows,done:++done,total})
   }
  }
  await Promise.all(Array.from({length:navigator.connection?.saveData?1:3},take))
  postMessage({end:true})
 }catch{postMessage({error:true})}
}
