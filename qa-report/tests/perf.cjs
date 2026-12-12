require('./base.cjs')('perf',async({p,c,cdp,root,click,wait,step,data,write})=>{
await p.goto(root);await p.waitForLoadState('networkidle');await wait(2200)
step('system',await p.evaluate(()=>{let gl=document.querySelector('canvas').getContext('webgl2');return [gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),navigator.hardwareConcurrency,devicePixelRatio,performance.getEntriesByType('navigation')[0].toJSON(),performance.getEntriesByType('paint').map(x=>x.toJSON())]}))
let events=[];cdp.on('Tracing.dataCollected',e=>{for(let v of e.value)if(['DrawFrame','FireAnimationFrame','DroppedFrame','BeginFrame','RunTask','TimeStamp'].includes(v.name))events.push([v.name,v.ts,v.dur,v.pid,v.tid,v.args?.data?.message])})
await cdp.send('Tracing.start',{categories:'devtools.timeline,disabled-by-default-devtools.timeline.frame,toplevel',transferMode:'ReportEvents'})
const sample=async(name,action,ms=2200)=>{
await p.evaluate(name=>{console.timeStamp(name);window.samples=[];window.alive=true;requestAnimationFrame(function f(t){if(window.alive){samples.push(t);requestAnimationFrame(f)}})},name)
let t=Date.now();await action();await wait(Math.max(0,ms-(Date.now()-t)))
let a=await p.evaluate(()=>{window.alive=false;console.timeStamp('end');return samples})
let dif=a.slice(1).map((n,i)=>n-a[i]).sort((x,y)=>x-y)
step('fps',name,{elapsed:Date.now()-t,n:a.length,mean:1000*dif.length/(a.at(-1)-a[0]),p95:dif[Math.ceil(dif.length*.95)-1],max:dif.at(-1),over50:dif.filter(x=>x>50).length,intervals:dif})}
await sample('idle',async()=>{})
await click('Bắt đầu trải bài');await wait(1800)
await sample('riffle',()=>click('Xào xen kẽ'))
await click('Cắt bài');await wait(1100)
await sample('fan',()=>click('Trải ra bàn'))
await sample('drag',async()=>{await p.mouse.move(1100,470);await p.mouse.down();await p.mouse.move(680,190,{steps:20});await p.mouse.up()},2500)
await p.mouse.click(340,423);await p.mouse.click(810,610);await p.locator('.flip').waitFor();await wait(1100)
await sample('flip',async()=>{for(let i=0;i<3;i++){await click('Lật lá tiếp theo');await wait(350)}})
let done=new Promise(r=>cdp.once('Tracing.tracingComplete',r));await cdp.send('Tracing.end');await done
write('trace',events.filter(x=>x[0]!=='RunTask'||x[2]>50000))
step('draw',events.filter(x=>x[0]==='DrawFrame').length)
step('heap',await cdp.send('Runtime.getHeapUsage'))
})
