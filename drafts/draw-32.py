# Draws the 32px icons and the 64px browser mark. Every shape is placed at final size.
# Writes grids-32.txt beside the 16px grids, and review sheets.
import math,os,struct,zlib
H=os.path.dirname(os.path.abspath(__file__))
P=dict(K='1e2430',D='3a4150',d='5c6478',s='8a92a4',l='b8bec9',L='dde1e8',w='f4f6f8',W='ffffff',N='163e7a',B='1f5fb8',b='2f86e0',c='5cb0f2',C='9ad3fa',P='d6eefc',G='1f6b2a',g='2f9a3a',h='5ac85a',H='a9ea9a',O='a85c10',o='e08a1c',y='f5b83c',Y='fbe08a',R='8a1c1c',r='cf2b2b',e='ef5a4a',E='f9a89a',T='6b4a1e',t='a87836',u='d9ab5a',U='f0d6a0',V='faecc8',Q='0f6a6a',q='179e9a')
rgb=lambda s:tuple(bytes.fromhex(s))
def rect(a,b,c,d): return {(x,y) for x in range(a,c+1) for y in range(b,d+1)}
def rr(a,b,c,d): return rect(a,b,c,d)-{(a,b),(c,b),(a,d),(c,d)}
def disc(ox,oy,d):
    R=d/2; s=set()
    for j in range(d):
        x=round(R-math.sqrt(R*R-(j+.5-R)**2)); s|={(ox+i,oy+j) for i in range(x,d-x)}
    return s
def poly(*p):
    s=set(); xs=[a for a,_ in p]; ys=[b for _,b in p]
    for y in range(math.floor(min(ys)),math.ceil(max(ys))+1):
        for x in range(math.floor(min(xs)),math.ceil(max(xs))+1):
            k=False
            for i in range(len(p)):
                (a,b),(c,d)=p[i],p[i-1]
                if (b>y+.01)!=(d>y+.01) and x+.01<(c-a)*(y+.01-b)/(d-b)+a: k=not k
            if k: s.add((x,y))
    return s
def inner(m): return {(x,y) for x,y in m if {(x-1,y),(x+1,y),(x,y-1),(x,y+1)}<=m}
def mv(m,a,b): return {(x+a,y+b) for x,y in m}
def rot(m): return {(31-x,31-y) for x,y in m}
def flip(m): return {(31-x,y) for x,y in m}
class I:
    def __init__(s,n=32): s.n=n; s.g={}
    def p(s,c,*ms):
        for m in ms:
            for x,y in m:
                if 0<=x<s.n and 0<=y<s.n:
                    if c=='.': s.g.pop((x,y),None)
                    else: s.g[x,y]=c
        return s
    def body(s,m,edge,fill): s.p(edge,m); i=inner(m); s.p(fill,i); return i
    def rows(s): return [''.join(s.g.get((x,y),'.') for x in range(s.n)) for y in range(s.n)]
    def flip(s):
        o=I(s.n); o.g={(s.n-1-x,y):c for (x,y),c in s.g.items()}; return o
br={}; co={}
def page(i,x0,y0,x1,y1,f=6):
    m={(x,y) for x,y in rect(x0,y0,x1,y1) if (x-(x1-f))-(y-y0)<=0}
    n=i.body(m,'d','W'); i.p('K',{(x,y) for x,y in m if y==y1 or (x==x1 and y>y0+f)})
    i.p('L',{(x,y) for x,y in n if y==y1-1 or (x==x1-1 and y>y0+f)})
    fl={(x,y) for x,y in m if x>=x1-f and y<=y0+f}
    i.p('L',fl); i.p('l',{(x,y) for x,y in fl if x-(x1-f)-(y-y0)==-1}); i.p('d',{(x,y) for x,y in fl if x==x1-f or y==y0+f or (x-(x1-f))==(y-y0)})
