const fs=require('fs'), path=require('path');
process.chdir(__dirname);
const dep='../open-place-models/node_modules/', resolve=(a,b)=>{try{return require.resolve(a)}catch{return require.resolve(dep+b)}};
const esb=require(resolve("esbuild-wasm",".pnpm/esbuild-wasm@0.27.7/node_modules/esbuild-wasm"));
const three=path.resolve(resolve("three","three"),'../..');
async function refs(){
  if(fs.existsSync('src/ref0.jpg')&&fs.existsSync('src/ref1.jpg'))return;
  const sharp=require(resolve("sharp",".pnpm/sharp@0.35.5/node_modules/sharp"));
  const files=fs.readdirSync('.').filter(p=>/^IMG.*jpg$/.test(p)).sort()
  for(let i=0;i<2;i++){
    const [a,b,c,d]=i?[[119,247],[1254,267],[1274,1778],[116,1765]]:[[107,274],[1236,292],[1261,1791],[104,1792]];
    const W=1164,H=1544;
    const {data,info}=await sharp(files[i]).rotate(90).removeAlpha().raw().toBuffer({resolveWithObject:true});
    const result=Buffer.alloc(W*H*3);
    for(let j=0;j<H;j++)for(let k=0;k<W;k++){
      const u=(k/W-.015)/.97,v=(j/H-.012)/.976;
      const [x,y]=[0,1].map(n=>Math.round(info.width/1389*((a[n]*(1-u)+b[n]*u)*(1-v)+(d[n]*(1-u)+c[n]*u)*v-(n?12:2)*Math.sin(Math.PI*u)*(1-v))));
      const pos=3*(y*info.width+x);
      for(let f=0;f<3;f++)result[3*(j*W+k)+f]=Math.min(255,Math.max(0,(data[pos+f]-160)*1.6+196));
    }
    await sharp(result,{raw:{width:W,height:H,channels:3}}).jpeg({quality:86}).toFile('src/ref'+i+'.jpg');
  }
}
async function build(privateCopy=process.argv.includes('--local')){
 if(privateCopy)await refs();
 let js=(await esb.build({entryPoints:['src/app.js'],nodePaths:[path.resolve(dep)],bundle:true,format:'iife',define:{__PRIVATE__:String(privateCopy)},target:'es2021',minify:true,write:false,loader:{'.jpg':'dataurl'}})).outputFiles[0].text;
 let read=p=>fs.readFileSync(p,'utf8');
 let out=read('src/index.html').replace('/*STYLE*/',()=>read('src/style.css')).replace('/*MAIN*/',()=>'/*\n'+read(three+'/LICENSE')+'\n*/\n'+js.replaceAll('</script','<\\/script'));
 fs.writeFileSync(privateCopy?'Collsuspina.html':'index.html',out);console.log(out.length)
}
if(require.main===module)build().catch(e=>{console.error(e);process.exitCode=1})
module.exports={refs,build}
