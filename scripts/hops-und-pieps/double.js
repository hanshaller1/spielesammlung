'use strict';
const fs=require('fs'),{makePuzzle}=require('./rules'),{candidate,inspect,setSeed}=require('./expand');
const originals=JSON.parse(fs.readFileSync(__dirname+'/v2.js','utf8').split('=')[1].split(';')[0]);
const themes=[
 [''],['f','ff','fff'],['0','0f','00','00f'],
 ['pp','ppf','pp0','ppff'],['kg','kgf','kgg','kg0','kgpp'],['hv','hf','vf','v0','hkg','vpp'],
 ['rl','lf','r0','rpp','rlf','lr0'],['j','jf','j0','jj','jkg','jpp'],
 ['ppf0','ppj','pph','ppl','ppkg','ppjr','ppvf','pp0r'],
 ['kg0','kgh','kgv','kgr','kgj','kgg','kgpp','kglf'],
 ['jr','rlv','jpp','jv','rlf','jlh','rkg','j0f'],
 ['pprl','kgj','pplh','kgv','ppkg','jlr','kg0','ppj','kgr','pp0f']
];
const solve=b=>{const p=makePuzzle(b);return p.solve(p.start,0).join('')};
const originalRoutes=originals.map(solve);
const used=new Set(originalRoutes),levels=[],optimums=[],oldIndex=[];
for(const [w,options] of themes.entries()){
 const old=Array.from({length:8},(_,j)=>8*w+j).sort((a,b)=>originalRoutes[a].length-originalRoutes[b].length);
 for(const i of old){
  oldIndex[i]=levels.length; levels.push(originals[i]);optimums.push(originalRoutes[i].length);
 }
 const base=optimums[optimums.length-1],chosen=new Map();
 setSeed(203025+w*9329);
 for(let t=0;t<400000&&chosen.size<8;t++){
  const feature=options[t%options.length];
  const b=candidate(w===0&&t%2?6:7,4,feature);
  if(!b)continue;
  const p=makePuzzle(b),len=p.states.get(p.root).dist;
  if(!p.safe||!len||len<=base||len>base+8||chosen.has(len))continue;
  const route=inspect(p,len,feature,true);
  if(!route||used.has(route))continue;
  // Avoid boards on which the start itself dictates a long forced sequence.
  if(p.states.get(p.root).edges.length<2)continue;
  if(new Set(route).size<4)continue;
  chosen.set(len,b);used.add(route);
  console.log(w+1,len,feature||'-',route,t,b);
 }
 if(chosen.size!==8)throw Error('Missing puzzles in world '+(w+1));
 for(let d=base+1;d<=base+8;d++){levels.push(chosen.get(d));optimums.push(d)}
}
fs.writeFileSync(__dirname+'/../../public/hops-und-pieps/levels.js','const levels = '+JSON.stringify(levels,null,2)+';\nconst optimums = '+JSON.stringify(optimums)+';\nconst oldIndex = '+JSON.stringify(oldIndex)+';\n');
