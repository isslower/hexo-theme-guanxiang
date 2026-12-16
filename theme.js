(()=>{
 const root=document.documentElement
 try{root.classList.toggle('night',localStorage.getItem('gx.theme')==='night')}catch{}
 document.addEventListener('DOMContentLoaded',()=>{
   const q=s=>document.querySelector(s)
   const mode=q('#mode')
   function label(){mode.textContent=root.classList.contains('night')?'宣纸　☀':'玄夜　☾'}
   mode.onclick=()=>{
     const dark=root.classList.toggle('night')
     try{localStorage.setItem('gx.theme',dark?'night':'paper')}catch{}
     label()
   }
   label()
   const picker=q('.daybar input')
   if(picker){
     const format=new Intl.DateTimeFormat('zh-CN-u-ca-chinese',{month:'long',day:'numeric',weekday:'long',timeZone:'UTC'})
     const draw=()=>{q('.lunar').textContent=picker.valueAsDate?'农历　'+format.format(picker.valueAsDate):''}
     picker.onchange=draw
     q('#today').onclick=()=>{picker.value=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'});draw()}
     q('#today').click()
     document.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{picker.stepUp(+b.dataset.day);draw()})
   }
   const search=q('input[type=search]')
   if(search)search.oninput=()=>document.querySelectorAll('.post').forEach(a=>a.hidden=!a.textContent.toLowerCase().includes(search.value.trim().toLowerCase()))
   if(q('#text')){
     for(const [id,cls,a,b] of [['size','large','大字','标准'],['vertical','vertical','竖排','横排'],['focus','focus','沉浸','退出']]){
       q('#'+id).onclick=e=>{e.target.textContent=(id==='focus'?root:q('#text')).classList.toggle(cls)?b:a}
     }
   }
 })
})()