# --- browser
i=I(); m={(x,y) for y in range(4,28) for x in range(3+max(15-y,y-16),16)}|rect(16,10,28,21)
n=i.body(m,'N','b'); i.p('c',{q for q in n if q[1]<=14}); i.p('B',{q for q in n if q[1]>=19})
i.p('C',{(x,y) for x,y in n if y<=15 and ((x,y-1) not in n or (x-1,y) not in n)}); br['back']=i; br['forward']=i.flip()
i=I(); ring=disc(3,3,26)-disc(8,8,16); tri={(x,y) for y in range(3,15) for x in range(29-(y-3),30)}
top={q for q in ring if q[1]<=13 and not(q[0]>=22 and q[1]>=8)}|tri; bot=rot(top)
n=i.body(top,'G','h'); i.p('H',{(x,y) for x,y in n if (x,y-1) not in n and x<24}); i.p('g',{(x,y) for x,y in n if (x,y+1) not in n})
n=i.body(bot,'G','g'); i.p('h',{(x,y) for x,y in n if (x,y-1) not in n}); br['refresh']=i
i=I(); m={(x,y) for x,y in rect(3,3,28,28) if (abs(x-y)<=4 and 11<=x+y<=51) or (abs(x+y-31)<=4 and abs(x-y)<=20)}
n=i.body(m,'R','r'); i.p('e',{(x,y) for x,y in n if (x,y-1) not in n or (x-1,y) not in n and y<16}); i.p('E',{(6,6),(7,5),(6,7),(24,5),(25,6)}&n); br['stop']=i
i=I(); n=i.body(rr(2,2,29,29),'G','g'); i.p('h',{q for q in n if q[0]==3 or q[1]==3}); i.p('H',rect(4,3,12,3),rect(3,4,3,9))
ar=rect(7,13,16,18)|{(x,y) for x in range(16,25) for y in range(32) if abs(y-15.5)<=24-x}
i.p('G',mv(ar,1,1)&n); i.p('W',ar); br['go']=i
i=I()
for y0 in(2,25):
    n=i.body(rr(6,y0,25,y0+4),'T','u'); i.p('U',rect(7,y0+1,24,y0+1)); i.p('t',rect(7,y0+3,24,y0+3)); i.p('V',rect(8,y0+1,11,y0+1))
hw=[7,7,7,7,6,5,4,3,2]; gl=set()
for k,v in enumerate(hw): gl|=rect(16-v,7+k,15+v,7+k)|rect(16-v,24-k,15+v,24-k)
n=i.body(gl,'d','P'); i.p('W',{(x,y) for x,y in n if (x-1,y) not in n or (x-2,y) not in n})
i.p('y',{q for q in n if 11<=q[1]<=15}, rect(15,15,16,21)); i.p('Y',{(x,y) for x,y in n if y==11}); i.p('o',{(x,y) for x,y in n if 12<=y<=14 and (x+1,y) not in n})
i.p('y',{(x,y) for x,y in n if y>=20 and abs(x-15.5)<=(y-19)*1.6}); i.p('o',{(x,y) for x,y in n if y==24 or (y>=20 and 0<=(y-19)*1.6-(x-15.5)<1.5)}); br['loading']=i
i=I(); page(i,4,2,22,28)
for y,x in((8,13),(12,19),(16,14),(20,13),(24,12)): i.p('s',rect(7,y,x,y))
m=disc(13,14,16); n=i.body(m,'R','r'); i.p('e',n-mv(m,2,2)); 
i.p('W',{(x,y) for x in range(17,25) for y in range(18,26) if abs(x-17-(y-18))<=1 or abs(x-17+y-18-7)<=1}); br['page-error']=i
i=I(); sh=(disc(7,2,18)|rect(7,11,24,15))-(disc(11,6,10)|rect(11,11,20,15)); n=i.body(sh,'d','l')
i.p('W',{(x,y) for x,y in n if (x-1,y) not in n and x<12 or (y==3 and x<17)}); i.p('s',{(x,y) for x,y in n if (x+1,y) not in n or (x<12 and (x+1,y) not in n)})
n=i.body(rr(4,14,27,29),'O','y'); i.p('Y',rect(5,15,26,16),rect(5,15,5,27)); i.p('o',rect(6,28,26,28),rect(26,17,26,28)); i.p('V',rect(6,15,13,15))
i.p('T',disc(13,18,6),rect(15,22,16,26)); i.p('o',rect(17,24,17,26)); br['padlock']=i; co['security-lock']=i
i=I(); n=i.body(rect(2,8,29,24),'G','g'); i.p('h',rect(3,9,28,9),rect(3,9,3,19))
for x in(5,11,17,23):
    i.p('K',rect(x,11,x+4,18)); i.p('D',rect(x+1,12,x+3,17)); i.p('s',rect(x+1,12,x+2,12)); i.p('d',rect(x+1,14,x+1,16))
