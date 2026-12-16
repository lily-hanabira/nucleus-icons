# Renders grids.txt beside the current icons, and places the new ones in a browser screenshot.
# Usage: python3 preview.py <screenshot.png>
import re,zlib,struct,os,sys
H=os.path.dirname(os.path.abspath(__file__)); SRC=os.path.join(H,'../../src/icons/')
P=dict(K='1e2430',D='3a4150',d='5c6478',s='8a92a4',l='b8bec9',L='dde1e8',w='f4f6f8',W='ffffff',N='163e7a',B='1f5fb8',b='2f86e0',c='5cb0f2',C='9ad3fa',P='d6eefc',G='1f6b2a',g='2f9a3a',h='5ac85a',H='a9ea9a',O='a85c10',o='e08a1c',y='f5b83c',Y='fbe08a',R='8a1c1c',r='cf2b2b',e='ef5a4a',E='f9a89a',T='6b4a1e',t='a87836',u='d9ab5a',U='f0d6a0',V='faecc8')
rgb=lambda s:tuple(bytes.fromhex(s))
new={}; cur=None
for line in open(H+'/grids.txt'):
    line=line.rstrip('\n')
    if not line or line[0]=='#': continue
    if line[0]=='=':
        _,name,n,at=line.split(); n=int(n); cur=(name,n); new[cur]=[[None]*n for _ in range(n)]; y=int(at[1:]); continue
    assert len(line)<=n and (n==32 or len(line)==n) and (n-len(line))%2==0,(cur,y,len(line),line)
    o=(n-len(line))//2
    for x,ch in enumerate(line):
        if ch!='.': new[cur][y][o+x]=rgb(P[ch])
    y+=1
def load(id,n):
    g=[[None]*n for _ in range(n)]
    for c,d in re.findall(r'<path fill="#(\w+)"[^>]* d="([^"]+)"',open(f'{SRC}{id}.{n}.svg').read()):
        for x,y,w,h in re.findall(r'M(\d+) (\d+)h(\d+)v(\d+)',d):
            for j in range(int(h)):
                for i in range(int(w)): g[int(y)+j][int(x)+i]=rgb(c)
    return g
def save(p,px):
    k=lambda t,d:struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d))
    raw=b''.join(b'\0'+b''.join(bytes(q) for q in r) for r in px)
    open(p,'wb').write(b'\x89PNG\r\n\x1a\n'+k(b'IHDR',struct.pack('>IIBBBBB',len(px[0]),len(px),8,2,0,0,0))+k(b'IDAT',zlib.compress(raw,9))+k(b'IEND',b''))
def read(p):
    b=open(p,'rb').read(); i=8; z=b''; pal=b''
    while i<len(b):
        n,=struct.unpack('>I',b[i:i+4]); t=b[i+4:i+8]; d=b[i+8:i+8+n]; i+=12+n
        if t==b'IHDR': w,h,bd,ct,_,_,il=struct.unpack('>IIBBBBB',d); assert bd==8 and not il
        if t==b'PLTE': pal=d
        if t==b'IDAT': z+=d
    bpp={2:3,6:4,3:1,0:1}[ct]; raw=zlib.decompress(z); st=w*bpp; prev=bytearray(st); out=[]
    for y in range(h):
        f=raw[y*(st+1)]; r=bytearray(raw[y*(st+1)+1:(y+1)*(st+1)])
        for x in range(st):
            a=r[x-bpp] if x>=bpp else 0; u=prev[x]; c=prev[x-bpp] if x>=bpp else 0
            if f==1: r[x]=r[x]+a&255
            elif f==2: r[x]=r[x]+u&255
            elif f==3: r[x]=r[x]+(a+u)//2&255
            elif f==4:
                q=a+u-c; m=min((abs(q-a),0,a),(abs(q-u),1,u),(abs(q-c),2,c))[2]; r[x]=r[x]+m&255
        prev=r
        out.append([tuple(r[x*bpp:x*bpp+3]) if bpp>1 else (tuple(pal[3*r[x]:3*r[x]+3]) if ct==3 else (r[x],)*3) for x in range(w)])
    return out
def stamp(px,g,x,y,k=1):
    for j,row in enumerate(g):
        for i,c in enumerate(row):
            if c:
                for a in range(k):
                    for b in range(k): px[y+j*k+a][x+i*k+b]=c
old=dict(globe='network/globe',back='actions/previous',forward='actions/next',refresh='actions/redo',stop=None,go='actions/next',loading='network/connected',memory='control/memory',close='ui/close',ok='status/ok',info='status/info',folder='system/folder-closed',padlock=None)
old['page-error']='network/disconnected'
G=(192,192,192); Wh=(255,255,255)
names=[n for n,s in new if s==16]
# each cell: old 7x, new 7x, then actual size on grey and white
K=7; cw=16*K*2+60; ch=16*K+14; cols=3; rows=-(-len(names)//cols)
px=[[G]*(cw*cols) for _ in range(rows*ch)]
for i,n in enumerate(names):
    x=i%cols*cw+6; y=i//cols*ch+7
    if old[n]: stamp(px,load(old[n],16),x,y,K)
    stamp(px,new[n,16],x+16*K+6,y,K)
    for j in range(22):
        for q in range(22): px[y+60+j][x+32*K+16+q]=Wh
    stamp(px,new[n,16],x+32*K+19,y+30); stamp(px,new[n,16],x+32*K+19,y+63)
save(H+'/compare-16.png',px)
px=[[G]*(32*9*2+90) for _ in range(32*9+12)]
stamp(px,load('network/globe',32),6,6,9); stamp(px,new['globe',32],32*9+12,6,9); stamp(px,new['globe',32],32*18+24,60); stamp(px,new['globe',16],32*18+32,110)
save(H+'/compare-globe-32.png',px)
if len(sys.argv)>1:
    s=read(sys.argv[1])
    def find(g,x0,y0,x1,y1):
        pts=[(i,j,c) for j,r in enumerate(g) for i,c in enumerate(r) if c]
        return [(x,y) for y in range(y0,y1-15) for x in range(x0,x1-15) if all(s[y+j][x+i]==c for i,j,c in pts)]
    for n in ('back','forward','refresh','globe','ok','memory'):
        for x,y in find(load(old[n],16),0,0,len(s[0]),len(s)):
            print(n,x,y); bg=s[y][x-1]
            for j in range(16):
                for i in range(16):
                    s[y+j][x+i]=bg
            stamp(s,new[{'forward':'go'}.get(n,n),16],x,y)
    # the current padlock is drawn in code, so clear its green and place the new one
    for j in range(68,88):
        for i in range(532,552):
            if s[j][i]==(20,114,64): s[j][i]=Wh
    stamp(s,new['padlock',16],533,69)
    save(H+'/in-browser.png',s)
    crop=[r[16:616] for r in s[18:118]]
    save(H+'/in-browser-2x.png',[[c for c in r for _ in (0,1)] for r in crop for _ in (0,1)])
