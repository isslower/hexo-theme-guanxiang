(()=>{
 const read=id=>JSON.parse($(id).textContent)
 const random=n=>{
   const a=new Uint32Array(1)
   do{crypto.getRandomValues(a)}while(a[0]>=2**32-2**32%n)
   return a[0]%n
 }
 const answer=$('#answer')
 if($('#draw')){
   const deck=read('#deck')
   const special={celtic:['一 · 现状','二 · 交叉阻力','三 · 根基','四 · 过去','五 · 目标','六 · 近期方向','七 · 自我','八 · 周遭','九 · 希望与顾虑','十 · 可能走向'],love:['心动的缘由','相处的需要','需要说清的边界','下一次沟通'],career:['当前角色','已有优势','待补技能','可用资源','眼前阻力','本周行动']}
   let count='1'
   const gallery=$('.gallery')
   const observer=window.IntersectionObserver&&new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting){
     const im=e.target
     im.src=im.dataset.face
     observer.unobserve(im)
    }
   },{rootMargin:'64px'})
   function queue(im,url){
    im.dataset.face=url
    if(observer){im.removeAttribute('src');observer.observe(im)}
    else im.src=url
   }
   gallery.querySelectorAll('img').forEach(im=>queue(im,im.dataset.face))
   function face(link){
    if(gallery.classList.contains('gold'))return link.querySelector('svg').cloneNode(true)
    const im=link.querySelector('img').cloneNode(false)
    im.loading='eager'
    im.src=im.dataset.face.replace('/cards/mini-','/cards/')
    return im
   }
   const faces=$('#faceMode')
   $('#artMode').onclick=()=>{faces.value=faces.value==='gold'?'classic':'gold';faces.onchange()}
   faces.onchange=()=>{
     const gold=faces.value==='gold',orient=faces.value==='orient'
     gallery.classList.toggle('gold',gold)
     $('#spread').classList.toggle('landscapeDeck',orient)
     gallery.querySelectorAll('img').forEach((im,i)=>{
       queue(im,orient?'/thumb/orient/'+(i+1)+'.webp':'/cards/'+(gallery.dataset.mini?'mini-':'')+i+'.webp')
       im.classList.toggle('eastern',orient)
     })
     $('#artMode').textContent=gold?'切换经典插画':'切换金线版'
     document.querySelectorAll('#spread a').forEach(a=>a.firstElementChild.replaceWith(face(gallery.querySelector('a[href="'+a.getAttribute('href')+'"]'))))
   }
   const positions=()=>special[count]||(+count===5?['我的期待','我的顾虑','相处模式','沟通盲点','下一步']:+count===1?['此刻的提示']:['现状','阻力','行动建议'])
   function reset(n){
     count=n;$('#spread').classList.toggle('crossTen',n==='celtic')
     document.querySelectorAll('[data-n]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.n===n)))
     $('#spread').innerHTML=positions().map(label=>'<div>'+$('#back').innerHTML+'<strong>'+label+'</strong></div>').join('')
     answer.innerHTML=''
     let guide=$('#spreadGuide')
     if(!guide){
      guide=document.createElement('details');guide.id='spreadGuide'
      $('#spread').after(guide)
     }
     guide.innerHTML='<summary>如何读这组牌</summary><p>'+({
      1:'先描述画面里最吸引你的物件，再从牌义找一个今天能试的小行动。',
      3:'先读现状与阻力的差异，再看第三张建议能否回应这个阻力。',
      5:'把双方立场分开记录，再看相处模式与沟通盲点。对另一方的推测，需要通过交谈核实。',
      love:'区分心动、需求和边界。试把最后一张改写成一句能当面说出口的话。',
      career:'将优势和资源放在一起看，用待补技能核对阻力，最后写下本周能完成的一步。',
      celtic:'先看交叉的前两张，再顺读根基、过去和目标。将近期方向与右列的自我、环境、期待对照，最后一张只作情境假设。'
     })[count]+'</p><small>观象编写的牌位读法。逆位以画面旋转和文字同时标示，不代表必然结果。</small>'
     $('#draw').textContent='翻开'+'零一二三四五六七八九十'[positions().length]+'张牌'
   }
   document.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>reset(b.dataset.n))
   $('#pool').onchange=()=>reset(count)
   document.querySelectorAll('[data-suit]').forEach(b=>b.onclick=()=>{
     document.querySelectorAll('[data-suit]').forEach(x=>x.setAttribute('aria-pressed',String(b===x)))
     deck.forEach(t=>$('.gallery').children[t.id].hidden=b.dataset.suit!=='全部' && (t.suit||'大阿卡纳')!==b.dataset.suit)
   })
   const date=$('#pastDate')
   date.max=date.value=today
   date.onchange=()=>{
    if(!date.value||!date.checkValidity()){ $('#dailyTarot').textContent='请选择今天或更早的日期';return }
    const daily=deck[(Math.floor(Date.parse(date.value)/86400000)%deck.length+deck.length)%deck.length]
   $('#dailyTarot').innerHTML='<a href="/tarot/'+daily.id+'/">'+date.value+' · '+daily.name+'</a>　'+daily.ask
   };date.onchange()
   let records=[]
   try{records=JSON.parse(localStorage.getItem('gx.tarot')||'[]')}catch{}
   function refreshLog(){
    $('#tarotPast').replaceChildren(...records.map(s=>{const p=document.createElement('p');p.textContent=s;return p}))
    try{localStorage.setItem('gx.tarot',JSON.stringify(records))}catch{}
   }
   $('#saveTarot').onclick=()=>{const row=[...answer.querySelectorAll('section h2')];if(!row.length)return alert('先翻开一组牌');records=[today+'　'+row.map(x=>x.textContent).join(' / '),...records].slice(0,30);refreshLog()}
   $('#clearTarot').onclick=()=>{if(confirm('清空本机塔罗牌记？')){records=[];refreshLog()}}
   refreshLog()
   reset('1')
   $('#draw').disabled=false
   $('#draw').onclick=()=>{
     const pool=deck.slice(0,Number($("#pool").value))
     answer.innerHTML=''
     $('#spread').innerHTML=positions().map(label=>{
       const [t]=pool.splice(random(pool.length),1),rev=random(2)
       const name=t.name+' · '+(rev?'逆位':'正位')
       const prompt=rev?['有没有因为过分在意「'+t.key+'」而忽略自己的感受？','先问问对方，彼此对「'+t.key+'」的理解有何不同。','检查「'+t.key+'」背后的成本，哪些任务可以暂缓？']:['今天哪件小事让你体会到「'+t.key+'」？','用一个具体例子告诉对方，你期待怎样的「'+t.key+'」。','把「'+t.key+'」写进下一步计划，怎样判断它有了进展？']
       const scene=['love','5'].includes(count)?1:count==='career'?2:0
       const url='/tarot/'+t.id+'/'
       answer.innerHTML+='<section><h2>'+label+' · '+name+'</h2><p>'+(rev?t.down:t.up)+'</p><p>'+t.ask+'</p><p>'+['自省','关系','事业'][scene]+' · '+prompt[scene]+'</p><details><summary>换个角度</summary>'+prompt.map((s,i)=>i===scene?'':'<p>'+['自省','关系','事业'][i]+' · '+s+'</p>').join('')+'</details><a href="'+url+'">完整牌义　›</a></section>'
       return '<a href="'+url+'" class="'+(rev?'rev':'')+'">'+face(gallery.children[t.id]).outerHTML+'<strong>'+label+'</strong>'+t.name+'<span class="direction">'+(rev?'逆位':'正位')+'</span></a>'
     }).join('')
     $('#draw').textContent='重新抽牌'
   }
 }
 if($('#toss')){
   const book=read('#book'), rows=[]
   const changing=n=>n===6||n===9
   const label=n=>['老阴','少阳','少阴','老阳'][n-6]
   function toss(){
     if(rows.length===6)return
     let sum=0
     document.querySelectorAll('.coins i').forEach(c=>{
       const n=2+random(2)
       sum+=n
       c.textContent=n===2?'字':'背'
     })
     rows.push(sum)
     $('#lines').insertAdjacentHTML('afterbegin','<div>'+symbol(String(sum%2))+' '+sum+' · '+label(sum)+(changing(sum)?' 动':'')+'</div>')
     $('#status').textContent='第 '+rows.length+' 爻　'+label(sum)
     $('#toss').textContent='投第 '+(rows.length+1)+' 次'
     if(rows.length<6)return
     const find=change=>book.find(g=>g.bits===rows.map(n=>(n%2)^(change&&changing(n))).reverse().join(''))
     const a=find(false),b=find(true)
     const show=(title,g)=>'<a href="/yijing/'+g.id+'/">'+title+' · '+g.title+symbol(g.bits)+'<p>'+g.body[0]+'</p>研读全卦　›</a>'
     const moving=rows.map((n,i)=>changing(n)?'<p>'+a.body[i+1]+'</p>':'').join('')
     answer.innerHTML='<section><div class="compare">'+show('本卦',a)+(moving?show('之卦',b):'')+'</div><h2>动爻</h2>'+(moving||'<p>六爻皆静，本卦与之卦相同。可从本卦卦辞开始阅读。</p>')+'</section>'
     $('#status').textContent=a.title+(moving?'　之　'+b.title:'　静卦')
     $('#toss').textContent='重新起卦'
     $('#all').hidden=true
   }
   $('#toss').onclick=()=>{
     if(rows.length!==6)return toss()
     rows.length=0
     $('#all').hidden=false
     $('#lines').innerHTML=answer.innerHTML=''
     $('#status').textContent='字面计二，背面计三。老阴、老阳为动爻。'
     $('#toss').textContent='投第 1 次'
     document.querySelectorAll('.coins i').forEach(c=>c.textContent='')
   }
   $('#all').onclick=()=>{while(rows.length<6)toss()}
 }
 if($('#poem')){
   const poems=read('#poetry')
   let last=-1
   $('#poem').onclick=()=>{
     let i=random(poems.length)
     while(i===last)i=random(poems.length)
     last=i
     const p=poems[i]
     $('#slip').innerHTML='<h3>'+p.key+' · '+p.title+'</h3>唐 · '+p.author+'<p>'+p.body.replaceAll('。','。<br>')+'</p>'
     answer.innerHTML='<section><h2>读签</h2><p>'+p.note+'</p><a href="/poem/'+i+'/">阅读全文　›</a></section>'
     $('#poem').textContent='再抽一签'
   }
 }
})()

