page.wait_for_function('ready')
def wait(n=100):page.wait_for_timeout(n)
def press(x,y):page.touchscreen.tap(x,y);wait(140)
def check(test):
 assert page.evaluate(test),test
# Simulate a v1 storage profile with saved turn, sound and outfit.
page.evaluate("""()=>{localStorage.hp=JSON.stringify({stars:Array(24).fill(3),hat:2,sound:false,run:{i:0,p:24,mask:2,moves:[{p:20,mask:0}]}})}""")
page.reload()
page.wait_for_function('ready')
wait(220)
check('data.stars.length===192 && stars()===72 && !data.sound && data.hat===2 && unlocked()===8 && next()===0')
press(200,640)
check('level===0 && mode==="game" && p===24 && mask===2 && historyMoves.length===1')
press(88,750)
check('p===20 && mask===0')
# Each old board (including the two pairs with reordered difficulty) must retain its score and position.
print(page.evaluate("""()=>{
 for(let i=0;i<96;i++){
  const pz=makePuzzle(levels[oldIndex[i]]);
  const dest=pz.route(pz.start,0,pz.solve(pz.start,0)[0]).pop();
  localStorage.hp=JSON.stringify({stars:Array.from({length:96},(_,a)=>a<i?1+a%3:0),hat:1,sound:false,run:{i,p:dest.p,mask:dest.m,moves:[{p:pz.start,mask:0}]}});
  data=loadProfile();if(!available(oldIndex[i])||next()!==oldIndex[i])throw Error('migration '+i);
  begin(next(),true);
  if(p!==dest.p||mask!==dest.m||historyMoves.length!==1||level!==oldIndex[i])throw Error('resume '+i);
  undo();if(p!==pz.start||mask!==0)throw Error('undo '+i);
  for(let k=0;k<96;k++){
   if(data.stars[oldIndex[k]]!==(k<i?1+k%3:0))throw Error('stars '+i);
   if(k<=i&&!available(oldIndex[k]))throw Error('grants '+i);
  }
  save();data=loadProfile();
  if(next()!==oldIndex[i])throw Error('duplicate migration');
 }
 localStorage.hp=JSON.stringify({stars:Array(96).fill(3),hat:3,sound:false});
 return 'Migration of all 96 old levels OK';
}"""))
page.reload();page.wait_for_function("ready");wait(200)
press(200,640)
check('level===8 && mode==="game" && stars()===288 && data.hat===3')
press(42,45)
press(200,45)
check('mode==="worlds"')
press(295,263)
check('mode==="map" && region===3')
press(154,561)
check('mode==="map" && !!notice')
press(62,561)
check('mode==="game" && level===56')
press(42,45)
press(45,268)
check('region===2')
press(200,45)
press(295,700)
check('region===11')
press(62,561)
check('level===184 && mode==="game"')
print('Migration and chapter selection OK')
print(page.evaluate("""()=>{
let nsteps=0,all=[],events={warp:0,jump:0,key:0},checks=0;
function ensure(v,info){if(!v)throw Error('Insel '+(level+1)+' '+info)}
function act(d,testMotion){
 let [x,y]=dirs[d],e=(type,u,v)=>window.dispatchEvent(new PointerEvent(type,{isPrimary:true,pointerType:'touch',pointerId:6,clientX:u,clientY:v}));
 e('pointerdown',200,410);e('pointerup',200+x*90,410+y*90);
 ensure(!!travel,'Keine Bewegung');
 while(travel){
  let a=travel.path[0];
  if(a.warp)events.warp++;
  if(a.jump)events.jump++;
  if(a.m!==mask && (a.m^mask)&KEY)events.key++;
  let rem=travelTime()-travel.t;
  if(testMotion&&(a.warp||a.jump)){update(rem*.49);draw();rem=travelTime()-travel.t;}
  update(rem+.0001)
 }
}
localStorage.clear();data=loadProfile();data.sound=false;
for(let i=0;i<levels.length;i++){
 ensure(available(i)&&!available(i+1),'Insel gesperrt');begin(i);update(.56);draw();let opt=solve(p,mask);
 ensure(opt.length>0,'unlösbar');all.push(opt.length);
 tip();ensure(autotip,'Tipp');draw();
 act(opt[0],false);undo();ensure(!mask&&p===start&&historyMoves.length===0,'Zurück');
 for(let d of opt){
  const before={p,mask},path=route(p,mask,d);
  if(path.some(a=>a.warp||a.jump||(a.m^mask)&KEY)&&path[path.length-1].p!==goal){
   act(d,true);
   const arrived={p,mask};
   begin(i,true);ensure(p===arrived.p&&mask===arrived.mask,'Laden');
   undo();ensure(p===before.p&&mask===before.mask,'Sonderzug zurück');checks++;
  }
  act(d,false);nsteps++
 }
 ensure(mode==='won'&&got===3,'Sterne');
 ensure(i===lastLevel||unlocked()===i+1&&data.focus===i+1,'Freischaltung');
 ensure(i%16!==15||worldFinished(region),'Welt unvollständig');
 update(.6);draw();
}
ensure(stars()===576&&data.focus===-1,'Gesamtpunktzahl');
return [all.length,nsteps,stars(),events,checks]
}"""))
wait(600)
page.screenshot(path='work/hops-und-pieps/last.png')
press(200,635)
check("mode==='map' && region===11")
page.reload();page.wait_for_function("ready")
check("stars()===576 && unlocked()===191")
print('All levels and reload OK')
