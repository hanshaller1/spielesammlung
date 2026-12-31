import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from toys import *
for w,row in enumerate([
 '77aecb 92c4dc 445b9a 586dbf a184e4',
 'edb349 fbc859 a54d2c d67329 f5a64d',
 '58c5b7 77d8bc 336697 139796 39ceb1',
 'c599db d5ace4 795496 9d69bb d48fdc',
 '93bd60 aaca61 8d4131 518c30 e28a4c',
 '85a1df 8eb9e5 454783 525fb3 63a1e2',
 'f09362 fba572 953950 a63e39 f17b51',
 '5bcf97 79dba8 325983 2f9b88 3caead',
 'ccb4f4 e2c7ee 8158ac a67cc3 d78be0'
],start=3):
 for alt in (0,1):
  colors=row.split()
  box(colors[2],0,0,-.312,(.498,.498,.3),.084)
  box(colors[3],0,0,-.136,(.5,.5,.1),.065)
  box(colors[alt],0,0,-.081,(.497,.497,.081),.065)
  for x,y,z in [(-.212,-.49,-.323),(.16,-.49,-.399),(.245,-.49,-.352)]:
   ball(colors[4],x,y,z,(.047,.026,.046))
  render('t'+str(2*w+alt),160,-.3,52,1.35)
# Mushroom with a scarlet cap, cream stem and ivory spots.
ball('fff1d2',0,0,.196,(.205,.215,.228))
ball('d8392e',0,0,.353,(.432,.421,.243))
ball('f4252b',0,0,.421,(.398,.39,.255))
ball('fff6e2',0,-.064,.657,(.138,.129,.033))
for i in range(6):
 a=2*pi*i/6
 ball('fff6e2',.322*cos(a),.322*sin(a),.556,(.039,.094,.084),(0,46,i*60))
render('shroom',230,.26,48,1.35)
for i in range(-2,3):
 box('b65a28' if i%2 else 'd2702c',i*.171,0,.284,(.092,.092,.288),.047)
for j in (0,1):
 box('914226',0,-.099,.098+j*.327,(.446,.042,.057),.021)
 for i in [-1,1]:ball('ffd446',i*.338,-.143,.106+j*.32,.033)
for i in [-1,1]:
 box('713532',i*.405,0,.344,(.081,.143,.352),.039)
 box('ffac19',i*.405,0,.662,(.099,.147,.059),.044)
render('gate',224,.25,40,1.27)
