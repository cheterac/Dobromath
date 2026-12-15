
function exercise(d,m,state){
 const W=m?336:d.nav==='top'?1136:d.nav==='side'?930:1052,h=m?618:678
 const hint=state==='hint',alone=state==='solo',done=state==='done',x=alone?-3:2
 const picked=d.n===31,lesson=topics[topic],test=picked&&topic===4
 const deco=d.n===31?'solid yellow':d.art==='chalk'?'solid':d.n===2?'ruled panel':d.n===9?'dotted panel':d.n%3?'soft':'panel'
 const top=`<button data-act="home" class="back">${icon('ArrowLeft',20)}${m?'Пределы':'К маршруту'}</button>${bar(done?100:alone?66:33)}<b>${done?'3':alone?'2':'1'} из 3</b>`
 const block=picked?`${m?'<div class="pocketArt">'+topicArt(topic)+'</div>':''}<div class="problem">${topicSelect()}<h2>${alone?'Реши самостоятельно':'Вычисли предел'}</h2>${lesson.formula[alone?1:0]}</div>`:`${eyebrow(alone?'Самостоятельная задача':'Разность квадратов')}<h2>${done?'Верно!':'Вычисли предел'}</h2>${done?'<p>Ты решил новую задачу без подсказки.</p>':math(x)}`
 const input=`<form><label>Твой ответ<input autocomplete="off" type="text" inputmode="decimal" aria-label="Твой ответ" placeholder="Введи число"></label>${button('Проверить','submit')}</form><small role="status" class="msg"></small>`
 const help=alone||test?'':`<button class="hintbtn" data-act="${hint?'task':'hint'}">${icon('Lightbulb')}${hint?'Скрыть подсказку':'Не знаю, с чего начать'}</button>`
 const tip=picked?`<b>${icon('Lightbulb')} ${test?'Мини-РК':'Первый шаг'}</b><p>${lesson.tip}</p><div class="rule">${lesson.rule}</div>`:`<b>${icon('Lightbulb')} Первый шаг</b><p>При подстановке двойки получается 0/0. Разложи числитель по формуле разности квадратов.</p><div class="rule">𝑎² − 𝑏² = (𝑎 − 𝑏)(𝑎 + 𝑏)</div>`
 const keys=`<div class="keys">${'123456789−0⌫'.split('').map(v=>`<button data-key="${v}">${v}</button>`).join('')}</div>`
 const left=d.n%4===0&&!m,wide=W-355
 if(picked&&done)return area(0,0,W,h,`<div class="reward">${topicArt(topic)}</div><div class="topicSuccess">${lessonFire(true)}Урок пройден</div><h2>${lesson.name}</h2><p>Предел равен ${String(lesson.key[1]).replace('-','−')}. Задача решена самостоятельно.</p>${button('К маршруту','home')}`,'panel finish')
 if(done)return area(0,0,W,h,`<div class="reward">${art(d)}</div><h2>Предел равен −6</h2><p>Задача решена самостоятельно.</p>${button('К маршруту','home')}`,'panel finish')
 let body=area(0,0,W,46,top,'progress')
 if(m)return body+area(0,57,W,164,block,`question ${deco}`)+area(0,239,W,106,input,'answer')+area(0,347,W,41,help,'assist')+area(0,405,W,211,hint?tip:keys,hint?'tip panel':'keyarea')
 const off=left?355:0,sx=left?0:wide+24
 return body+area(off,74,wide,604,`${area(0,0,wide,310,block,`question ${deco}`)}${area(36,344,wide-72,138,input,'answer')}${area(0,500,wide,62,help,'assist')}`,'panel deskTask')+area(sx,74,331,294,hint?tip:picked?topicArt(topic):art(d),hint?'panel tip':'illustration '+(d.n===31?'solid':'soft'))+area(sx,392,331,286,`<h3>Ход урока</h3>${['Вычислить предел','Решить самому','Итоги'].map((t,j)=>`<div class="lessonStep ${j===(alone?1:0)?'now':''}"><i>${j===0&&alone?icon('Check'):j+1}</i>${t}</div>`).join('')}`,'panel flow')
}
function frame(d,m,state='home'){
 return `<div class="screen ${m?'phone':'site'} ${d.nav} ${d.layout} ${d.font}">${shell(d,m)}<div class="work">${state==='home'?home(d,m):exercise(d,m,state)}</div></div>`
}
const theme=d=>`--bg:${d.bg};--s:${d.s};--i:${d.ink};--a:${d.a};--on:${d.on};--b:${d.b};--r:${d.r}px;--but:${d.r>22?33:Math.min(d.r,14)}px;--high:${[10,23,31].includes(d.n)?d.ink:d.a};--tint:color-mix(in srgb, ${d.a} ${d.dark?14:d.n===31?23:9}%,${d.s});--stage:${d.dark?'#233245':d.n===31?'#ffe9a1':`color-mix(in srgb,${d.a} 12%,#eef0f4)`}`
const board=(d,state='home')=>`<section class="board" style="${theme(d)}"><div class="legend"><span>Dobromath</span><em>/</em>${num(d.n)} &nbsp; ${d.name}<span class="push"></span><small>${state==='home'?'Главная':'Урок'} &nbsp; · &nbsp; Сайт и приложение</small>${[d.ink,d.a,d.b,d.s].map(c=>`<i style="background:${c}"></i>`).join('')}</div>${frame(d,false,state)}${frame(d,true,state)}</section>`

