# contact sheet page from remote thumbnails: sheet.py out.html cols size  name|url ...
import sys
out,cols,size=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
items=[l.rstrip('\n').split('|') for l in sys.stdin if l.strip()]
h=''.join(f'<figure><img src="{u}" referrerpolicy="no-referrer"><figcaption>{n}</figcaption></figure>' for n,u in items)
open(out,'w').write(f'''<!doctype html><meta charset=utf-8><style>body{{margin:0;background:#222;color:#fff;font:12px sans-serif;display:grid;grid-template-columns:repeat({cols},1fr);gap:4px}}figure{{margin:0}}img{{width:100%;height:{size}px;object-fit:cover;display:block}}figcaption{{padding:1px 3px}}</style>{h}<script>Promise.all([...document.images].map(i=>i.decode().catch(()=>0))).then(()=>window.__ready=1)</script>''')
