// Read the LIDAR tiles and report basic facts.
import { fromFile } from 'geotiff'; import fs from 'node:fs';
for (const n of ['dtm','fz','lz','far','farfz']) { const f=`data/raw/${n}.tif`; if(!fs.existsSync(f)) continue; try { const t=await fromFile(f), im=await t.getImage(), r=(await im.readRasters())[0]; let a=1e9,b=-1e9,bad=0; for(const v of r){ if(!(v>-100&&v<2000)){bad++;continue;} if(v<a)a=v; if(v>b)b=v;} console.log(n,im.getWidth(),im.getHeight(),im.getBoundingBox(),'min',a.toFixed(1),'max',b.toFixed(1),'nodata',bad); } catch(e){ console.log(n,e.message.slice(0,200)); } }
