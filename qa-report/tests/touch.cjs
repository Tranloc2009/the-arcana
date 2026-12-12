require('./base.cjs')('touch',async({p,cdp,root,wait,click,step,snap,data})=>{
await p.goto(root);await p.waitForLoadState('networkidle');await wait(1300)
await p.getByLabel('Câu hỏi').fill('Tôi muốn học nhưng gia đình phản đối, nên làm gì?');await click('Bắt đầu trải bài')
await click('Xào tay');await click('Cắt bài')
let measure=async(name,fn)=>{await p.evaluate(()=>{window.play=true;window.ts=[];requestAnimationFrame(function loop(t){if(play){ts.push(t);requestAnimationFrame(loop)}})});await fn();await wait(1800);let t=await p.evaluate(()=>{window.play=false;return ts});step('touch raf',name,1000*(t.length-1)/(t.at(-1)-t[0]),t)}
await measure('fan',()=>click('Trải ra bàn'))
let send=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]})
await measure('drag',async()=>{await send('touchStart',280,380);for(let i=1;i<=12;i++)await send('touchMove',280-i*7,380-i*15);await send('touchEnd')})
await snap('T1-drag');step('progress',await p.locator('.prompt').innerText());await p.touchscreen.tap(120,470);await p.touchscreen.tap(300,568)
await p.locator('.flip').waitFor();await snap('T2-three')
for(let i=0;i<3;i++)await click('Lật lá tiếp theo')
await snap('T3-flipped');await click('Xem luận giải');await p.locator('.answer').waitFor();await snap('T4-panel');await p.locator('form input').tap();await p.locator('form input').fill('Nếu ba mẹ vẫn ngăn cản thì sao?');await click('Gửi');await p.locator('.answer').nth(1).waitFor();step('answers',await p.locator('.answer').allInnerTexts());await snap('T5-reply');await p.setViewportSize({width:844,height:390});await snap('T6-landscape')
await click('Thu gọn');await snap('T7-collapse');await click('Luận giải')
},{viewport:{width:390,height:844},isMobile:true,hasTouch:true})
