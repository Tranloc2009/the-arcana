const fs=require('node:fs')
const rows=require('../evidence/pairs.json')
const chats=require('../evidence/chats.json')
const checks=require('../evidence/checks.json')
const data=[...rows,...chats.flatMap((chat,i)=>chat.map((t,j)=>({...t,group:'Hội thoại '+(i+1)+' • lượt '+(j+1)}))),{q:checks.first.debug.active[0].input,after:checks.first.text,before:'Không đối chiếu. Chỉ thử truy vết gói nhập.',group:'Gói thử',debug:checks.first.debug}]
fs.writeFileSync('INSPECT.html',`<!DOCTYPE html><html lang="vi"><meta charset=utf-8><meta name="viewport" content="width=device-width, initial-scale=1"><title>THE ARCANA · Đối chiếu V3</title>
<style>body{margin:auto;padding:32px 5%;max-width:1500px;background:#110f19;color:#f5efe5;font:16px/1.7 system-ui}
h1,h2,b,summary,a{color:#e9c68e}h1{font:400 34px Georgia}h2{font:400 24px Georgia}small{letter-spacing:2px}
div{display:grid;grid-template-columns:1fr 1fr;gap:18px}
section,details{background:#1e1a2a;padding:22px;border-radius:10px;margin-bottom:16px;overflow-wrap:anywhere}
p,pre{white-space:pre-wrap}select,input{max-width:100%;padding:10px;background:#2a2235;color:#fff;border:1px solid #685138;border-radius:6px;font:inherit}select{width:100%}input{width:220px;box-sizing:border-box;margin:12px 0}summary{cursor:pointer}pre{font:14px/1.65 system-ui} @media(max-width:720px){div{display:block}body{padding:18px}}
</style>
<small>THE ARCANA • V3.0</small><h1>Đối chiếu lời giải</h1>
<a href="REPORT.md">Báo cáo</a> · <a href="BEFORE_AFTER.md">Bản Markdown</a> · 210 đề độc lập + 44 lượt hội thoại + 1 gói thử<br>
<input placeholder="Tìm câu hỏi" aria-label="Tìm câu hỏi"><select aria-label="Trường hợp"></select><h2 id=q></h2><p id=cards></p>
<div><section><b>TRƯỚC</b><p id=old></p></section><section><b>SAU</b><p id=answer></p></section></div>
<details><summary>Nguồn theo từng nhận định</summary><article></article></details>
<details><summary>Dữ liệu truy vết đầy đủ</summary><pre></pre></details>
<script>
const records=${JSON.stringify(data).replaceAll('<','\\u003c')},$=s=>document.querySelector(s),list=$('select')
function show(){
const d=records[Number(list.value)]
$('#q').textContent=d.q;$('#cards').textContent=d.debug.cards.map(c=>c.role+' · '+c.label).join(' / ')
$('#old').textContent=d.before;$('#answer').textContent=d.after;$('pre').textContent=JSON.stringify(d.debug,null,2)
$('article').replaceChildren()
for(let item of d.debug.claims){
let p=document.createElement('p'),b=document.createElement('b');b.textContent=item.text;p.append(b)
p.append('\\n'+item.fragments.join(' · ')+'\\n'+item.evidence.map(e=>'Lượt '+(e.turn+1)+' — '+d.debug.active.find(t=>t.turn===e.turn).input).join('\\n'))
for(let c of item.support)p.append('\\n'+c.role+' · '+c.fragment+' — '+c.sourceText+' '+(c.verbatim?'(trích)':'(diễn giải)'))
$('article').append(p)
}
}
function populate(){
const q=$('input').value.toLowerCase();list.replaceChildren()
records.forEach((r,i)=>{if((r.q+' '+r.group).toLowerCase().includes(q))list.add(new Option((i+1)+' · '+r.group+' · '+r.q,i))})
if(list.length)show();else {$('#q').textContent='Không có kết quả';for(let s of ['#cards','#old','#answer','pre','article'])$(s).textContent=''}
}
list.onchange=show;$('input').oninput=populate;populate()
</script></html>`)

