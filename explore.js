(()=>{
 if($('#numbers')){
   const tri=JSON.parse($('#trigrams').textContent)
   const book=JSON.parse($('#book').textContent)
   const lookup=bits=>book.find(g=>g.bits===bits)
   const link=(label,g)=>'<a href="/yijing/'+g.id+'/">'+label+' · '+g.title+symbol(g.bits)+'<p>'+g.body[0]+'</p>阅读全卦　›</a>'
   $('#numbers').oninput=()=>$('#answer').replaceChildren()
   $('#numbers').onsubmit=e=>{
     e.preventDefault()
     const [a,b,c]=[...document.querySelectorAll('.digits input')].map(input=>input.valueAsNumber)
     const upper=tri[(a-1)%8],lower=tri[(b-1)%8],n=(c-1)%6+1
     const bits=upper.bits+lower.bits, g=lookup(bits)
     const changed=[...bits]
     changed[6-n]=1-changed[6-n]
     const to=lookup(changed.join(''))
     $('#answer').innerHTML='<section><h2>'+g.title+' 之 '+to.title+'</h2><p>上卦取 '+a+' ÷ 8 余 '+a%8+'（'+upper.name+'），下卦取 '+b+' ÷ 8 余 '+b%8+'（'+lower.name+'）。第三数 '+c+' ÷ 6 余 '+c%6+'，第 '+n+' 爻动。</p><div class="compare">'+link('本卦',g)+link('之卦',to)+'</div><h2>动爻原文</h2><p>'+g.body[n]+'</p></section>'
   }
 }
 if($('#turn')){
   const pages=[
    '把问题写短，直到它只剩下一句话。','问问那个经历过相似处境的人。','如果没有人打分，你会怎么选？','先做一件明天仍然可以撤回的小事。',
    '把今天的答案留到明早再读一次。','试着说出你最担心付出的代价。','先听完。也许对方还有下半句。','给犹豫定一个回看的日子。',
    '眼下能做的，也许是一封很短的信。','假如朋友这样问你，你会怎样回答？','看看一直被你排在最后的那个愿望。','有些事需要两个人都点头。',
    '留意那些反复出现的小麻烦。','你可以先承认自己还不知道。','把猜测写在左边，把事实写在右边。','给新办法一次小范围的试验。',
    '如果只能保留一部分，你会留下什么？','哪条旧约定已经可以重新商量？','先把缺少的信息补齐。','从最容易开口的那句话说起。',
    '放下一个无关紧要的标准。','看看自己的日程，那里藏着你真正的优先次序。','换个地方走走，再来读这个问题。','这件事有没有第三种做法？',
    '替未来的自己省下一点力气。','把一件做完的事好好收尾。','留一点时间给意料之外的变化。','先说清楚，你期待的是陪伴还是建议。',
    '有些答案要在实践里才看得见。','认真看一次与你想法不同的证据。','问问自己，谁拥有最后的决定权？','你上一次感到笃定，是什么时候？'
   ]
   let last=-1
   $('#turn').onclick=()=>{
     const range=pages.length-(last<0?0:1)
     let index=Math.floor(Math.random()*range)
     if(last>=0&&index>=last)index++
     last=index
     $('#leaf small').textContent='第 '+(index+1)+' 页'
     $('#leaf h3').textContent=pages[index]
     $('#turn').textContent='再翻一页'
   }
 }
})()
