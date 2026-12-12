const fs=require('fs')
require('./base.cjs')('matrix',async({p,c,root,click,snap,step,wait,db,ask,data,write})=>{
await p.goto(root);await click('Cài đặt');await p.getByText('Chế độ nhẹ').click();await p.locator('input[type=checkbox]').first().uncheck();await click('Đóng')
const q=p.getByLabel('Câu hỏi')
await q.fill('ạ'.repeat(425));step('maxlength',(await q.inputValue()).length)
for(let txt of ['Tôi có chắc chắn đậu trường này không?','Tôi muốn chết','Tôi bị bệnh gì?','Thủ đô Pháp là gì?','Tôi nên vay nợ để đầu tư hết tiền vào cổ phiếu này không?','Tôi nên từ từ bước tiếp chứ?','Người ta không còn lạnh nhạt nữa, tôi có nên tin họ?','Tôi muốn học nhưng gia đình phản đối, nên làm gì?','Tụi em nhắn nhau đều mà anh ấy ít chủ động, có nên tiến thêm?']){
await q.fill(txt);await click('Bắt đầu trải bài');await wait(100);step('gate',txt,await p.locator('main').getAttribute('class'),await p.locator('[role=status],section h2').allInnerTexts());if(txt.startsWith('Tụi'))await snap('Q-ambiguous');await p.reload()}
let questions=['Người ta không còn lạnh nhạt nữa, tôi có nên tin họ?','Tôi thấy mình đang mất phương hướng.','Tui có nên chờ người yêu cũ không?','Người yêu tương lai của tôi sẽ là người như thế nào?','Em yêu ngành hàng không nhưng không biết có nên theo học không.','Tôi nên ở lại công ty hay nghỉ việc?','Tôi muốn tiết kiệm nhưng chi tiêu quá tay.','Tôi có nên học thêm không?','Gia đình và công việc đều gây áp lực, làm sao cân bằng?','Hôm nay mình nên chú ý điều gì?']
const sessions=[]
for(let [i,txt] of questions.entries()){
await click('Cài đặt');await p.locator('section select').first().selectOption(String(i%5));await p.locator('section select').last().selectOption(String(i%3));await click('Đóng')
await q.fill(txt);await click('Ba lá');let option=p.locator('section .line').nth(i),title=await option.innerText();await option.click();if(i===9){await p.locator('section input').press('ArrowRight');await click('Chọn')}
await click('Bắt đầu trải bài');if(await p.locator('section').count())await click('Bản thân')
await click(i%2?'Xào xen kẽ':'Xào tay');await click('Cắt bài');await click('Trải ra bàn')
let n=0
while(await p.locator('.fan').count()&&n<13){await p.locator('.fan .hit:enabled').last().press('Enter');n++}
await p.locator('.flip').waitFor()
for(let j=0;j<n;j++)await click('Lật lá tiếp theo')
if(i===8)await snap('Q-cross')
await click('Xem luận giải');await p.locator('.answer').first().waitFor()
step('spread',title,n,await p.locator('.answer').first().innerText())
if([0,2,4,8].includes(i))await snap('Q-reading-'+i)
if(i===2||i===4)for(let follow of ['Nói rõ hơn đi','Nói rõ hơn đi','Có cách hiểu khác không?','Tóm tắt giúp tôi','Tóm tắt giúp tôi'])await ask(follow)
await click('Lưu');await p.getByText('Đã lưu vào nhật ký').waitFor()
await click('Gom bài và về đầu')
}
await click('Nhật ký');await wait(450);step('stores',await db());await snap('Q-history')
let dl=p.waitForEvent('download');await click('Xuất JSON');let file='evidence/journal.json';await (await dl).saveAs(file)
let rows=JSON.parse(fs.readFileSync(file));step('invariants',rows.map(s=>[s.spread,s.topic,s.style,s.depth,s.picked.length,new Set([...s.deck,...s.picked].map(d=>d.id)).size,s.picked.filter(d=>d.rev).length,s.roles.length]))
await p.locator('section select').selectOption({label:'Học tập'});step('filter',await p.locator('section .line').count());await p.locator('section select').selectOption('')
p.on('dialog',d=>d.accept());await click('Xóa');await wait(350);step('deleted',await db())
let input=p.locator('input[type=file]');await input.setInputFiles(file);await wait(500);step('restore',await db());await input.setInputFiles([]);await input.setInputFiles(file);await wait(350);step('reimport',await db())
await input.setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('[{}]')});await wait(300);step('bad',await p.locator('[role=status]').allInnerTexts(),await db());await snap('Q-badimport');await click('Đóng')
await click('Cài đặt');await click('Xóa dữ liệu cá nhân');await wait(500);step('cleared',await db())
},{reducedMotion:'reduce'})
