# Reads a cut-off survey zip: inflate what arrived, list what is inside, save the TIFF bytes that made it.
import struct,sys,zlib
src,out=sys.argv[1:3]; b=open(src,'rb').read(); p=0
while b[p:p+4]==b'PK\x03\x04':
    v,fl,me,_,_,crc,cs,us,nl,el=struct.unpack('<HHHHHIIIHH',b[p+4:p+30]); name=b[p+30:p+30+nl].decode('latin1'); d=p+30+nl+el
    o=zlib.decompressobj(-15); raw=o.decompress(b[d:]) if me==8 else b[d:d+cs]; print(name.split('/')[-1],'method',me,'got',len(raw),'of',us or '?','finished',o.eof)
    if name.lower().endswith('.tif'):
        open(out,'wb').write(raw); e='<' if raw[:2]==b'II' else '>'; print('head',raw[:4],'ifd at',struct.unpack(e+'I',raw[4:8])[0])
    if not o.eof: break
    p=len(b)-len(o.unused_data); 
    if fl&8: p+=16 if b[p:p+4]==b'PK\x07\x08' else 12
