import random as r,collections,json
r.seed(872)
dirs=[(1,0),(0,1),(-1,0),(0,-1)]
def check(grid,minimum,exact=False):
 n=int(len(grid)**.5)
 c=[i for i,v in enumerate(grid) if v=='c']
 start=grid.index('b')
 goal=grid.index('n')
 graph={}
 def move(p,d):
  path=[];mask=0;used=set()
  for _ in range(100):
   dx,dy=dirs[d];x=p%n+dx;y=p//n+dy
   if x<0 or y<0 or max(x,y)>=n or grid[y*n+x]=='#':break
   p=y*n+x;path.append(p)
   if p in path[:-1]:return None
   if p in c:mask|=1<<c.index(p)
   if grid[p] in 'fn':break
   if grid[p].isdigit() and d!=int(grid[p]):d=int(grid[p]);used.add(p)
  return (p,mask,used,len(path))
 q=collections.deque([(start,0,0,set(),[])])
 rev=collections.defaultdict(set)
 seen=set()
 opt=0
 while q:
  p,m,h,u,route=q.popleft()
  if (p,m) in seen:continue
  seen.add((p,m))
  if m==(1<<len(c))-1 and p==goal:
   opt=h
   if h<minimum or h>minimum+(0 if exact else 1):return
   if len([v for v in grid if v.isdigit() or v=='f'])>len(u):return
   if minimum>=5 and len(set(route))<3:return
   answer=route
   continue
  for d in range(4):
   step=move(p,d)
   if not step:return
   t,mask,s,l=step
   if t==p:continue
   if grid[t]=='f':s.add(t)
   rev[t,m|mask].add((p,m))
   q.append((t,m|mask,h+1,u|s,route+[d]))
 if not opt:return
 q=collections.deque([(goal,(1<<len(c))-1)])
 while q:
  v=q.popleft()
  if v in seen:
   seen.remove(v);q.extend(rev[v])
 if not seen:return opt,answer
def generate(n,num,ch,rocks,pads=0,wind=0):
 for attempt in range(50000):
  a=['.']*(n*n)
  z=r.sample(range(n*n),2+rocks+ch+pads+wind)
  if z[0]//n<n//2 or z[1]//n>n//2:continue
  for p,t in zip(z,'bn'+'#'*rocks+'c'*ch+'f'*pads+'a'*wind):
   if t=='a':
    if p%n in (0,n-1) or p//n in (0,n-1):break
    t=str(r.randrange(4))
   a[p]=t
  else:
   if any(min(sum(a[j*n+i]!='#' for i in range(n)),sum(a[i*n+j]!='#' for i in range(n)))<2 for j in range(n)):continue
   g=''.join(a)
   result=check(g,num)
   if result:
    print(len(levels)+1,attempt,result,g,flush=True)
    levels.append(g);return
 raise ValueError(num)
levels=[''.join(a) for a in [
 ['.#..n','...#c','.#...','.....','b.c..'],
 ['n.c..','..#..','...#.','.#...','b..c.'],
 ['..n..','.#.c.','c....','...#.','b.#..']]]
levels.pop()
for i,g in enumerate(levels):assert check(g,i+2)
generate(5,4,2,3)
for m in [(5,4,2,4),(5,5,3,4),(5,6,3,5),(5,6,3,5),(5,7,3,5),
 (5,3,2,3,1),(5,5,3,4,1),(6,6,3,6,1),(6,6,3,6,2),(6,7,3,6,2),(6,7,4,6,2),(6,8,4,6,2),(6,9,4,6,2),
 (5,3,2,3,0,1),(6,5,3,4,0,1),(6,6,3,5,1,1),(6,7,3,6,1,1),(6,8,4,6,1,1),(6,8,4,6,1,2),(6,9,4,6,1,2),(6,10,4,6,1,2)]:generate(*m)
open('scripts/hops-und-pieps/original.js','w').write('const levels = '+json.dumps(levels,indent=2)+';\n')
