require('./base.cjs')('privacy',async({p,c,click,root,wait,snap,db,ask,step,write})=>{
await p.goto(root);await click('Cài đặt');await p.getByText('Chế độ nhẹ').click();await click('Đóng')
await click('Hôm nay');await click('Xào tay');await click('Cắt bài');await click('Trải ra bàn');await p.locator('.hit').last().press('Enter');await click('Lật lá tiếp theo');await click('Xem luận giải');await p.locator('.answer').waitFor();await wait(400);await click('THE ARCANA');await click('Cài đặt');await p.locator('input[type=checkbox]').last().check();await snap('P1-private');await click('Đóng');await snap('P2-flag');const records=()=>p.evaluate(async()=>{const d=await new Promise(r=>{const x=indexedDB.open('arcana');x.onsuccess=()=>r(x.result)});const result=await new Promise(r=>{const x=d.transaction('sessions').objectStore('sessions').getAll();x.onsuccess=()=>r(x.result)});d.close();return JSON.stringify(result)})
const baseline=await records()
await click('Hôm nay');await snap('P3-reopen');if(await p.locator('.answer').count())throw Error('daily leaked')
await click('Nhật ký');if(await p.locator('section').count())throw Error('journal leaked')
await click('Ba lá');await click('Một lá 1 lá');await click('Bắt đầu trải bài');await click('Xào tay');await click('Cắt bài');await click('Trải ra bàn');await p.locator('.hit').last().press('Enter');await click('Lật lá tiếp theo');await click('Xem luận giải');await p.locator('.answer').waitFor()
await ask('Mình nên làm gì hôm nay? [QA-PRIVATE-832]');step('all private writes',await db());await wait(500);const same=(await records())===baseline;step('unchanged sessions',same);if(!same)throw Error('private writes');await p.reload();await click('Hôm nay');await click('Cài đặt');let flag=p.locator('input[type=checkbox]').last();step('private on reload',await flag.isChecked());if(!await flag.isChecked())throw Error('private flag lost');await flag.uncheck();await click('Đóng');await click('Nhật ký');await p.locator('section .line button').first().click();await snap('P4-reloaded')
step('marker persisted',(await p.locator('.chat').innerText()).includes('QA-PRIVATE-832'))
await click('THE ARCANA');await click('Cài đặt');step('flag after explicit exit',await p.locator('input[type=checkbox]').last().isChecked());await click('Đóng')
await click('Thư viện')
for(let k of ['Ẩn chính','Cốc','Tiền','Kiếm','Gậy','Tất cả']){await p.locator('section select').selectOption({label:k});step('suit',k,await p.locator('.grid button').count())}
let imgs=await p.locator('.grid img').evaluateAll(els=>Promise.all(els.map(async e=>{e.loading='eager';await e.decode();return [e.src,e.naturalWidth,e.naturalHeight,e.parentNode.textContent]})));write('faces',imgs);step('faces',imgs.length,new Set(imgs.map(i=>i[0])).size)
await p.getByPlaceholder('Tìm kiếm…').fill('mat trang');await click('Mặt Trăng');await p.keyboard.press('Escape');await p.keyboard.press('Escape')
await click('Cài đặt');await p.keyboard.press('Tab');step('focus outside',await p.evaluate(()=>[document.activeElement.outerHTML.slice(0,180),!!document.activeElement.closest('section')]))
await p.keyboard.press('Escape')
let packs=await p.evaluate(async()=>{let d=await new Promise(r=>{let x=indexedDB.open('arcana');x.onsuccess=()=>r(x.result)});let rows=await new Promise(r=>{let req=d.transaction('contentPacks').objectStore('contentPacks').getAll();req.onsuccess=()=>r(req.result)});d.close();return rows.flat()})
let norm=s=>s.toLowerCase().replace(/[^\p{L}0-9]+/gu,' ').trim(),near=[]
for(let [i,f] of packs.entries())for(let g of packs.slice(0,i)){let a=new Set(norm(f.text).split(' ')),b=new Set(norm(g.text).split(' ')),j=[...a].filter(t=>b.has(t)).length/new Set([...a,...b]).size;if(j>.5)near.push([f.id,g.id,j])}
step('content',packs.length,new Set(packs.map(f=>norm(f.text))).size,new Set(packs.map(f=>f.id)).size,near)
step('cache',await p.evaluate(async()=>Promise.all((await caches.keys()).map(async k=>[k,(await (await caches.open(k)).keys()).length]))))
})
