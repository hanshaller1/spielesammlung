'use strict';
const fs=require('fs'),{makePuzzle}=require('./rules');
const levels=JSON.parse(fs.readFileSync(__dirname+'/original.js','utf8').split('=')[1].split(';')[0]);
const themes=[
 ['pp','pp','pp','ppf','pp','pp0','ppf','pp0f'],
 ['kg','kg','kg','kgf','kg','kg0','kgg','kgpp'],
 ['h','v','hv','hf','vv','hv','vpp','hkg'],
 ['r','r','l','l','rl','lf','rpp','rl0'],
 ['j','j','j','jf','jj','j0','jkg','jpp'],
 ['ppgk','pph','ppl','ppj','pp0f','ppvf','pprgk','ppj0'],
 ['kgv','kgr','kgj','kgg','kg0h','kgfl','kggpp','kgjr'],
 ['rl','jh','vrl','jlf','hhpp','lrkg','jppv','jrh'],
 ['ppf0','kgvh','jjr','lkgf','pjrp','rh0v','jkgl','ppkgj']
];
const lengths=[
 [4,5,6,6,7,8,9,10],[4,5,6,7,7,8,9,10],[5,6,7,7,8,9,10,11],
 [5,6,6,7,8,9,10,11],[5,6,7,8,8,9,10,11],[7,8,8,9,10,10,11,12],
 [8,8,9,10,10,11,12,13],[8,9,10,10,11,12,13,14],[9,10,11,12,13,14,15,16]
];
let seed;
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
function pick(a){return a[rnd(a.length)]}
function candidate(n,count,features){
 const a=Array(n*n).fill('.');
 const free=()=>a.map((v,i)=>v==='.'?i:-1).filter(i=>i>=0);
 const near=(i,d)=>i+[1,n,-1,-n][d];
 const x=i=>i%n,y=i=>Math.floor(i/n);
 for(const v of features){
  const d=rnd(4),step=near(0,d);
  let choices=free();
  if(v==='j')choices=choices.filter(i=>a[i+step]==='.'&&a[i+step*2]==='.'&&a[i-step]==='.'&&Math.abs(x(i+step*2)-x(i-step))<=3&&(![0,2].includes(d)||y(i+step*2)===y(i-step)));
  if(v==='h')choices=choices.filter(i=>x(i)>0&&x(i)<n-1);
  if(v==='v')choices=choices.filter(i=>y(i)>0&&y(i)<n-1);
  if(v==='p'&&a.includes('p'))choices=choices.filter(i=>Math.abs(x(i)-x(a.indexOf('p')))+Math.abs(y(i)-y(a.indexOf('p')))>=n-1);
  if(!choices.length)return;
  const i=pick(choices);
  if(v==='j')a[i+step]='#';
  a[i]=v==='0'?String(d):v;
 }
 const obstacles=n+(n===7?2:0)+rnd(3)-1;
 for(let j=a.filter(v=>v==='#').length;j<obstacles;j++)a[pick(free())]='#';
 for(const v of 'bn'){
  const choices=free().filter(i=>v==='b'?y(i)>=Math.floor(n/2):y(i)<=Math.floor(n/2));
  if(!choices.length)return;
  a[pick(choices)]=v;
 }
 // Sample chick locations along reachable tracks instead of inside unreachable pockets.
 let p=makePuzzle(a.join('')),options=new Set();
 for(const s of p.states.values())for(const e of s.edges)for(const step of e.path)if(a[step.p]==='.')options.add(step.p);
 if(options.size<count+2)return;
 for(let c=0;c<count;c++){
  let i=pick([...options]);options.delete(i);a[i]='c';
 }
 return a.join('');
}
function inspect(p,target,features,strict){
 const first=p.states.get(p.root);
 if(!p.safe||!first.dist||first.dist<target||first.dist>target+(strict?0:1))return;
 let s=first,used=new Set(),turns=[],patterns=[],bridgeBlocked=false;
 for(const node of p.states.values())for(let d=0;d<4;d++){
  const prev=p.board[node.pos],t=node.pos+[1,p.n,-1,-p.n][d];
  if(d%2===0&&Math.floor(t/p.n)!==Math.floor(node.pos/p.n))continue;
  if((d%2===0?'v':'h')===p.board[t])bridgeBlocked=true;
 }
 while(s.dist){
  const e=s.edges.find(e=>p.states.get(e.dest).dist===s.dist-1);
  let prev=s.pos;turns.push(e.d);
  for(const [i,t] of e.path.entries()){
   const v=p.board[t.p],next=e.path[i+1];
   if(t.jump)used.add(prev);
   if('ghvp'.includes(v))used.add(t.p);
   if('rl0123'.includes(v)&&next&&next.d!==t.d)used.add(t.p);
   if(v==='f')used.add(t.p);
   prev=t.p;
  }
  s=p.states.get(e.dest);
 }
 if(new Set(turns).size<3)return;
 for(let i=0;i<p.board.length;i++){
  const v=p.board[i];
  if('pjghvrl0123f'.includes(v)&&!used.has(i))return;
 }
 if(features.includes('g')){
  // The key matters: without it, no win is possible.
  if(makePuzzle(p.board.replace('k','.')).solve(p.start,0).length)return;
 }
 if(/[hv]/.test(features)){
  const plain=makePuzzle(p.board.replace(/[hv]/g,'.')).solve(p.start,0);
  if(!bridgeBlocked&&plain.length===first.dist)return;
 }
 if(features.includes('j')&&makePuzzle(p.board.replace(/j/g,'.')).solve(p.start,0).length===first.dist)return;
 if(features.includes('p')&&makePuzzle(p.board.replace(/p/g,'.')).solve(p.start,0).length===first.dist)return;
 return turns.join('');
}
module.exports={candidate,inspect,setSeed(v){seed=v}};
if(require.main===module){
const seen=new Set();
for(let w=0;w<9;w++)for(let j=0;j<8;j++){
 const i=w*8+j,target=lengths[w][j],features=themes[w][j];
 seed=54236+i*98113;
 for(let tries=1;tries<=120000;tries++){
  const n=target<=5?5:target>=11?7:(target>=9&&rnd(2)?7:6);
  const count=target<6?2:target<9?3:4;
  const b=candidate(n,count,features);
  if(!b)continue;
  const p=makePuzzle(b),solution=inspect(p,target,features,tries<1800);
  if(!solution||seen.has(solution))continue;
  seen.add(solution);levels.push(b);
  console.log(levels.length,features,solution.length,solution,tries,b);break;
 }
 if(levels.length!==25+i)throw Error('Generation failed at '+(25+i));
}
fs.writeFileSync(__dirname+'/v2.js','const levels = '+JSON.stringify(levels,null,2)+';\n');
}
