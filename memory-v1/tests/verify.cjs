const assert=require('node:assert/strict')
const fs=require('node:fs')
const read=n=>JSON.parse(fs.readFileSync('evidence/'+n+'.json','utf8').replace(/^\uFEFF/,''))
const tests=['memory','mobile','privacy','reload']
const summary=read('summary'), cases=read('scenarios')
assert.equal(summary.failures.length,0)
assert.equal(summary.cases,cases.length)
assert(summary.distinctInputs>=100)
assert.equal(summary.privateDbAccess,0)
assert.equal(read('corpus-test').records,10000)
assert(read('v3-hashes').every(x=>x.equal))
const browser=tests.map(n=>{
 const d=read(n)
 assert.equal(d.complete,true,n)
 assert.equal(d.errors.length+d.external.length,0)
 assert(d.console.every(([level])=>level!=='error'))
 assert(d.fail.every(([url,e])=>n==='mobile'&&e.errorText==='net::ERR_INTERNET_DISCONNECTED'))
 const value=k=>d.steps.find(x=>x[0]===k)?.[1]
 if(n==='privacy'){assert.equal(value('private on reload'),true);assert.equal(value('unchanged sessions'),true);assert.equal(value('marker persisted'),false)}
 if(n==='mobile'){assert.equal(value('privateStillOn'),true);assert.equal(value('day-stable'),true);assert.equal(value('private-save-button'),0)}
 if(n==='reload')assert.equal(d.steps.filter(x=>x[0]==='immediate reload').length,10)
 for(const shot of d.shots)assert(fs.statSync('screenshots/'+shot.n+'.jpg').size>1000)
 return {test:n,browser:d.browser,shots:d.shots.length,warnings:d.console.length,failedRequests:d.fail.length,external:d.external.length,pageErrors:d.errors.length}
})
const result={browser,checks:Object.values(summary.counts).reduce((a,b)=>a+b),probes:summary.probes.length,passed:true}
fs.writeFileSync('evidence/verified.json',JSON.stringify(result,null,2))
console.log(result)
