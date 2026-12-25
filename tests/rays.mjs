// Run with node tests/rays.mjs, using Node.js 22.12 or later.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
const code=await readFile(new URL('../src/rays.js',import.meta.url))
const {traceVolume}=await import('data:text/javascript;base64,'+code.toString('base64'))
const wall={a:new Float32Array([3,0,-.3,3,2.6,-.3,3,2.6,10,3,0,-.3,3,2.6,10,3,0,10]),y0:0,albedo:172}
for(const lite of [true,false]){
 const f=traceVolume({meshes:[wall],lamps:[[2,1.4,5,1]],dir:[-.6,.8,0],height:2.6,lite})
 const offset=(x,y,z)=>{const [u,v,w]=[x,y,z].map((p,i)=>Math.floor((p-f.origin[i])/f.step));return 4*(u+v*f.nx+w*f.nx*f.ny)}
 assert(f.direct[offset(2.4,1.4,5)+3]>100)
 assert.equal(f.direct[offset(3.55,1.4,5)+3],0,'Light leaks through a solid wall')
 assert(f.data[offset(2.4,1.4,5)+1]>0)
 console.log(lite?'Fluida OK':'Detall OK')
}
