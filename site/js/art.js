// Where every picture inside Boughton lies on one sheet, and the sheet itself. tools/art makes the sheet beforehand.
import * as THREE from 'three'; import { tex } from './load.js'; import { LITE } from './light.js';
export const AW = 4096, AH = 4096;
/** Width and height of each picture on the sheet. */
const SIZE = {
  hall: [1536, 872], stair: [1000, 776], little: [880, 744], s1: [784, 640], s2: [784, 680], s3: [784, 680], s4: [784, 680], s5: [784, 304], // ceilings
  lunw: [736, 208], lune: [736, 208], e1: [832, 512], e2: [832, 512], e3: [832, 512], e4: [832, 512], t1: [752, 464], t2: [752, 464], t3: [752, 464], t4: [752, 464], t5: [752, 464], g1: [640, 464], g2: [640, 464], // the ends of the vault, and tapestries
  mon: [416, 480], q0: [192, 240], q1: [192, 240], q2: [192, 240], q3: [192, 240], q4: [192, 240], q5: [192, 240], q6: [192, 240], q7: [192, 240], f0: [240, 432], f1: [240, 432], f2: [240, 432], f3: [240, 432], c1: [480, 432], c2: [480, 432], mad: [240, 304], l1: [352, 272], l2: [352, 272], l3: [352, 272], ov1: [208, 256], ov2: [208, 256], // framed pictures
  sc1: [560, 576], sc2: [560, 576], sc3: [368, 576], stat: [320, 640], bust: [176, 224], pil: [96, 768], corn: [768, 128], tree: [832, 512], // paint and carving on the walls
  r1: [512, 384], r2: [384, 256], r3: [512, 384], r4: [448, 320], mat: [256, 128], flame: [192, 192], flor: [192, 192], dial: [96, 96], boule: [128, 256], glass: [128, 128], delft: [256, 192], famille: [256, 192]
};
const GAP = 10;
/** Laid on shelves, tallest first: x, y, width, height. */
export const ART = (() => { const o = {}; let x = GAP, y = GAP, h = 0; const L = Object.entries(SIZE).sort((a, b) => b[1][1] - a[1][1] || b[1][0] - a[1][0]), rows = []; for (const [k, [w, t]] of L) { let r = rows.find(r => r.x + w + GAP <= AW && t <= r.h); if (!r) { r = { x: GAP, y, h: t }; y += t + GAP; rows.push(r); } o[k] = [r.x, r.y, w, t]; r.x += w + GAP; } o.foot = y; return o; })();
/** A function giving the place on the sheet for a point, from how far across and how far up the picture it is. */
export const uvOf = (k, f) => { const [x, y, w, h] = ART[k]; return (p) => { const [s, t] = f(p); return [(x + 1 + s * (w - 2)) / AW, (y + 1 + (1 - t) * (h - 2)) / AH]; }; };
let sheet = null; export const held = { value: null };
/** Fetch the sheet once; a phone gets it at half the size. Until it comes the walls show a plain brown. */
export function artSheet() { if (!held.value) { const t = new THREE.DataTexture(new Uint8Array([88, 70, 48, 255]), 1, 1); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; held.value = t; } return sheet ??= tex(`tex/${LITE ? 'm/' : ''}p_rooms.webp`, { srgb: 1, clamp: 1, an: LITE ? 4 : 12 }).then(t => { held.value.dispose(); held.value = t; }); }
