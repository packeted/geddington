// Many copies of one thing. Before each picture is made, the view itself and then each shadow map, only the copies that can
// be seen in it are sent to the graphics card, each in a version as fine as its distance calls for.
import * as THREE from 'three'; import { weld, thin, back, able } from './lod.js';
/** How far off a shape may be before an error of e metres is smaller than a dot on a sharp screen. */
export const REACH = 1500, reach = (e) => e * REACH;
/** Just the corners a set of faces uses, as a shape of its own. */
export function compact(g, I) { const n = g.attributes.position.count, to = new Int32Array(n).fill(-1), at = []; const J = I.map(v => { if (to[v] < 0) { to[v] = at.length; at.push(v); } return to[v]; }), o = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(g.attributes)) { const w = a.itemSize, A = new a.array.constructor(at.length * w); for (let q = 0; q < at.length; q++) for (let j = 0; j < w; j++) A[q * w + j] = a.array[at[q] * w + j]; o.setAttribute(k, new THREE.BufferAttribute(A, w, a.normalized)); } o.setIndex(new THREE.BufferAttribute(at.length > 65535 ? Uint32Array.from(J) : Uint16Array.from(J), 1)); return o; }
/** A shape from the builders, and its lighter versions: [{ geo, e }], finest first. */
export function levels(g, errs = [.003, .009, .024, .06, .15]) { const T = g.index.count / 3, L = [{ geo: g, e: 0 }]; if (T < 260) return L; if (!able()) return L; const w = weld({ p: g.attributes.position.array, n: g.attributes.normal.array, ns: g.attributes.normal.itemSize, u: g.attributes.uv.array, c: g.attributes.ly.array, x: g.attributes.ex.array, i: g.index.array }); let I = w.I, last = T; for (const e of errs) { I = thin(w, e, I, 40); const t = I.length / 3; if (t > last * .72) continue; L.push({ geo: compact(g, back(w, I)), e }); last = t; if (t < 90) break; } return L; }
export class Flock {
  /** lods: [{ geo, to }], finest first, each used out to `to` metres. sh: which of them throws the shadow in each map, -1 for none. names: the per-copy values, or none for plain placing. */
  constructor(gfx, parent, { lods, mat, sm, names = null, sh = [0, 0, 0, -1], cast = 1e9, max = 1e9, color = 0, order = 0 }) { Object.assign(this, { g: gfx, parent, lods, mat, sm, names, sh, cast, max, color, order, size: names ? names.length * 4 : 16, of: [], sets: [[], [], [], [], []], on: 0 }); gfx.flocks.add(this); }
  /** A store for n copies: d their values, s the ball round each. */
  store(n, c) { const m = { d: new Float32Array(n * this.size), s: new Float32Array(n * 4), n: 0, max: n, c }; this.of.push(m); return m; }
  /** Room for twice as many. */
  widen(m) { const d = new Float32Array(m.d.length * 2), s = new Float32Array(m.s.length * 2); d.set(m.d); s.set(m.s); m.d = d; m.s = s; m.max *= 2; }
  set(v, l) {
    const L = this.sets[v + 1]; if (L[l]) return L[l]; const base = this.lods[l].geo, mat = v < 0 ? this.mat : this.sm, q = { k: 0, cap: 0 }; let o; if (this.names) { const g = new THREE.InstancedBufferGeometry(); for (const k in base.attributes) g.setAttribute(k, base.attributes[k]); g.setIndex(base.index); o = new THREE.Mesh(g, mat); } else { o = new THREE.InstancedMesh(base, mat, 0); } o.frustumCulled = false; o.visible = false; o.renderOrder = this.order; o.name = 'flock ' + (this.names?.join('') || ''); q.o = o; this.parent.add(o); return L[l] = q;
  }
  grow(q, k) { const n = Math.max(8, q.cap * 2, k), old = q.b; q.cap = n; q.b = new Float32Array(n * this.size); if (old) q.b.set(old); if (this.names) { const g = q.o.geometry, I = new THREE.InstancedInterleavedBuffer(q.b, this.size, 1); I.setUsage(THREE.DynamicDrawUsage); q.I = I; this.names.forEach((k, j) => g.setAttribute(k, new THREE.InterleavedBufferAttribute(I, 4, j * 4))); } else { if (old) q.o.dispose(); q.I = q.o.instanceMatrix = new THREE.InstancedBufferAttribute(q.b, 16); q.I.setUsage(THREE.DynamicDrawUsage); if (this.color) { const c = new Float32Array(n * 3); if (q.c) c.set(q.c); q.c = c; q.o.instanceColor = new THREE.InstancedBufferAttribute(c, 3); q.o.instanceColor.setUsage(THREE.DynamicDrawUsage); } } }
  /** Choose what to send. v: -1 for the view, 0 to 3 for the shadow maps. */
  pass(v) {
    const { g, size: Z, lods } = this, S = this.sets, [ex, ey, ez] = g.eye, fine = g.fine; if (S[this.on]) for (const q of S[this.on]) if (q) q.o.visible = false; this.on = v + 1; const T = S[v + 1]; for (const q of T) if (q) q.k = 0; const fix = v < 0 ? -1 : this.sh[v]; if (v >= 0 && fix < 0) return;
    for (const m of this.of) { const { d, s, c } = m, run = (a, b, all) => {
      for (let i = a; i < b; i++) { const j = i * 4, x = s[j], y = s[j + 1], z = s[j + 2], r = s[j + 3], e = Math.sqrt((x - ex) ** 2 + (y - ey) ** 2 + (z - ez) ** 2); let l; if (v < 0) { if (e > this.max || r < e * g.dot || !all && !g.sees(x, y, z, r)) continue; l = 0; while (l < lods.length - 1 && e > lods[l].to * (lods[l].own ? 1 : fine)) l++; } else { if (e > this.cast || !g.casts(v, x, y, z, r)) continue; l = fix; if (this.byDist) while (l < lods.length - 1 && e > (lods[l].st ?? lods[l].to)) l++; }
        const q = T[l] || this.set(v, l), k = q.k++; if (q.k > q.cap) this.grow(q, q.k); const B = q.b, o = k * Z, h = i * Z; for (let t = 0; t < Z; t++) B[o + t] = d[h + t]; if (c && v < 0) { q.c[k * 3] = c[0]; q.c[k * 3 + 1] = c[1]; q.c[k * 3 + 2] = c[2]; } } };
      if (m.cells) for (const C of m.cells) { if (v < 0) { const e = Math.hypot(C.x - ex, C.y - ey, C.z - ez) - C.r; if (e > this.max || !g.sees(C.x, C.y, C.z, C.r)) continue; } else if (Math.hypot(C.x - ex, C.y - ey, C.z - ez) - C.r > this.cast || !g.casts(v, C.x, C.y, C.z, C.r)) continue; run(C.a, C.b, 0); } else run(0, m.n, 0); }
    for (const q of T) if (q?.k) { q.o.visible = true; if (this.names) q.o.geometry.instanceCount = q.k; else q.o.count = q.k; const I = q.I; I.clearUpdateRanges(); I.addUpdateRange(0, q.k * Z); I.needsUpdate = true; if (q.c && v < 0) q.o.instanceColor.needsUpdate = true; }
  }
  clear() { for (const m of this.of) m.n = 0; }
  dispose() { for (const L of this.sets) for (const q of L) if (q) { this.parent.remove(q.o); if (this.names) q.o.geometry.dispose(); else q.o.dispose(); } for (const l of this.lods) l.geo.dispose(); this.g.flocks.delete(this); this.sets = [[], [], [], [], []]; }
}
