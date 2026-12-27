// The two crews at the Squirt: repaint the scanned firefighter's kit. node tools/firekit.mjs -> site/tex/p_fire*.webp, p_cf*.webp
import fs from 'node:fs'; import sharp from 'sharp'; import { tga } from './rig.mjs';
const W = 2048, H = 1536, D = (b) => `assets/rb/${b}/Textures/`, min = Math.min, max = Math.max;
const raw = async (im) => (await im.removeAlpha().raw().toBuffer({ resolveWithObject: true })), get = async (f, s) => raw(sharp(await tga(f).img.resize(s, s, { kernel: 'lanczos3' }).png().toBuffer()));
const find = (b, k) => D(b) + fs.readdirSync(D(b)).find(f => f.endsWith(`_${k}_color.tga`));
const body = await get(find('Fire_Male_01', 'body'), 1024), hel = await get(find('Fire_Male_01', 'helmet'), 512), heads = { a: await get(find('Fire_Male_01', 'head'), 1024), b: await get(find('Fire_Male_05', 'head'), 1024) };
const inb = (x, y, a) => a.some(([x0, y0, x1, y1]) => x >= x0 && x < x1 && y >= y0 && y < y1);
const kit = (x, y) => (x < 312 && y < 488) || (x > 714 && y < 488) || (x > 318 && x < 707 && y < 742) || (y > 518 && y < 884 && ((x < 322 && !(x > 246 && y > 732)) || (x > 703 && !(x < 779 && y > 732))));
const band = (x, y) => (x > 318 && x < 707) ? inb(x, y, [[318, 36, 707, 80], [318, 148, 707, 204], [318, 508, 707, 570], [318, 640, 707, 686]]) && !(y > 500 && y < 514 && x > 410 && x < 460) : y < 488 ? y > 320 && y < 408 : inb(x, y, [[0, 648, 322, 712], [703, 648, 1024, 712], [0, 754, 246, 802], [779, 750, 1024, 802]]) && !inb(x, y, [[118, 520, 200, 662], [830, 520, 915, 655]]) && !inb(x, y, [[46, 706, 142, 756], [880, 700, 976, 752]]);
const noise = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };
/** cloth: colour the fabric becomes; k: how bright a scanned dark pixel should be read. */
function dress(cloth, helmet, head, lime) {
  const O = Buffer.alloc(W * H * 4); for (let i = 0; i < O.length; i += 4) O.set([40, 34, 30, 255], i); const put = (src, s, X, Y, f) => { const d = src.data, c = src.info.channels; for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const p = (y * s + x) * c, q = ((Y + y) * W + X + x) * 4, v = f ? f(x, y, d[p], d[p + 1], d[p + 2], (a, b) => { const e = (b * s + a) * c; return [d[e], d[e + 1], d[e + 2]]; }) : [d[p], d[p + 1], d[p + 2]]; O[q] = v[0]; O[q + 1] = v[1]; O[q + 2] = v[2]; } };
  put(head, 1024, 0, 0);
  put(body, 1024, 1024, 0, (x, y, r, g, b, at) => { if (!kit(x, y)) return [r, g, b];
    if (inb(x, y, [[458, 228, 568, 264]])) [r, g, b] = at(x, y + 38); if (inb(x, y, [[410, 496, 460, 515]])) [r, g, b] = at(x, y - 22); // maker's name
    const badge = inb(x, y, [[130, 590, 187, 657], [846, 588, 900, 655]]); if (badge) { const v = 178 + 16 * noise(x >> 1, y >> 1); r = g = b = v; }
    if (lime && inb(x, y, [[46, 686, 142, 766], [880, 686, 976, 758]]) && y > 708) { const v = r / 200; return [34 * v + 6, 38 * v + 6, 50 * v + 8]; } const L = (r * .3 + g * .59 + b * .11) / 255, mx = max(r, g, b), mn = min(r, g, b), sat = mx ? (mx - mn) / mx : 0, yel = sat > .55 && r > 110 && g > 90 && b < 110 && r >= g * .95; if (yel && !badge) return lime ? [205, 218, 74].map(v => v * (.72 + .28 * r / 235)) : [min(255, r * .86), min(255, g * 1.02), b * .7];
    if (band(x, y) && L > .3) return [min(255, r * 1.05), min(255, g * 1.06), min(255, b * 1.06)]; if (L < .012) return [r, g, b];
    const s = L > .3 ? L / .74 : L / .118, m = max(.45, min(1.45, .35 + .65 * s)) * (.97 + .06 * noise(x, y)); return cloth.map(v => min(255, v * m)); });
  put(hel, 512, 512, 1024, helmet && ((x, y, r, g, b) => { const mx = max(r, g, b), mn = min(r, g, b); if (mx > 90 && (mx - mn) / mx > .45 && r > b * 1.5) { const v = min(245, mx * 1.02); return [v, v, v * .98]; } return [r, g, b]; }));
  return sharp(O, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 84, alphaQuality: 80, effort: 5, exact: true }); }
const DARK = [40, 43, 50], TAN = [122, 100, 71]; await Promise.all([['fireA', DARK, 0, 'a'], ['fireB', DARK, 0, 'b'], ['cfA', TAN, 0, 'a'], ['cfB', TAN, 0, 'b'], ['cfW', TAN, 1, 'b']].map(([n, c, w, h]) => dress(c, w, heads[h], c === TAN).toFile(`site/tex/p_${n}.webp`)));
