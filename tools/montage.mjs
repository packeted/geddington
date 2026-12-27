// montage.mjs out.jpg cols cellW cellH files...
import sharp from 'sharp'; const [,,out,cols,w,h,...f]=process.argv; const C=+cols,W=+w,H=+h;
const parts=await Promise.all(f.map(async(x,i)=>({input:await sharp(x).rotate().resize(W-4,H-4,{fit:'inside'}).toBuffer(),left:(i%C)*W,top:Math.floor(i/C)*H})));
await sharp({create:{width:C*W,height:Math.ceil(f.length/C)*H,channels:3,background:'#222'}}).composite(parts).jpeg({quality:85}).toFile(out);
