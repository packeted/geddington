// The church bells and the people who ring them. Every hand, rope and note is driven from one clock, so what is seen is what is heard.
import * as THREE from 'three'; import { Crowd } from './crowd.js'; import { CH } from './landmarks.js'; import { fromChurch } from './floor.js'; import { rope, TOW } from './nave.js'; import { sally, hands, ahead, tug, TUG, STRIKE, CLIP, CALLS } from './ringing.js';
import { sin, cos, PI, atan2, hypot, max, min, clamp } from './util.js';
/** Pitches, lightest bell first. The 2026 ring is six; the lightest was added after the war. */
export const HZ = { 2026: [622, 554, 494, 466, 415, 370], 1944: [554, 494, 466, 415, 370], 1294: [466, 392], 1290: [392] };
const NUM = ['One', 'Two', 'Three', 'Four', 'Five', 'Six'], sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, A = new THREE.Vector3, B = new THREE.Vector3, X = new THREE.Vector3, Z = new THREE.Vector3;
/** Fit one metre of rope between two points. */
const span = (M, a, b) => { B.subVectors(b, a); X.set(1, 0, 0).addScaledVector(B, -B.x / max(1e-6, B.lengthSq())).normalize(); Z.crossVectors(X, B).normalize(); return M.makeBasis(X, B, Z).setPosition(a); };
const face = (dx, dz) => atan2(dx, dz);
export function bells(L, S, era) { const P = S.peal = { q: [], say: '', on: 0 }; return era < 1400 ? swung(L, P, era) : full(L, S, P, era); }

/** Full-circle ringing, as it has been done in English towers since the 1600s: rounds, then call changes. */
function full(L, S, P, era) {
  const hz = HZ[era], n = hz.length, F = CH.y + TOW.h + .01, ids = era > 1960 ? ['x4', 'x2', 'x9', 'x7', 'x11', 'x3'] : ['ew1', 'em1', 'ew3', 'em3', 'em2'], gap = n > 5 ? .345 : .405, R = [];
  for (let i = 0; i < n; i++) {
    const [x, z, a] = rope(i, n), g = fromChurch(x, z), id = ids[i % ids.length], o = fromChurch(x + cos(a), z + sin(a)), ux = o[0] - g[0], uz = o[1] - g[1], q = L.person(id, 0, 0, { y: F, yaw: face(-ux, -uz), clip: 'midle' }), s = q.s; q.x = g[0] + ux * .4 * s; q.z = g[1] + uz * .4 * s; q.idle = q.sex + (i & 1 ? 'idle2' : 'idle'); q.clip = q.idle; q.go = q.rate;
    L.world.posts.push([q.x, q.z, .2, 1]); R.push({ q, s, g, ux, uz, up: L.mover('bellrope:' + (era > 1960 ? 0 : 1), { M: new THREE.Matrix4 }), bit: L.mover('ropebit', { M: new THREE.Matrix4 }), end: L.mover('ropetail', { M: new THREE.Matrix4 }), s_: [], p: [], k: 0, qk: 0 });
  }
  // What is rung: twelve rows of rounds, each call for eight rows, and home again.
  const C = CALLS[n], rows = Array(12).fill(C[0]), says = [[-4.8, 'Look to!'], [-2.3, 'Treble’s going…'], [-.35, 'She’s gone.']], base = (r) => (r * n + (r >> 1)) * gap; let was = C[0];
  for (const o of [...C.slice(1), ...C.slice(0, -1).reverse()]) { const j = o.findIndex((b, i) => b !== was[i]); says.push([base(rows.length - 2), `${NUM[was[j]]} to ${NUM[o[j]].toLowerCase()}`]); was = o; for (let k = 0; k < 8; k++) rows.push(o); } const N = rows.length; says.push([base(N - 2), 'Stand.']);
  for (const [i, b] of R.entries()) { for (let r = 0; r < N; r++) b.s_.push(base(r) + rows[r].indexOf(i) * gap); const T = b.s_[2] - b.s_[0]; for (let r = 0; r < N; r++) b.p.push(b.s_[r] - STRIKE * T / 2); b.p.push(b.p[N - 1] + T / 2); }
  const end = max(...R.map(b => b.p[N])) + 1.2; let t = null, rest = 1.2; P.start = () => { if (t == null) rest = .6; }; P.end = end;
  const pose = (b, h, u, on) => { const { q, s, g } = b, y = F + sally(h, u) * s, hy = F + hands(h, u) * s, d = (.4 - ahead(h, u)) * s, k = h ? 1 - sm(.68, .88, u) : sm(.3, .64, u); b.up.M.makeTranslation(g[0], y, g[1]); A.set(g[0], y - .6 * 1, g[1]); const e = new THREE.Vector3(g[0] + b.ux * d, hy - .04, g[1] + b.uz * d); if (!on) e.copy(A); else e.lerpVectors(A, e, k); e.y = max(e.y, F + .54); b.bit.hide = !on || e.distanceTo(A) < .02; if (!b.bit.hide) span(b.bit.M, A, e); b.end.M.makeRotationY(q.yaw + PI / 2).setPosition(e.x, e.y, e.z); };
  L.ticks.push((dt, T, me) => {
    P.q.length = 0; const here = !!L.floor.inChurch(me.x, me.z), far = hypot(me.x - CH.x, me.z - CH.z); if (t == null) { if (here && (rest -= dt) < 0) t = -5.4; else if (!here) rest = min(rest, 1.6); } else { t += dt; if (t > end) { t = null; rest = 20; for (const b of R) b.k = b.qk = 0; } } P.on = t != null; P.t = t; P.say = ''; if (t != null) for (const [a, x] of says) if (t > a && t < a + (a < 0 ? 1.9 : 3.2)) P.say = x;
    if (far > 60 && t == null && b0) return; b0 = 1;
    for (const [i, b] of R.entries()) { const q = b.q; if (t == null) { Crowd.play(q, q.idle); q.rate = q.go; pose(b, 0, 0, 0); continue; } while (b.k < N && b.p[b.k + 1] <= t) b.k++; let h = 0, u = 0; if (t > b.p[0] && b.k < N) { h = b.k & 1; u = clamp((t - b.p[b.k]) / (b.p[b.k + 1] - b.p[b.k])); } Crowd.play(q, q.sex + 'ring'); q.rate = 0; q.t = (h + u) / 2 * CLIP * .99999; pose(b, h, u, 1); while (b.qk < N && b.s_[b.qk] < t + .12) { P.q.push([hz[i], b.s_[b.qk] - t, 1 - .1 * (i / n)]); b.qk++; } }
  }); let b0 = 0; const c = (x, z) => fromChurch(x, z); (S.events ??= []).push({ id: 'bells', name: 'Climb up to the bell ringers', at: c(-14.62, -1.0), look: c(-13.6, .45), up: 1.3, deck: 1, run: () => P.start() });
}

