const assert=require('node:assert/strict')
require('./base.cjs')('reload',async({p,c,click,root,step,snap})=>{
await p.goto(root);await click('Cài đặt');await p.getByText(/Sẵn sàng sử dụng offline/).waitFor();await p.getByText('Chế độ nhẹ').click();await click('Đóng');await click('Hôm nay')
await click('Xào tay');await click('Cắt bài');await click('Trải ra bàn');await p.locator('.hit').last().press('Enter');await click('Lật lá tiếp theo');await click('Xem luận giải');await p.locator('.answer').waitFor()
await c.setOffline(true)
const notes=p.locator('.chat textarea')
for(let i=1;i<=10;i++){
const value='Ghi chú '+i+' • không chờ ghi đĩa'
await notes.fill(value);await p.reload();await click('Hôm nay');const restored=await notes.inputValue()
step('immediate reload',i,restored);assert.equal(restored,value)
}
await snap('N1-immediate')
},{viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
