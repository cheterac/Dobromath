
const main=document.querySelector('main')
let id=0,mode=innerWidth<660?'phone':'pair',stage='home',answer='',favOnly=false,favs=[],scrollY0=0
try{favs=JSON.parse(localStorage.getItem('dobromath_designs')||'[]')}catch{}
function fixSVG(){
 document.querySelectorAll('.landscape svg,.trail .banner .drawing,.forest .illustration .drawing,.pixel .banner .drawing').forEach(el=>{
 if(el.closest('.site.land')){
 if(el.closest('.board')?.querySelector('.legend')?.textContent.includes('Прилив')){
 el.setAttribute('viewBox','-467 0 1334 320')
 el.insertAdjacentHTML('afterbegin',rect(-470,0,1340,320,'#a4e7ed')+many(8,j=>path(`M-500 ${155+j*22}q50 ${25-j%3*22} 100 0${'t100 0'.repeat(13)}v200H-500Z`,['#3abcd2','#057d96','#004866','#65dfe5'][j%4]))+group('translate(-327 21)',path('M0 0H82Q81 -13 62 -11Q42 -42 23 -11Q2 -12 0 0','#fff'))+group('translate(543 79)',path('M0 0H119Q116 -17 87 -16Q64 -65 33 -16Q5 -16 0 0','#fff')))
 }else el.setAttribute('preserveAspectRatio','none')
 }else el.setAttribute('preserveAspectRatio','xMidYMid slice')
 })
}
const favBtn=n=>`<button class="tool heart ${favs.includes(n)?'marked':''}" data-save="${n}" aria-pressed="${favs.includes(n)}" aria-label="В избранное, вариант ${n}">${icon('Heart')}</button>`
function render(){
if(!id){
 const ds=designList.filter(d=>!favOnly||favs.includes(d.n))
 main.innerHTML=`<div class="catalog"><div class="intro"><div><p>Dobromath &nbsp; / &nbsp; Сайт и приложение</p><h1>31 вариант дизайна</h1></div><div class="tools"><button data-open="31" class="tool featured">${mark(designList[30])}31 · Бесконечность</button><button class="tool ${favOnly?'active':''}" data-filter="fav">${icon('Heart',17)}Избранное · ${favs.length}</button></div></div><div class="grid">${ds.map(d=>`<article><div class="snap" role="button" aria-label="Открыть вариант ${d.n}" tabindex="0" data-open="${d.n}"><div inert>${board(d)}</div></div><div class="name"><button data-open="${d.n}"><small>${num(d.n)}</small>${d.name}</button>${favBtn(d.n)}</div></article>`).join('')}</div>${ds.length?'':'<p class="empty">Отмечай сердцем варианты, которые хочешь сравнить. <button data-filter="fav">Показать все</button></p>'}</div>`
}else{
 const d=designList[id-1]
 main.innerHTML=`<div class="viewer"><div class="tools barTop"><button class="tool all" data-close="1">${icon('LayoutGrid',19)}<span>Все макеты</span></button><button data-move="-1" aria-label="Предыдущий" class="tool">${icon('ChevronLeft')}</button><select aria-label="Дизайн">${designList.map(t=>`<option value="${t.n}" ${t.n===id?'selected':''}>${num(t.n)} · ${t.name}</option>`).join('')}</select><button data-move="1" aria-label="Следующий" class="tool">${icon('ChevronRight')}</button>${favBtn(id)}<div class="flexspace"></div><div class="segment">${[['home','Главная'],['task','Урок'],['hint','Подсказка']].map(([k,t])=>`<button class="tool ${stage===k||(k==='task'&&['solo','done'].includes(stage))?'active':''}" data-act="${k}">${t}</button>`).join('')}</div><div class="segment">${[['pair','Columns2','Оба'],['site','Monitor','Сайт'],['phone','Smartphone','Приложение']].map(([k,ic,t])=>`<button class="tool ${mode===k?'active':''}" data-mode="${k}" aria-label="${t}" title="${t}">${icon(ic,19)}</button>`).join('')}</div></div><div class="stage"><div class="canvas ${mode}View">${board(d,stage)}</div></div></div>`
 main.querySelectorAll('input').forEach(el=>el.value=answer)
}
fixSVG();fit()
}
function fit(){
 if(!id){document.querySelectorAll('.snap').forEach(el=>{el.querySelector('.board').style.transform=`scale(${el.clientWidth/1720})`});return}
 const stageEl=document.querySelector('.stage'),canvas=document.querySelector('.canvas')
 if(!stageEl)return
 let [w,h]=mode==='pair'?[1720,968]:mode==='phone'?[408,844]:[1248,848]
 let k=Math.min((stageEl.clientWidth-12)/w,(stageEl.clientHeight-12)/h,1.6)
 canvas.style.cssText=`width:${w*k}px;height:${h*k}px;--scale:${k}`
}
function openDesign(n){
 if(!id){scrollY0=scrollY;stage='home'}
 id=n;answer='';if(['solo','done'].includes(stage))stage='task'
 history.replaceState(null,'',`#${num(id)}`)
 render();window.scrollTo(0,0)
}
function closeDesign(){id=0;history.replaceState(null,'','#all');render();window.scrollTo(0,scrollY0)}
function chooseTopic(n){topic=n;answer='';changeStage('task')}
function changeStage(s){if(!['task','hint'].includes(s)||!['task','hint'].includes(stage))answer='';stage=s;render()}
function sync(value){answer=value;main.querySelectorAll('input').forEach(inp=>{if(inp.value!==value)inp.value=value});main.querySelectorAll('.msg').forEach(el=>el.textContent='')}
main.addEventListener('input',e=>{if(e.target.matches('input'))sync(e.target.value)})
main.addEventListener('change',e=>{if(e.target.matches('[data-topic-select]')){chooseTopic(+e.target.value);return}if(e.target.matches('select'))openDesign(+e.target.value)})
main.addEventListener('submit',e=>{
 e.preventDefault()
 let v=answer.trim().replace(/−/g,'-').replace(',','.')
 const key=id===31?topics[topic].key:[4,-6]
 if(/^[+-]?\d+(\.\d+)?$/.test(v)&&Number(v)===key[stage==='solo'?1:0]){
  if(id===31&&stage==='solo')finishTopic()
  return changeStage(stage==='solo'?'done':'solo')
 }
 let msg=!v?'Введи ответ.':!/^[+-]?\d+(\.\d+)?$/.test(v)?'Введи число.':stage==='solo'||(id===31&&topic===4)?'Проверь вычисления и попробуй ещё раз.':'Попробуй ещё раз или открой подсказку.'
 main.querySelectorAll('.msg').forEach(el=>el.textContent=msg)
})
main.addEventListener('click',e=>{
 const target=e.target.closest('button,[data-open]')
 if(!target){if(e.target.closest('.node.j1,.item.j1,.stages .j1'))changeStage('task');return}
 let t=target.dataset
 if(t.topic!==undefined)chooseTopic(+t.topic)
 else if(t.act==='resume')chooseTopic(Math.max(0,firstPending()))
 else if(t.open)openDesign(+t.open)
 else if(t.close)closeDesign()
 else if(t.move)openDesign((id-1+Number(t.move)+31)%31+1)
 else if(t.mode){mode=t.mode;render()}
 else if(t.act&&t.act!=='submit')changeStage(t.act)
 else if(t.filter){favOnly=!favOnly;render()}
 else if(t.save){let n=+t.save;favs=favs.includes(n)?favs.filter(x=>x!==n):[...favs,n];try{localStorage.setItem('dobromath_designs',JSON.stringify(favs))}catch{};render()}
 else if(t.key)sync(t.key==='⌫'?answer.slice(0,-1):answer+t.key)
})
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&id)return closeDesign()
 if(e.target.matches('input,select'))return
 if(e.key==='Enter'&&e.target.matches('.snap'))return openDesign(+e.target.dataset.open)
 if(id&&['ArrowRight','ArrowLeft'].includes(e.key))openDesign((id+(e.key==='ArrowRight'?0:29))%31+1)
})
window.addEventListener('resize',fit)
function init(){
 let n=Number(location.hash.slice(1)||document.body.dataset.start);id=Number.isInteger(n)&&n>=1&&n<=31?n:0
 render()
}
window.addEventListener('hashchange',init)
init()

