# Draws each icon beside the version in another checkout's src/icons, with actual size copies on grey and white.
# Usage: python3 preview.py <src/icons folder to compare with>
import re,zlib,struct,os,sys
H=os.path.dirname(os.path.abspath(__file__)); R=sys.argv[1]
P=dict(K='1e2430',D='3a4150',d='5c6478',s='8a92a4',l='b8bec9',L='dde1e8',w='f4f6f8',W='ffffff',N='163e7a',B='1f5fb8',b='2f86e0',c='5cb0f2',C='9ad3fa',P='d6eefc',G='1f6b2a',g='2f9a3a',h='5ac85a',H='a9ea9a',O='a85c10',o='e08a1c',y='f5b83c',Y='fbe08a',R='8a1c1c',r='cf2b2b',e='ef5a4a',E='f9a89a',T='6b4a1e',t='a87836',u='d9ab5a',U='f0d6a0',V='faecc8',Q='0f6a6a',q='179e9a')
rgb=lambda s:tuple(bytes.fromhex(s)); new={}; cur=None
for line in open(H+'/grids.txt'):
    line=line.rstrip('\n')
    if not line or line[0]=='#': continue
    if line[0]=='=': _,cur,at=line.split(); new[cur]=[[None]*16 for _ in range(16)]; y=int(at[1:]); continue
    assert len(line)==16,(cur,y,len(line),line)
    new[cur][y]=[None if ch=='.' else rgb(P[ch]) for ch in line]; y+=1
def load(id):
    g=[[None]*16 for _ in range(16)]
    for c,d in re.findall(r'<path fill="#(\w+)"[^>]* d="([^"]+)"',open(f'{R}/{id}.16.svg').read()):
        for x,y,w,h in re.findall(r'M(\d+) (\d+)h(\d+)v(\d+)',d):
            for j in range(int(h)):
                for i in range(int(w)): g[int(y)+j][int(x)+i]=rgb(c)
    return g
G=(192,192,192); W=(255,255,255); K=7; cw=16*K*2+60; ch=16*K+14; cols=3
px=[[G]*(cw*cols) for _ in range(-(-len(new)//cols)*ch)]
def stamp(g,x,y,k=1):
    for j in range(16*k):
        for i in range(16*k):
            if g[j//k][i//k]: px[y+j][x+i]=g[j//k][i//k]
for n,(id,g) in enumerate(new.items()):
    x=n%cols*cw+6; y=n//cols*ch+7
    stamp(load(id),x,y,K); stamp(g,x+16*K+6,y,K)
    for j in range(22):
        for i in range(22): px[y+60+j][x+32*K+16+i]=W
    stamp(g,x+32*K+19,y+30); stamp(g,x+32*K+19,y+63)
k=lambda t,d:struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d))
open(H+'/compare-16.png','wb').write(b'\x89PNG\r\n\x1a\n'+k(b'IHDR',struct.pack('>IIBBBBB',len(px[0]),len(px),8,2,0,0,0))+k(b'IDAT',zlib.compress(b''.join(b'\0'+b''.join(bytes(c) for c in r) for r in px),9))+k(b'IEND',b''))
