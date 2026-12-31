'use strict';
const words=['rechts','unten','links','oben'];
const worlds=['Kleewiesen','Blütenhain','Schneewolken','Mondtore','Honigburg','Seerosensee','Wirbelwind','Pilzwald','Sternenpfad','Abendrot','Dschungel','Wolkenkrone'];
const lastLevel=levels.length-1,maxStars=levels.length*3;
const perWorld=16;
function worldOf(i){return Math.floor(i/perWorld)}
function worldStart(w){return w*perWorld}
function difficulty(i){
 const length=optimums[i];
 return length<=6?'Leicht':length<=9?'Mittel':length<=12?'Knifflig':length<=16?'Profi':length<=20?'Meister':'Legende';
}
const looks=['Kuschelfell','Blütenzauber','Blaue Kappe','Goldkrone'], price=[0,5,20,40];
function loadProfile(){
 const profile={version:3,stars:Array(levels.length).fill(0),sound:true,hat:0,grants:[]};
 let old;
 try {old=JSON.parse(localStorage.hp||'null')}catch(e){}
 if(!old||!Array.isArray(old.stars))return profile;
 if(old.version===3)return Object.assign(profile,old);
 // Old games numbered each group of eight consecutively. Re-map by puzzle identity.
 profile.sound=old.sound!==false;
 profile.hat=old.hat||0;
 const boundary=Math.min(old.stars.filter(Boolean).length,old.stars.length-1);
 for(let i=0;i<old.stars.length&&i<oldIndex.length;i++){
  const index=oldIndex[i];
  profile.stars[index]=old.stars[i]||0;
  if(i<=boundary)profile.grants.push(index);
 }
 if(old.run&&Number.isInteger(oldIndex[old.run.i])){
  profile.run=old.run;profile.run.i=oldIndex[old.run.i];
 }
 return profile;
}
let data=loadProfile();
function save(){try {localStorage.hp=JSON.stringify(data)}catch(e){}}
function stars(){return data.stars.reduce((a,b)=>a+b,0)}
function available(i){
 return i>=0&&i<levels.length&&!!(i===0||data.stars[i]||data.stars[i-1]||data.grants.includes(i));
}
function unlocked(){
 const i=data.stars.indexOf(0);
 return i<0?lastLevel:i;
}
function worldFinished(w){return data.stars.slice(worldStart(w),worldStart(w+1)).every(Boolean)}
function nextUnsolved(i){
 for(let j=1;j<=levels.length;j++){
  const candidate=(i+j)%levels.length;
  if(!data.stars[candidate]&&available(candidate))return candidate;
 }
 return -1;
}
let mode='home',level=next(),region=worldOf(level),costume=data.hat,travel=null,autotip=false,got=0,pressed=null,buttons=[],clock=0,entered=0,notice='',expiry=0,particles=[],ac,music,clip,ready=false,paused=false;
let route,solve,won,board,n,start,goal,chicks,full,par,historyMoves=[],p,mask;
function change(m){
 mode=m;entered=clock;pressed=null;buttons=[];notice='';particles=[];
}
function toast(txt,seconds=2.8){notice=txt;expiry=clock+seconds}
function playMusic(){
 if(!ac||!clip||music||!data.sound||paused)return;
 music=ac.createBufferSource();music.buffer=clip;music.loop=true;
 let gain=ac.createGain();gain.gain.value=.35;
 music.connect(gain);gain.connect(ac.destination);music.start();
}
function audioOn(){
 if(!data.sound)return;
 if(!ac)try{
  ac=new (window.AudioContext||window.webkitAudioContext)();
  fetch('freunde.mp3').then(r=>r.arrayBuffer()).then(buf=>ac.decodeAudioData(buf,v=>{clip=v;playMusic()})).catch(()=>{});
 }catch(e){return}
 ac.resume();playMusic();
}
function soundToggle(){
 data.sound=!data.sound;save();
 if(!data.sound){if(music)music.stop();music=null}
 else audioOn();
}
function fx(f=510,to=820,d=.1,delay=0,volume=.09){
 if(!ac||!data.sound)return;
 const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();
 o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(volume,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d+.02);
}
window.hold=()=>{paused=true;if(ac)ac.suspend();pressed=null};
function resume(){paused=false;if(ac&&data.sound){ac.resume();playMusic()}}
document.addEventListener('visibilitychange',()=>document.hidden?hold():resume());
window.addEventListener('focus',resume);
function configure(i){
 level=i;
 ({board,n,goal,start,chicks,full,solve,route,won}=makePuzzle(levels[i]));
 par=optimums[i];
}
function allChicks(){return (mask&full)===full}
function travelTime(){const step=travel.path[0];return step.warp?.38:step.jump?.34:interval}
function begin(i,restore=false){
 configure(i);region=worldOf(i);p=start;mask=0;historyMoves=[];travel=null;autotip=false;
 if(restore&&data.run&&data.run.i===i){p=data.run.p;mask=data.run.mask;historyMoves=data.run.moves.slice()}
 change('game');persist();
}
function persist(){data.run={i:level,p,mask,moves:historyMoves.slice()};save()}
function next(){
 if(data.run)return data.run.i;
 if(available(data.focus)&&!data.stars[data.focus])return data.focus;
 return unlocked();
}
function toMap(){region=worldOf(level);change('map')}
function win(){
 got=historyMoves.length<=par?3:historyMoves.length<=par+3?2:1;
 let before=stars();
 data.stars[level]=Math.max(got,data.stars[level]);
 data.focus=nextUnsolved(level);data.run=null;save();change('won');
 let hat=price.findIndex(v=>before<v&&stars()>=v);
 if(hat>0)toast('Neu für Hops: '+looks[hat]+'!',5);
 for(let i=0;i<78;i++)burst(Math.random()*400,Math.random()*180-60,1,true);
 fx(550,830,.22);fx(830,1540,.3,.16);fx(1250,1890,.4,.31);
}
function move(d){
 if(travel||mode!=='game')return;
 let path=route(p,mask,d);
 if(!path.length){fx(190,100);toast('Hier geht es nicht weiter.',1.25);return}
 historyMoves.push({p,mask});notice='';autotip=false;
 travel={path,t:0};fx(320,650,.17);
}
function undo(){
 if(travel||!historyMoves.length)return;
 let prev=historyMoves.pop();p=prev.p;mask=prev.mask;autotip=false;notice='';particles=[];persist();fx(610,280,.14)
}
function tip(){
 if(travel)return;
 let d=solve(p,mask)[0];
 if(d===undefined){begin(level);return}
 autotip=true;notice='';fx(800,1200,.16)
}
const interval=.163;
function update(dt){
 clock+=dt;
 if(expiry<clock)notice='';
 if(travel&&mode==='game'){
  travel.t+=dt;
  const duration=travelTime();
  if(travel.t>=duration){
   travel.t-=duration;let step=travel.path.shift();p=step.p;
   let [x,y]=where(p);
   if((mask^step.m)&KEY){
    mask=step.m;burst(x,y-15,16);fx(400,1650,.29);toast('Alle Tore sind offen!');
   }else if(step.warp){
    burst(x,y,16);fx(430,1640,.24);
   }else if(mask!==step.m){
    mask=step.m;burst(x,y-15,12);fx(950,2110,.13);fx(1230,1950,.12,.099);
   }else fx(235,130,.09,0,.048);
   if(!travel.path.length){
    travel=null;
    if(won(p,mask))win();
    else {persist();if(p===goal)toast('Es fehlen noch Küken!');else if(allChicks())toast('Alle da! Jetzt zum Nest.')}
   }
  }
 }
 for(const v of particles){v.x+=v.dx*dt;v.y+=v.dy*dt;v.dy+=dt*(v.party?121:280);v.life-=dt}
 particles=particles.filter(v=>v.life>0);
}
function burst(x,y,k,party=false){
 for(let i=0;i<k;i++)particles.push({x,y,dx:(Math.random()-.5)*(party?96:200),dy:party?Math.random()*104:-Math.random()*173,life:party?4:.48+Math.random()*.23,party,c:['#ff6270','#ffef59','#fff','#00e6af','#ffc233'][Math.floor(Math.random()*5)]})
}
window.backGame=function(){
 if(mode==='home')return false;
 if(travel)return true;
 if(mode==='won')toMap();
 else if(mode==='game')toMap();
 else if(mode==='worlds')change('map');
 else if(mode==='help')change('game');
 else change('home');
 return true;
};
function inputPos(e){return {x:(e.clientX-innerWidth*.5)/scale+200,y:(e.clientY-innerHeight*.5)/scale+H*.5}}
function findButton(x,y){return buttons.find(a=>Math.abs(a.x-x)<a.w/2&&Math.abs(a.y-y)<a.h/2)}
addEventListener('pointerdown',e=>{
 // A new touch replaces one whose release never arrived, e.g. behind a context menu.
 if(!ready||travel||!e.isPrimary||e.button)return;
 resume();audioOn();
 let {x,y}=inputPos(e);
 pressed={x,y,id:e.pointerId,btn:findButton(x,y)};
});
addEventListener('pointercancel',e=>{if(pressed&&e.pointerId===pressed.id)pressed=null});
addEventListener('pointerup',e=>{
 if(!pressed||e.pointerId!==pressed.id)return;
 // Browsers allow sound only once a touch is released.
 audioOn();
 let {x,y}=inputPos(e),dx=x-pressed.x,dy=y-pressed.y,b=pressed.btn;pressed=null;
 if(travel)return;
 if(b){
  if(Math.abs(x-b.x)<b.w/2+5&&Math.abs(y-b.y)<b.h/2+5){fx();b.action()}
  return
 }
 if(mode!=='game')return;
 if(Math.hypot(dx,dy)<16){
  let [u,v]=where(p);dx=x-u;dy=(y-v)/.788;
  if(Math.hypot(dx,dy)<sz*.39||Math.abs(y-boardY)>sz*n*.43+17)return;
 }
 move(Math.abs(dx)>Math.abs(dy)?(dx>0?0:2):(dy>0?1:3));
});
addEventListener('keydown',e=>{
 if(!ready||e.repeat)return;
 let dir=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(e.key);
 if(dir>=0){audioOn();move(dir)}
 if(e.key==='Escape')backGame();
});