/** Before the tower was built: small bells in the double bellcote on the west gable, pulled from the floor of the nave. */
function swung(L, P, era) {
  const hz = HZ[era], c = { x: -11.41, y: 12.02 }, ax = new THREE.Matrix4, W = []; const all = [1, -1].map(s => { const p = fromChurch(c.x, s * .44), m = L.mover('smallbell', { M: new THREE.Matrix4 }); return { p, m, set(a) { m.M.makeRotationY(-CH.a).setPosition(p[0], CH.y + c.y, p[1]).multiply(ax.makeRotationZ(a)); } }; }); all.forEach(b => b.set(0));
  hz.forEach((f, i) => { const s = i ? -1 : 1, g = fromChurch(-10.55, s * .5), o = fromChurch(-10.55, s * .9), id = era === 1290 ? 'vm5' : i ? 'vm2' : 'vm4', q = L.person(id, o[0], o[1], { yaw: face(g[0] - o[0], g[1] - o[1]), clip: 'mtoll', mood: era === 1290 ? 'mourn' : 0 }); q.rate = 0; const k = .33 * q.s, d = hypot(g[0] - o[0], g[1] - o[1]); q.x = g[0] + (o[0] - g[0]) / d * k; q.z = g[1] + (o[1] - g[1]) / d * k; L.world.posts.push([q.x, q.z, .22]); W.push({ f, q, g, b: all[i], up: L.mover('bellrope:2', { M: new THREE.Matrix4 }), per: i ? 2.36 : 2.05, t: i * .7, hit: 0 }); });
  if (era === 1290) { const p = fromChurch(-10.75, -.75); L.put('bigcandle', p[0], CH.y, p[1], 0); L.fires.push({ x: p[0], y: CH.y + 1.86, z: p[1], s: .045, r: 6, k: 3 }); }
  L.ticks.push((dt, T) => { P.q.length = 0; const ring = era === 1290 || T % 95 > 60 || T % 95 < 9; P.on = ring; for (const w of W) { let u, a; if (era === 1290) { w.t = (w.t + dt) % 7.5; if (w.t < dt) w.hit = 0; u = min(1, w.t / w.per); a = .8 * Math.exp(-.42 * w.t) * sin(w.t / w.per * PI * 2); if (!w.hit && w.t > w.per * .27 - .08) { w.hit = 1; P.q.push([w.f, .08, 1]); } } else { const v = w.t / w.per; if (ring || v % 1 > .02) { const was = w.t; w.t += dt; for (const h of [.27, .77]) if ((was / w.per + 1 - h) % 1 > (w.t / w.per + 1 - h) % 1) P.q.push([w.f, .02, h < .5 ? 1 : .82]); w.amp = min(1, (w.amp || 0) + dt * .4); } else w.amp = 0; u = (w.t / w.per) % 1; a = .85 * (w.amp || 0) * sin(u * PI * 2); } w.b.set(a); w.q.t = u * TUG * .99999; w.up.M.makeTranslation(w.g[0], w.q.y + tug(u) * w.q.s, w.g[1]); } });
}
