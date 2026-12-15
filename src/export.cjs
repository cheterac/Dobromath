
const fs=require('fs'),tmp='/private/tmp/dobro-check/',url=require('url').pathToFileURL(process.cwd()+'/Dobromath.html').href
;(async()=>{
let browser=await require('./test.cjs')()
try{
let page=await browser.newPage({viewport:{width:1720,height:968}})
page.on('pageerror',e=>console.log(e))
await page.goto(url)
for(let state of process.argv.includes('quick')?['home','task']:['home','task','hint','solo','done']){
const problems=[]
for(let n=1;n<=31;n++){
if(process.argv.includes('selected')&&n!==31) continue
const results=await page.evaluate(([n,state])=>{
 document.querySelector('main').innerHTML=board(designList[n-1],state)
 fixSVG()
 let errors=[]
 for(let el of document.querySelectorAll('.screen *:not(svg,svg *)')){
  let bb=el.getBoundingClientRect(),t=el.closest('.screen'),r=t.getBoundingClientRect(),m=t.classList.contains('phone')
  if(!bb.width||!bb.height)continue
  let id=[n,m?'m':'w',el.className||el.tagName,el.textContent.slice(0,20)].join('/')
  if(el.scrollHeight>el.clientHeight+3||el.scrollWidth>el.clientWidth+3)errors.push(id+' overflow '+[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight])
  if(bb.right>r.right+1||bb.bottom>r.bottom+1||bb.left<r.left-1)errors.push(id+' outside')
  if(el.matches('.area')&&el.parentElement.className==='work'){
    for(let other of el.parentNode.children){
       if(other===el)break
       let b=other.getBoundingClientRect(),overlap=Math.min(b.right,bb.right)-Math.max(b.left,bb.left),oh=Math.min(b.bottom,bb.bottom)-Math.max(b.top,bb.top)
       if(overlap>5&&oh>5)errors.push(id+' hit '+other.className+' '+[overlap,oh])
    }
  }
 }
 return errors
},[n,state])
problems.push(...results)
if(['home','task'].includes(state)){
let filename=`${state}-${String(n).padStart(2,'0')}.png`
await page.screenshot({path:process.argv.includes('final')?'PNG/'+filename:tmp+filename})
}
}
fs.writeFileSync(tmp+state+'.txt',problems.join('\n'));console.log(state,problems.length)
}
if(process.argv.includes('final')){
if(process.argv.includes('selected')){
 for(const [index,name] of ['substitution','squares','conjugate','review','control','progress'].entries()){
  await page.evaluate(j=>{
   topic=Math.min(j,4)
   if(j===5){passed.add(0);topic=0}
   main.innerHTML=board(designList[30],j===5?'home':'task')
  },index)
  await page.screenshot({path:'PNG/31-'+name+'.png'})
 }
 await page.evaluate(()=>{
  topic=0;passed.clear()
  main.innerHTML=`<div style="width:1720px;height:497px;background:#fffbed;color:#191911;padding:36px 40px"><div style="display:flex;align-items:center;gap:12px;font-size:22px"><strong style="font-size:32px;letter-spacing:-1px">Dobromath &nbsp; / &nbsp; Пределы функций</strong><span style="flex:1"></span>${lessonFire(false)} Не пройден &nbsp; &nbsp; ${lessonFire(true)} Пройден</div><div style="display:flex;gap:20px;margin-top:36px">${topics.map((t,j)=>`<div style="width:312px"><div style="height:283px;background:#ffd21f;border-radius:22px">${topicArt(j)}</div><h3 style="margin-top:20px;font-size:21px;text-align:center;letter-spacing:-.4px">${t.name}</h3></div>`).join('')}</div></div>`
 })
 await page.screenshot({path:'PNG/31-topics.png',clip:{x:0,y:0,width:1720,height:497}})
}

await page.evaluate(()=>{document.querySelector('main').innerHTML=designList.map(d=>board(d)).join('');fixSVG();document.querySelector('main').className='print';document.body.className=''})
await page.pdf({path:'Dobromath.pdf',width:'1720px',height:'968px',printBackground:true,preferCSSPageSize:true,tagged:false})
}
}finally{await browser.close()}
})()