i.p('G',rect(3,20,28,20))
for x in range(4,28,2):
    i.p('y',rect(x,21,x,23)); i.p('Y',{(x,21)}); 
i.p('.',rect(15,21,16,24)); i.p('G',rect(14,21,14,24),rect(17,21,17,24),rect(15,20,16,20)); br['memory']=i
i=I()
for k in range(14): i.p('K',rect(8+k,9+k,10+k,9+k),rect(21-k,9+k,23-k,9+k))
br['close']=i
def ball(i,e,f,hi,lo,hh):
    m=disc(2,2,28); n=i.body(m,e,f); i.p(hi,n-mv(m,2,2)); i.p(lo,n-mv(m,-2,-2)); i.p(hh,{(8,5),(9,5),(10,4),(11,4),(7,6),(6,7),(5,8),(5,9)}); return n
i=I(); ball(i,'G','g','h','G','H'); ck=set()
for x in range(8,25): y=15+(x-8) if x<=13 else 20-(x-13); ck|=rect(x,y,x,y+3)
i.p('G',mv(ck,1,1)-ck); i.p('W',ck); br['ok']=i
i=I(); ball(i,'N','b','c','B','C'); gl=disc(14,6,4)|rect(12,12,17,13)|rect(14,12,17,22)|rect(11,23,20,24); i.p('B',mv(gl,1,1)); i.p('W',gl); br['info']=i
i=I(); i.body(rr(3,5,14,12),'t','U'); i.p('V',rect(4,6,13,6)); i.body(rect(3,8,28,26),'t','u'); i.p('U',rect(4,6,13,9)); i.p('V',rect(4,6,13,6),rect(4,6,4,10))
i.p('t',rect(14,8,28,8)); i.body(rect(3,12,28,27),'T','U'); i.p('t',rect(3,6,3,27)); i.p('V',rect(4,12,27,13),rect(4,12,4,25)); i.p('u',rect(5,26,27,26),rect(27,14,27,26)); i.p('T',rect(28,9,28,27)); br['folder']=i
# --- components
i=I(); page(i,4,2,23,29)
for c,a,y,b in(('b',7,8,11),('g',9,11,15),('o',9,14,13),('g',9,17,12),('b',7,20,11),('s',7,23,12),('s',7,26,12)): i.p(c,rect(a,y,b,y))
i.p('s',rect(13,8,14,8)); m={(x,y) for x in range(15,30) for y in range(32) if abs(y-21.5)<=(30-x)*.55}
n=i.body(m,'G','g'); i.p('h',{q for q in n if q[1]<=21}); i.p('H',{(x,y) for x,y in n if x==16 and y<24 or (y<=21 and (x,y-1) not in n)}); co['scripting-engine']=i
i=I(); n=i.body(rr(2,2,29,29),'O','y'); i.p('Y',rect(3,3,28,4),rect(3,3,4,28)); i.p('o',rect(5,28,28,28),rect(28,5,28,28)); i.p('V',rect(4,3,14,3))
i.p('K',rect(11,11,13,22),rect(8,23,12,25),rect(7,21,9,24),rect(18,11,25,13),rect(17,12,19,16),rect(18,16,23,18),rect(22,18,25,23),rect(17,23,24,25)); i.p('y',{(25,18),(25,11)}); co['scripting-javascript']=i
i=I(); m=disc(2,6,24); n=i.body(m,'N','B'); i.p('b',n-mv(m,3,3)); i.p('c',{(8,9),(9,8),(10,8),(7,10),(6,11),(5,12),(5,13)}); i.p('N',n-mv(m,-2,-2))
i.p('N',disc(13,9,9)); i.p('W',disc(14,10,8)); i.p('L',disc(14,10,8)-disc(13,9,8)); i.p('.',disc(22,1,9)); m=disc(22,2,8); n=i.body(m,'N','b'); i.p('c',n-mv(m,2,2)); co['scripting-lua']=i
i=I()
for yc,e,f,hi,lo in((22.5,'O','y','Y','o'),(15.5,'G','h','H','g'),(8.5,'N','c','C','b')):
    m={(x,y) for x in range(32) for y in range(32) if abs(x-15.5)<=2*(6.5-abs(y-yc))+1.01}
    n=i.body(m,e,f); i.p(hi,{(x,y) for x,y in n if y<yc and {(x,y-1),(x,y-2)}-n}); i.p(lo,{(x,y) for x,y in n if y>yc and (x,y+1) not in n})
