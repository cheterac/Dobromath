
const labels=['Учиться','Подготовка','Тетрадь','План','Профиль'], glyphs=['Compass','GraduationCap','Notebook','CalendarDays','UserRound']
const button=(t='Продолжить',act='task')=>`<button class="primary" data-act="${act}">${t}${icon('ArrowRight',19)}</button>`
const bar=(v=33)=>`<div class="bar"><span style="width:${v}%"></span></div>`
const mark=d=>d.n===31?infinityIcon('logo'):d.n===30||d.n===1?svg(flame(0,0),'-90 -96 180 190','logo'):svg(path('M2 4H14C31 4 31 28 14 28H2Z',d.a)+path('M6 17L11 22L20 11','none',d.on,3.8),'0 0 30 32','logo')
const brand=d=>`<strong class="brand">${mark(d)}Dobromath</strong>`
const streak=d=>d.n===31?`<span class="streak">${lessonFire(passed.has(topic))}${passed.size?8:7} дней</span>`:`<span class="streak">${svg(flame(0,0),'-80 -95 160 190','mini')}7 дней</span>`
const navigation=(d,m=false)=>`<div class="tabs">${labels.map((l,j)=>`<span class="${!j?'on':''}">${icon(glyphs[j],m?23:21)}<em>${l}</em></span>`).join('')}</div>`
function shell(d,m){
 if(m)return `<div class="status">9:41 <span>${icon('Signal',16)} ${icon('Wifi',16)} ${icon('BatteryFull',21)}</span></div><div class="mhead">${brand(d)}${streak(d)}</div>${navigation(d,true)}<div class="handle"></div>`
 const t=d.nav==='top',rail=d.nav==='rail'
 return `<nav>${rail?mark(d):brand(d)}${navigation(d)}${t?streak(d):`<div class="course">${icon('BookOpen',23)}<b>Матанализ</b><small>ИУ5 · 1 семестр</small></div>`}<div class="avatar">А</div></nav>${t?'':`<header>${rail?brand(d):'Математический анализ'}${icon('ChevronRight',16)}<b>РК-1</b>${icon('ChevronRight',16)}Пределы<span class="push"></span>${streak(d)}${icon('Bell',22)}</header>`}`
}
const area=(x,y,w,h,body,cls='',style='')=>`<div class="area ${cls}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${style}">${body}</div>`
const eyebrow=(s,ic='')=>`<div class="eyebrow">${ic?icon(ic,17):''}${s}</div>`
const math=(k=2)=>`<div class="math"><span>lim<sub>𝑥 → ${k<0?'−':''}${Math.abs(k)}</sub></span><span class="frac"><span>𝑥² − ${k*k}</span><span>𝑥 ${k<0?'+':'−'} ${Math.abs(k)}</span></span></div>`
const days=()=>`<div class="days">${['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map((l,j)=>`<span class="${j===1?'today':''}">${l}<b>${j+14}</b></span>`).join('')}</div>`
const clock=t=>`<span class="time">${icon('Clock3',16)}${t} мин</span>`
function home(d,m){
const {n,layout:l,nav,a,i,ink,b,bg,on}=d,W=m?336:nav==='top'?1136:nav==='side'?930:1052,H=m?618:678
const focus='Разность квадратов',course='Пределы функций'
const artBox=(x,y,w,h,c='')=>area(x,y,w,h,art(d),'illustration '+c)
const cta=d.n===31?button(firstPending()<0?'Повторить':'Продолжить','resume'):button()
const heading=(x,y,w,h,t=course,k='РК-1 через 3 дня',sz=46)=>area(x,y,w,h,eyebrow(k)+`<h1 style="font-size:${sz}px">${t}</h1>`,'heading')
const goal=(x,y,w,h,c='panel')=>area(x,y,w,h,`<div class="row"><b>Цель дня</b><strong>${n===31?dailyCount():1} из 3</strong></div>${bar(n===31?dailyCount()*100/3:33)}${h>145?`<small>Осталось две задачи</small>`:''}`,`goal ${c}`)
const week=(x,y,w,h,c='panel')=>area(x,y,w,h,`<div class="row"><b>Эта неделя</b>${icon('CalendarDays')}</div>${days()}${h>220?`<small>До РК-1 осталось 3 дня</small>`:''}`,`calendar ${c}`)
const stat=(x,y,w,h,c='panel')=>area(x,y,w,h,`<div class="ring">${svg(`<circle cx="60" cy="60" r="52" stroke="currentColor" opacity=".12" stroke-width="10" fill="none"/><circle cx="60" cy="60" r="52" stroke="currentColor" stroke-width="10" stroke-linecap="${n===31&&!dailyCount()?'butt':'round'}" fill="none" stroke-dasharray="${n===31?dailyCount()*104*Math.PI/3:109} 400" transform="rotate(-90 60 60)"/>`,'0 0 120 120')}<b>${n===31?dailyCount():1}/3</b></div><div><b>Цель дня</b><small>${n===31?['Ещё 3 урока','Ещё 2 урока','Ещё 1 урок','План выполнен'][dailyCount()]:'Ещё 2 задачи'}</small></div>`,`stat ${c}`)
const notice=(x,y,w,h,c='soft',mode=0)=>area(x,y,w,h,`${icon(mode?'Notebook':'CalendarDays',w<300?23:29)}<div><b>${mode?'Тетрадь ошибок':'РК-1 через 3 дня'}</b><small>${mode?'Повтори разложение':'Пределы и непрерывность'}</small></div>${w>316?icon('ChevronRight'):''}`,`notice ${c}`)
const formula=(x,y,w,h,c='panel')=>area(x,y,w,h,`${eyebrow('Задача урока','Sigma')}${math()}`,`formula ${c}`)
const steps=['Подстановка',focus,'Сопряжённое выражение','Мини-контроль']
const list=(x,y,w,h,count=3,c='panel',title='План на сегодня')=>area(x,y,w,h,`<div class="row"><h3>${title}</h3>${w>370?clock(count===4?20:10):''}</div><div class="items">${many(count,j=>`<div class="item j${j}"><i>${j===0?icon('Check',18):j===1?icon('Play',16):j===3?icon('Flag',16):num(j+1)}</i><div><b>${steps[j]}</b>${h>count*76+68?`<small>${['Готово','Текущий урок','Следующая тема','Без подсказок'][j]}</small>`:''}</div>${w>390?clock([3,5,2,10][j]):''}${w>300?icon('ChevronRight',17):''}</div>`)}</div>`,`list ${c}`)
const lesson=(x,y,w,h,c='panel',title=focus,sz=m?29:38)=>area(x,y,w,h,`${eyebrow('Урок 02  ·  5 минут')}<h2 style="font-size:${sz}px">${title}</h2>${h>284?'<p>Разложи числитель на множители и сократи дробь.</p>':''}${cta}`,`lesson ${c}`)
const banner=(x,y,w,h,c='panel',title=course,sz=44,ey='Подготовка к РК-1',pct=.45)=>area(x,y,w,h,`${artBox(Math.round(w*(1-pct)),0,Math.round(w*pct),h)}<div class="bannerText" style="width:${100-pct*100+3}%">${eyebrow(ey)}<h1 style="font-size:${sz}px">${title}</h1>${h>280&&!m?`<p>Урок 02 &nbsp; / &nbsp; Разность квадратов</p>`:''}${cta}</div>`,`banner ${c}`)
const landscape=(x,y,w,h,c='')=>area(x,y,w,h,art(d),'illustration landscape '+c)
const route=(x,y,w,h,c='panel',customMap=false)=>{
 if(customMap)return area(x,y,w,h,topicMap(m,w,h),`route ${c}`)
 const u=w/2,hd=m?55:82,ht=h-hd-40,wide=w>450,dx=m?34:wide?60:34
 let pts=[u-dx,u+dx,u-dx,u+dx].map((x,j)=>[Math.round(x),Math.round(hd+ht*j/3)])
 const track=pts.map(([x,y],j)=>j?`C${pts[j-1][0]} ${y-ht/6} ${x} ${y-ht/6} ${x} ${y}`:`M${x} ${y}`).join(' ')
 let shape=svg(line(track,a,6,'opacity=".36" stroke-dasharray="5 11"')+many(4,j=>{
 const [x,y]=pts[j],col=j<2?a:d.s,r=j===1?33:24
 return dot(x,y+5,r,j===1?'#133d9b':'#bdd0ed')+dot(x,y,r,col,`stroke="${j<2?a:'#cadaef'}" stroke-width="2"`)
 }),`0 0 ${w} ${h}`)
 const nodes=pts.map(([x,y],j)=>area(x-20,y-20,40,40,icon(['Check','Play','RotateCcw','Flag'][j],j===1?27:20),`node j${j}`)+area(j%2?x-42-(m?146:191):x+38,y-17,m?146:191,34,['Подстановка','Разность квадратов','Повторение','Мини-РК'][j],`nodeLabel j${j}`)).join('')
 return area(x,y,w,h,shape+nodes+(m?'':area(u+dx+48,pts[1][1]-73,wide?95:70,110,svg(flame(0,0),'-90 -95 180 190'),'buddy')),`route ${c}`)
}
const strip=(x,y,w,h,c='panel')=>area(x,y,w,h,`<div class="row"><h3>Маршрут к РК-1</h3>${clock(10)}</div><div class="stages">${many(4,j=>`<div><i class="j${j}">${icon(['Check','Play','RotateCcw','Flag'][j],21)}</i><b>${['Подстановка',focus,'Повторение','Мини-РК'][j]}</b></div>`)}</div>`,`strip ${c}`)
const titleRow=(t=course)=>heading(0,0,W,91,t,'Матанализ   /   РК-1 через 3 дня',m?32:48)
const countdown=(x,y,w,h,c='solid')=>area(x,y,w,h,`<strong>03</strong><div><b>дня до РК-1</b><small>Модуль 1 · Пределы</small></div>`,`count ${c}`)
const heroArt=(x,y,w,h,c='')=>area(x,y,w,h,art(d),'illustration '+c)
const hero=(x,y,w,h,c='panel')=>area(x,y,w,h,`${artBox(0,0,w,h-185)}<div class="caption">${eyebrow('РК-1  /  урок 02')}<h2>${focus}</h2>${cta}</div>`,`hero ${c}`)
const dotmap='dotted',paper='ruled',light='soft',p='panel',col='solid'
if(m){
 const details=goal(0,324,W,80)+list(0,418,W,200,3,'flat','Сегодня')
 const btn=area(0,562,W,56,cta,'full')
 const top=heading(0,0,W,76,course,'РК-1 через 3 дня',31)
 const bottom=goal(0,455,W,87,'flat')+btn
 switch(l){
 case 'infinity':return banner(0,0,W,161,'solid yellow','Пределы',31,'До РК-1  ·  3 дня',.47)+goal(0,180,W,82,'flat')+route(0,278,W,340,'soft',true)
 case 'trail':return top+landscape(0,86,W,154)+route(0,237,W,307,'flat')+btn+area(178,188,144,36,'Цель дня · 1 из 3','floating')
 case 'forest':return landscape(0,0,W,205)+area(16,151,154,38,'РК-1 через 3 дня','floating')+route(0,210,W,324,'flat')+btn
 case 'stick':case 'blocks':case 'bubble':case 'coffee':case 'mascot':return banner(0,0,W,211,l==='stick'?'pink':'panel','Пределы',29,'РК-1  /  Урок 02',.47)+stat(0,227,W,108,l==='blocks'?'solid':'soft')+list(0,354,W,264,3,'flat','Уроки на сегодня')
 case 'metro':case 'week':return top+(l==='week'?week(0,85,W,145):heroArt(0,85,W,145,'panel'))+list(0,248,W,285,3,'flat','План на сегодня')+btn
 case 'paper':case 'chalk':case 'draft':case 'book':case 'graph':return top+heroArt(0,86,W,228,l==='chalk'?'solid':l==='paper'?'ruled':'panel')+lesson(0,329,W,170,'flat',focus,28)+goal(0,528,W,90,'soft')
 case 'poster':case 'type':case 'sport':case 'lines':return heading(0,0,W,112,'Пределы','РК-1  /  Модуль 01',61)+heroArt(0,114,W,219,l==='type'?'solid':'')+notice(0,354,W,80,'flat')+bottom
 case 'stats':case 'lab':case 'pixel':return stat(0,0,W,119)+heroArt(0,136,W,192,'panel')+lesson(0,343,W,167,'flat',focus,28)+notice(0,534,W,84)
 case 'sun':case 'orbit':case 'zen':case 'fold':case 'cover':return hero(0,0,W,405,l==='zen'?'flat':'panel')+stat(0,421,W,101,'flat')+notice(0,540,W,78)
 default:return (l==='ticket'||l==='city'?heroArt(0,0,W,176,'soft'):landscape(0,0,W,176))+heading(0,182,W,70,course,'РК-1 через 3 дня',32)+details+area(0,263,W,48,cta,'full')
 }
}
const sideW=W-324,low=H-374
switch(l){
case 'trail':return banner(0,0,sideW,236,'soft','Пределы',45,'РК-1 через 3 дня',.48)+route(0,253,sideW,425,'flat dotted')+stat(sideW+22,0,302,145)+list(sideW+22,164,302,321)+notice(sideW+22,505,302,112,'soft',1)
case 'paper':return heading(0,0,706,105,'Пределы функций','Глава 01  /  РК-1 через 3 дня',56)+area(0,130,720,548,artBox(312,20,388,356)+lesson(42,72,303,365,'flat',focus,43),'panel ruled')+week(755,0,381,172)+list(755,195,381,325)+goal(755,542,381,136,'soft')
case 'orbit':return heroArt(0,0,640,417)+lesson(30,424,550,238,'flat',course,49)+countdown(666,0,386,138)+list(666,162,386,354)+goal(666,540,386,138)
case 'poster':return heading(0,0,700,220,'Пределы','01   /   Математический анализ    /    РК-1',135)+heroArt(700,0,436,335)+area(0,225,620,99,cta+clock(5),'actionrow')+list(0,355,704,323,3,'lined','Содержание')+countdown(745,355,391,155,'lined')+goal(745,535,391,143,'lined')
case 'cover':return hero(0,0,500,678,'soft')+heading(532,0,398,80,'Мой день','Подготовка к РК-1',39)+stat(532,100,398,128)+list(532,248,398,297,3,'flat')+notice(532,573,398,105)
case 'metro':return titleRow('Маршрут к РК-1')+heroArt(0,120,524,385,'panel')+goal(0,530,524,148,'flat')+lesson(552,116,500,225,'solid')+list(552,360,500,318,4,'flat','Станции маршрута')
case 'type':return banner(0,0,W,400,'solid','Пределы',104,'01   /   Матанализ   /   РК-1 через 3 дня',.45)+strip(0,420,743,258)+stat(766,420,370,258,'soft')
case 'land':return landscape(0,0,W,272)+lesson(0,294,W-435,384,'flat',course,48)+goal(W-396,294,396,113)+list(W-396,427,396,251)
case 'draft':return titleRow('Пределы')+heroArt(0,106,520,322,'panel')+lesson(0,446,520,230,'flat',focus,33)+list(544,106,386,325,4,'panel','План модуля')+stat(544,452,386,150,'soft')
case 'stick':return heading(0,0,W,91,'Привет, Артём!','Матанализ  /  РК-1 через 3 дня',49)+banner(0,118,676,336,'pink',course,41,'Урок 02',.46)+stat(698,118,354,151,'mint')+notice(698,292,354,162,'panel',1)+strip(0,476,W,202,'panel')
case 'book':return area(0,0,W,H,lesson(43,81,419,393,'flat',course,62)+notice(38,523,446,95,'flat')+area(560,30,1,610,'','spine')+heroArt(634,18,400,260)+list(606,289,473,332,3,'flat','Содержание'),'panel')
case 'blocks':return banner(0,0,737,345,'panel',course,45,'Модуль 01   /   РК-1',.47)+countdown(758,0,378,167)+stat(758,188,378,157,'pink')+list(0,367,559,311)+week(580,367,556,180)+notice(580,567,556,111,'soft',1)
case 'stats':return heading(0,0,650,110,'Сегодня','Матанализ  /  До РК-1 три дня',69)+stat(680,0,372,117,'flat')+banner(0,155,W,265,'panel',course,51,'02   /   05 мин',.44)+strip(0,445,W,233,'lined')
case 'ticket':return titleRow('Курс на РК-1')+banner(0,121,770,332,'soft','Пределы',55,'ИУ5    /    Семестр 01',.52)+formula(793,121,343,332)+strip(0,474,751,204)+goal(773,474,363,204)
case 'chalk':return banner(0,0,W,337,'solid',course,47,'РК-1 через 3 дня',.45)+list(0,358,531,320,3,'flat')+stat(555,358,375,148)+notice(555,528,375,126,'soft',1)
case 'city':return heading(0,0,525,110,'Мой семестр','ИУ5  /  Математический анализ',52)+heroArt(0,128,524,331,'soft')+lesson(0,481,524,197,'flat',course,40)+week(552,0,500,172)+list(552,195,500,322)+goal(552,540,500,138,'solid')
case 'sun':return heroArt(9,8,508,412)+countdown(70,451,424,145,'flat')+lesson(596,0,540,322,'panel',course,47)+list(596,357,540,321,3,'flat')
case 'graph':return heading(0,0,W,90,'График и предел','РК-1   /   Урок 02',44)+heroArt(0,105,542,361,'panel')+formula(565,105,365,361)+lesson(0,488,531,190,'flat',focus,33)+goal(565,508,365,145,'soft')
case 'bubble':return banner(0,0,735,398,'panel',course,46,'РК-1 через 3 дня',.5)+list(759,0,377,398)+stat(0,423,376,255,'solid')+strip(398,423,738,255)
case 'pixel':return banner(0,0,W,329,'panel','Пределы',52,'Уровень 02   /   РК-1',.46)+goal(0,354,363,137,'soft')+notice(0,515,363,128,'panel',1)+list(388,354,664,324,3,'flat','Задания уровня')
case 'coffee':return heading(0,0,W,98,'Время для матана','ИУ5   /   До РК-1 три дня',48)+lesson(0,123,414,329,'panel',focus,39)+heroArt(435,123,495,329,'soft')+strip(0,477,W,201,'flat')
case 'sport':return heading(0,0,604,186,'РК-1','Спринт   /   Осталось 3 дня',134)+heroArt(650,0,486,264)+lesson(0,244,553,371,'flat',course,64)+list(602,313,534,365,3,'lined','Тренировка')
case 'zen':return heroArt(35,0,472,377)+stat(75,417,403,161,'flat')+lesson(553,0,499,332,'flat',course,54)+list(553,366,499,312,3,'lined')
case 'lab':return heroArt(0,0,452,373,'panel')+formula(0,396,452,282)+lesson(489,0,647,292,'flat',course,55)+list(489,329,647,349,4,'soft','Практикум к РК-1')
case 'week':return banner(0,0,575,271,'soft','Мой план',42,'РК-1 через 3 дня',.47)+stat(596,0,334,271)+week(0,291,W,146,'flat')+list(0,451,W,227,3,'panel','Сегодня, 15 декабря')
case 'fold':return lesson(0,13,518,344,'flat',course,61)+heroArt(561,0,575,390)+strip(0,418,754,260,'lined')+countdown(777,418,359,260,'soft')
case 'forest':return landscape(0,0,476,415)+lesson(0,444,476,234,'flat',course,44)+goal(503,0,549,127)+route(503,150,549,528,'panel dotted')
case 'lines':return banner(0,0,W,396,'panel','Пределы',81,'РК-1 через 3 дня',.42)+stat(0,429,345,249,'flat')+strip(378,429,758,249,'flat')
case 'mascot':return banner(0,0,W,294,'panel','Пределы',56,'РК-1 через 3 дня',.43)+route(0,316,546,362,'flat dotted')+goal(568,316,362,113)+list(568,449,362,229)
case 'infinity':return banner(0,0,W,257,'solid yellow','Пределы функций',43,'Подготовка к РК-1   /   3 дня',.39)+route(0,278,530,400,'panel dotted',true)+stat(551,278,379,133,'panel')+area(551,431,379,247,topicPlan(),'list panel topicPlan')
}
}

