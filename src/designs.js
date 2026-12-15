
// name, motif, background, surface, ink, primary, contrast, secondary, type, corners, navigation, composition
const designList=[
['Голубые вершины','alps','f4f8ff ffffff 102550 1554d1 ffffff 94ddff','friendly',26,'side','trail'],
['Студенческая тетрадь','note','f9f8f2 fffffd 1e2d49 2051bb ffffff ff754d','book',5,'top','paper'],
['Орбита','saturn','091326 101f38 f2f6ff 84caff 08182a ffa562','tech',22,'rail','orbit'],
['Швейцарская школа','swiss','f7f6f1 f7f6f1 151515 d83018 ffffff f5af94','bold',0,'top','poster'],
['Сад знаний','garden','f3f6ed fffff8 193c31 146049 ffffff ffb65c','book',28,'side','cover'],
['Карта метро','metro','ffffff f6f8fc 192035 084dcc ffffff f25539','plain',12,'rail','metro'],
['Синяя типографика','type','f0f3ff ffffff 09238c 143cff ffffff b9e5ff','bold',3,'top','type'],
['Прилив','sea','eefafc ffffff 123446 00677e ffffff 5adde3','friendly',24,'top','land'],
['Чертёжная','mesh','102e63 153974 f6fbff f2c65e 0b274b 7ccaff','mono',3,'side','draft'],
['Стикеры','sticker','fff6e8 fffef9 1e211c ffae9d 1e211c a6daa5','bold',16,'rail','stick'],
['Открытый учебник','pages','fcfaf6 fffffe 312c28 88352e ffffff dfb998','book',2,'top','book'],
['Северное сияние','aurora','061e28 0f303c effffb 64f4ca 082e29 4a9cfb','plain',24,'side','land'],
['Конструктор','blocks','f3f5fa ffffff 131f3e 204bdb ffffff ffbb29','bold',20,'top','blocks'],
['Пульс','pulse','121312 1e201f f5f6ef c4f953 121312 ffffff','tech',12,'rail','stats'],
['Полетели','plane','edf6ff ffffff 152948 1b5acd ffffff f87152','friendly',32,'top','ticket'],
['Меловая доска','chalk','f5f1e7 fffff9 173a30 19493b ffffff ffe28c','book',8,'side','chalk'],
['Город ИУ','city','f9f6f0 ffffff 1b293e ab3724 ffffff ffc664','plain',14,'rail','city'],
['Солнечные часы','sun','fff7e9 ffffff 421d15 a53717 ffffff ffaf43','book',34,'top','sun'],
['Координаты','graph','f7faff ffffff 152750 174edf ffffff f46146','tech',10,'side','graph'],
['Невесомость','bubbles','ecf3ff ffffff 122051 3356df ffffff 72d6ec','friendly',36,'top','bubble'],
['Пиксельный мир','pixel','131b36 1c2a4b f8fbff 69ebbe 0c2430 ffd764','mono',0,'rail','pixel'],
['Кофейня','cup','f6eee5 fffbf4 452b21 6c3a28 ffffff cccf9d','book',24,'side','coffee'],
['Кинетика','kinetic','f3f3f3 ffffff 191919 fc5e21 151513 ffbd87','bold',0,'top','sport'],
['Каменный сад','stones','f5f4ec fdfcf7 283730 40584b ffffff c8b594','book',12,'rail','zen'],
['Тёмная лаборатория','atom','081926 102838 e4f9ff 40d9ff 052130 ffa880','tech',16,'top','lab'],
['Ритм недели','week','f8f9ff ffffff 1b2253 2842c2 ffffff ffa48d','plain',20,'side','week'],
['Оригами','crane','fff9f6 ffffff 412028 b82b41 ffffff ffab94','book',4,'top','fold'],
['Лесная тропа','woods','f3f6ef ffffff 14362d 156451 ffffff edb754','friendly',18,'rail','forest'],
['Контур','loops','ffffff f6f6f6 131313 151515 ffffff b8b8b8','plain',44,'top','lines'],
['Огонёк','flame','edf5ff ffffff 10234d 1257dc ffffff 83d9ff','friendly',30,'side','mascot'],
['Бесконечность','lemniscate','fffbed ffffff 191911 ffd21f 191911 ffe582','bold',24,'side','infinity']
].map(([name,art,palette,font,r,nav,layout],k)=>{
 const [bg,s,ink,a,on,b]=palette.split(' ').map(c=>'#'+c)
 return {n:k+1,name,art,bg,s,ink,a,on,b,font,r,nav,layout,dark:[3,9,12,14,21,25].includes(k+1)}
})
const num=n=>String(n).padStart(2,'0')
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const svg=(body,v='0 0 400 320',cls='drawing')=>`<svg class="${cls}" aria-hidden="true" viewBox="${v}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`
const icon=(name,size=21)=>`<svg aria-hidden="true" class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`
const path=(d,c,stroke='none',w=1,extra='')=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" ${extra}/>`
const line=(d,c,w=2,extra='')=>path(d,'none',c,w,'stroke-linecap="round" '+extra)
const dot=(x,y,r,c,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${extra}/>`
const rect=(x,y,w,h,c,r=0,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}" ${extra}/>`
const group=(tf,body,extra='')=>`<g transform="${tf}" ${extra}>${body}</g>`
const star=(x,y,r,c)=>group(`translate(${x} ${y}) scale(${r/20})`,path('M0 -20Q2 -2 20 0Q2 2 0 20Q-2 2 -20 0Q-2 -2 0 -20',c))
const txt=(x,y,t,sz,c,f='Georgia',ext='')=>`<text x="${x}" y="${y}" fill="${c}" font-family="${f}" font-size="${sz}" text-anchor="middle" ${ext}>${t}</text>`
const hex=(x,y,r,c,edge='none',w=2)=>path('M'+Array.from({length:6},(_,i)=>[x+r*Math.sin(i*Math.PI/3),y+r*Math.cos(i*Math.PI/3)].join(' ')).join('L')+'Z',c,edge,w)
const flower=(x,y,r,c,core)=>group(`translate(${x} ${y}) scale(${r/30})`,many(8,i=>group(`rotate(${45*i})`,`<ellipse cy="-16" rx="8" ry="14" fill="${c}"/>`))+dot(0,0,10,core))
const flame=(x,y,k=1)=>group(`translate(${x} ${y}) scale(${k})`,path('M-29 -44Q-29 -15 -55 0C-84 30 -61 89 0 89C60 89 93 39 61 -21C57 -6 50 -2 42 2Q46 -59 -18 -89C-5 -62 -22 -42 -29 -35Z','#0a54db')+path('M-35 -4Q-35 16 -48 22C-62 67 -8 91 29 62Q65 40 31 -21L15 0Q25 -31 -3 -49Q-3 -18 -35 -4','#39adff')+path('M-16 32Q-50 67 -9 76Q32 82 35 53Q36 38 14 29Q3 45 -16 32','#eefcff')+dot(-20,17,6,'#07214c')+dot(20,17,6,'#07214c')+line('M-7 24Q0 33 7 24','#07214c',4)+dot(-42,29,6,'#ffb1a6')+dot(42,29,6,'#ffb1a6'))
// Gerono lemniscate, in chart coordinates x = 144 sin t, y = 72 sin 2t.
const infinityPath = 'M200 160 C246 114 272 88 302 88 C330 88 344 123 344 160 C344 197 330 232 302 232 C272 232 246 206 200 160 S128 88 98 88 C70 88 56 123 56 160 C56 197 70 232 98 232 C128 232 154 206 200 160Z'
function infinityIcon(cls){
 const little=cls!=='drawing'
 const ink=cls==='logo'?'currentColor':'#191911'
 const mark=line(infinityPath,ink,little?43:26)
 const accent=star(307,29,25,'#f1bc00')+star(65,274,19,'#191911')
 return svg(mark+(little?'':accent),little?'25 55 350 210':'-12 0 424 320',cls)
}
