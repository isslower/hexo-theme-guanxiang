(()=>{
 const original=$('#yaoSwitch').dataset.bits,moved=new Set()
 function draw(){
  const bits=[...original].map((v,i)=>moved.has(i)?String(1-v):v).join('')
  const [name,href]=catalog.find(g=>g[3]===bits)
  $('#yaoLines').innerHTML=[...original].map((c,i)=>'<button data-row="'+i+'" aria-pressed="'+moved.has(i)+'">'+'上五四三二初'[i]+'爻　'+(c==='1'?'━━━':'━　━')+(moved.has(i)?'　动':'　静')+'</button>').join('')
  $('#yaoTarget').innerHTML='<a href="'+href+'">'+symbol(bits)+'<b>'+name+' ›</b></a>'
 }
 $('#yaoLines').onclick=e=>{
  if(!e.target.matches('button'))return
  const i=+e.target.dataset.row
  if(moved.has(i))moved.delete(i);else moved.add(i)
  draw();$('#yaoLines').children[i].focus({preventScroll:true})
 }
 $('#yaoClear').onclick=()=>{moved.clear();draw()}
 draw()
})()
