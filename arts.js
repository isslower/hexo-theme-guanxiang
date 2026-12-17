(()=>{
 if($('#artsFind')){
  const rows=[...document.querySelectorAll('.artIndex section')]
  if($('#kingYear')){
   const year=$('#kingYear'),out=$('#kingHits')
   const list=rows.map(el=>{
    const when=el.querySelector('p').textContent.match(/(前)?(\d+)年/)
    return {el,year:when?(when[1]?-1:1)*Number(when[2]):NaN}
   }).filter(v=>Number.isFinite(v.year)).sort((a,b)=>a.year-b.year)
   function show(){
    const n=year.valueAsNumber
    out.replaceChildren()
    if(!year.checkValidity()||!n){out.textContent='请输入前221年至1912年之间的年份，没有公元零年。';return}
    const adjacent=[list.filter(v=>v.year<n).at(-1)?.year,n,list.find(v=>v.year>n)?.year]
    for(const y of adjacent){
     if(!y)continue
     const block=document.createElement('div')
     block.className='gxRelated'
     block.append((y===n?'所选 · ':'')+(y<0?'前':'')+Math.abs(y)+'年　')
     const hits=list.filter(v=>v.year===y)
     if(!hits.length)block.append('选表无新起年记录')
     for(const {el} of hits){
      const link=document.createElement('a')
      link.href='#'+el.id;link.textContent=el.dataset.kind+' · '+el.querySelector('h2').textContent
      link.onclick=()=>{$('#artsFind').value=$('#artsType').value='';search()}
      block.append(link)
     }
     out.append(block)
    }
   }
   year.oninput=show
   document.querySelectorAll('[data-epoch]').forEach(btn=>btn.onclick=()=>{year.value=btn.dataset.epoch;show()})
   show()
  }
  const search=()=>{
   let count=0
   for(const el of rows){
    el.hidden=!!(($('#artsType').value&&el.dataset.kind!==$('#artsType').value)||!el.textContent.includes($('#artsFind').value.trim()))
    if(!el.hidden)count++
   }
   $('#artCount').textContent=count+' 条'
  }
  $('#artsFind').oninput=$('#artsType').onchange=search;search()
 }
 if($('#oldUnit')){
  const change=()=>{
   const i=$('#oldUnit').selectedIndex,x=$('#oldValue').valueAsNumber
   $('#convertedOld').textContent=isFinite(x)&&x>=0?'约 '+Number((x*[231,23.1,2.31,250,250/16,250/384,20000,2000,200,20][i]).toFixed(5))+' '+(i<3?'厘米':i<6?'克':'毫升'):'请输入非负数'
  }
  $('#oldUnit').onchange=$('#oldValue').oninput=change;change()
 }
})()
