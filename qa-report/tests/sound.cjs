const fs=require('fs')
require('./base.cjs')('sound',async({p,c,cdp,root,wait,click,snap,step,data})=>{
await p.addInitScript(()=>{
// Duplicate final gain signals to a silent measurement branch in this test context only.
const connect=AudioNode.prototype.connect
AudioNode.prototype.connect=function(target,...rest){
if(target===this.context.destination&&this instanceof GainNode){
if(!window.meter){window.pcm=[];window.rate=this.context.sampleRate;window.meter=this.context.createScriptProcessor(2048,1,1);meter.onaudioprocess=e=>{if(pcm.length<rate*40)pcm.push(...e.inputBuffer.getChannelData(0))};connect.call(meter,target)}
connect.call(this,meter)}
return connect.call(this,target,...rest)}
})
await p.goto(root);await click('Không gian ASMR');await snap('A1-asmr')
let level=async tag=>{await wait(680);step(tag,await p.evaluate(()=>{let a=pcm.slice(-16384);return {sec:pcm.length/rate,rms:Math.sqrt(a.reduce((t,v)=>t+v*v,0)/a.length),peak:Math.max(...a.map(Math.abs))}}))}
await level('ambient');await click('Ẩn giao diện');await snap('A2-hidden');await click(/Hiện giao diện/);await click('Cài đặt')
let sliders=p.locator('input[type=range]');for(let i=0;i<4;i++)await sliders.nth(i).press('Home')
await level('all-zero')
for(let i=0;i<4;i++){await sliders.nth(i).press('End');await level(['wind','candle','rain','paper-idle'][i]);if(i<3)await sliders.nth(i).press('Home')}
await snap('A3-mixer');await click('Đóng');await click('Xào tay');await level('paper');await click('Cắt bài');await click('Trải ra bàn');await snap('A4-fan');await click('Gom bài');await snap('A5-gather');await click('Âm thanh');await level('off')
let [r,a]=await p.evaluate(()=>[rate,pcm.map(v=>Math.round(32767*Math.max(-1,Math.min(v,1))))])
let buf=Buffer.alloc(44+a.length*2);buf.write('RIFF');buf.writeUInt32LE(buf.length-8,4);buf.write('WAVEfmt ',8);buf.writeUInt32LE(16,16);buf.writeUInt16LE(1,20);buf.writeUInt16LE(1,22);buf.writeUInt32LE(r,24);buf.writeUInt32LE(r*2,28);buf.writeUInt16LE(2,32);buf.writeUInt16LE(16,34);buf.write('data',36);buf.writeUInt32LE(a.length*2,40);a.forEach((v,i)=>buf.writeInt16LE(v,44+i*2));fs.writeFileSync('evidence/asmr.wav',buf)
step('wav',r,a.length/r)
})
