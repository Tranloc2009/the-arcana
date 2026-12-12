const fs=require('fs'),crypto=require('crypto')
const rows=require('../evidence/conversations.json')
const order=rows.flatMap(r=>r.turns.map((t,i)=>({id:r.id,turn:i+1,cards:r.cards,q:r.turns.slice(0,i+1).map(t=>t.q),sides:crypto.randomInt(2)?['after','before']:['before','after'],t})))
const items=order.map(r=>({id:r.id,turn:r.turn,cards:r.cards,q:r.q,answers:r.sides.map(s=>r.t[s])}))
fs.writeFileSync('evidence/review-key.csv','case,turn,A,B\n'+order.map(r=>[r.id,r.turn,...r.sides].join(',')).join('\n'))
fs.writeFileSync('review.html',`<!doctype html><html lang=vi><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Đọc đối chiếu · THE ARCANA</title>
<style>body{background:#14101b;color:#f8f4e9;font:16px/1.55 system-ui;margin:3%}h1,h2,b{color:#e8c994}main{display:grid;grid-template-columns:1fr 1fr;gap:18px}section{padding:20px;background:#231c2c;border-radius:10px}p{white-space:pre-line}label{display:flex;justify-content:space-between;align-items:center}button,input,select{font:inherit;background:#fff4e1;color:#352b38;border:0;padding:6px;margin:4px;border-radius:5px}button{cursor:pointer}input{width:70px}@media(max-width:760px){main{display:block}section{margin-bottom:14px}}</style>
<h1>Đọc đối chiếu</h1><p>Chấm từ 0 đến 10 cho từng tiêu chí, để trống nếu không áp dụng. Hai cột đổi thứ tự ngẫu nhiên theo lượt khi tạo bộ đề. Lưu CSV trước khi đóng trang. Điểm chỉ tồn tại trong tab này.</p>
<button id=prev>Trước</button><input id=pos type=number min=1 max=920 value=1> / 920 <button id=next>Tiếp</button><button id=save>Xuất điểm CSV</button><b id=count></b>
<h2 id=title></h2><p id=story></p><main></main>
<script>
const items=${JSON.stringify(items).replaceAll('<','\\u003c')}, axes=['Hiểu câu hỏi','Ngữ cảnh','Chiều sâu','Sắc sảo','Kết nối lá','Tự nhiên','Thấu hiểu','Cụ thể','Nhất quán','Trung thực']
const $=s=>document.querySelector(s), scores=new Map()
function render(index){
const n=Math.max(0,Math.min(items.length-1,Math.floor(index)||0)), row=items[n]
$('#pos').value=n+1;$('#title').textContent='Phiên '+row.id+' · Lượt '+row.turn+' · '+row.cards.join(' / ')
$('#story').textContent=row.q.map((q,i)=>(i+1)+'. '+q).join('\\n')
$('main').replaceChildren()
row.answers.forEach((text,k)=>{
const side='AB'[k],key=[row.id,row.turn,side].join(','),el=document.createElement('section')
el.innerHTML='<h2>'+side+'</h2><p></p>';el.querySelector('p').textContent=text
axes.forEach((axis,j)=>{
let l=document.createElement('label');l.textContent=axis;let s=document.createElement('select')
for(let i=-1;i<=10;i++)s.add(new Option(i<0?'—':String(i),i<0?'':String(i)))
s.value=scores.get(key)?.[j]??''
s.onchange=()=>{const list=scores.get(key)||Array(10).fill('');list[j]=s.value;if(list.some(x=>x!==''))scores.set(key,list);else scores.delete(key);$('#count').textContent=scores.size+' phản hồi có điểm'}
l.append(s);el.append(l)
});$('main').append(el)
})
}
$('#pos').onchange=e=>render(+e.target.value-1);$('#prev').onclick=()=>render(+$('#pos').value-2);$('#next').onclick=()=>render(+$('#pos').value)
$('#save').onclick=()=>{const csv=['case,turn,side,'+axes.join(','),...Array.from(scores,([k,v])=>k+','+v.join(','))].join('\\n');let a=document.createElement('a');a.download='review.csv';a.href=URL.createObjectURL(new Blob(['\\ufeff'+csv],{type:'text/csv'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
render(0)
</script></html>`)

