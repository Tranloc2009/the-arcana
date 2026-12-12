const {chromium}=require('playwright'),fs=require('fs'),os=require('os'),root='http://localhost:4173/'
const write=(n,v)=>fs.writeFileSync('evidence/'+n+'.json',JSON.stringify(v,null,2))
module.exports=async (name,fn,options={},video=false)=>{
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const c=await b.newContext({viewport:{width:1360,height:820},...(video?{recordVideo:{dir:'../../work/qavideo',size:{width:1020,height:615}}}:{}),...options})
let p=await c.newPage(),cdp=await c.newCDPSession(p)
p.setDefaultTimeout(12000)
let data={date:new Date(),browser:b.version(),cpu:os.cpus()[0].model,options,console:[],errors:[],fail:[],requests:[],steps:[],shots:[],audio:[]}
await cdp.send('Performance.enable');await cdp.send('WebAudio.enable')
for(let event of ['contextCreated','contextChanged','audioNodeCreated'])cdp.on('WebAudio.'+event,e=>data.audio.push(e.context||e.node?.nodeType))
c.on('request',r=>data.requests.push([r.method(),r.url(),r.resourceType()]))
p.on('response',r=>{if(r.status()>=400)data.fail.push([r.status(),r.url()])})
p.on('requestfailed',r=>data.fail.push([r.url(),r.failure()]))
p.on('pageerror',e=>data.errors.push(e.message))
p.on('console',m=>{if(m.type()!=='debug')data.console.push([m.type(),m.text().slice(0,350)])})
let wait=t=>p.waitForTimeout(t),btn=n=>p.getByRole('button',{name:n,exact:true}).first(),step=(...s)=>{console.log(...s);data.steps.push(s);write(name,data)},click=async n=>{await btn(n)[options.hasTouch?'tap':'click']();step('button',n.toString())}
let snap=async(n,t=800)=>{await wait(t);await p.screenshot({path:'screenshots/'+n+'.jpg',quality:91});data.shots.push({n,size:p.viewportSize(),text:(await p.locator('body').innerText()).slice(0,2200)});step('shot',n)}
let db=()=>p.evaluate(async()=>{let d=await new Promise(r=>{let x=indexedDB.open('arcana');x.onsuccess=()=>r(x.result)}),v={};for(let k of d.objectStoreNames)v[k]=await new Promise(r=>{let x=d.transaction(k).objectStore(k).count();x.onsuccess=()=>r(x.result)});d.close();return v})
let ask=async q=>{let a=p.locator('.answer'),i=await a.count();await p.locator('form input').fill(q);await click('Gửi');await a.nth(i).waitFor();let answer=await a.nth(i).innerText();step('reply',q,answer)}
try{await fn({p,c,b,cdp,root,wait,click,btn,snap,step,db,ask,data,write});data.complete=true}
catch(e){data.problem=e.stack;console.error(e.stack);await snap(name+'-failure',50).catch(()=>{})}
finally{data.metrics=(await cdp.send('Performance.getMetrics').catch(()=>({}))).metrics;data.external=data.requests.filter(r=>!r[1].startsWith(root)&&/^https?:/.test(r[1]));await c.close();if(video)await p.video().saveAs(name+'.webm');await b.close();write(name,data);console.log('END',data.complete)}
}
