'use strict';
// The same transitions drive the live animation, hints and level validation.
const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
const KEY=32;
function makePuzzle(board){
 const n=Math.sqrt(board.length),goal=board.indexOf('n'),start=board.indexOf('b');
 const chicks=Array.from(board,(c,k)=>c==='c'?k:-1).filter(k=>k>=0);
 const full=(1<<chicks.length)-1,first=board.indexOf('p'),last=board.lastIndexOf('p');
 const won=(p,m)=>p===goal&&(m&full)===full;
 const neighbor=(pos,d)=>{
  let x=pos%n+dirs[d][0],y=Math.floor(pos/n)+dirs[d][1];
  return x<0||y<0||x>=n||y>=n?-1:x+n*y;
 };
 const across=(v,d)=>(v==='h'&&d%2===1)||(v==='v'&&d%2===0);
 function route(a,m,d){
  const origin=a,original=m,path=[];
  for(let j=0;j<=board.length;j++){
   let t=neighbor(a,d),jump=false;
   if(board[a]==='j'&&board[t]==='#'){
    t=neighbor(t,d);jump=true;
   }
   const v=board[t];
   if(t<0||v==='#'||(v==='g'&&!(m&KEY))||across(v,d)||across(board[a],d))break;
   if(v==='c')m|=1<<chicks.indexOf(t);
   if(v==='k')m|=KEY;
   a=t;
   path.push({p:a,m,d,jump});
   if(v==='p'){
    a=t===first?last:first;
    path.push({p:a,m,d,warp:true});break;
   }
   if(v==='f'||v==='n')break;
   if(v==='r')d=(d+1)%4;
   if(v==='l')d=(d+3)%4;
   if('0123'.includes(v))d=Number(v);
   if(j===board.length)return [];
  }
  return a===origin&&m===original?[]:path;
 }
 // Build once per island. Reverse BFS supplies an optimal move for every detour.
 const encode=(a,m)=>a*64+m,root=encode(start,0);
 const states=new Map([[root,{pos:start,bits:0,back:[],edges:[]}]]);
 const queue=[];
 for(const [id,s] of states){
  if(won(s.pos,s.bits)){s.dist=0;queue.push(id);continue}
  for(let d=0;d<4;d++){
   const path=route(s.pos,s.bits,d),end=path[path.length-1];
   if(!end)continue;
   const dest=encode(end.p,end.m);
   if(!states.has(dest))states.set(dest,{pos:end.p,bits:end.m,back:[],edges:[]});
   states.get(dest).back.push(id);
   s.edges.push({d,dest,path});
  }
 }
 for(const id of queue){
  const s=states.get(id);
  for(const prev of s.back){
   const a=states.get(prev);
   if(a.dist!==undefined)continue;
   a.dist=s.dist+1;queue.push(prev);
  }
 }
 function solve(a,m){
  let s=states.get(encode(a,m)),steps=[];
  while(s&&s.dist){
   const e=s.edges.find(e=>states.get(e.dest).dist===s.dist-1);
   steps.push(e.d);s=states.get(e.dest);
  }
  return steps;
 }
 return {board,n,start,goal,chicks,full,won,route,solve,states,root,safe:queue.length===states.size};
}
if(typeof module!=='undefined')module.exports={makePuzzle,KEY};
