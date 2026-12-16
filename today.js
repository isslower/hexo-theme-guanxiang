(()=>{
 const data=JSON.parse($('#editionData').textContent)
 const choose=(a,i)=>a[i%a.length]
 let group=0
 const tabs=document.querySelectorAll('[data-ed]')
 tabs.forEach(b=>b.onclick=()=>{group=+b.dataset.ed;draw()})
 function draw(){
   const n=Date.parse(date)/86400000+80000
   const solar=Solar.fromYmdHms(...date.split('-').map(Number),12,0,0),l=solar.getLunar()
   const term=l.getPrevJieQi(true).getName(),j=data.seasons.findIndex(s=>s.name===term)
   const season=data.seasons[j],hou=season?.hou.find(a=>a[0]===l.getWuHou())
   const a=(n-Date.parse('2026-12-16')/86400000)%64
   const star=l.getXiu(),legend=data.stars.find(s=>s[0]===star)
   const [year,person,job]=data.annals[date.slice(5)]
   const [hexName,hex,origin]=choose(data.colors,n),beast=choose(data.beasts,n)
   const lot=choose(data.lots,n),zen=choose(data.zen,n)
   const pair=Math.floor(n/2)
   const poemId=n%2===0?8+Math.floor(j/6)*4+pair%4:pair%8
   const poem=data.poems[poemId]
   const sage=n%2===0,thoughts=sage?data.sages:data.wisdom,z=Math.floor(n/2)%thoughts.length,thought=thoughts[z]
   const wall=n%11
   const cards=[
    ['今日黄历',l.getDayInGanZhi()+'日 · '+l.getDayShengXiao(),'宜 '+l.getDayYi().slice(0,3).join('、')+'。忌 '+l.getDayJi().slice(0,3).join('、')+'。','/huangli/?date='+date],
    ['今日星象',l.getYueXiang()+' · '+star+'宿',legend[2],'/stars/?date='+date+'#sky-'+star],
    ['今日物候',term+' · '+l.getWuHou(),hou?.[1]||season?.task||l.getHou(),'/jieqi/'+(j+1)+'/?date='+date],
    ['今日历史',person,year+' 年的这一天，'+job+' '+person+' 出生。','/history/?date='+date],
    ['今日一卦',catalog[a][0],data.ideas[a][0]+' '+data.ideas[a][1],catalog[a][1]+'#life'],
    ['今日一签','观音 · 第 '+(n%100+1)+' 签',lot[0]+'。'+lot[1],'/lots/'+(n%100+1)+'/'],
    ['今日禅语',zen[0],zen[1],'/library/zen/'+(n%48+1)+'/'],
    ['今日心学',thought[0],thought[2],'/'+(sage?'sages':'mind')+'/'+(z+1)+'/'],
    ['今日一诗',poem.title,poem.author+' · '+poem.body,'/poem/'+poemId+'/'],
    ['今日神兽',beast[0],beast[1]+' · '+beast[2],'/shanhai/#beast-'+n%data.beasts.length],
    ['今日一色',hexName+' · #'+hex,origin,'/colors/#color-'+n%data.colors.length],
    ['今日壁纸',['湖山','雪岭','花径','荷塘','层林','寒江','节气诗笺','山海神兽','星宿夜空','生肖印记','静心短句'][wall],'定制题字与配色，保存今日山水。','/wallpapers/?date='+date+'&scene='+wall]
   ]
   $('#paperDay').textContent=date.replaceAll('-',' · ')+'　'+l.getMonthInChinese()+'月'+l.getDayInChinese()
   tabs.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.ed===group))
   const grid=$('#dailyGrid')
   const author=data.sages[n%data.sages.length]
   $('#dayScroll').innerHTML='<a href="/gallery/zen/#plate-'+(1+n%30)+'"><img class="inPlate" src="/thumb/zen/'+(1+n%30)+'.webp" alt="今日山水" loading="lazy"></a><div><small>一日一读</small><p><a href="/sages/'+(1+n%data.sages.length)+'/">古人 · '+author[0]+'</a></p><a href="/library/dao/'+(1+n%81)+'/">道德经 · 第 '+(1+n%81)+' 章 ›</a></div>'
   grid.replaceChildren()
   cards.slice(group*4,group*4+4).forEach(([label,title,desc,link],i)=>{
     const el=document.createElement('a')
     el.href=link
     for(const [tag,txt] of [['small',label+'　›'],['strong',title],['p',desc]]){
       const node=document.createElement(tag);node.textContent=txt;el.append(node)
     }
     if(group===2&&i===1)el.append($('#todayArt').content.querySelectorAll('svg')[n%data.beasts.length].cloneNode(true))
     if(group===2&&i===2)el.style.borderBottom='12px solid #'+hex
     grid.append(el)
   })
 }
 window.addEventListener('gx-day',draw)
 draw()
})()
