const {chromium}=require('playwright'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch()
try{
const p=await b.newPage();p.setDefaultTimeout(5000);await p.goto(pathToFileURL(process.cwd()+'/review.html').href)
assert.equal(await p.locator('select').count(),20)
await p.locator('select').first().selectOption('0');await p.click('#next');await p.click('#prev');assert.equal(await p.locator('select').first().inputValue(),'0')
await p.fill('#pos','920');await p.press('#pos','Tab');assert.match(await p.innerText('#title'),/Phiên 200/)
let pending=p.waitForEvent('download');await p.click('#save');let file=await pending;assert.match(require('fs').readFileSync(await file.path(),'utf8'),/1,1,A,0,/);console.log('PASS HTML 920 / test value only / export')
}finally{await b.close()}
})()
