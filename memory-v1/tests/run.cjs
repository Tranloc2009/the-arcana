const {spawnSync}=require('node:child_process')
const fs=require('fs')
for(const k of process.argv.slice(2)){
console.log(k,'START')
let r=spawnSync(process.execPath,['tests/'+k+'.cjs'],{timeout:240000,encoding:'utf8'})
console.log(k,r.status, r.stderr?.slice(-640),r.stdout?.slice(-110))
}
