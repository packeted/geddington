# Rebuilds a height grid from a cut-off survey TIFF using the original index at its front.
import sys,zlib,struct,array
b=open(sys.argv[1],'rb').read(); 
def lzw(b,p):
    """TIFF LZW (MSB first, early change); returns data and the byte after the end mark."""
    tab=[bytes([i]) for i in range(256)]+[b'',b'']; w=9; acc=0; n=0; out=[]; prev=None; T=tab[:]
    while True:
        while n<w:
            acc=(acc<<8)|b[p]; p+=1; n+=8
        c=(acc>>(n-w))&((1<<w)-1); n-=w; acc&=(1<<n)-1
        if c==256: T=tab[:]; w=9; prev=None; continue
        if c==257: return b''.join(out),p
        if prev is None: e=T[c]
        else:
            e=T[c] if c<len(T) else prev+prev[:1]
            T.append(prev+e[:1])
            if len(T)>=(1<<w)-1 and w<12: w+=1
        out.append(e); prev=e

n=struct.unpack('<H',b[8:10])[0]; T={}; S={1:1,2:1,3:2,4:4,12:8,5:8,16:8}; F={1:'B',2:'c',3:'H',4:'I',12:'d',16:'Q'}
for i in range(n):
    t,k,c,v=struct.unpack('<HHI4s',b[10+i*12:22+i*12]); L=S[k]*c; o=struct.unpack('<I',v)[0]; raw=v[:L] if L<=4 else b[o:o+L]; T[t]=raw.decode('latin1') if k==2 else struct.unpack('<%d%s'%(c,F[k]),raw)
print({k:(v if len(v)<8 else (len(v),v[:3])) for k,v in T.items()})
W,H=T[256][0],T[257][0]; pred=T.get(317,(1,))[0]; tiled=322 in T; bw,bh=(T[322][0],T[323][0]) if tiled else (W,T[278][0]); off,cnt=(T[324],T[325]) if tiled else (T[273],T[279])
g=array.array('f',[-9999.])*(W*H); nx=-(-W//bw); ok=0
# only the rows that cover the village and its surroundings
y0,y1=int(sys.argv[3]),int(sys.argv[4])
for i,(o,c) in enumerate(zip(off,cnt)):
    by,bx=i//nx*bh,i%nx*bw
    if by+bh<=y0 or by>=y1 or not c: continue
    if o+c>len(b): print('missing block at row',by); break
    r=bytearray(lzw(b,o)[0]) if T[259][0]==5 else bytearray(zlib.decompress(b[o:o+c])); rb=bw*4
    for y in range(min(bh,H-by)):
        q=r[y*rb:(y+1)*rb]
        if pred==3:
            for k in range(1,rb): q[k]=(q[k]+q[k-1])&255
            u=bytearray(rb)
            for k in range(4): u[3-k::4]=q[k*bw:(k+1)*bw]
            q=u
        elif pred==2:
            z=array.array('I',bytes(q)); 
            for k in range(1,bw): z[k]=(z[k]+z[k-1])&0xffffffff
            q=z.tobytes()
        a=array.array('f',bytes(q)); m=min(bw,W-bx); at=(by+y)*W+bx; g[at:at+m]=a[:m]
    ok+=1
E=T[33922][3]; N=T[33922][4]; px=T[33550][0]; print('blocks',ok,'origin',E,N,'cell',px); g.tofile(open(sys.argv[2],'wb'))
for nm,e,nn in (('cross',489446,283024),('ford',489375,282925),('church',489524,283021),('north',489446,283700),('south',489446,282300)):
    print(nm,round(g[int((N-nn)/px)*W+int((e-E)/px)],2))
