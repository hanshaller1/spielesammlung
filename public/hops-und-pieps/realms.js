'use strict';
const skyColors=[
 ['#169fe9','#56d8ff','#b3f6f7','#ffefc2'],['#9b75ec','#ffabce','#ffe2d8','#ffedb4'],['#4a70df','#83c3fb','#bcf3ff','#fffacf'],
 ['#232566','#514ab5','#9491ef','#efcffd'],['#f67347','#ffb954','#ffda7c','#fff0bc'],['#009dba','#51d3cc','#a1edd2','#fffdd1'],
 ['#6650ce','#a285ec','#efacec','#ffdcbd'],['#117a77','#6bc67b','#bfe088','#fff8c7'],['#142461','#2457a9','#5595e3','#42eacf'],
 ['#a42956','#fd694e','#ffbe65','#ffe4b2'],['#08707a','#0dbe94','#59d9bd','#deffd7'],['#4b40aa','#da76de','#ffb79d','#ffe797']
];
const flora=[0,1,2,2,1,0,1,0,2,1,0,2];
const landscapeSigns=['','f','0','p','k','h','r','j','p','g','v','j'];
function feature(v,x,y,k,open=false){
 trans(x,y,0,k/60);
 const pulse=sin(clock*3);
 if(v==='p'){
  shadow(1,6,34,19);
  oval(0,0,27,19,'#7138c5',0,'#4e288b',3);
  oval(0,-3,25,17,grad(-18,10,'#24125f','#ab49e7','#f2a4ff'),0,'#fff1ff',2.2);
  ctx.save();ctx.translate(0,-3);ctx.scale(1,.66);ctx.rotate(clock*1.95);
  for(let i=0;i<3;i++){
   ctx.beginPath();ctx.arc(0,0,7+i*6+.9*pulse,i*2,i*2+4.4);paint(null,'#7df8ff',2.7);
  }
  ctx.restore();glitter(-17,-18-4*pulse,4);glitter(16,-11+4*pulse,3);
 }else if(v==='g'){
  if(!open){
   shadow(1,7,32,14);art('gate',0,-8,62);
   rect(0,-5,21,17,5,'#ffb517','#92471b',2);
   oval(0,-7,3.8,3.5,'#682e25');rect(0,-3,4,7,2,'#682e25');
  }else{
   for(let sign of [-1,1]){
    rect(23*sign,0,8,22,3,'#ac5934','#713123',1.8);
    rect(23*sign,-9,10,7,3,'#ffc844','#ac6329',1.6);
   }
   line([[-9,-3],[-2,4],[10,-7]],'#fff',7);
   line([[-9,-3],[-2,4],[10,-7]],'#009977',3.7)
  }
 }else if(v==='k'){
  shadow(0,7,21,8);
  trans(0,-6+2*pulse,-.64);
  for(const [color,width] of [['#7c3d12',12],['#ffb20e',7],['#fff887',2.7]]){
   line([[-4,0],[20,0],[20,8]],color,width);line([[11,0],[11,6]],color,width);
   oval(-12,0,9,9,null,0,color,width)
  }
  pop();glitter(-16,-19,4+pulse);
 }else if(v==='h'||v==='v'){
  rect(0,0,57,44,7,grad(-19,19,'#1a78c9','#09cdee'),'#0c87b3',1.5);
  ctx.scale(1,.77);if(v==='v')ctx.rotate(PI/2);
  for(const a of [-1,1]){
   line([[a*21,a*23],[a*15,a*23]],'#abffff',2.8);
   rect(0,a*15,58,8,3,'#81442b');
  }
  for(let j=-2;j<=2;j++){
   rect(j*11,0,10,38,2,grad(-19,19,'#fbd476','#de8039'),'#9c502a',1.3);
   for(const a of [-1,1])oval(j*11,a*14,1.3,1.4,'#793e2f')
  }
  line([[-11,0],[11,0]],'white',3);
  for(let i of [-1,1])line([[i*8,-5],[i*14,0],[i*8,5]],'#fff',3)
 }else if('rl'.includes(v)){
  oval(0,0,24,20,'#9b2054',0,'#74173e',2);
  oval(0,-3,23,19,grad(-20,17,'#ff7393','#e91b60'),0,'#ffdae5',2);
  if(v==='l')ctx.scale(-1,1);
  ctx.translate(0,-3);ctx.rotate(.1*pulse);
  ctx.beginPath();ctx.arc(0,0,11,.99,PI*2-.18);paint(null,'white',4.4);
  line([[4,-5],[17,-6],[11,3]],'#fff',1.5,'#fff')
 }else if(v==='j'){
  shadow(0,8,25,15);
  rect(0,5,21,22,7,'#fff6ce','#bb7950',1.6);
  art('shroom',0,-10-pulse,58);
  line([[-7,10],[0,4],[7,10]],'#b43a23',3)
 }else if(v==='f')art('pad',0,0,65);
 else if(v==='0')arrow(0,0,0,1.45,'#2283ef');
 pop();
}
function lesson(){
 if(board.includes('k')&&!(mask&KEY))return 'Der Schlüssel öffnet alle Tore.';
 if(level===worldStart(1))return 'Auf Blüten bleibt Hops stehen.';
 if(level===worldStart(2))return 'Pfeile ändern die Richtung.';
 if(level===1)return 'Hops stoppt am Rand oder Stein.';
 if(region>=3&&region<8&&level%perWorld<3){
  return ['Ein Portal führt zum anderen.','Das Tor ist jetzt offen!','Nur längs über die Brücke!','Drehe dich mit dem Pfeil!','Vom Pilz über den Stein!'][region-3];
 }
 return 'Sammle alle Küken ein!';
}
function rulesForBoard(){
 const items=[['bun0','Wische oder tippe. Hops hüpft','bis zum Rand, Stein oder Nest.'],['peep','Sammle alle Küken ein.','Dann ab ins Nest!']];
 if(board.includes('p'))items.push(['p','Im Wirbel verschwindet Hops','und stoppt am anderen Portal.']);
 if(board.includes('g'))items.push(['k','Hol den Schlüssel. Er öffnet','alle Tore auf dieser Insel.']);
 if(/[hv]/.test(board))items.push([board.includes('h')?'h':'v','Hops kann die Brücke nur','der Länge nach überqueren.']);
 if(/[rl]/.test(board))items.push([board.includes('r')?'r':'l','Auf der Scheibe dreht Hops','um eine Vierteldrehung.']);
 if(board.includes('j'))items.push(['j','Vom Pilz springt Hops über','einen Stein, wenn Platz ist.']);
 if(board.includes('f'))items.push(['f','Auf der Blüte bleibt','Hops sofort stehen.']);
 if(/[0-3]/.test(board))items.push(['0','Blaue Pfeile lenken Hops','in Pfeilrichtung.']);
 if(items.length<4)items.push(['nest','Erreiche das Nest in '+par+' Zügen','und verdiene drei Sterne.']);
 return items;
}
function helpView(){
 const m=H/2,items=rulesForBoard();
 plaque(200,m,353,558,34);label('So geht’s',200,m-231,34);
 for(let [i,[pic,first,second]] of items.entries()){
  let y=m-150+((i+.5)*325/items.length)-43;
  if(pic.length===1)feature(pic,72,y+4,55);
  else art(pic,72,y,60);
  label(first,226,y-11,15.7,ink,600,'Text');label(second,226,y+10,15.7,ink,600,'Text')
 }
 label('„Tipp“ zeigt dir den nächsten Zug.',200,m+155,16,teal,650,'Text');
 button(165,m+223,208,54,'Alles klar!','',()=>change('game'),2,23);
 button(310,m+223,51,51,'','sound',soundToggle)
}
function worldSelect(){
 button(42,46,46,46,'','left',()=>change('map'));
 heading('Alle Welten',200,46,31);
 const gap=min((H-144)/6,109);
 for(let [i,name] of worlds.entries()){
  let x=105+i%2*190,y=H/2+12+(Math.floor(i/2)-2.5)*gap;
  const w=worldStart(i),count=data.stars.slice(w,w+perWorld).filter(Boolean).length;
  const fg=available(w)?ink:'#536d83';
  button(x,y,170,gap*.74,'','',()=>{region=i;change('map')},available(w)?i===worldOf(next())?1:0:3);
  label(name,x,y-gap*.126,17.4,fg);
  label((w+1)+' – '+(w+perWorld),x-33,y+gap*.139,14.4,fg,650,'Text');
  if(!available(w))icon('lock',x+43,y+gap*.139,17,fg);
  else label(count+'/'+perWorld,x+41,y+gap*.139,14.5,fg,650,'Text')
 }
 label('Tippe auf eine Welt.',200,H-37,17,ink,650,'Text','#fff',4)
}
