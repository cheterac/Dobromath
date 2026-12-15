
const launch=require('./test.cjs'), assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(process.cwd()+'/Dobromath-31.html').href
;(async()=>{
 const b=await launch()
 try{
  const p=await b.newPage({viewport:{width:1720,height:968}})
  p.setDefaultTimeout(2800)
  p.on('pageerror',console.error)
  await p.goto(url)
  const click=sel=>p.locator(sel).click()
  const check=async (solved)=>assert.equal(await p.locator('.streak .'+(solved?'lit':'unlit')).count(),2)
  const submit=async v=>{await p.locator('.site input').fill(String(v));await p.locator('.site input').press('Enter')}
  const keys=[[5,-5],[4,-6],[-1,2],[10,-8],[3,12]]
  for(let n=0;n<5;n++){
   await click('.phone .mapHit[data-topic="'+n+'"]')
   await check(false)
   assert.equal(await p.locator('.site [data-topic-select]').inputValue(),String(n))
   const checkLayout=async()=>p.evaluate(()=>[...document.querySelectorAll('.problem,.question,.tip,.topicSelect,.answer,.finish,.topicPlan,.mapHit span')].filter(el=>el.scrollWidth>el.clientWidth+2||el.scrollHeight>el.clientHeight+3).map(el=>el.className))
   console.log(n,'layout',await checkLayout())
   await submit(999)
   await check(false)
   if(n<4){await click('.phone .hintbtn');console.log('hint',await checkLayout());await click('.phone .hintbtn')}
   await submit(keys[n][0])
   await check(false)
   console.log('solo',await checkLayout())
   await submit(keys[n][1])
   await check(true)
   console.log('done',await checkLayout())
   assert.equal(await p.locator('.site .finish').count(),1)
   await click('.phone .finish .primary')
   await check(true)
   if(n===1){await p.reload();await check(true)}
  }
  assert.equal(await p.locator('.topicPlan .lit').count(),3)
  await click('.site .banner .primary')
  await p.locator('.phone [data-topic-select]').selectOption('2')
  await check(true)
  await p.setViewportSize({width:390,height:844})
  await click('[data-mode="phone"]')
  await p.screenshot({path:'/private/tmp/dobro-check/topic-mobile.png'})
  console.log('OK')
 }finally{await b.close()}
})()

