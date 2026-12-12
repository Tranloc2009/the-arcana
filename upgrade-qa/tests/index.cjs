const fs=require('fs'),sharp=require('sharp'),crypto=require('crypto'),{chromium}=require('playwright')
const hash=b=>crypto.createHash('sha256').update(b).digest('hex')
const rows=['desktop','mobile','touch','privacy','matrix','sound','controls','perf','edge','regression','pack','reload'].map(k=>[k,require('../evidence/'+k+'.json')])
const h=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
;(async()=>{
let summary=[],seen=new Set(),figs='',versions=[]
for(let [k,v] of rows){
let shots=v.shots.map(({n,size,text})=>{let file='screenshots/'+n+'.jpg';seen.add(file);return '<a href="'+file+'"><img loading="lazy" src="'+file+'" alt="'+h(n)+'"><b>'+h(n)+'</b><small>'+size.width+' × '+size.height+'</small></a>'})
figs+='<section id="'+k+'"><h2>'+k+' · '+shots.length+' ảnh <a href="evidence/'+k+'.json">Nhật ký</a></h2><div>'+shots.join('')+'</div></section>'
summary.push({k,complete:v.complete,shots:shots.length,requests:v.requests.length,external:v.external.length,failed:v.fail.length,pageErrors:v.errors.length,console:v.console.map(v=>v[0]),actions:[...new Set(v.steps.filter(a=>a[0]==='button').map(a=>a[1]))]})
}
for(let file of seen){await sharp(file).stats();versions.push(hash(fs.readFileSync(file)))}
let faces=fs.readdirSync('../dist/cards').filter(f=>f.endsWith('.webp')).map(f=>hash(fs.readFileSync('../dist/cards/'+f)))
let shares=await Promise.all([1080,1350,1920].map(async n=>{let {width,height}=await sharp('evidence/share-'+n+'.png').metadata();return [width,height]}))
fs.writeFileSync('index.html','<!doctype html><html lang="vi"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>THE ARCANA · Bằng chứng QA</title><style>body{background:#100d18;color:#f4ebdb;font:16px system-ui;margin:4%}div{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:18px}a{color:#efd298;text-decoration:none}img{display:block;object-fit:contain;width:100%;height:210px;background:#080712;margin-bottom:8px}small{float:right;color:silver}section{margin:42px 0}h2 a{font:16px system-ui;float:right}video{width:min(100%,820px);display:block;margin:20px 0}nav a{display:inline-block;margin:5px 16px 5px 0}</style><h1>THE ARCANA · Kiểm thử trải nghiệm</h1><p>12/12/2026 · Chromium · '+seen.size+' ảnh · <a href="FULL_QA_REPORT.md">Đọc báo cáo Markdown</a> · <a href="COMPARE.md">Đối chiếu</a> · <a href="evidence/scores.csv">Điểm tự động</a> · <a href="before/original.png">Trước nâng cấp</a></p><nav>'+rows.map(([k])=>'<a href="#'+k+'">'+k+'</a>').join('')+'</nav><video preload="metadata" controls src="desktop.webm"></video><p>Âm thanh đo riêng trong lượt ASMR. Giảm âm lượng trước khi nghe.</p><audio controls src="evidence/asmr.wav"></audio>'+figs+'</html>')
const browser=await chromium.launch(),page=await browser.newPage()
await page.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
let media=await page.evaluate(async()=>{let v=document.querySelector('video');v.muted=true;await v.play();v.pause();for(let t of [2,30,60]){await new Promise(r=>{v.onseeked=r;v.currentTime=t})}return [v.duration,v.videoWidth,v.videoHeight,v.currentTime,document.querySelectorAll('img').length]})
await browser.close()
const out={summary,media,shares,shots:seen.size,unique:new Set(versions).size,uniqueFaceHashes:new Set(faces).size}
fs.writeFileSync('evidence/summary.json',JSON.stringify(out,null,2));console.log(media,shares,seen.size,out.unique,out.uniqueFaceHashes,summary.map(({k,complete,shots,requests,external,failed,pageErrors})=>[k,complete,shots,requests,external,failed,pageErrors]))
})()
