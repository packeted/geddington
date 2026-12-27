// Get the data ready to be sent: node tools/ship.mjs
// Shapes are kept in site/data/*.bin. Here they are put in an order that packs tighter, squeezed, and written as text, so that
// any server will pass them on; people are written one file each, and the Cross in two halves, new and weathered, so that a year only sends for what it needs.
// Half-size pictures for phones go in site/tex/m (only made when missing or out of date).
import fs from 'node:fs'; import zlib from 'node:zlib'; import { pathToFileURL } from 'node:url';
const S = 'site', D = S + '/data/', text = (f, b) => { const z = zlib.gzipSync(b, { level: 9 }), L = []; for (let i = 0; i < z.length; i += 49152) L.push(z.subarray(i, i + 49152).toString('base64')); fs.writeFileSync(D + f, '[\n' + L.map(s => JSON.stringify(s)).join(',\n') + '\n]'); return z.length; };
/** Differences between neighbours, small ones as small numbers, low bytes then high bytes, one column at a time. */
const d16 = (u, C) => { const n = u.length / C, o = Buffer.alloc(n * C * 2); for (let k = 0; k < C; k++) { let p = 0; for (let i = 0; i < n; i++) { const v = u[i * C + k], q = (v - p) << 16 >> 16, z = (q << 1 ^ q >> 15) & 65535; p = v; o[k * 2 * n + i] = z & 255; o[(k * 2 + 1) * n + i] = z >> 8; } } return o; };
const d8 = (u, C) => { const n = u.length / C, o = Buffer.alloc(n * C); for (let k = 0; k < C; k++) { let p = 0; for (let i = 0; i < n; i++) { const v = u[i * C + k]; o[k * n + i] = (v - p) & 255; p = v; } } return o; };
export const WIDE = [0, 2, 4, 12, 14], BYTES = [6, 7, 8, 9, 10, 11, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27];
export function ship() {
  let t = 0; for (const f of fs.readdirSync(D)) if (f.endsWith('.bin') && f !== 'people.bin' && f !== 'cross.bin') t += text(f.slice(0, -4) + '-data.json', fs.readFileSync(D + f));
  fs.mkdirSync(D + 'fig', { recursive: true }); const J = JSON.parse(fs.readFileSync(D + 'people.json')), B = fs.readFileSync(D + 'people.bin'), seen = new Set(), u16 = (at, n) => new Uint16Array(B.buffer.slice(B.byteOffset + at, B.byteOffset + at + n * 2));
  for (const [id, f] of Object.entries(J)) { if (seen.has(f.v)) continue; seen.add(f.v); const n = f.n, P = new Uint16Array(n * 5), R = Buffer.alloc(n * 18); for (let i = 0; i < n; i++) { const o = f.v + i * 28; WIDE.forEach((k, j) => P[i * 5 + j] = B.readUInt16LE(o + k)); BYTES.forEach((k, j) => R[i * 18 + j] = B[o + k]); } t += text(`fig/${id}.json`, Buffer.concat([d16(P, 5), d8(R, 18), ...f.lod.map(([at, k]) => d16(u16(at, k), 1))])); }
  const h = JSON.parse(fs.readFileSync(D + 'cross.json')), C = fs.readFileSync(D + 'cross.bin'); { let o = 0; const Q = { old: [], new: [] }; for (const m of h.m) { const z = m.n * 10 + m.t * 9; Q[/_new/.test(m.k) ? 'new' : 'old'].push(C.subarray(o, o + z)); o += z; } if (o !== C.length) throw new Error('the Cross does not add up: ' + o + ' of ' + C.length); for (const k in Q) t += text(`cross-${k}-data.json`, Buffer.concat(Q[k])); }
  return [seen.size, t];
}
/** Half as wide and high. Sheets marked d hold four pictures, which are kept from running into each other. */
export async function small() {
  const sharp = (await import('sharp')).default, T = S + '/tex/'; fs.mkdirSync(T + 'm', { recursive: true }); let n = 0, b = 0; for (const f of fs.readdirSync(T)) {
    if (!/^(c|d|p)_.*\.webp$/.test(f)) continue; const o = T + 'm/' + f; if (!fs.existsSync(o) || fs.statSync(o).mtimeMs < fs.statSync(T + f).mtimeMs) { const m = await sharp(T + f).metadata(), w = m.width / 2, h = m.height / 2; let im; if (f[0] === 'd') { const L = []; for (const x of [0, 1]) for (const y of [0, 1]) L.push({ input: await sharp(T + f).extract({ left: x * w, top: y * h, width: w, height: h }).resize(w / 2, h / 2, { kernel: 'lanczos3' }).png().toBuffer(), left: x * w / 2, top: y * h / 2 }); im = sharp({ create: { width: w, height: h, channels: 3, background: '#000' } }).composite(L); } else im = sharp(T + f).resize(w, h, { kernel: 'lanczos3' }); await im.webp({ quality: f[0] === 'd' || /_n\.webp$/.test(f) ? 88 : 86, alphaQuality: 95, effort: 6, smartSubsample: true }).toFile(o); n++; } b += fs.statSync(o).size; } return [n, b];
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) { const [a, b] = ship(); console.log(a, 'figures;', (b / 1e6).toFixed(1), 'MB of shapes'); const [c, d] = await small(); console.log(c, 'small pictures made;', (d / 1e6).toFixed(1), 'MB in all'); }