co['compositor']=i
i=I(); n=i.body(rr(2,2,29,23),'d','L'); i.p('K',rect(3,23,28,23),rect(29,3,29,22)); i.p('W',rect(3,3,28,3),rect(3,3,3,21)); i.p('s',rect(4,22,28,22),rect(28,4,28,22)); i.p('d',rect(5,5,26,19)); i.p('K',rect(5,5,26,5),rect(5,5,5,19))
for a,b_,cs in((6,12,'Eer'),(13,18,'Hhg'),(19,25,'CbB')):
    i.p(cs[1],rect(a,6,b_,18)); i.p(cs[0],rect(a,6,b_,7)); i.p(cs[2],rect(a,14,b_,18))
i.p('h',rect(24,21,25,21)); i.p('d',rect(12,24,19,26)); i.p('s',rect(13,24,18,26)); i.p('L',rect(13,24,14,26)); n=i.body(rr(7,26,24,29),'d','l'); i.p('W',rect(8,27,22,27)); i.p('K',rect(8,29,23,29)); co['display-engine']=i
i=I(); m=poly((13,1.5),(15,1.5),(19,4),(25.5,5),(25.5,15),(22,22),(14,28.6),(6,22),(2.5,15),(2.5,5),(9,4)); n=i.body(m,'N','b'); i.p('c',{q for q in n if q[0]<=13}); i.p('C',{(x,y) for x,y in n if ((x-1,y) not in n or (x,y-1) not in n) and x<=13}); i.p('B',{(x,y) for x,y in n if x>13 and ((x+1,y) not in n or (x,y+1) not in n)})
for k in range(6): i.p('T',rect(23+k,24+k,26+k,24+k),rect(24+k,23+k,24+k,26+k))
i.p('.',{(x,y) for x in range(30,32) for y in range(32)},{(x,y) for y in (30,31) for x in range(32)})
for k in range(5): i.p('o',{(24+k,24+k),(25+k,24+k)}); i.p('y',{(25+k,24+k)})
m=disc(12,11,15); i.p('D',m); i.p('s',inner(m)); i.p('D',disc(14,13,11)); gl=inner(disc(14,13,11)); i.p('P',gl); i.p('C',gl-mv(disc(14,13,11),-2,-2)); i.p('W',rect(16,16,18,17),rect(16,16,17,19)); i.p('L',{q for q in inner(m)-disc(14,13,11) if q[0]+q[1]<34}); co['security-scanner']=i
i=I(); m=(disc(2,2,15)-disc(6,6,6))|{(x,y) for x in range(32) for y in range(32) if (abs(x-y)<=2 and 25<=x+y<=56) or (-8<=x-y<=-2 and (39<=x+y<=43 or 47<=x+y<=51))}
m-=disc(6,6,6); n=i.body(m,'O','y'); i.p('Y',{(x,y) for x,y in n if (x<16 and y<16 and (x,y-1) not in n) or (x-y==1 and x>13) or (x<5 and (x-1,y) not in n)}); i.p('o',{(x,y) for x,y in n if (y<17 and x<17 and (x,y+1) not in n) or (x-y==-1 and x>13) or x-y<-5 and x>13}); co['security-encryption']=i
i=I(); n=i.body(rect(2,4,29,25),'t','V'); i.p('T',rect(2,25,29,25),rect(29,5,29,25)); i.p('u',rect(4,6,27,6),rect(4,23,27,23),rect(4,6,4,23),rect(27,6,27,23)); i.p('U',rect(3,24,28,24),rect(28,5,28,24)); i.p('N',rect(9,9,22,10)); i.p('t',rect(7,13,24,13),rect(7,16,15,16),rect(7,19,14,19))
for a,s in((17,-1),(22,1)):
    for k in range(7): i.p('N',rect(a+(s*k)//3,23+k,a+4+(s*k)//3,23+k)); i.p('b',rect(a+1+(s*k)//3,23+k,a+3+(s*k)//3,23+k))
i.p('.',rect(16,29,18,29)&set(),{(17,29),(18,29),(25,29),(26,29)})
m=disc(16,14,12); n=i.body(m,'R','r'); i.p('e',n-mv(m,2,2)); i.p('R',disc(18,16,8)); i.p('y',disc(19,17,6)); i.p('Y',rect(20,17,22,18),{(19,19)}); co['security-certificate']=i
i=I(); pts=[]
for k in range(10): a=math.radians(-90+36*k); R=15.2 if k%2==0 else 6.9; pts.append((15.5+R*math.cos(a),16.6+R*math.sin(a)))
m=poly(*pts); m={q for q in m if q[0]<=15}; m|=flip(m); n=i.body(m,'O','y')
i.p('Y',{(x,y) for x,y in n if ((x,y-1) not in n or (x-1,y) not in n) and (x<17 or y<14)}); i.p('o',{(x,y) for x,y in n if ((x,y+1) not in n or (x+1,y) not in n) and (x>15 or y>20)}); i.p('V',rect(14,7,15,9)&n); co['tool-star']=i
i=I(); arm={q for q in disc(3,3,26)-disc(5,3,22) if q[1]>=18}
m=(disc(11,2,10)-disc(14,5,4))|rect(14,11,17,27)|rr(8,13,23,16)|arm|poly((2,14),(2,22),(8.5,20.5))|flip(poly((2,14),(2,22),(8.5,20.5)))
n=i.body(m,'D','s'); i.p('L',{(x,y) for x,y in n if (x-1,y) not in n and x<17 or (x,y-1) not in n}); i.p('W',rect(15,18,15,23),{(13,4),(14,3)}); i.p('d',{(x,y) for x,y in n if (x,y+1) not in n or (x+1,y) not in n and x>15}); co['tool-anchor']=i
i=I(); rg=disc(5,2,19)-disc(7,4,15); i.p('b',{q for q in rg if q[1]<=10}); i.p('c',{q for q in rg if q[1]<=10 and q[0]<10})
m=rr(12,7,17,24)|rr(17,14,21,24)|rr(21,15,25,24)|rr(25,17,28,24)|poly((11,18),(29,20),(29,23),(26,27),(25,29.2),(11,29.2),(9,27),(3,20),(3,17),(6,16),(12,21))
n=i.body(m,'K','W'); i.p('K',rect(17,14,17,20),rect(21,16,21,20),rect(25,18,25,21),rect(12,17,12,22)); i.p('P',{(x,y) for x,y in n if y>=27 or (x>=26 and y>=22) or (x==16 and 8<=y<=19)}); i.p('C',{(x,y) for x,y in n if (x,y+1) not in n and y>26}); co['tool-touch']=i
i=I(); bd={(x,y) for x in range(32) for y in range(32) if abs(x+y-31)<=4 and -23<=y-x<=10}; nb={(x,y) for x in range(32) for y in range(32) if 10<=y-x<=21 and abs(x+y-31)<=4-(y-x-11)*.4}
n=i.body(bd|nb,'N','b'); i.p('K',{q for q in nb if q not in n}); A=lambda f:{(x,y) for x,y in n if f(x+y-31,y-x)}
i.p('C',A(lambda a,v:a<=-2)); i.p('B',A(lambda a,v:a>=2)); i.p('L',A(lambda a,v:v>=10)); i.p('s',A(lambda a,v:v>=10 and a>=1)); i.p('W',A(lambda a,v:v>=10 and a<=-2)); i.p('y',A(lambda a,v:7<=v<=9)); i.p('Y',A(lambda a,v:7<=v<=9 and a<0)); i.p('N',A(lambda a,v:v in(-14,-13)))
i.p('K',{(5,26),(5,27),(4,27)}); i.p('N',rect(6,28,9,29),rect(10,27,12,28),rect(13,28,15,29),rect(16,27,18,28),rect(19,28,23,29)); co['tool-pen']=i
i=I(); i.body(rect(2,2,29,29),'d','q'); i.p('K',rect(2,29,29,29),rect(29,3,29,29)); i.p('N',rect(3,3,28,7)); i.p('B',rect(3,3,18,7)); i.p('W',rect(5,5,11,5)); 
for x in(20,24): i.p('L',rect(x,4,x+2,6)); i.p('K',rect(x,6,x+2,6))
i.p('L',rect(3,8,28,8)); i.body(rr(7,10,24,23),'T','U'); i.p('t',rect(7,11,7,22),rect(8,10,23,10)); i.p('V',rect(8,11,23,11),rect(8,11,8,21)); i.p('u',rect(9,22,23,22),rect(23,12,23,22))
i.p('t',rect(10,13,21,20)); i.p('K',rect(10,13,20,19)); i.p('h',rect(12,15,13,15),{(11,16),(12,17),(13,17)},{(15,15),(16,16),(15,17)},rect(18,17,19,17)); i.p('g',rect(20,21,21,21))
i.body(rr(5,23,26,28),'T','U'); i.p('V',rect(6,24,25,24)); i.p('u',rect(6,27,25,27)); i.p('t',rect(16,25,23,25)); i.p('K',rect(17,26,22,26)); i.p('h',{(8,26)}); co['legacy-emulator']=i
i=I()
for y in(4,9,14,19,24):
    for a,b_ in((2,9),(22,29)): i.p('s',rect(a,y,b_,y+2)); i.p('L',rect(a,y,b_,y)); i.p('d',rect(a,y+2,b_,y+2)); 
    i.p('W',{(2,y),(3,y),(28,y),(29,y)})
n=i.body(rect(8,2,23,29),'K','D'); i.p('d',rect(9,3,10,28),rect(9,3,22,3)); i.p('s',rect(9,3,9,12)); i.p('K',rect(13,2,18,4),rect(14,5,17,5)); i.p('d',rect(14,6,17,6)); i.p('U',rect(12,10,20,23)); i.p('V',rect(12,10,20,10),rect(12,10,12,23)); i.p('u',rect(13,23,20,23),rect(20,11,20,23))
i.p('T',rect(14,12,18,13)); i.p('t',rect(14,15,18,15),rect(14,17,17,17),rect(14,19,18,19),rect(14,21,16,21)); i.p('L',rect(12,26,13,27)); co['legacy-chip']=i
i=I(); cab=set()
for x in range(2,30):
    if 9<=x<=22: y=round(16-11*((x-15.5)/6.5)**2); y=max(y,5)
    else: k=(9-x) if x<9 else (x-22); y=round(5+k*1.6)
    cab.add((x,min(y,17)))
    if x%3==(0 if x<16 else 1): i.p('e',rect(x,min(y,17),x,18))
i.p('R',cab,mv(cab,0,1))
i.p('N',rect(2,25,29,29)); i.p('b',rect(2,25,29,27)); i.p('B',rect(2,28,29,29))
for a in(2,10,18,26): i.p('C',rect(a,25,min(a+3,29),25)); i.p('c',rect(a+3,27,min(a+6,29),27))
for a in(7,21):
    i.p('R',rect(a,3,a+3,26)); i.p('r',rect(a+1,4,a+2,25)); i.p('e',rect(a+1,4,a+1,25)); i.p('E',{(a+1,4)}); i.p('s',rect(a-1,24,a+4,26)); i.p('L',rect(a-1,24,a+4,24)); i.p('d',rect(a-1,26,a+4,26))
i.p('R',rect(2,18,29,22)); i.p('e',rect(2,19,29,19)); i.p('r',rect(2,20,29,21)); i.p('E',rect(2,19,9,19)); co['legacy-bridge']=i
# --- browser mark, drawn separately at each size
def mark(n,d,off,a,b_,th):
    i=I(n); cx=cy=off+d/2-.5; R=d/2; U=lambda *p:poly(*[(cx+x*R,cy+y*R) for x,y in p]); m=disc(off,off,d); C_=(n-1)/2
    an=math.radians(-40); ca,sa=math.cos(an),math.sin(an); fr=set(); bk=set(); ol=set(); lo=set(); hi=set()
    for x in range(n):
        for y in range(n):
            u=(x-C_)*ca+(y-C_)*sa; v=-(x-C_)*sa+(y-C_)*ca; q=math.hypot(u/a,v/b_); t=math.hypot(u/(a-th),v/(b_-th*.62))
            if q<=1 and t>=1:
                (fr if v>=0 else bk).add((x,y))
    i.p('o',bk); i.p('O',{(x,y) for x,y in bk if (x,y-1) not in bk}) if n>32 else 0
    k=i.body(m,'N','b'); i.p('c',k-{q for q in k if math.hypot(q[0]-(cx-.42*R),q[1]-(cy-.42*R))>.78*R}); i.p('C',{q for q in k-mv(m,max(1,d//20),max(1,d//20)) if q[0]+q[1]<cx+cy-R*.5}); i.p('B',k-mv(m,-max(1,d//14),-max(1,d//14)))
    land=(U((-.62,-.6),(-.35,-.84),(.15,-.9),(.36,-.7),(.18,-.6),(.32,-.45),(.1,-.3),(.02,-.1),(-.06,-.14),(-.2,-.16),(-.14,.0),(.02,.06),(-.02,.16),(-.24,.02),(-.4,-.2),(-.58,-.34))|U((-.06,.1),(.2,.06),(.52,.28),(.42,.48),(.22,.68),(.1,.93),(0,.9),(0,.6),(-.14,.32))|U((.44,-.76),(.64,-.6),(.52,-.42),(.4,-.6))|U((.82,-.12),(1,-.05),(1,.3),(.8,.16)))&k
    i.p('h',land); i.p('g',{(x,y) for x,y in land if (x+1,y) not in land or (x,y+1) not in land}); i.p('H',{(x,y) for x,y in land if (x,y-1) not in land and y<cy-.3*R and x<cx})
    i.p('y',fr); i.p('Y',{(x,y) for x,y in fr if (x,y-1) not in fr}); i.p('O',{(x,y) for x,y in fr if (x,y+1) not in fr})
    return i
co['web-navigator']=mark(32,20,6,16.8,7.3,3.0); m64=mark(64,42,11,33,14,4.4)
def save(p,px):
    k=lambda t,d:struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d))
    open(p,'wb').write(b'\x89PNG\r\n\x1a\n'+k(b'IHDR',struct.pack('>IIBBBBB',len(px[0]),len(px),8,2,0,0,0))+k(b'IDAT',zlib.compress(b''.join(b'\0'+b''.join(bytes(c) for c in r) for r in px),9))+k(b'IEND',b''))
BG=(192,192,192)
def stamp(px,i,x,y,k):
    for (a,b),c in i.g.items():
        for j in range(k):
            for q in range(k): px[y+b*k+j][x+a*k+q]=rgb(P[c])
def sheet(p,ic,cols=5,K=6):
    cw=32*K+46; ch=32*K+12; px=[[BG]*(cw*cols) for _ in range(-(-len(ic)//cols)*ch)]
    for n,i in enumerate(ic.values()):
        x=n%cols*cw+5; y=n//cols*ch+6; stamp(px,i,x,y,K); X=x+32*K+3
        for a in range(36):
            for b in range(36): px[y+90+b][X+a]=(255,255,255)
        stamp(px,i,X+2,y+40,1); stamp(px,i,X+2,y+92,1)
    save(p,px)
for d,ic in(('browser',br),('components',co)):
    with open(f'{H}/{d}/grids-32.txt','w') as f:
        for k,i in ic.items(): f.write(f'= {k} 32\n'+'\n'.join(i.rows())+'\n')
        if d=='components': f.write('= web-navigator 64\n'+'\n'.join(m64.rows())+'\n')
    sheet(f'{H}/{d}/sheet-32.png',ic)
px=[[BG]*(64*9+90) for _ in range(64*9+10)]; stamp(px,m64,5,5,9); stamp(px,m64,64*9+15,60,1); stamp(px,co['web-navigator'],64*9+15,150,1); save(f'{H}/components/mark-64.png',px)
for d,ic in(('browser',br),('components',co)):
    for k,i in ic.items():
        xs=[x for x,_ in i.g]; ys=[y for _,y in i.g]
        if min(xs+ys)<2 or max(xs+ys)>29: print('margin',k,min(xs),min(ys),max(xs),max(ys))
print(len(br),len(co))
