
const url=require('url').pathToFileURL(process.cwd()+'/Dobromath.html').href
const tmp='/private/tmp/dobro-check/'
;(async()=>{
let browser=await require('./test.cjs')()
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}})
 page.on('pageerror',console.error)
 page.setDefaultTimeout(3800)
 await page.goto(url)
 await page.screenshot({path:tmp+'catalog.png'})
 console.log('cards',await page.locator('.snap').count())
 await page.locator('.featured').click()
 await page.locator('.site .mapHit[data-topic="1"]').click()
 await page.locator('.site input').fill('4')
 await page.locator('.site .hintbtn').click()
 console.log('saved',await page.locator('.site input').inputValue())
 await page.locator('.site input').press('Enter')
 await page.locator('.phone [data-key="−"]').click()
 await page.locator('.phone [data-key="6"]').click()
 await page.locator('.phone .primary').click()
 console.log('end',await page.locator('.phone .finish h2').innerText())
 await page.locator('.site .primary').click()
 await page.keyboard.press('ArrowRight')
 console.log('next',page.url())
 await page.locator('.heart').click()
 await page.locator('.all').click()
 await page.locator('[data-filter]').click()
 console.log('favorites',await page.locator('article').count())
 await page.setViewportSize({width:390,height:844})
 await page.goto(url+'#31')
 await page.reload()
 await page.locator('.phone .primary').click()
 await page.locator('.phone .hintbtn').click()
 await page.screenshot({path:tmp+'mobile.png'})
 for(let width of [320,360,390,768,1024,1440]){
 await page.setViewportSize({width,height:844})
 console.log(width,await page.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('.barTop').offsetHeight,document.querySelector('.phone').getBoundingClientRect().width]))
 }
}finally{await browser.close()}
})()

