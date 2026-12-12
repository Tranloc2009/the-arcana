require('./base.cjs')('mobile',async({p,c,cdp,root,click,snap,step,wait,db,ask,data})=>{
await c.setOffline(true);try{await p.goto(root)}catch(e){step('cold',e.message)}await c.setOffline(false);await p.goto(root)
for(let [w,h] of [[320,568],[844,390],[768,1024],[390,844]]){
await p.setViewportSize({width:w,height:h});await snap('M'+w);step('bounds',w,await p.evaluate(()=>[...document.querySelectorAll('header button,article button,footer button')].map(el=>{let r=el.getBoundingClientRect();return [el.innerText||el.ariaLabel,r.x,r.y,r.width,r.height]})))}
await click('Hôm nay');await snap('M-day');await click('Xào tay');await click('Chia 2 chồng');await click('Cắt bài');await click('Trải ra bàn');await snap('M-fan',1250)
await p.touchscreen.tap(300,374);await snap('M-pick');await click('Lật lá tiếp theo');await click('Xem luận giải');await p.locator('.answer').waitFor();let today=await p.locator('.answer').innerText();await snap('M-read')
await p.locator('.chat textarea').fill('Chưa nhấn lưu');await p.reload();await click('Hôm nay');await p.locator('.answer').waitFor();step('day-stable',today===await p.locator('.answer').innerText(),'note',await p.locator('.chat textarea').inputValue(),await db())
await click('THE ARCANA');await click('Cài đặt');await snap('M-settings')
await p.locator('.arc-memory summary').tap();await p.getByRole('switch').waitFor();await p.getByRole('switch').scrollIntoViewIfNeeded();await snap('M-memory');await p.locator('label').filter({hasText:'Phiên riêng tư'}).tap();await click('Đóng');await click('Hôm nay');await snap('M-private-day');step('private-day',await p.locator('main').getAttribute('class'),await p.locator('.answer').count())
await click('THE ARCANA');await click('Cài đặt');let priv=p.locator('input[type=checkbox]').last();step('privateStillOn',await priv.isChecked());if(!await priv.isChecked())await priv.check();await p.getByText('Chế độ nhẹ').tap();await click('Đóng')
await click('Ba lá');await click('Một lá 1 lá');await click('Bắt đầu trải bài');await click('Xào tay');await click('Cắt bài');await click('Trải ra bàn')
await snap('M-light');await p.touchscreen.tap(299,366);await click('Lật lá tiếp theo');await click('Xem luận giải');await p.locator('.answer').waitFor();step('private-save-button',await p.getByRole('button',{name:'Lưu',exact:true}).count());await snap('M-private')
await click('+ Rút thêm');await snap('M-clarifier');await p.touchscreen.tap(300,365);await click('Lật lá tiếp theo');await click('Xem luận giải');await p.locator('.answer').nth(1).waitFor();await snap('M-extra-read');step('private-end',await db(),await p.locator('.answer').allInnerTexts())
await click('Gom bài và về đầu');await click('Cài đặt');await priv.uncheck();await click('Đóng');await click('Thư viện');await snap('M-library');await click('Đóng');await click('Nhật ký');await snap('M-journal')
},{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1})
