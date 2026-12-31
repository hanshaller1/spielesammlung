'use strict';
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false}),imgs={};
const {sin,cos,PI,min,max,abs}=Math,ink='#194665',paper='#fffbe6',teal='#087d8d';
let H,scale,dpr,sz,boardY,sky,stage;
function resize(){
 dpr=min(2.6,devicePixelRatio||1);scale=min(innerWidth/400,innerHeight/646);
 H=min(916,innerHeight/scale);
 canvas.width=Math.round(innerWidth*dpr);canvas.height=Math.round(innerHeight*dpr);
 sky=null;
}
resize();addEventListener('resize',resize);
function trans(x,y,rot=0,s=1){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(s,s)}
function pop(){ctx.restore()}
function paint(c,stroke,w=1){
 if(c){ctx.fillStyle=c;ctx.fill()}
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}
}
function rect(x,y,w,h,r,c,line,t){
 r=min(h/2,w/2,r);x-=w/2;y-=h/2;
 ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();paint(c,line,t)
}
function grad(y,z,...colors){let g=ctx.createLinearGradient(0,y,0,z);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function oval(x,y,a,b,c,r=0,line,w){ctx.beginPath();ctx.ellipse(x,y,a,b,r,0,PI*2);paint(c,line,w)}
function line(pts,col,w,fill){
 ctx.beginPath();for(let [x,y] of pts)ctx.lineTo(x,y);if(fill)ctx.closePath();paint(fill,col,w)
}
function label(txt,x,y,size,c=ink,w=700,f='Soft',out='',edge=0){
 ctx.fillStyle=c;ctx.font=w+' '+size+'px '+f;ctx.textAlign='center';ctx.textBaseline='middle';
 if(out){ctx.lineWidth=edge;ctx.strokeStyle=out;ctx.strokeText(txt,x,y)}
 ctx.fillText(txt,x,y)
}
function art(key,x,y,w,h=w){ctx.drawImage(imgs[key],x-w/2,y-h/2,w,h)}
function shadow(x,y,w,h){
 trans(x,y);ctx.scale(w,h);
 const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#2d21367a');g.addColorStop(.58,'#2c293240');g.addColorStop(1,'#15322f00');oval(0,0,1,1,g);pop()
}
function glitter(x,y,s,c='#fff'){
 trans(x,y,0,s);ctx.beginPath();ctx.moveTo(0,-1.34);for(let i=0;i<4;i++){ctx.quadraticCurveTo(.12,-.14,i%2===0?1:1.34,0);ctx.rotate(PI/2)}paint(c);pop()
}
function star(x,y,r,on=true,rot=0){
 trans(x,y,rot,r/12);
 let pts=Array.from({length:10},(_,i)=>[sin(i*.2*PI)*(i%2?7:12),-cos(i*.2*PI)*(i%2?7:12)]);
 line(pts,on?'#d67922':'#80a8b7',4,on?'#efa817':'#bad7d9');ctx.translate(0,-1);
 line(pts,on?'#ffbf1e':'#c3dadd',2,on?grad(-10,9,'#fffa8a','#ffb10b'):'#d4e6e5');
 if(on)oval(-3,-4,1.3,2.4,'#ffffcb',.49);pop()
}
function cloud(x,y,w,alpha){
 trans(x,y,0,w/170);ctx.globalAlpha*=alpha;
 let a=grad(-36,32,'#fff','#fffdf7','#c5f0ff');
 for(let [x,y,r] of [[-57,7,23],[-36,-5,32],[5,-15,39],[39,-1,27],[63,6,22],[5,11,45]])oval(x,y,r,r*(r===45?.48:.89),a);
 pop()
}
function backdrop(world=0){
 let y=H/2;
 if(!sky||stage!==world){
  stage=world;let wall=skyColors[world];
  sky=grad(-35,H*.94,...wall)
 }
 ctx.fillStyle=sky;ctx.fillRect(-1200,-500,2800,H+1000);
 trans(155,y-.1*H,clock*.014);for(let i=0;i<17;i++){ctx.rotate(2*PI/17);line([[0,0],[-60,-780],[67,-780]],null,0,'#fff2')}pop();
 for(let i=0;i<7;i++)cloud((i%2)*410+22*sin(clock*.18+4*i),H*(.121+i*.118),148+i*18,.73);
 for(let i=-5;i<10;i++){
  let h=(sin(i*13.8)*.055+.16)*H,x=i*64;
  oval(x,H*.89,79,h*1.52,['#89dddc','#ffb5ab','#93c2ef'][flora[world]]);
 }
 for(let i=-4;i<10;i++){
  let x=i*69-12,y=H*(.86+.038*sin(i*8.6));
  oval(x,y+124,100,152,['#59c9ce','#f994a5','#71a8df'][flora[world]]);
 }
 for(let j=0;j<2;j++){
  let x=j===0?8:399,z=H*(j===0?.72:.228)+sin(clock*.9+5*j)*4;
  trans(x,z,0,j?.83:1);
  ctx.globalAlpha=.51;art('isle',0,0,113);art('tree'+flora[world],12,-31,63);
  pop();
 }
 for(let i=-3;i<8;i++)cloud(i*107+sin(i+clock*.16)*10,H*(.974+sin(i*2.52)*.048),221,.96);
 for(let j=0;j<3;j++){
  let t=clock*1.75+j*1.3, x=42+((clock*9+j*44)%330),h=H*.235+sin(t)*5+13*j;
  trans(x,h,0,.7+j*.1);
  let dy=-5+sin(4*t)*4;
  line([[-9,dy],[-3,-2],[0,2],[4,-2],[10,dy-1]],'#f7ffffc7',2.2);pop()
 }
 if(world===3||world===8||world===11){
  for(let i=0;i<20;i++)glitter((i*73+13)%396,H*.43*((i*61)%103)/103,1.9+1.6*sin(i+clock*2));
 }
 for(let i=0;i<32;i++){
  let x=(i*163.21+sin(clock*.66+i)*11)%411,y=H-((clock*(9+i%9)+i*213.1)%(H+20));
  if(i%3===0)glitter(x,y,3.8+2*sin(clock*2+i),'#fff9');
  else oval(x,y,i%2+1.5,i%2+1.5,'#ffffffe0')
 }
}
function icon(name,x,y,s,c){
 trans(x,y,0,s/24);
 const stroke=(pts,w=3)=>line(pts,c,w),fill=(pts)=>line(pts,c,1.3,c);
 if(name==='play')line([[-6,-9],[9,0],[-6,9]],c,5,c);
 if(name==='right'||name==='left'){
  if(name==='left')ctx.scale(-1,1);
  stroke([[-4,-8],[4,0],[-4,8]],5)
 }
 if(name==='house'){
  stroke([[-11,-1],[0,-10],[11,-1]],3.5);
  fill([[-8,-1],[0,-7],[8,-1],[8,9],[3,9],[3,2],[-3,2],[-3,9],[-8,9]])
 }
 if(name==='map'){
  for(let i=-1;i<=1;i++)fill([[i*8-2.5,-8+i*i*2],[i*8+2.5,-6-i*i*3],[i*8+2.5,8-i*i*3],[i*8-2.5,6+i*i*2]])
 }
 if(name==='cap'){
  oval(-2,-2,9,7,c);rect(2,5,21,4,2,c);oval(-3,-10,2,1.5,c)
 }
 if(name==='undo'){stroke([[-3,-10],[-10,-4],[-3,2]],3.8);stroke([[-8,-4],[3,-4]],4);ctx.beginPath();ctx.arc(3,3,7,-PI/2,PI/2);paint(null,c,4);stroke([[3,10],[-4,10]],4)}
 if(name==='retry'){ctx.beginPath();ctx.arc(0,0,9,-1.74,3.6);paint(null,c,3.6);fill([[1,-13],[-6,-9],[1,-4]])}
 if(name==='hint'){oval(0,-3,8.5,8.5,c);rect(0,5,9,5,2,c);rect(0,10,7,2.7,1,c)}
 if(name==='sound'){
  fill([[-10,-4],[-6,-4],[0,-9],[0,9],[-6,4],[-10,4]]);
  if(data.sound)for(let r of [6,11]){ctx.beginPath();ctx.arc(-1,0,r,-.77,.77);paint(null,c,2.6)}
  else{stroke([[5,-3],[11,3]]);stroke([[5,3],[11,-3]])}
 }
 if(name==='lock'){rect(0,4,17,13,3,c);rect(0,-3,11,14,6,null,c,3)}
 if(name==='close'){stroke([[-7,-7],[7,7]],4);stroke([[7,-7],[-7,7]],4)}
 pop()
}
function hit(x,y,w,h,action){if(action)buttons.push({x,y,w,h,action})}
function button(x,y,w,h,txt,sym,act,type=0,size=20){
 const down=pressed&&pressed.btn&&pressed.btn.x===x&&pressed.btn.y===y;
 hit(x,y,w+4,h+6,act);trans(x,y+(down?4:0));
 let [top,low,edge,fg]=[['#fff','#fff6da','#deb986',ink],['#ffe74e','#ffa114','#cf6012','#793201'],['#38e3ac','#00b190','#00827e','#fff'],['#cbdef1','#b2ccde','#8facbf','#648198']][type];
 let r=h/2;
 rect(0,6,w+5,h+5,r+4,'#23437731');
 rect(0,down?1:5,w,h,r,edge,'#fffdf3',4);
 rect(0,0,w,h,r,grad(-h*.46,h*.36,top,low),'#fffef2',3.3);
 if(type===1||type===2){rect(0,-h*.244,w*.83,h*.258,r,'#ffffff25');oval(-w*.39,-h*.26,5,2.4,'#fff9',-.54)}
 if(sym)icon(sym,txt?-w*.5+h*.53:0,0,txt?size*.97:h*.53,fg);
 if(txt)label(txt,sym?h*.254:0,0,size,fg,650);
 pop()
}
function plaque(x,y,w,h,r=24){
 rect(x,y+6,w+4,h+5,r+2,'#17436f2e');
 rect(x,y+4,w,h,r,'#dbaf7e','#fff',3.5);
 rect(x,y,w,h,r,grad(y-h/2,y+h/2,'#fffff8','#fff3ce'),'#fff',3.5)
}
function heading(t,x,y,size=37){
 label(t,x,y+3,size,'#22638e',700,'Soft','#22638e',8);
 label(t,x,y,size,'#fffefa',700,'Soft','#24709a',6)
}
function logo(y,k){
 trans(200,y,-.066,k);
 const words=[['HOPS',-31,88],['PIEPS',39,84]];
 for(let pass=0;pass<5;pass++){
  for(let [word,yy,sz] of words){
   ctx.font='700 '+sz+'px Soft';let width=ctx.measureText(word).width;
   let dx=word==='PIEPS'?17:0;
   let col=word==='HOPS'?grad(yy-34,yy+23,'#fff8a0','#ffde31','#ff9f11'):grad(yy-20,yy+30,'#fffffc','#fffae0');
   let [offset,stroke,edge,color]=[[8,'#156e94',27,'#156e94'],[4,'#fffaf1',25,'#fffaf1'],[6,'#77331e',17,'#77331e'],[0,'#a84416',14,'#a84416'],[0,'',0,col]][pass];
   label(word,dx,yy+offset,sz,color,700,'Soft',stroke,edge)
  }
 }
 trans(-117,25,-.16);oval(0,4,29,30,'#a7273c',0,'#fff8dc',5);oval(0,0,29,29,grad(-30,20,'#ff8282','#fb3859'));label('&',0,1,43,'#fffceb');pop();
 glitter(-132,-54,9,'#fffbd1');glitter(137,-11,11,'#fffeaa');glitter(149,-28,4);
 pop()
}
function home(){
 let k=min(1,(H-55)/739),y=H*.553;
 button(43,46,46,46,'','sound',soundToggle);
 plaque(335,46,92,36,19);star(310,46,13);label(stars(),350,46,21);
 let float=sin(clock*1.7)*4;
 trans(200,y+float,0,k);
 art('isle',0,16,413);
 let hop=max(0,sin(clock*2.5))**6,bob=sin(4*clock);
 hit(200,y-94*k,247*k,167*k,()=>{
  burst(207,y-84*k,18);fx(830,1770,.17);fx(1040,1700,.12,.17);
 });
 shadow(-41,-6,77,18);shadow(67,3,47,14);
 art('hero'+(data.hat||''),-43,-113-hop*14-bob*2,253-bob*3,253+bob*4);
 trans(68,-45-12*max(0,sin(clock*2.5-1.29))**4,bob*.072);
 art('buddy',0,0,128,127+sin(clock*5)*3);pop();
 for(let j=0;j<6;j++)glitter((j%2?1:-1)*(110+23*(j%3)), -90-26*j,4+sin(clock*4+j)*3);
 pop();
 logo(y-305*k,k*.963);
 button(200,y+179*k,234,64,(data.run||stars()>0)?'Weiter':'Spielen','play',()=>begin(next(),true),1,32);
 button(117,y+179*k+81,145,48,'Inseln','map',()=>{level=next();toMap()},0,21);
 button(282,y+179*k+81,145,48,'Outfits','cap',()=>{costume=data.hat;change('dress')},0,21);
}
function where(a){return [200+(a%n-(n-1)/2)*sz,boardY+(Math.floor(a/n)-(n-1)/2)*sz*.777]}
function arrow(x,y,d,s,color='#00a88b'){
 trans(x,y,d*PI/2,s);
 let pts=[[-8,-4],[-1,-4],[-1,-9],[9,0],[-1,9],[-1,4],[-8,4]];
 line(pts,'#1b5682',6,'white');line(pts,'white',4,'white');line(pts,color,1,color);
 pop()
}
function flower(x,y,k){
 for(let j=0;j<5;j++)oval(x+cos(j*1.257)*k*.54,y+sin(j*1.257)*k*.4,k*.42,k*.35,'#fffdeb');
 oval(x,y,k*.36,k*.29,'#ffb61d')
}
function field(){
 sz=min(363,(H-301)*1.005)/n;
 boardY=H*.498-7;
 const intro=max(0,1-(clock-entered)/.43);
 trans(200,boardY+intro*intro*70,0,1-intro*.28);ctx.translate(-200,-boardY);
 const btm=boardY+sz*(.39*n+.33);
 shadow(200,btm+21,182,21);
 for(let a=0;a<board.length;a++){
  let [x,y]=where(a),i=a%n,j=Math.floor(a/n);
  art('t'+(region*2+(i+j)%2),x,y+.185*sz,sz*1.358);
  if(board[a]==='.'){
   if((a*3+level)%7<2)flower(x+sz*.278,y+sz*.165,sz*.072);
   for(let b=0;b<3;b++){
    oval(x-sz*.26+b*sz*.053,y-sz*.192+sin(b*5+a)*sz*.025,.019*sz,.044*sz,['#49a12377','#c2543561','#339ecc55'][flora[region]],.61*(b-1))
   }
  }
 }
 for(let a=n*(n-1);a<board.length;a++){
  let [x,y]=where(a);
  if(a%3===0)for(let k=0;k<4;k++){
   oval(x+sz*(.18+.056*k),y+sz*(.49+k*.06),sz*.08,sz*.049,k%2?'#59b825':'#339d3b',k%2?-.25:1);
  }
 }
 let suggested=(!travel&&(autotip||level===0))?solve(p,mask)[0]:-1;
 if(suggested>=0){
  let path=route(p,mask,suggested);
  let [x,y]=where(p);
  for(let f of path){
   let [u,v]=where(f.p);
   if(f.warp){
    for(let i=1;i<13;i++)oval(x+(u-x)*i/13,y+(v-y)*i/13,3,3,'#eadeff',0,'#8051cb',1);
   }else{
    line([[x,y],[u,v]],'#fff9',12);line([[x,y],[u,v]],'#ff942c',6);
   }
   x=u;y=v;
  }
  oval(x,y,sz*.39,sz*.299,'#fff6',0,'#ff7b13',3)
 }
 for(let a=0;a<board.length;a++){
  let [x,y]=where(a),v=board[a],k=sz;
  if('pghvrlj'.includes(v)||(v==='k'&&!(mask&KEY)))feature(v,x,y,k,!!(mask&KEY));
  if('0123'.includes(v)){
   oval(x,y,.41*k,.317*k,'#307beb',0,'#b4ffff',3);
   arrow(x,y,Number(v),k/42,'#2283ef');
  }
  if(v==='f'||v==='n'||v==='#'||(v==='c'&&!(mask&(1<<chicks.indexOf(a)))))shadow(x+3,y+sz*.11,k*.55,k*.315);
  if(v==='f')art('pad',x,y-k*.03,k*1.1);
  if(v==='n')art('nest',x,y-k*.12,k*1.45);
  if(v==='#')art('rock'+flora[region],x,y-.15*k,1.27*k);
  if(v==='c'&&!(mask&(1<<chicks.indexOf(a)))){
   let t=clock*3.4+a*7.7;
   trans(x,y-k*(.16+.064*max(0,sin(t))**4),sin(t)*.083);
   art('peep',0,0,k*1.07,k*(1.07+.02*cos(t*2)));pop();
   glitter(x+k*.31,y-k*.42,3+2*sin(t*1.8));
  }
 }
 let [x,y]=where(p),jump=0,zoom=1;
 if(travel){
  const step=travel.path[0],alpha=travel.t/travelTime();
  const [u,v]=where(step.p);
  if(step.warp){
   zoom=abs(cos(PI*alpha));
   if(alpha>.5){x=u;y=v}
   glitter(x,y-11,14*(1-zoom));
  }else{
   jump=sin(PI*alpha)*(step.jump?3:1);
   x+=(u-x)*alpha;y+=(v-y)*alpha;
  }
 }
 shadow(x,y+sz*.068,sz*.53,sz*.28);
 let s=sz*1.45*zoom,bob=sin(clock*3);
 art('bun'+data.hat,x,y-sz*(.343*zoom+.27*jump+.011*bob),s*(1-bob*.012),s*(1+bob*.012));
 if(!travel)for(let d=0;d<4;d++){
  if(!route(p,mask,d).length)continue;
  const match=suggested===d,f=.524+(match?.041*sin(6*clock):0);
  if(suggested!==-1&&!match)continue;
  let u=x+sz*dirs[d][0]*f,v=y+sz*dirs[d][1]*f*.82;
  if(d===3)v-=sz*.21;
  arrow(u,v,d,(match?1.31:1.04)*sz/69,match?'#ff8b00':'#108ed2')
 }
 pop()
}
function game(){
 button(42,45,46,46,'','map',toMap);
 heading('Insel '+(level+1),200,32,29);
 label(difficulty(level),200,66,15,ink,700,'Text','#fff',4);
 button(358,45,46,46,'?','',()=>change('help'),0,29);
 plaque(200,110,332,47);
 art('peep',63,108,41);
 label((mask&full).toString(2).split('1').length-1+' / '+chicks.length,111,110,21);
 rect(153,110,2,27,1,'#ecdaba');
 label('Züge',194,110,17,teal,650,'Text');
 label(historyMoves.length,234,110,21);
 rect(265,110,2,27,1,'#ecdaba');
 star(283,115,6.6);star(295,104,8.5);star(307,115,6.6);label(par,338,110,21);
 field();
 let top=H-145;
 if(H>752&&level<3){
  let info=['Hol die Küken und hüpf ins Nest!','Hops hüpft immer geradeaus.','Ein Tipp zeigt dir den Weg.'][level];
  label(info,200,182,18,ink,650,'Text','#ffffffb0',4)
 }
 let d=(autotip||!level)&&!travel?solve(p,mask)[0]:-1;
 let txt=notice||(d>=0?'Wische nach '+words[d]+'!':allChicks()?'Bring alle zum Nest!':lesson());
 if(travel)txt='Hopp, hopp!';
 rect(200,top,342,42,21,'#105082b5');
 label(txt,200,top,txt.length>31?16:18,'#fff',600,'Text');
 const cy=H-79;
 button(88,cy,57,57,'','undo',historyMoves.length?undo:null,historyMoves.length?0:3);
 button(200,cy,57,57,'','retry',()=>begin(level));
 button(312,cy,57,57,'','hint',tip,1);
 for(let [i,t] of ['Zurück','Neustart','Tipp'].entries())label(t,88+112*i,H-28,16,ink,700,'Text','#ffffffdf',4)
}
function mapView(){
 button(42,46,46,46,'','house',()=>change('home'));
 button(200,45,190,43,'Alle Welten','map',()=>change('worlds'),0,20);
 button(358,46,46,46,'','sound',soundToggle);
 let k=min(1,(H-165)/610);
 trans(200,H*.5,0,k);art('isle',0,-209,223);art('tree'+flora[region],0,-253,129);
 if(region>=3)feature(landscapeSigns[region],54,-216,61);
 pop();
 let top=H*.5-147*k;
 plaque(200,top,244,56);label(worlds[region],200,top-9,23);
 label('Welt '+(region+1)+' von '+worlds.length,200,top+13,14,teal,650,'Text');
 function flip(d){region=(region+d+worlds.length)%worlds.length;notice=''}
 button(45,top,45,45,'','left',()=>flip(-1));
 button(355,top,45,45,'','right',()=>flip(1));
 const focus=next();
 const base=worldStart(region);
 for(let j=0;j<perWorld;j++){
  const i=base+j,x=62+(j%4)*92,y=top+k*(85+86*Math.floor(j/4)+(j>=8?36:0));
  const active=available(i),done=!!data.stars[i],highlight=i===focus;
  button(x,y,77,64*k,'','',()=>{
   if(active){begin(i,true);return}
   let needed=i-1;
   while(needed>0&&!available(needed))needed--;
   toast('Schaffe erst Insel '+(needed+1)+'.');
  },active?(done?0:highlight?1:2):3);
  label(i+1,x,y-(active?9:0)*k,22,active?(!done&&!highlight?'#fff':ink):'#516f86');
  if(!active)icon('lock',x+26,y,13,'#6d8fa7');
  else if(done){
   for(let j=-1;j<=1;j++)star(x+17*j,y+13*k,7.3,data.stars[i]>j+1);
  }else label(optimums[i]+' Züge',x,y+12*k,13,highlight?'#793201':'#fff',700,'Text');
 }
 const mid=top+232*k;
 rect(200,mid,181,26,13,'#193d70bb');
 label('Neue Inseln',200,mid,16,'#fff',650);
 glitter(132,mid,4,'#ffe584');glitter(268,mid,4,'#ffe584');
 if(notice){rect(200,H-46,301,43,21,ink);label(notice,200,H-46,18,'white')}
 else{star(149,H-45,13);label(stars()+' / '+maxStars,217,H-45,20,ink,700,'Soft','white',5)}
}
function dress(){
 const m=H*.48;
 button(42,46,46,46,'','house',()=>change('home'));
 heading('Outfits',200,45,34);star(328,46,12);label(stars(),362,45,21,ink,700,'Soft','#fff',4);
 let k=min(1,H/770);
 art('isle',200,m+101*k,373*k);
 shadow(200,m+82*k,86,20);
 art('hero'+(costume||''),200,m-47*k+sin(clock*3)*4,302*k);
 button(44,m,48,48,'','left',()=>costume=(costume+3)%4);
 button(356,m,48,48,'','right',()=>costume=(costume+1)%4);
 heading(looks[costume],200,m+225*k,31);
 let open=stars()>=price[costume];
 button(200,m+302*k,254,58,open?(costume===data.hat?'Angezogen':'Anziehen'):'Ab '+price[costume]+' Sternen',open?'':'lock',()=>{if(open){data.hat=costume;save();change('home')}else toMap()},open?2:0,23)
}
function victory(){
 const m=H*.5,dt=clock-entered,k=min(1,H/805);
 trans(200,m,0,k);
 art('isle',0,-62,388);
 shadow(0,-95,135,19);art('hero'+(data.hat||''),0,-180-sin(clock*4)*6,227);
 for(let i=0;i<chicks.length;i++){
  const x=[-77,77,-119,119][i];
  trans(x,i<2?-119:-82,-.09*cos(clock*5+i));ctx.scale(x<0?-1:1,1);
  art('buddy',0,-max(0,sin(clock*4+i))*12,97);pop()
 }
 pop();plaque(200,m+128*k,347,306*k,35);
 for(let j=-1;j<=1;j++){
  let t=min(1,max(.02,(dt-.13*(j+1))/.27));
  star(200+j*74,m+(-11+15*abs(j))*k,(j?29:39)*k*t,j+1<got,j*.19)
 }
 const finished=data.focus===-1,chapterEnd=worldFinished(region)&&level%perWorld===perWorld-1;
 label(finished?'Alle Inseln geschafft!':chapterEnd?worlds[region]+' geschafft!':'Alle im Nest!',200,m+65*k,finished||chapterEnd?26:30);
 label(historyMoves.length+' Züge   ·   Ziel für 3 Sterne: '+par,200,m+103*k,17,ink,600,'Text');
 label(notice||(finished?'Deine Sterne: '+stars()+' von '+maxStars:['','Gut gemacht!','Fast der kürzeste Weg!','Kürzer geht’s nicht!'][got]),200,m+143*k,18,teal);
 if(dt>.38){
  button(200,m+217*k,157,54,finished?'Inseln':'Weiter','',()=>finished?toMap():begin(data.focus),2,23);
  button(76,m+217*k,50,50,'','retry',()=>begin(level));
  button(324,m+217*k,50,50,'',finished?'house':'map',finished?()=>change('home'):toMap)
 }
}
function draw(){
 buttons=[];
 ctx.setTransform(scale*dpr,0,0,scale*dpr,(innerWidth/2-scale*200)*dpr,(innerHeight/2-scale*H/2)*dpr);
 ctx.lineCap=ctx.lineJoin='round';
 backdrop(['home','dress'].includes(mode)?0:region);

 ;({home,game,map:mapView,worlds:worldSelect,help:helpView,won:victory,dress})[mode]();
 for(let v of particles){
  trans(v.x,v.y,v.life*7);
  if(v.party)rect(0,0,7,10*sin(v.life*6)+12,2,v.c);
  else glitter(0,0,min(7,v.life*20),v.c);
  pop()
 }
}
let last=0;
function tick(now){
 // Cap at 60 to 90 frames without halving the rate of 75 and 90 Hz screens.
 if(now-last<10){requestAnimationFrame(tick);return}
 let dt=min(.064,(now-last)/1000);last=now;
 if(!paused){update(dt);draw()}
 requestAnimationFrame(tick)
}
function splash(txt){
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#4cc7ff';ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.translate(canvas.width/2,canvas.height/2);ctx.scale(scale*dpr,scale*dpr);ctx.lineJoin='round';
 label('Hops & Pieps',0,-16,32,'#fff',700,'sans-serif',ink,6);label(txt,0,32,19,ink,600,'sans-serif');
}
splash('Gleich geht’s los …');
const keys=['gate','shroom',...Array.from({length:18},(_,i)=>'t'+(6+i)),'buddy','peep','nest','pad','isle','hero','hero1','hero2','hero3','bun0','bun1','bun2','bun3','rock0','rock1','rock2','tree0','tree1','tree2','t0','t1','t2','t3','t4','t5'];
Promise.all(keys.map(key=>new Promise((resolve,reject)=>{
 const im=imgs[key]=new Image();im.onload=resolve;im.onerror=()=>reject(key);im.src=key+'.png'
})).concat([document.fonts.load('700 52px Soft').catch(()=>{}),document.fonts.load('600 18px Text').catch(()=>{})])).then(()=>{ready=true;requestAnimationFrame(tick)}).catch(()=>{
 splash('Laden hat nicht geklappt. Tippe hier!');
 addEventListener('pointerup',()=>location.reload(),{once:true});
});
