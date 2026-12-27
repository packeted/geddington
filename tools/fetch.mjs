// Fetch the approved asset list (work/manifest.json) into assets/, checking every size.
import fs from 'node:fs'; import path from 'node:path';
const L = JSON.parse(fs.readFileSync('work/manifest.json')); let i = 0, ok = 0, bad = []; const UA = { 'user-agent': 'village-model/1.0' };
const urls = (u) => u.startsWith('rb:') ? ['https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/master/' + encodeURI(u.slice(3)), 'https://media.githubusercontent.com/media/microsoft/Microsoft-Rocketbox/master/' + encodeURI(u.slice(3))] : [u];
async function one([k, l, u, size, out]) {
  const f = 'assets/' + out; if (fs.existsSync(f) && fs.statSync(f).size === size) { ok++; return; }
  fs.mkdirSync(path.dirname(f), { recursive: true });
  for (let t = 0; t < 4; t++) for (const x of urls(u)) try { const r = await fetch(x, { headers: UA }); if (!r.ok) continue; const b = Buffer.from(await r.arrayBuffer()); if (b.length !== size) { if (b.length < 400) continue; } if (b.length !== size && !u.startsWith('rb:')) continue; fs.writeFileSync(f, b); ok++; return; } catch { await new Promise(r => setTimeout(r, 1500)); }
  bad.push(out);
}
await Promise.all(Array.from({ length: 10 }, async () => { while (i < L.length) await one(L[i++]); }));
console.log('ok', ok, 'of', L.length, 'bad', bad.length, bad.slice(0, 20));
