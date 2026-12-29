import {draw,fresh,up} from './engine.ts'
import assert from 'node:assert/strict'
for(let n=4;n<=50;n++){
 const s=fresh(Array.from({length:n+1},(_,i)=>String(i)))
 s.absent=['0']
 const hits=Array(n+1).fill(0)
 for(let d=0;d<n;d++)for(let name of up(s,d))hits[name]++
 assert.deepEqual(hits,[0,...Array(n).fill(3)])
 const votes=Array(n+1).fill(0)
 for(let t=0;t<n+6;t++)votes[draw(s,1,0,b=>{assert.equal(b,n+6);return t}).seen[0]]++
 for(let name of s.names)assert.equal(votes[name],name==='0'?0:up(s,0).includes(name)?3:1)
}
console.log('PASS weights and rotation')
const base=fresh(['a','b','c','d','e','f'])
const reset={...draw(base,4,0),round:2,seen:[]}
for(const state of [base,reset]){
 const tally=new Map()
 for(let t=0;t<12;t++){
  const x=draw(state,1,0,()=>t).history[0].items[0]
  tally.set(x.name,1+(tally.get(x.name)||0))
 }
 for(const x of state.names)assert.equal(tally.get(x),up(state,0).includes(x)?3:1)
 for(const invalid of [0,-2,1.2,NaN,7])assert.throws(()=>draw(state,invalid))
}
console.log('PASS reset + invalid')
