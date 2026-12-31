'use strict';
const fs=require('fs'),assert=require('assert').strict;
const {makePuzzle,KEY}=require('./rules');
const read=f=>JSON.parse(fs.readFileSync(__dirname+'/'+f,'utf8').split('=')[1].split(';')[0]);
const levels=read('../../public/hops-und-pieps/levels.js');
const values=fs.readFileSync(__dirname+'/../../public/hops-und-pieps/levels.js','utf8').split(';');
const optimums=JSON.parse(values[1].split('=')[1]),oldIndex=JSON.parse(values[2].split('=')[1]);
assert.equal(levels.length,192);
assert.equal(optimums.length,192);assert.equal(oldIndex.length,96);
const originals=oldIndex.map(i=>levels[i]);
assert.deepEqual(originals,read('v2.js'));assert.deepEqual(originals.slice(0,24),read('original.js'));
for(let i=0;i<96;i++){
 assert.equal(Math.floor(oldIndex[i]/16),Math.floor(i/8));
 assert(oldIndex[i]%16<8);
}
const newRoutes=new Set();
assert.equal(new Set(levels).size,levels.length);
let total=0,moves=0,steps=0,mechanics={},loops=[],difficulty={};
for(const [i,b] of levels.entries()){
 const count=v=>b.split(v).length-1;
 assert(!/[^nbc0-3.pvhkrgljf#]/.test(b));
 assert(Number.isInteger(Math.sqrt(b.length)));
 assert.equal(count('n'),1);assert.equal(count('b'),1);
 assert([0,2].includes(count('p')));
 assert.equal(count('k'),count('g')?1:0);
 assert(count('c')>=2&&count('c')<=4);
 const p=makePuzzle(b);
 assert(p.safe,'Sackgasse Insel '+(i+1));
 const opt=p.solve(p.start,0);
 assert(opt.length>0);assert.equal(opt.length,optimums[i]);
 if(i%16!==0)assert(opt.length>=optimums[i-1]);
 if(i%16>=8){
  assert.equal(opt.length,optimums[i-1]+1);
  assert(!newRoutes.has(opt.join('')));newRoutes.add(opt.join(''));
 }
 const d=opt.length<=6?'Leicht':opt.length<=9?'Mittel':opt.length<=12?'Knifflig':opt.length<=16?'Profi':opt.length<=20?'Meister':'Legende';
 if(i%16>=8)difficulty[d]=(difficulty[d]||0)+1;
 steps+=opt.length;
 for(const state of p.states.values()){
  total++;
  let {pos,bits}=state;
  assert.equal(p.won(pos,bits),state.dist===0);
  const sol=p.solve(pos,bits);
  assert.equal(sol.length,state.dist);
  for(const e of state.edges){
   moves++;
   const track=new Set([pos]);let index=pos;
   for(const t of e.path){
    if(track.has(t.p))loops.push(i+1);
    track.add(t.p);
    if(t.warp)assert(b[index]==='p'&&b[t.p]==='p');
    if(t.jump)assert(b[index]==='j'&&b[(t.p+index)/2]==='#');
    if(b[t.p]==='g')assert(t.m&KEY);
    if('vh'.includes(b[t.p]))assert.equal(t.d%2,b[t.p]==='v'?1:0);
    index=t.p;
   }
   assert(p.states.get(e.dest).dist>=state.dist-1);
  }
  for(const d of sol){
   const path=p.route(pos,bits,d),end=path[path.length-1];
   assert(end);pos=end.p;bits=end.m;
  }
  assert(p.won(pos,bits));
 }
 for(const v of ['p','k','g','v','h','r','l','j'])if(b.includes(v))mechanics[v]=(mechanics[v]||0)+1;
}
assert.equal(newRoutes.size,96);
console.log({total,moves,steps,mechanics,difficulty,repeatedSquares:[...new Set(loops)]});
