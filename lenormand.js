(()=>{
 // Each emblem uses the same 64-unit seal field.
 const deck=`骑士|消息与来访|留意主动接触|哪条消息值得今天回复？|M14 51Q31 38 22 24L12 35L6 31L20 10L26 17Q50 15 52 51ZM28 22Q41 27 42 41M17 25h1M10 55H56
三叶草|小小的机会|试一次低成本的尝试|哪件小事现在就能试？|M32 35C0 55 2 15 25 25C5 0 58 0 39 25C62 15 65 55 32 35Q36 52 20 57
船|远行与拓展|把视野放远|走出熟悉环境会看见什么？|M6 40H58L48 51H16ZM31 8V40M27 12L11 35H27ZM36 13L52 34H36ZM7 56Q20 53 31 56T57 56
房屋|居所与根基|先安顿日常|什么能让你安心回来？|M5 29L32 7L59 29M13 24V54H51V24M26 54V34H38V54M42 15V9H49V21
树|根基与成长|给积累留时间|哪种习惯值得长期照料？|M30 39C5 48 3 21 17 21C17 0 46 0 47 20C64 22 56 48 34 39M32 21V50L15 57M32 50L48 57M21 27L32 35L44 23M32 49V58
云|疑虑与变化|等信息更清楚|哪些担心还没有证据？|M16 40C0 40 3 20 18 23C18 4 47 3 46 25C62 19 64 40 48 40ZM10 46H47M23 52H54
蛇|曲折与谋略|审视迂回的路径|还有谁的立场没被听见？|M9 52C51 61 68 37 34 35S14 12 35 16Q46 0 55 18Q44 25 35 16M50 15h1M53 19L59 24
棺木|终止与告别|给旧事收尾|什么已经完成了使命？|M22 7H42L51 23L43 56H21L13 23ZM26 13H38L45 23L39 50H25L19 23Z
花束|善意与欣赏|表达一次感谢|想把谢意送给谁？|M12 29L37 56L52 27L26 55ZM32 36V20M25 13a7 7 0 1 0 14 0a7 7 0 1 0 -14 0M9 22a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M43 21a6 6 0 1 0 12 0a6 6 0 1 0 -12 0
镰刀|切断与决断|明确停止的条件|哪件事需要果断取舍？|M10 54L36 11L41 14L15 57ZM36 12Q59 21 52 51Q51 28 30 23
鞭子|争辩与反复|打断重复的模式|哪段对话总是兜圈？|M9 51L26 34L30 38L13 55ZM28 36C60 4 9 4 16 22S58 6 53 34Q51 48 38 50
鸟|交谈与紧张|先听完再回应|可以直接问谁？|M5 21Q18 16 27 31Q30 14 48 12M25 43Q35 36 43 48Q44 34 59 30
孩子|起点与好奇|允许自己从零开始|第一次尝试可以多简单？|M22 16a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M32 26V42L17 56M32 42L47 56M11 26L32 34L53 26
狐狸|机敏与防备|核对动机和细节|哪个条件还需要再确认？|M8 9L24 20H40L56 9L51 40L32 55L13 40ZM13 32L32 49L51 32M22 31L26 34M42 31L38 34M29 50H35
熊|力量与保护|辨别支持与控制|你真正需要的支持是什么？|M14 23C0 14 17 2 24 15Q32 12 40 15C47 2 64 14 50 23Q62 55 32 55Q2 55 14 23M20 28h2M42 28h2M24 41a8 7 0 1 0 16 0a8 7 0 1 0 -16 0M30 39h4
星星|方向与愿景|看向长期目标|什么能为你指路？|M32 4L37 26L58 32L37 38L32 60L27 38L6 32L27 26ZM9 12H19M14 7V17M45 50H55M50 45V55
鹳|迁移与更新|为转变腾出空间|新的安排会改变哪段日常？|M58 16L42 12Q34 9 34 22L35 32Q25 22 6 40Q44 50 40 29L39 19ZM21 43V56M30 43L37 55
狗|信赖与伙伴|向可靠的人求助|谁一直在场？|M18 16Q32 8 46 16L58 32L49 36L43 21M18 16L6 32L15 36L21 21M17 33Q18 54 32 54T47 33M24 30h1M39 30h1M28 39H36L32 43Z
塔|机构与边界|看清规则和权限|哪些责任属于制度？|M15 54H49L44 23L50 18V8H41V14H36V8H28V14H23V8H14V18L20 23ZM20 23H44M30 34V28H34V34ZM28 54V43H36V54
花园|公众与社群|走进共同的场合|在哪里能遇见同好？|M10 55V29A22 22 0 0 1 54 29V55M18 55V29A14 14 0 0 1 46 29V55M4 55H60M18 38H46M32 38V55M24 38V55M40 38V55
山|阻力与延迟|把难处拆小|真正卡住的是哪一步？|M3 51L23 19L30 30L40 10L61 51ZM32 26L40 31L47 24M17 29L23 34L27 28M16 56H49
岔路|选项与选择|比较两种代价|每个选项要放下什么？|M32 57V36L10 14M32 36L54 14M10 30V14H26M38 14H54V30
老鼠|消耗与流失|找到微小的漏洞|什么在悄悄占用时间？|M10 43Q0 25 19 22Q28 18 34 25C43 7 58 24 46 31L58 43Q44 51 20 47Q5 43 9 28M46 38h1M10 39Q3 49 16 54
心|感受与喜爱|说出真实心意|你在乎的到底是什么？|M32 54C-23 18 18 -3 32 20C46 -3 87 18 32 54ZM15 24Q16 16 23 19
戒指|约定与循环|明确双方承诺|承诺怎样才算兑现？|M23 20A19 19 0 1 0 41 20M25 24A14 14 0 1 0 39 24M19 13L25 6H39L45 13L32 25ZM19 13H45
书|知识与未知|为未知留下空白|还要学习哪一部分？|M32 18Q20 9 6 12V48Q20 45 32 54Q44 45 58 48V12Q44 9 32 18V54M13 23L24 26M13 31L24 34M40 26L51 23M40 34L51 31
信|文字与记录|以文字确认细节|哪件事值得写下来？|M6 15H58V49H6ZM6 15L32 36L58 15M6 49L24 30M58 49L40 30
男士|人物与视角|听取当事人的描述|这张人物牌让你想到谁？|M7 55Q10 44 23 42L24 36Q15 29 19 15Q32 1 43 16L48 28H43L41 36H35V42Q53 44 57 55ZM19 19Q32 22 39 13M23 42L32 52L36 42
女士|人物与处境|试着交换观察位置|换个角度会看到什么？|M7 55Q10 46 27 42V36H21L20 29H15L21 17Q32 0 46 18Q55 29 49 42L57 55ZM23 15Q34 30 43 25Q36 39 46 45M41 12Q52 5 54 18L49 24
百合|平和与成熟|给经验一点时间|哪件事适合慢下来？|M32 57V39Q11 39 7 14Q22 16 32 32Q42 16 57 14Q53 39 32 39M24 22L32 6L40 22M32 52Q40 42 53 44Q43 53 32 52
太阳|明朗与活力|发挥已经具备的优势|何时感到最有活力？|M18 32a14 14 0 1 0 28 0a14 14 0 1 0 -28 0M32 4V13M32 51V60M4 32H13M51 32H60M12 12L19 19M45 45L52 52M12 52L19 45M45 19L52 12
月亮|感受与认可|留心未说出的情绪|你在等待谁的肯定？|M39 6A26 26 0 1 0 58 40A24 24 0 0 1 39 6ZM45 13V29M37 21H53
钥匙|解法与突破|验证关键假设|哪条线索能打开局面？|M28 35A15 15 0 1 0 20 27L47 54L55 46L48 39L44 43L40 39L44 35L37 28L33 32ZM13 19a5 5 0 1 0 10 0a5 5 0 1 0 -10 0
鱼|资源与流动|理清投入与回报|资源如何流入和流出？|M5 32Q23 8 46 28L59 17V47L46 36Q23 56 5 32ZM22 19Q33 32 22 45M15 30h1M36 26L42 32L36 38
锚|稳定与坚持|选一个可靠支点|什么值得继续守住？|M26 12a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M32 18V55M16 24H48M8 35Q14 54 32 55Q50 54 56 35M7 46L8 35L19 39M45 39L56 35L57 46
十字架|负担与信念|分辨责任的边界|什么可以请人共同承担？|M26 6H38V21H54V33H38V58H26V33H10V21H26Z`.split('\n').map(row=>row.split('|'))

 const modes=['今日','起因 当下 下一步','外因 内因 核心 支持 行动','背景 关注 预期 过去 核心 走向 根基 资源 行动'].map(s=>s.split(' '))
 modes.push(deck.map(([name],i)=>(i+1)+' · '+name+'宫'))
 const tabs=[...document.querySelectorAll('#lenModes button')],table=$('#lenTable'),read=$('#lenRead'),turn=$('#turnLen')
 const key='gx.len.v1',num=i=>String(i+1).padStart(2,'0')
 let mode=1,hand=[],past=[]
 try{past=JSON.parse(localStorage.getItem(key)||'[]').filter(x=>Array.isArray(x.ids)&&modes[x.m]?.length===x.ids.length&&x.ids.every(i=>Number.isInteger(i)&&deck[i])&&/^\d{4}-\d\d-\d\d$/.test(x.day)).slice(0,20)}catch{past=[]}
 const icon=i=>'<span class="lenFace"><small>'+num(i)+'</small><svg viewBox="0 0 64 64" aria-hidden="true"><path stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round" stroke="currentColor" fill="none" d="'+deck[i][4]+'"/></svg><b>'+deck[i][0]+'</b></span>'
 const left=$('#lenA'),right=$('#lenB')
 function pair(){
  const x=deck[left.value],y=deck[right.value]
  $('#lenPair').textContent=x===y?'请选择两张不同的牌。':x[0]+' × '+y[0]+' · 从「'+x[1]+'」出发，试着'+y[2]+'。'+x[3]+' '+y[3]
 }
 for(const el of [left,right]){deck.forEach(([name],i)=>el.add(new Option(name,i)));el.onchange=pair}
 right.value=1;pair()
 $('#lenSwap').onclick=()=>{const v=left.value;left.value=right.value;right.value=v;pair()}
 $('#lenLibrary').innerHTML=deck.map((d,i)=>'<details><summary>'+icon(i)+'</summary><p>'+d[1]+'<br>'+d[2]+'。</p><small>'+d[3]+'</small></details>').join('')
 function select(i){
  mode=i;hand=[];table.replaceChildren();read.replaceChildren();turn.hidden=true
  tabs.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  $('#lenHint').textContent=['按北京时间每日固定一张。','从左到右，观察事情如何发展。','从中心向外，分别对读内外两组镜像。','以中央为主题，横读时间，纵读关注点与资源。','九列四行，依牌序定宫。点开牌面比较落牌与本宫，横读相邻牌。'][mode]
  $('#dealLen').textContent=i?'洗牌与抽取':'查看今日牌'
 }
 function remember(){
  try{localStorage.setItem(key,JSON.stringify(past))}catch{read.insertAdjacentHTML('beforeend','<p>本机存储不可用，仅保留至离开页面。</p>')}
  records()
 }
 function records(){
  const list=$('#lenPast');list.replaceChildren()
  past.forEach(x=>{const b=document.createElement('button');b.textContent=x.day+'　'+x.ids.map(i=>deck[i][0]).join(' · ');b.onclick=()=>{select(x.m);deal(x.ids,true);table.scrollIntoView()};list.append(b)})
  $('#wipeLen').hidden=!past.length
 }
 $('#wipeLen').onclick=()=>{if(confirm('清空本机雷诺曼牌记？')){past=[];remember()}}
 function deal(ids,recall=false){
  hand=ids;read.replaceChildren();turn.hidden=false
  table.className='spread'+ids.length
  const labels=modes[mode]
  table.innerHTML=ids.map((i,j)=>'<button aria-label="翻开'+labels[j]+'"><span class="lenBack">观<br>象</span><small>'+labels[j]+'</small></button>').join('')
  let count=0
  function reveal(b,j){
   if(b.disabled)return
   b.innerHTML=icon(ids[j])+'<small>'+labels[j]+'</small>';b.removeAttribute('aria-label');b.disabled=true
   if(++count!==hand.length)return
   turn.hidden=true
   const cards=ids.map(i=>deck[i]),mid=cards[count===36?0:(count-1)/2]
   const pairs=[[],[[0,1],[1,2]],[[1,3],[0,4]],[[3,5],[1,7],[0,8],[2,6]],[[0,8],[9,17],[18,26],[27,35]]][mode]
   read.innerHTML='<h2>'+mid[0]+' · '+mid[1]+'</h2><p>'+mid[3]+'</p>'+pairs.map(([a,b])=>'<p><b>'+cards[a][0]+' × '+cards[b][0]+'</b>　面对'+cards[a][1]+'，可以试着'+cards[b][2]+'。</p>').join('')+'<div class="natRows">'+cards.map(([name,k,act],j)=>'<p>'+labels[j]+' · '+name+'<br><small>'+k+'，'+act+'。</small></p>').join('')+'</div>'
   if(count===9){
    const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]
    read.insertAdjacentHTML('beforeend','<h2>九宫连读</h2><small>以中心牌为题，依次读作背景、焦点、行动。</small>'+lines.map(([x,y,z],i)=>'<p class="lenLine">'+['上行','中行','下行','左列','中列','右列','左上至右下','右上至左下'][i]+' · '+[x,y,z].map(k=>cards[k][0]).join(' → ')+'<br>'+cards[x][1]+'之中，留意'+cards[y][1]+'，试着'+cards[z][2]+'。</p>').join(''))
   }
   if(count===36)read.querySelector('h2').textContent='大桌 · 首宫与四行首尾对读'
   if(!recall){
    const save=document.createElement('button');save.textContent='记下牌阵';read.append(save)
    save.onclick=()=>{past.unshift({day:today,m:mode,ids});past=past.slice(0,20);remember();save.disabled=true;save.textContent='已记下'}
   }
  }
  const buttons=[...table.children]
  buttons.forEach((b,j)=>b.onclick=()=>reveal(b,j));turn.onclick=()=>buttons.forEach(reveal)
  if(recall||!mode)turn.click()
 }
 $('#dealLen').onclick=()=>{
  if(!mode){
   const day=Math.floor(Date.parse(today)/86400000)
   let seed=Math.floor(day/36)+1
   const daily=deck.map((_,i)=>i)
   for(let i=35;i>0;i--){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const j=seed%(i+1)
    ;[daily[i],daily[j]]=[daily[j],daily[i]]
   }
   return deal([daily[day%36]])
  }
  const pool=deck.map((_,i)=>i)
  deal(modes[mode].map(()=>{let n;do{n=crypto.getRandomValues(new Uint8Array(1))[0]}while(n>=256-256%pool.length);return pool.splice(n%pool.length,1)[0]}))
 }
 tabs.forEach((b,i)=>b.onclick=()=>select(i));select(1);records()
})()
