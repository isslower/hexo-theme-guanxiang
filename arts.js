(()=>{
 if($('#artsFind')){
  const rows=[...document.querySelectorAll('.artIndex section')]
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
