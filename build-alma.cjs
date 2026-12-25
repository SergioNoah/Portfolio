const fs = require('node:fs')
const path = require('node:path')
const out = path.resolve('dist')
fs.mkdirSync(out,{recursive:true})
for (const name of fs.readdirSync('.')) {
  if (name.startsWith('.') || ['dist','node_modules','alma-data','build-alma.cjs','vercel.json'].includes(name)) continue
  fs.cpSync(name,path.join(out,name),{recursive:true})
}
const files = require('./alma-data/files.json')
const data = Buffer.concat(fs.readdirSync('alma-data').filter(n=>/^\d{3}\.bin$/.test(n)).sort().map(n=>fs.readFileSync('alma-data/'+n)))
if (files.reduce((sum,[,size])=>sum+size,0)!==data.length) throw Error('Incomplete tour')
let offset=0
for(const [name,size] of files) {
  const dest=path.resolve(out,'tour',name)
  if(!dest.startsWith(path.join(out,'tour')+path.sep)) throw Error(name)
  fs.mkdirSync(path.dirname(dest),{recursive:true})
  fs.writeFileSync(dest,data.subarray(offset,offset+size))
  offset+=size
}
console.log('Tour files:',files.length)
