// Where feet go: ground, pavement, the Cross steps, the bridge, the church floor. And what stops you walking through walls.
import { TURN } from './cross.js'; import { screens } from './pins.js'; import { onBridge, BR, CH, LO } from './landmarks.js'; import { RB, onRoadBridge } from './roadbridge.js'; import { DV, toDove, doveWalls } from './west.js'; import { layout, TOW, towerY } from './nave.js'; import { RM, deck, hold, within } from './rooms.js'; import { toHouse, fromHouse } from './boughton.js'; import { HOUSE_Y } from './park.js'; import { sin, cos, hypot, abs, max, min, floor, clamp, PI, atan2 } from './util.js';
const cc = cos(CH.a), cs = sin(CH.a), apart = (s, x, z) => { const dx = s[2] - s[0], dz = s[3] - s[1], t = clamp(((x - s[0]) * dx + (z - s[1]) * dz) / (dx * dx + dz * dz)); return hypot(x - s[0] - dx * t, z - s[1] - dz * t); };
const wp = (u) => u < 11.8 ? u : 11.8 + (u - 11.8) * .638, wi = (u) => u < 11.8 ? u : 11.8 + (u - 11.8) / .638; // the chancel's length, set from the laser survey
export const toChurch = (x, z) => { const u = x - CH.x, v = z - CH.z; return [wi(u * cc + v * cs), -u * cs + v * cc]; };
export const fromChurch = (x, z) => (x = wp(x), [CH.x + x * cc - z * cs, CH.z + x * cs + z * cc]);
/** The highest thing that can be jumped, in metres; how far the feet are drawn up in going over; and how far from a house wall a high jump keeps. */
export const LOW = 1.65, TUCK = .3, EAVES = .85;
export class Floor {
  constructor(world) { this.w = world; this.setup(); }
  setup() {
    const w = this.w, era = w.era, med = era < 1400, S = this.seg = [], C = this.post = []; this.grid = new Map(); this.boxes = [];
    // Buildings as turned boxes, kept in a coarse grid. The church is described wall by wall so people can go in.
    for (const b of w.boxes) if (w.park || hypot(b[0] - CH.x, b[1] - CH.z) > 6 && hypot(b[0] - fromChurch(15, 0)[0], b[1] - fromChurch(15, 0)[1]) > 3 && hypot(b[0] - DV.x, b[1] - DV.z) > 3) this.box(b); this.dove = med ? [] : doveWalls();
    const T = .4, add = (x0, z0, x1, z1, t = T) => { const a = fromChurch(x0, z0), b = fromChurch(x1, z1); S.push([a[0], a[1], b[0], b[1], t]); }; const az = 7.18, hz = 2.73, n0 = -11.43, ea = 11.43, ce = 18.33, door = [-7.1, -5.7];
    add(n0, az, door[0], az); add(door[1], az, ea, az); if (med) add(n0, -az, ea, -az); else { add(n0, -az, 6.03, -az); add(6.03, -az, 6.03, -3.4); add(6.4, -3.47, ea, -3.47); add(11.33, -3.85, 11.33, -6.4); add(6.4, -6.4, 11.33, -6.4); } add(ea, az, ea, hz); if (med) add(ea, -az, ea, -hz); add(ea, hz, ce, hz); add(ea, -hz, ce, -hz); add(ce, hz, ce, -hz); if (med) add(n0, az, n0, -az); else { add(n0, az, n0, 3.5); add(n0, -3.5, n0, -az); const X = -10.95, t0 = TOW.z0 - .3, t1 = TOW.z1 + .3; add(X, 3.4, X, 1.3, .3); add(X, -2.0, X, -3.4, .3); add(X, 1.3, -12.0, 1.3, .3); add(X, -2.0, -12.0, -2.0, .3); add(-12.2, t1, TOW.x0, t1, .3); add(-12.2, t0, TOW.x0, t0, .3); add(TOW.x0 - .3, t1, TOW.x0 - .3, t0, .3); const hi = (x0, z0, x1, z1, k) => { add(x0, z0, x1, z1, .05); S.at(-1)[5] = k; }; hi(TOW.px, TOW.sz, TOW.px, TOW.z1, 1); hi(-12.3, TOW.sz, -14.72, TOW.sz, 1); hi(-12.75, TOW.sz, -15.5, TOW.sz, -1); hi(-12.75, TOW.sz, -12.75, TOW.z0, -1); hi(-11.06, 1.0, -11.06, .3, 0); hi(-11.06, -1.7, -11.06, -.8, 0); add(door[0] - .6, az, door[0] - .6, az + 3.2, .25); add(door[1] + .6, az, door[1] + .6, az + 3.2, .25); }
    const post = (x, z, r) => { const p = fromChurch(x, z); C.push([p[0], p[1], r]); }, block = (x, z, hx, hz) => this.box([CH.x + x * cc - z * cs, CH.z + x * cs + z * cc, CH.a, hx, hz]); for (const z of [-3.47, 3.47]) { for (const x of [-10.75, -5.91, -1.15, 3.95]) post(x, z, .56); if (med || z > 0) for (const x of [8.1, 11.5]) post(x, z, .52); } if (!med) { block(9.1, -3.47, 2.6, .38); block(4.55, -3.47, .2, .38); for (const x of [6.25, 9.95]) if (x > 8) block(x, 3.47, 1.3, .1); else { block(5.27, 3.47, .33, .1); block(7.23, 3.47, .33, .1); } }
    { const q = med ? 1.68 : 2.23; for (const s of [1, -1]) { block(4.0, s * (q + 3.1) / 2, .4, (3.1 - q) / 2 + .1); if (!med) block(4.0, s * 1.45, .1, .72); } block(3.95, 3.98, .35, .17); block(3.95, 6.7, .35, .25); if (!med) for (const z of [4.45, 6.15]) block(3.95, z, .1, .33); } block(med ? 14.9 : 14.05, 0, .45, med ? 1.3 : 1.64); for (const q of layout(era).solid) block(...q); if (!med) for (const s of [1, -1]) block(11.74, s * 1.47, .06, .73);
    if (era !== 1290 && era !== 1293 && era !== 1250) C.push([w.cross.x, w.cross.z, 1.25]); for (const b of w.extra || []) this.box(b); for (const b of w.piers || []) this.box(b); if (!w.park) { if (era > 1760) this.box([-3.1, 5.6, .63, 1.35, 1.1, 1.25]); if (era > 1920) C.push([52.5, 9, 1.8]); } else C.length = 0; for (const p of w.posts || []) C.push(p); C.push(...(w.stops || []));
    for (const t of w.trees.list) if (t[3] > 6 && (hypot(t[0], t[2]) < 420 || t[0] < -330 && t[0] > -1010 && t[2] > -520 && t[2] < 120)) this.cell(t[0], t[2], .5).forEach(k => k.c.push([t[0], t[2], t[3] * .035 + .1])); for (const c of C) this.cell(c[0], c[1], c[2] + .5).forEach(k => k.c.push(c));
    this.road = era > 1900;
  }
  cell(x, z, r) { const o = [], G = this.grid; for (let i = floor((x - r) / 8); i <= floor((x + r) / 8); i++) for (let j = floor((z - r) / 8); j <= floor((z + r) / 8); j++) { const k = i * 4096 + j; let q = G.get(k); if (!q) G.set(k, q = { b: [], c: [] }); o.push(q); } return o; }
  /** A turned box that stops you. Those no higher than LOW can be jumped, so their height is kept. e: a building, with eaves to stay clear of when off the ground. */
  box(b) { const h = b[7] ?? b[5], q = { x: b[0], z: b[1], c: cos(b[2]), s: sin(b[2]), l: b[3], w: b[4], k: b[6] === 2, h: h > .34 && h <= LOW && b[6] !== 2 ? h : 0, e: h < 0 || h > 2 }; this.boxes.push(q); this.cell(b[0], b[1], hypot(b[3], b[4]) + EAVES).forEach(k => k.b.push(q)); }
  /** Top of whatever roof is over this spot, or 0 for open ground. Used when zooming, to pass over buildings. */
  roof(x, z, pad = 1.2) { if (this.rw !== this.w.era) { this.rw = this.w.era; const G = this.rg = new Map(); for (const q of screens(this.w, 1)) { const r = hypot(q[4], q[5]) + 3; for (let i = floor((q[0] - r) / 24); i <= floor((q[0] + r) / 24); i++) for (let j = floor((q[1] - r) / 24); j <= floor((q[1] + r) / 24); j++) { const k = i * 4096 + j; G.get(k)?.push(q) ?? G.set(k, [q]); } } } let t = 0; for (const q of this.rg.get(floor(x / 24) * 4096 + floor(z / 24)) || []) { const u = x - q[0], v = z - q[1]; if (q[6] > t && abs(u * q[2] + v * q[3]) < q[4] + pad && abs(-u * q[3] + v * q[2]) < q[5] + pad) t = q[6]; } return t; }
  inChurch(x, z) { if (this.w.park) return null; const [u, v] = toChurch(x, z); return (u > -11.9 && u < 11.9 && abs(v) < 7.5) || (u > 11.8 && u < 18.7 && abs(v) < 3) || (this.w.era > 1400 && u > -16.7 && u < -11.8 && abs(v + .35) < 2.95) ? [u, v] : null; }
  /** Inside the dovecote, or crouched in one of its doorways. */
  inDove(x, z) { if (this.w.park || !this.dove.length || hypot(x - DV.x, z - DV.z) > 12) return 0; const [u, v] = toDove(x, z), W = DV.w / 2; if (abs(u) > DV.l / 2 + .2 || abs(v) > W + 1) return 0; if (v > W - DV.t - .5) return DV.doors.some(d => abs(u - d + DV.l / 2) < .5) ? 2 : 0; return abs(v) < W - .3 && abs(u) < DV.l / 2 - .3 ? 1 : 0; }
  /** Height of the floor under a point. y is where the feet are now, so the bridge has an over and an under. */
  /** Inside the great house, on whichever floor. */
  /** The name of the room you are in, or nothing outdoors. The state rooms are upstairs, over the covered walk. */
  room(x, z, y) { if (!this.w.park) return this.inChurch(x, z) ? 'church' : ''; const [u, v] = toHouse(x, z), h = y - HOUSE_Y; for (const k in RM) { const r = RM[k]; if (u > r[0] - .3 && u < r[2] + .3 && v > r[1] - .3 && v < r[3] + .3 && (k[0] !== 's' || k === 'stair' || h > 4.5)) return k; } return ''; }
  inHouse(x, z, y) { if (!this.w.park) return false; const [u, v] = toHouse(x, z); return deck(u, v, y - HOUSE_Y) != null; }
  y(x, z, y) {
    if (this.w.park) { const [u, v] = toHouse(x, z), h = deck(u, v, y == null ? null : y - HOUSE_Y); if (h != null) return HOUSE_Y + h; }
    const c = this.inChurch(x, z); if (c) return CH.y + (c[0] < -11.9 && this.w.era > 1400 ? .01 + towerY(c[0], c[1], y == null ? null : y - CH.y) : c[0] > (this.w.era > 1400 ? 13.7 : 15.4) && abs(c[1]) < 2.4 ? .32 : c[0] > 11.5 && abs(c[1]) < 3.2 ? .16 : .01); if (this.inDove(x, z)) return DV.y + .04; const d = onBridge(x, z); if (d != null && (y == null || y > d - 1.1)) return d + .02; const rb = onRoadBridge(x, z); if (rb != null && (y == null || y > rb - 1.1)) return rb; let h = this.w.ground.y(x, z); const X = this.w.cross, r = hypot(x - X.x, z - X.z);
    if (this.w.era !== 1290 && r < 3.7 && X.steps) { const a = atan2(x - X.x, z - X.z) - TURN + PI / 6, k = PI / 3, f = ((a % k) + k) % k - k / 2, R = r * cos(f) / cos(k / 2), i = clamp(floor((X.r - R) / X.tread) + 1, 0, X.steps); if (i > 0) return X.y + i * X.rise; }
    if (this.road) { const m = this.w.ground.mask(x, z, 0); h += .085 * clamp((m + .12) / .54) * (1 - clamp((m - 1.5) / 1.1)); } return h;
  }
  /** Is this spot under the eaves of a building? */
  eaves(x, z) { return (this.grid.get(floor(x / 8) * 4096 + floor(z / 8))?.b || []).some(b => { const dx = x - b.x, dz = z - b.z; return b.e && abs(dx * b.c + dz * b.s) < b.l + EAVES && abs(-dx * b.s + dz * b.c) < b.w + EAVES; }); }
  /** Top of a parapet here, if there is one: the old bridge's walls, or the balustrade of the road bridge. */
  parapet(x, z) {
    if (BR.segs && hypot(x - BR.mx, z - BR.mz) < 42) { const [s, d] = BR.local(x, z), e = d > 0 ? BR.nook(s) : 0; if (s > BR.s0 && s < BR.s1 && abs(d) > BR.w + e - .06 && abs(d) < BR.t + e + .12) return BR.top(s); }
    if (!RB.off && hypot(x - RB.m[0], z - RB.m[1]) < 34) for (const s of RB.segs) if (apart(s, x, z) < s[4] + .1) return this.rail(x, z);
    return -1e9;
  }
  rail(x, z) { return RB.deck(max(RB.s0, min(RB.s1, RB.local(x, z)[0]))) + 1.12; }
  /** Top of the highest low thing under this spot, for feet that can reach hi. y: the floor they left. */
  top(x, z, y, hi) {
    const q = this.grid.get(floor(x / 8) * 4096 + floor(z / 8)), g = q ? this.y(x, z, y) : 0; let t = -1e9; const p = this.parapet(x, z); if (p < hi) t = p; if (!q) return t;
    for (const b of q.b) if (b.h && g + b.h > t && g + b.h < hi) { const dx = x - b.x, dz = z - b.z; if (abs(dx * b.c + dz * b.s) < b.l + .1 && abs(-dx * b.s + dz * b.c) < b.w + .1) t = g + b.h; }
    for (const c of q.c) if (c[4] && g + c[4] > t && g + c[4] < hi && hypot(x - c[0], z - c[1]) < c[2] + .1) t = g + c[4]; return t;
  }
  /** Push a round body of radius r out of whatever it has walked into. A body in the air (p.hi: how high it can clear) goes over low things; p.low is set when a low thing is what stopped it. */
  solve(p, r = .32) {
    const hi = p.hi ?? -1e9, R = p.high ? EAVES : r; let gy = null; const clear = (h) => h && hi > -1e8 && hi > (gy ??= this.y(p.x, p.z, p.y)) + h;
    for (let n = 0; n < 3; n++) {
      let hit = false; const q = this.grid.get(floor(p.x / 8) * 4096 + floor(p.z / 8)), up = onBridge(p.x, p.z), over = up != null && p.y > up - 1.1;
      if (over) { const [s, d] = BR.local(p.x, p.z), m = BR.w - r + .05; if (s > BR.s0 && s < BR.s1 && (d < -m || d > m + BR.nook(s)) && hi < BR.top(s)) { p.low = 1; const k = clamp(d, -m, m + BR.nook(s)) - d; p.x -= BR.uz * k; p.z += BR.ux * k; } }
      let home = 0; if (this.w.park) { const [u, v] = toHouse(p.x, p.z); if (within(u, v)) { const k = { u, v, y: p.y - HOUSE_Y }, up = k.y > 2.5; let out = up ? 1e9 : 0; if (!up && q) for (const b of q.b) if (b.k) { const dx = p.x - b.x, dz = p.z - b.z, e = Math.min(b.l + r - abs(dx * b.c + dz * b.s), b.w + r - abs(-dx * b.s + dz * b.c)); if (e > out) out = e; } if (hold(k, out)) { home = up ? 2 : 1; const g = fromHouse(k.u, k.v); p.x = g[0]; p.z = g[1]; } } } if (home === 2) break;
      if (q && !over) for (const b of q.b) { if (home && b.k) continue; const k0 = b.e ? R : r, dx = p.x - b.x, dz = p.z - b.z, u = dx * b.c + dz * b.s, v = -dx * b.s + dz * b.c, eu = b.l + k0 - abs(u), ev = b.w + k0 - abs(v); if (eu > 0 && ev > 0 && !clear(b.h)) { hit = true; if (b.h) p.low = 1; const k = eu < ev ? [eu * Math.sign(u || 1), 0] : [0, ev * Math.sign(v || 1)]; p.x += k[0] * b.c - k[1] * b.s; p.z += k[0] * b.s + k[1] * b.c; } }
      if (q) for (const c of q.c) { if (c[3] && (p.y > CH.y + 1.4) !== (c[3] > 0)) continue; const dx = p.x - c[0], dz = p.z - c[1], d = hypot(dx, dz) || .01, e = c[2] + r - d; if (e > 0 && !clear(c[4])) { hit = true; if (c[4]) p.low = 1; p.x += dx / d * e; p.z += dz / d * e; } }
      const near = this.w.park ? null : hypot(p.x - CH.x, p.z - CH.z) < 26 ? this.seg : hypot(p.x - DV.x, p.z - DV.z) < 12 ? this.dove : null; if (near) for (const s of near) { if (s[5] && (p.y > CH.y + 1.4) !== (s[5] > 0)) continue; const dx = s[2] - s[0], dz = s[3] - s[1], t = clamp(((p.x - s[0]) * dx + (p.z - s[1]) * dz) / (dx * dx + dz * dz)), ex = p.x - s[0] - dx * t, ez = p.z - s[1] - dz * t, d = hypot(ex, ez) || .01, e = s[4] + r - d; if (e > 0) { hit = true; p.x += ex / d * e; p.z += ez / d * e; } }
      if (BR.segs && hypot(p.x - BR.mx, p.z - BR.mz) < 42 && hi < BR.top(BR.local(p.x, p.z)[0])) for (const s of BR.segs) { if (s[5] && !over) continue; const dx = s[2] - s[0], dz = s[3] - s[1], t = clamp(((p.x - s[0]) * dx + (p.z - s[1]) * dz) / (dx * dx + dz * dz)), ex = p.x - s[0] - dx * t, ez = p.z - s[1] - dz * t, d = hypot(ex, ez) || .01, e = s[4] + r - d; if (e > 0) { hit = true; p.x += ex / d * e; p.z += ez / d * e; } }
      if (!RB.off && hypot(p.x - RB.m[0], p.z - RB.m[1]) < 34 && hi < this.rail(p.x, p.z)) for (const s of p.y > RB.deck(8) - 1.2 ? RB.segs : RB.under) { const dx = s[2] - s[0], dz = s[3] - s[1], t = clamp(((p.x - s[0]) * dx + (p.z - s[1]) * dz) / (dx * dx + dz * dz)), ex = p.x - s[0] - dx * t, ez = p.z - s[1] - dz * t, d = hypot(ex, ez) || .01, e = s[4] + r - d; if (e > 0) { hit = true; p.x += ex / d * e; p.z += ez / d * e; } }
      if (!hit) break;
    } return p;
  }
}
