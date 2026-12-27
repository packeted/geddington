// What stands still: houses, walls, roads. Each patch gets lighter versions for when it is far off and for its shadow,
// made in the background once the year is up, nearest first. Then the page's own copy of its corners can go.
import * as THREE from 'three'; import { ready, lighten } from './lod.js'; import { reach } from './flock.js';
const EYE = [.02, .05, .12, .3], SUN = [.015, .045, .14]; const wait = (ms) => new Promise(r => setTimeout(r, ms));
export class Still {
  constructor(gfx) { this.g = gfx; this.L = []; this.run = 0; try { this.w = new Worker(new URL('./lodwork.js', import.meta.url), { type: 'module' }); this.w.onmessage = ({ data }) => { const f = this.on; this.on = null; f?.(data); }; this.w.onerror = () => { this.w = null; const f = this.on; this.on = null; f?.(null); }; } catch { this.w = null; } }
  clear() { this.run++; for (const s of this.L) { s.o.geometry = s.main[0].geo; for (const v of [...s.main.slice(1), ...s.shad]) if (v?.geo && v.geo !== s.main[0].geo) v.geo.dispose(); } this.L = []; }
  /** eye, sun: how far out each version may be. fine: carved work, where the turn of the surface matters as well as its place. */
  add(o, eye = EYE, sun = SUN, fine = 0) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const s = { o, main: [{ geo: o.geometry, e: 0 }], shad: [], eye, sun, fine, ball: o.geometry.boundingSphere }; if (fine) { o.updateWorldMatrix(true, false); s.ball = s.ball.clone().applyMatrix4(o.matrixWorld); } o.userData.still = s; this.L.push(s); }
  /** Pick each patch's version for the eye, or for shadow map v. Carving shows its loss sooner than a wall does. */
  pass(v) { const [x, y, z] = this.g.eye, k = this.g.fine; for (const s of this.L) { const o = s.o; if (v >= 0) { if (s.sun) o.geometry = (v && s.shad[v - 1] || s.main[0]).geo; continue; } const b = s.ball, d = Math.hypot(b.center.x - x, b.center.y - y, b.center.z - z) - b.radius; let i = s.main.length - 1; while (i && d < reach(s.main[i].e) * k * (s.fine ? 2.7 : 1)) i--; o.geometry = s.main[i].geo; } }
  ask(d) { return new Promise(ok => { this.on = ok; this.w.postMessage(d); }); }
  async work() {
    const run = ++this.run; if (!await ready) return; await wait(300); const [x, , z] = this.g.eye, q = this.L.filter(s => s.main.length < 2 && !s.done).sort((a, b) => Math.hypot(a.ball.center.x - x, a.ball.center.z - z) - Math.hypot(b.ball.center.x - x, b.ball.center.z - z));
    for (const s of q) { if (run !== this.run) return; const g = s.main[0].geo, a = g.attributes, d = { id: 1, p: a.position.array, n: a.normal.array, ns: a.normal.itemSize, u: a.uv.array, c: a.ly.array, x: a.ex.array, i: g.index.array, eye: s.eye, sun: s.sun, fine: s.fine }; let r = null; if (d.i.length > 600) { if (this.w) r = await this.ask(d); if (!this.w) { await wait(60); if (run !== this.run) return; r = lighten(d, s.eye, s.sun, s.fine); } } if (run !== this.run) return; s.done = 1; if (!r?.main) continue;
      const part = (I) => { const o = new THREE.BufferGeometry(); for (const k in a) o.setAttribute(k, a[k]); o.setIndex(new THREE.BufferAttribute(I, 1)); o.boundingSphere = g.boundingSphere; return o; }, bare = (I) => { const o = new THREE.BufferGeometry(); o.setAttribute('position', a.position); o.setAttribute('normal', a.normal); o.setIndex(new THREE.BufferAttribute(I, 1)); o.boundingSphere = g.boundingSphere; return o; }; for (const [e, I] of r.main) s.main.push({ geo: part(I), e }); s.shad = r.shad.map(([e, I]) => ({ geo: bare(I), e })); }
    this.full = 1;
  }
}
