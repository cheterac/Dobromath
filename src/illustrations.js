
function art(d){
const {ink:i,a,b,bg,s,on}=d,w='#ffffff',f='#165adc',gold='#ffd21f',black='#191911',R=Math.PI/180
const sparks=(c=b)=>star(64,84,18,c)+star(340,222,22,c)+star(110,267,11,c)+star(305,46,12,c)
const field=many(56,j=>dot((31*j+132)%400,((j+6)*59)%314,j%3===0?1.7:.8,w,`opacity="${.22+j%6/9}"`))
const pines=(n,y,c,z=1)=>many(n,j=>group(`translate(${(j*61)%419-10} ${y+j%5*10}) scale(${z*(.45+(j%8)/10)})`,path('M0 -110L-22 -62H-13L-33 -23H-18L-41 12H41L18 -23H33L13 -62H22Z',c)+rect(-3,0,6,40,c)))
const grid=(c,step=25)=>`<g opacity=".18">${many(20,j=>line(`M${j*step} 0v320M0 ${j*step}h400`,c,1))}</g>`
const clouds=many(4,j=>group(`translate(${20+j*98} ${40+j%3*32})`,path('M0 0H82Q81 -13 62 -11Q42 -42 23 -11Q2 -12 0 0',w),'opacity=".87"'))
const book=(x,y,k,c)=>group(`translate(${x} ${y}) scale(${k})`,path('M-110 -69L-104 63Q-42 54 0 78Q42 54 104 63L110 -69Z',c,i,3)+path('M-96 -83L-92 49Q-48 38 0 67Q48 38 92 49L96 -83Q44 -95 0 -66Q-42 -93 -96 -83Z',w,i,2.4)+line('M0 -66V66',i,2)+many(6,j=>line(`M12 ${-51+j*15}q31 -13 66 -10M-12 ${-51+j*15}q-31 -13 -66 -10`,i,1.5)))
const cube=(x,y,k,c,u,v)=>group(`translate(${x} ${y}) scale(${k})`,path('M0 -60L56 -30L0 0L-56 -30Z',c)+path('M0 0L56 -30V34L0 64Z',u)+path('M0 0L-56 -30V34L0 64Z',v))
const plot=(c,t)=>grid(c)+line('M30 245H385L376 240M385 245L376 250M80 300V15L75 24M80 15L85 24',c,1.6)+line('M5 234L360 21',c,4)+line('M240 245V93H80',t,2,'stroke-dasharray="6 6"')+dot(240,93,9,s,`stroke="${t}" stroke-width="4"`)+txt(240,271,'2',19,c)+txt(60,99,'4',19,c)+txt(372,268,'𝑥',19,c)+txt(60,25,'𝑦',19,c)
let h=''
switch(d.art){
case 'alps':h=rect(0,0,400,320,'#ade0ff')+dot(275,114,69,'#fff6b8')+clouds+path('M-20 247L91 126L141 164L234 59L410 258V340H-20Z','#568ee7')+path('M234 59L192 159L217 157L162 266L400 281Z','#2664ce')+path('M162 140L234 59L305 140L248 119L239 136L221 116L202 136L198 124Z',w)+path('M0 204Q90 168 203 237Q310 169 400 198V320H0Z','#72b5f7')+pines(18,290,'#134da9',.61)+path('M0 263Q120 222 207 277Q300 310 400 260V320H0Z','#0e377b')+flame(109,196,.68);break
case 'note':h=grid(a)+group('rotate(-10 200 160)',rect(84,39,224,241,a,5)+rect(72,29,224,241,'#fffdf6',5,`stroke="${i}" stroke-width="3"`)+many(9,j=>line(`M82 ${70+j*22}h205`,'#afc6e8',1))+line('M108 29V270','#e99791',1)+many(9,j=>line(`M62 ${46+j*25}h21`,i,5))+txt(197,134,'a² − b²',39,a)+txt(196,186,'(a − b)(a + b)',26,a)+line('M133 199Q198 192 251 197',b,4))+group('rotate(28 308 195)',rect(301,71,20,161,b,3)+path('M301 232L311 258L321 232','#f0c482')+path('M307 249L311 258L315 249',i))+star(47,58,18,b);break
case 'saturn':h=field+group('rotate(-24 200 163)',dot(200,165,109,'#4381e7')+path('M93 144Q193 181 306 140Q293 48 200 56Q116 57 93 144',a)+path('M117 235Q257 262 308 151Q318 240 235 268Q170 290 117 235','#2249a1')+line('M95 139C-160 210 559 230 306 141',b,17)+line('M97 127C-196 217 592 257 300 125',w,2))+dot(320,48,13,b)+dot(88,263,7,a)+sparks(w);break
case 'swiss':h=group('rotate(-40 200 160)',many(9,j=>rect(48+j*35,160-Math.sqrt(23400-(j*35-140)**2),24,2*Math.sqrt(23400-(j*35-140)**2),j<4?i:a)));break
case 'garden':h=dot(198,166,135,'#ddedcb')+many(11,j=>group(`translate(${180+(j%3)*16} 290) rotate(${(j-5)*12})`,line(`M0 0Q-25 -65 0 ${-122-j%3*34}`,a,3)+path('M-9 -52Q-94 -54 -76 -116Q-8 -95 -9 -52',j%3===0?'#99b95e':'#258466')+flower(0,-122-j%3*34,j%2?34:27,[b,'#fffced','#ffc5ae'][j%3],i)))+path('M142 232H265L239 315H163Z','#eb855d')+rect(132,226,143,23,'#f99e72',6);break
case 'metro':h=grid(i,40)+many(3,j=>line(['M32 -8V150L156 274H410','M-10 85H244L331 172V340','M66 340V285L215 136V-10'][j],[b,'#069879',a][j],15))+[[32,85],[32,150],[134,85],[215,85],[331,174],[331,274],[215,136],[136,215],[250,274],[66,297]].map(([x,y])=>dot(x,y,10,w,`stroke="${i}" stroke-width="3"`)).join('')+dot(136,215,24,'none',`stroke="${a}" stroke-width="4"`);break
case 'type':h=many(7,j=>group(`translate(${j*9} ${-j*10})`,txt(165,280,'∞',326,j===6?w:a,'Arial',`font-weight="700" stroke="${w}" stroke-width="2"`)));break
case 'sea':h=rect(0,0,400,320,'#a4e7ed')+dot(249,125,65,'#ffecaa')+clouds+many(8,j=>path(`M0 ${155+j*22}q50 ${-25+j%3*22} 100 0t100 0t100 0t100 0v200H0Z`,['#3abcd2','#057d96','#004866','#65dfe5'][j%4]))+path('M125 196H267L244 218H152Z','#173752')+path('M201 183V62L127 183Z',w)+path('M211 83V183H261Z','#ff8452')+line('M205 50V195',i,3);break
case 'mesh':h=grid(a)+group('translate(203 153)',many(2,p=>many(29,j=>line('M'+Array.from({length:42},(_,q)=>{let x=(j-14)/14,y=(q-20)/20;if(p)[x,y]=[y,x];return `${((x-y)*91).toFixed(1)} ${((x+y)*42-68*Math.cos(3*x)*Math.cos(3*y)).toFixed(1)}`}).join('L'),p?b:w,1.1))))+dot(203,85,6,a);break
case 'sticker':h=group('rotate(-13 146 140)',rect(48,52,194,192,b,13,`stroke="${i}" stroke-width="4"`)+txt(144,178,'∑',105,i))+group('rotate(14 260 195)',rect(166,105,181,172,a,10,`stroke="${i}" stroke-width="4"`)+txt(254,218,'√x',77,i))+dot(257,80,54,'#fff07b',`stroke="${i}" stroke-width="4"`)+dot(239,71,5,i)+dot(270,71,5,i)+line('M230 87Q253 119 282 88',i,5)+star(88,261,40,i);break
case 'pages':h=dot(200,158,142,'#f4e3cd')+book(199,180,1.46,a)+star(93,56,22,a)+star(310,45,12,i);break
case 'aurora':h=field+many(90,j=>line(`M-10 ${165-j}Q108 ${-125+j*2} 216 ${103+j*.7}T425 ${-10+j*1.6}`,j%3?b:a,2,`opacity="${.05+j/325}"`))+path('M0 237L65 194L126 226L227 163L284 199L339 174L400 232V320H0Z','#235062')+pines(18,296,'#071922',.81)+rect(0,300,400,20,'#071922');break
case 'blocks':h=cube(198,198,1.1,'#7499ee','#103393',a)+cube(136,233,1.08,'#fff19c','#e59902',b)+cube(260,233,1.08,'#ffb998','#f4553c','#ff8462')+cube(198,112,1.1,'#a1dac8','#168972','#31b491')+dot(198,48,38,b)+sparks(a);break
case 'pulse':h=many(24,j=>rect(20+j*15,160-(30+Math.pow(Math.cos(j*.31),4)*89),9,60+Math.pow(Math.cos(j*.31),4)*178,j<15?a:'#51614a',5))+line('M14 160H400',bg,3);break
case 'plane':h=clouds+line('M0 264C226 340 177 84 78 193S215 312 275 120',a,3,'stroke-dasharray="9 10"')+path('M38 118L364 39L257 259L178 176Z',w)+path('M38 118L364 39L144 155Z','#86bcff')+path('M144 155L364 39L178 176L150 235Z',a)+path('M150 235L178 176L205 202Z','#123d99')+star(80,59,19,b)+star(335,247,26,b);break
case 'chalk':h=group('rotate(-7 200 160)',txt(198,108,'a² − b²',61,w)+txt(203,180,'= (a − b)(a + b)',44,b)+line('M65 204Q187 194 346 202M155 214L307 215',w,3)+line('M273 61q45 -35 53 24l-15 -13M326 85l7 -19',b,3))+rect(280,276,68,13,w,3);break
case 'city':h=dot(240,134,103,b)+many(10,j=>rect(j*44,90+j*59%111,42,270,'#d7c7b5'))+many(7,j=>group(`translate(${j*60-6} ${[155,90,201,133,66,182,117][j]})`,rect(0,0,58,290,[a,i,'#f6cf9e'][j%3])+many(22,t=>rect(8+t%2*26,13+Math.floor(t/2)*24,14,12,t%7===1?b:w,1))))+line('M261 64V11',i,4)+path('M261 10L295 21L261 34',a);break
case 'sun':h=dot(200,160,103,b)+many(40,j=>group(`rotate(${j*9} 200 160)`,line('M200 45V16',a,j%5?2:6)))+line('M198 87V162L256 187',i,8)+dot(198,161,9,i);break
case 'graph':h=plot(i,b);break
case 'bubbles':h=many(9,j=>{let [x,y,r]=[[90,200,60],[277,122,85],[176,122,98],[265,236,48],[80,48,20],[348,239,14],[136,284,19],[354,40,9],[41,102,12]][j];return dot(x,y,r,[b,'#6896ff',a,'#a4d5ff'][j%4])+line(`M${x-r*.72} ${y-r*.18}q${r*.06} ${-r*.4} ${r*.53} ${-r*.54}`,w,r*.11,'opacity=".72"')})+txt(177,154,'∞',117,w);break
case 'pixel':h=field+many(5,j=>group(`translate(${j*83} ${250-j*40})`,rect(0,0,84,260,'#254a69')+rect(0,0,84,18,a)+many(5,k=>rect(k*18,18,10,10*(1+k%2),'#3baa9b'))))+group('translate(173 86)', ['00100100','01111110','11111111','11011011','11111111','00111100','01000010'].map((l,y)=>[...l].map((v,x)=>v==='1'?rect(x*9,y*9,9,9,b):'').join('')).join(''))+rect(350,20,6,70,w)+rect(356,20,37,23,b);break
case 'cup':h=dot(200,161,141,b)+rect(270,118,92,81,'none',35,`stroke="${w}" stroke-width="18"`)+path('M96 115H289Q290 253 194 253Q99 253 96 115',w)+`<ellipse cx="192" cy="116" rx="96" ry="25" fill="#fffdf5"/><ellipse cx="192" cy="117" rx="82" ry="17" fill="${a}"/>`+many(3,j=>line(`M${153+38*j} 79q-18 -16 0 -31t0 -27`,w,7))+txt(193,207,'π',67,a);break
case 'kinetic':h=group('skewX(-19) translate(49 0)',many(7,j=>rect(14+j*52,49,42,217,j<4?i:a)))+line('M87 156H310L244 94M310 156L244 218',w,17);break
case 'stones':h=dot(220,119,99,'#ead2ac')+many(7,j=>`<ellipse cx="192" cy="264" rx="${68+j*21}" ry="${10+j*5}" fill="none" stroke="${a}" opacity=".28"/>`)+path('M67 252Q88 173 206 197Q332 201 317 259Q162 283 67 252',i)+path('M115 183Q123 103 240 120Q317 129 276 187Q204 204 115 183','#839882')+path('M146 113Q131 83 178 63Q249 47 252 99Q213 129 146 113',a);break
case 'atom':h=field+many(4,j=>group(`rotate(${j*45} 200 160)`,`<ellipse cx="200" cy="160" rx="144" ry="62" stroke="${a}" fill="none" stroke-width="1.8"/>`+dot(56,160,10,b)))+dot(200,160,37,a)+dot(200,160,50,'none',`stroke="${a}" opacity=".3"`);break
case 'week':h=group('rotate(-9 200 160)',rect(60,45,280,244,w,22,`stroke="${i}" stroke-width="4"`)+rect(61,46,278,64,a,19)+rect(61,76,278,34,a)+many(6,j=>line(`M${89+j*44} 29v34`,i,9))+many(20,j=>rect(81+j%5*49,131+Math.floor(j/5)*37,38,26,j<7?a:j===7?b:bg,7))+line('M189 180l7 7 11 -13',i,3));break
case 'crane':h=dot(199,165,134,'#ffebdc')+path('M7 126L92 80L171 172L356 18L267 181L399 136L224 242L117 216L79 112Z',b)+path('M117 216L92 80L171 172L224 242Z',a)+path('M171 172L356 18L224 242Z','#ea5260')+path('M224 242L267 181L399 136Z','#8c233a')+path('M171 172L68 16L258 166L224 242Z','#fa827a')+path('M68 16L224 242L171 172Z','#af2537');break
case 'woods':h=rect(0,0,400,320,'#c7e8d4')+dot(180,113,72,'#fff3b1')+pines(20,178,'#77af91',.94)+pines(15,236,'#3b886a',1.45)+path('M0 209Q195 260 400 180V325H0Z','#155943')+path('M220 224Q163 243 223 258T179 330H286Q341 284 245 258Q185 244 220 224','#fbce7a')+group('translate(-62 248) scale(2)',pines(2,0,'#123b31'))+group('translate(320 251) scale(1.6)',pines(2,0,'#123b31'));break
case 'loops':h=many(32,j=>group(`rotate(${j*5.625} 200 160)`,`<ellipse cx="200" cy="160" rx="153" ry="79" fill="none" stroke="black" stroke-width="1.5"/>`));break
case 'flame':h=dot(200,162,134,'#b3e1ff')+flame(201,157,1.48)+sparks('#1479ec')+star(298,102,25,w);break
case 'lemniscate':h=infinityPlot(i,w);break
}
return svg(h)
}


function infinityPlot(ink,white){
 const mesh=many(15,k=>line('M'+(4+k*28)+' 20v280',ink,1.3))+many(11,k=>line('M4 '+(20+k*28)+'h392',ink,1.3))
 const axes=line('M8 160H388l-11 -6M388 160l-11 6M200 298V18l-6 11M200 18l6 11',ink,2.4)
 const labels=txt(380,186,'x',22,ink,'Georgia','font-style="italic"')+txt(220,32,'y',22,ink,'Georgia','font-style="italic"')
 const projection=line('M98 160V232H200M200 88H302V160',ink,2.2,'stroke-dasharray="5 6" opacity=".65"')
 const marks=[[98,232],[302,88]].map(([x,y])=>dot(x,y,11,white,'stroke="'+ink+'" stroke-width="5"')).join('')
 return group('',mesh,'opacity=".12"')+axes+labels+projection+line(infinityPath,ink,15)+marks+star(61,56,17,white)+star(348,257,14,ink)
}
