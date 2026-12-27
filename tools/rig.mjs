// Rocketbox people: read, reduce to a 26-bone skeleton, re-pose to one shared bind pose, weld.
import { load, THREE } from './fbx.mjs'; import fs from 'node:fs'; import sharp from 'sharp';
export const BONES = ['Pelvis','Spine','Spine1','Spine2','Neck','Head','L_Clavicle','L_UpperArm','L_Forearm','L_Hand','L_Finger2','L_Finger21','R_Clavicle','R_UpperArm','R_Forearm','R_Hand','R_Finger2','R_Finger21','L_Thigh','L_Calf','L_Foot','L_Toe0','R_Thigh','R_Calf','R_Foot','R_Toe0'];
export const PARENT = [-1,0,1,2,3,4, 3,6,7,8,9,10, 3,12,13,14,15,16, 0,18,19,20, 0,22,23,24];
export const BI = Object.fromEntries(BONES.map((b, i) => [b, i]));
/** Which kept bone stands in for a rig bone. */
export function core(name) { let n = name.replace(/^Bip\d+_?/, ''); if (n in BI) return BI[n]; const m = n.match(/^([LR])_Finger(\d)(\d?)$/); if (m) return m[2] === '0' ? BI[m[1] + '_Hand'] : BI[m[1] + (m[3] ? '_Finger21' : '_Finger2')]; if (n === '' ) return 0; if (/Nub|Footsteps/.test(n)) return -1; return BI.Head; }
const M = THREE.Matrix4, V = THREE.Vector3;
export function rest(g) { g.updateMatrixWorld(true); const R = new Array(26); g.traverse(o => { if (o.isBone) { const n = o.name.replace(/^Bip\d+_?/, ''); if (n in BI) R[BI[n]] = o.matrixWorld.clone(); } }); return R; }
export function restOf(mesh) { const R = new Array(26); mesh.skeleton.bones.forEach((b, i) => { const n = b.name.replace(/^Bip\d+_?/, ''); if (n in BI) R[BI[n]] = mesh.skeleton.boneInverses[i].clone().invert(); }); return R; }
/** Read an avatar; canon = bind matrices of the shared skeleton (or null to keep its own). Units become metres. */
export function avatar(name, canon) {
  const g = load(`assets/rb/${name}/Export/${name}.fbx`); g.updateMatrixWorld(true); let mesh; g.traverse(o => { if (o.isSkinnedMesh) mesh = o; });
  const own = restOf(mesh), R = canon || own, T = own.map((m, i) => R[i].clone().multiply(m.clone().invert())), map = mesh.skeleton.bones.map(b => core(b.name));
  const G = mesh.geometry, P = G.attributes.position, N = G.attributes.normal, U = G.attributes.uv, SI = G.attributes.skinIndex, SW = G.attributes.skinWeight, bm = mesh.bindMatrix, n = P.count;
  const mats = [].concat(mesh.material).map(m => m.name), group = new Uint8Array(n); for (const q of G.groups.length ? G.groups : [{ start: 0, count: n, materialIndex: 0 }]) group.fill(q.materialIndex, q.start, q.start + q.count);
  const out = { name, mats, pos: [], nor: [], uv: [], si: [], sw: [], mat: [], idx: [], R }, key = new Map(), v = new V(), w = new V(), a = new V(), b = new V(), nm = new THREE.Matrix3();
  for (let i = 0; i < n; i++) {
    const W = new Map(); let s = 0; for (let k = 0; k < 4; k++) { const x = SW.getComponent(i, k); if (x > 0) { const c = Math.max(0, map[SI.getComponent(i, k)]); W.set(c, (W.get(c) || 0) + x); s += x; } }
    let L = [...W].sort((p, q) => q[1] - p[1]).slice(0, 4); s = L.reduce((p, q) => p + q[1], 0); L = L.map(q => [q[0], q[1] / s]); while (L.length < 4) L.push([0, 0]);
    v.fromBufferAttribute(P, i).applyMatrix4(bm); w.fromBufferAttribute(N, i); a.set(0, 0, 0); b.set(0, 0, 0); const t = new V();
    for (const [c, x] of L) if (x) { a.addScaledVector(t.copy(v).applyMatrix4(T[c]), x); b.addScaledVector(t.copy(w).transformDirection(T[c]), x); } b.normalize();
    const u = U.getX(i), vv = U.getY(i), k = [a.x.toFixed(2), a.y.toFixed(2), a.z.toFixed(2), b.x.toFixed(2), b.y.toFixed(2), b.z.toFixed(2), u.toFixed(4), vv.toFixed(4), group[i]].join();
    let j = key.get(k); if (j === undefined) { j = out.pos.length / 3; key.set(k, j); out.pos.push(a.x / 100, a.y / 100, a.z / 100); out.nor.push(b.x, b.y, b.z); out.uv.push(u, vv); out.si.push(...L.map(q => q[0])); out.sw.push(...L.map(q => q[1])); out.mat.push(group[i]); }
    out.idx.push(j);
  }
  out.height = own[BI.Head].elements[13] / R[BI.Head].elements[13]; return out;
}
/** TGA to raw RGBA (types 2 and 10, 24 or 32 bit). */
export function tga(f) { const b = fs.readFileSync(f), id = b[0], type = b[2], w = b.readUInt16LE(12), h = b.readUInt16LE(14), bpp = b[16] / 8, top = b[17] & 32, o = Buffer.alloc(w * h * 4); let p = 18 + id + (b[1] ? b.readUInt16LE(5) * (b[7] / 8) : 0), i = 0;
  const put = (q) => { const y = Math.floor(i / w), x = i % w, d = ((top ? y : h - 1 - y) * w + x) * 4; if (bpp === 1) { o[d] = o[d + 1] = o[d + 2] = b[q]; o[d + 3] = 255; } else { o[d] = b[q + 2]; o[d + 1] = b[q + 1]; o[d + 2] = b[q]; o[d + 3] = bpp === 4 ? b[q + 3] : 255; } i++; };
  if (type === 2 || type === 3) for (; i < w * h; p += bpp) put(p); else while (i < w * h) { const c = b[p++], n = (c & 127) + 1; if (c & 128) { for (let k = 0; k < n; k++) put(p); p += bpp; } else for (let k = 0; k < n; k++, p += bpp) put(p); }
  return { data: o, w, h, img: sharp(o, { raw: { width: w, height: h, channels: 4 } }) }; }
