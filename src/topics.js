
const rootExpr=(k)=>`<span class="root">√<span>1 ${k<0?'−':'+'} ${Math.abs(k)===1?'':Math.abs(k)}𝑥</span></span>`
const limitExpr=(x,num,den)=>`<div class="math"><span>lim<sub>𝑥 → ${x}</sub></span>${den?`<span class="frac"><span>${num}</span><span>${den}</span></span>`:`<span>${num}</span>`}</div>`
const topics=[
 {name:'Подстановка',formula:[limitExpr(2,'(𝑥² + 1)'),limitExpr('−2','(3𝑥 + 1)')],key:[5,-5],tip:'Многочлен непрерывен. Вместо 𝑥 подставь число, к которому он стремится.',rule:'𝑥² + 1 → 2² + 1'},
 {name:'Разность квадратов',formula:[math(2),math(-3)],key:[4,-6],tip:'При подстановке двойки получается 0/0. Разложи числитель по формуле разности квадратов.',rule:'𝑎² − 𝑏² = (𝑎 − 𝑏)(𝑎 + 𝑏)'},
 {name:'Сопряжённое выражение',formula:[-1,2].map(k=>limitExpr(0,rootExpr(k)+' − '+rootExpr(-k),'𝑥')),key:[-1,2],tip:'Умножь числитель и знаменатель на сумму тех же корней. В числителе получится разность квадратов.',rule:rootExpr(-1)+' + '+rootExpr(1)},
 {name:'Повторение',formula:[math(5),math(-4)],key:[10,-8],tip:'Разложи разность квадратов. При 𝑥 ≠ 5 можно сократить общий множитель, затем подставить 5.',rule:'𝑥² − 25 = (𝑥 − 5)(𝑥 + 5)'},
 {name:'Мини-РК',formula:[limitExpr(3,'(𝑥² − 2𝑥)'),math(6)],key:[3,12],tip:'В мини-РК реши две задачи без подсказок.',rule:''}
]
let topic=0,passed=new Set(),sessionDay=''
const progressKey='dobromath-31-course-v1'
const today=()=>new Date().toDateString()
try{
 const saved=JSON.parse(localStorage.getItem(progressKey))
 if(saved?.day===today()){
  passed=new Set(saved.passed.filter(n=>!!topics[n]))
  topic=topics[saved.topic]?saved.topic:0
  sessionDay=saved.day
 }
}catch{}
const dailyCount=()=>[0,1,2].filter(j=>passed.has(j)).length
function finishTopic(){
 if(sessionDay!==today()){sessionDay=today();passed.clear()}
 passed.add(topic)
 try{localStorage.setItem(progressKey,JSON.stringify({day:sessionDay,topic,passed:[...passed]}))}catch{}
}
const firstPending=()=>topics.findIndex((t,j)=>!passed.has(j))
function lessonFire(on){
 const label=on?'Урок пройден':'Урок не пройден'
 const outer=on?'#f5630b':'#92969e',inner=on?'#ffb526':'#c5c9d0'
 const body=path('M25 2C29 20 9 23 10 39Q4 35 5 26C-7 51 9 69 28 69C53 69 66 44 50 21Q50 31 44 33Q47 15 25 2Z',outer)+path('M25 29C28 42 13 43 14 55C16 70 40 71 43 55Q45 48 36 41Q36 49 32 49Q34 36 25 29',inner)+path('M28 50C27 56 21 57 22 63C24 71 36 69 35 61Q34 56 28 50','#fff9ec')
 return `<span class="lessonFire ${on?'lit':'unlit'}" role="img" aria-label="${label}" title="${label}">${svg(body,'-2 0 64 72')}</span>`
}
function topicArt(k){
 const ink='#191911',white='#fffcf0',y='#ffd21f'
 const stroke=(p,w=5)=>line(p,ink,w)
 const tile=(x,v,w,h,c)=>rect(x,v,w,h,c,3,`stroke="${ink}" stroke-width="5"`)
 const label=(x,v,t,s=32)=>txt(x,v,t,s,ink,'Georgia','font-style="italic"')
 const backdrop=group('',many(13,j=>line(`M${j*28+32} 20v280`,ink,1))+many(11,j=>line(`M32 ${20+j*28}H368`,ink,1)),'opacity=".105"')
 let shape
 switch(k){
 case 0:
  shape=stroke('M34 265H367l-12 -7M367 265l-12 7M132 298V21l-7 12M132 21l7 12',3)+
   
   stroke('M20 97Q132 321 244 97Q253 79 262 58',9)+
   line('M132 97H244V265',ink,3,'stroke-dasharray="6 8"')+dot(244,97,12,white,`stroke="${ink}" stroke-width="6"`)+label(244,298,'2',26)+label(351,294,'x',25)+label(152,36,'y',25)+label(302,103,'f(2)',30)
  break
 case 1:
  shape=path('M84 55H304V191H220V275H84Z',white,ink,6)+rect(221,192,83,83,y,0,`stroke="${ink}" stroke-width="4" stroke-dasharray="8 7"`)+
   line('M84 191H220V55',ink,2.4,'stroke-dasharray="6 7"')+label(193,40,'a',29)+label(58,171,'a',29)+label(330,239,'b',29)+label(150,133,'a² − b²',32)+label(261,245,'b²',30)
  break
 case 2:
  shape=group('rotate(-10 151 121)',tile(52,59,228,107,white)+stroke('M75 118l11 -5 13 24 16 -52h52M181 114h30',7)+label(142,130,'x',42)+label(242,129,'1',41))+
   group('rotate(8 250 210)',tile(115,155,228,107,ink)+line('M138 214l11 -5 13 24 16 -52h52M244 210h30M259 195v30',white,7)+txt(205,226,'x',42,white,'Georgia','font-style="italic"')+txt(305,225,'1',41,white,'Georgia','font-style="italic"'))
  break
 case 3:
  shape=stroke('M76 161A124 124 0 0 1 314 112L321 64M314 112L269 97M324 159A124 124 0 0 1 86 208L79 256M86 208L131 223',12)+dot(200,160,79,white)+label(200,172,'± x',65)
  break
 case 4:
  shape=group('rotate(-6 200 160)',tile(96,42,208,248,white)+tile(150,25,100,42,y)+many(3,j=>group(`translate(125 ${100+j*61})`,tile(0,0,32,32,y)+stroke('M56 8h90M56 25h62',4)+(j<2?stroke('M6 13l9 10 24 -30',6):''))))
 }
 return svg(backdrop+shape+star(347,58,18,white)+star(49,234,13,ink))
}
const topicSelect=()=>`<label class="topicSelect"><select aria-label="Тема урока" data-topic-select>${topics.map((t,j)=>`<option value="${j}" ${topic===j?'selected':''}>${t.name}${passed.has(j)?' ✓':''}</option>`).join('')}</select>${icon('ChevronRight',16)}</label>`
function topicPlan(){
 return `<div class="row"><h3>План на сегодня</h3>${clock(10)}</div><div class="items">${many(3,j=>`<button data-topic="${j}" class="item">${lessonFire(passed.has(j))}<b>${topics[j].name}</b>${icon(passed.has(j)?'Check':'ChevronRight',18)}</button>`)}</div>`
}
function topicMap(m,w,h){
 const center=w/2,dx=m?34:58,ink='#191911',gold='#ffd21f'
 const pts=topics.map((_,j)=>[center+(j%2?dx:-dx),41+j*(h-82)/4])
 const current=firstPending()
 const trail=pts.map(([x,y],j)=>j?`C${pts[j-1][0]} ${y-(h-82)/8} ${x} ${y-(h-82)/8} ${x} ${y}`:`M${x} ${y}`).join(' ')
 let shape=svg(line(trail,ink,3,'opacity=".32" stroke-dasharray="5 9"')+pts.map(([x,y],j)=>hex(x,y,(current===j?33:25)-(m?3:0),passed.has(j)||current===j?gold:'#fff',ink,2.5)).join(''),`0 0 ${w} ${h}`)
 const nodes=pts.map(([x,y],j)=>{
 const side=j%2?'left':'right',name=topics[j].name
 const glyph=passed.has(j)?'Check':j===current?'Play':j===3?'RotateCcw':j===4?'Flag':null
 return `<button class="mapHit ${side}" data-topic="${j}" aria-label="${name}, ${passed.has(j)?'пройдено':'открыть'}" style="left:${x-22-(j%2?(m?134:200):0)}px;top:${y-22}px"><i>${glyph?icon(glyph,j===current?23:18):num(j+1)}</i><span>${name}</span></button>`
 }).join('')
 let mascot=''
 if(!m&&current>=0){
 const [x,y]=pts[current]
 mascot=area(current%2?x+43:x-125,y-37,82,74,infinityIcon('drawing'),'buddy')
 }
 return shape+nodes+mascot
}

