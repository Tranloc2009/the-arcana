const fs=require('fs'),assert=require('node:assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('url')
;(async()=>{
const evidence=require('../evidence/pairs.json')
const summary=require('../evidence/summary.json')
assert.equal(evidence.length,210)
for(const r of evidence){
 assert.equal(r.debug.claims.filter(c=>c.kind==='card').length,3)
 assert(r.after.endsWith('?'))
 for(const c of r.debug.claims)assert.equal(r.after.slice(c.offset,c.offset+c.text.length),c.text)
}
const build=fs.readFileSync('../dist/index.html','utf8').match(/assets\/index-.*?\.js/)[0]
const checks={}
for(const key of ['teen','matrix','pack','regression']){
 const data=require('../evidence/'+key+'.json')
 assert(data.complete&&data.requests.some(r=>r[1].includes(build)))
 assert.equal(data.errors.length+data.fail.length+data.external.length,0)
 for(const shot of data.shots)assert(fs.statSync('screenshots/'+shot.n+'.jpg').size>1000)
 checks[key]={browser:data.browser,complete:data.complete,shots:data.shots.length,errors:data.errors,failed:data.fail,external:data.external}
}
let b=await chromium.launch();try{
let p=await b.newPage({viewport:{width:1420,height:900}});p.setDefaultTimeout(5000)
await p.goto(pathToFileURL(process.cwd()+'/INSPECT.html').href)
assert.equal(await p.locator('option').count(),255)
await p.selectOption('select','33')
assert.equal(await p.textContent('#answer'),evidence[33].after)
await p.screenshot({path:'screenshots/inspect.jpg'})
await p.selectOption('select','254');await p.locator('summary').first().click()
assert((await p.innerText('article')).includes('neon-fixture-01'))
await p.fill('input','ngta');assert(await p.locator('option').count()>0)
console.log('PASS viewer')
}finally{await b.close()}
fs.writeFileSync('evidence/verified.json',JSON.stringify({build,checks,viewer:255,traceOffsetsChecked:evidence.length},null,2))
})()
