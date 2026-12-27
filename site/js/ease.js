// Lets the village streets bend round the houses. The map gives each street as one line of one width; old fronts stand closer than that allows.
import { hypot, max, min, round, clamp } from './util.js';
const key = p => round(p[0] * 10) + ',' + round(p[1] * 10);
/** lanes: [{L, w, fix}] as mapped; H: houses with outlines P. Moves the lines sideways and sets W, a width for each stretch. */
export function ease(lanes, H, keep = []) {
  const C = 8, cells = new Map(), put = (x, z) => { const k = Math.floor(x / C) + ',' + Math.floor(z / C); (cells.get(k) || cells.set(k, []).get(k)).push([x, z]); };
  for (const h of H) for (let i = 0; i < h.P.length; i++) { const a = h.P[i], b = h.P[(i + 1) % h.P.length], n = Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / .5); for (let j = 0; j < n; j++) put(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n); }
  const near = (x, z) => { const o = [], i = Math.floor(x / C), k = Math.floor(z / C); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) o.push(...cells.get((i + a) + ',' + (k + b)) || []); return o; };
  const nodes = new Map();
  for (const l of lanes) {
    if (l.fix) { for (const p of l.L0 || l.L) nodes.set(key(p), [0, 0, 9]); continue; }
    const P = [], node = []; for (let i = 0; i < l.L.length; i++) { const a = l.L[i], b = l.L[i + 1]; node[P.length] = key(a); P.push(a); if (b) { const n = Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / 2.2); for (let j = 1; j < n; j++) P.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); } }
    const N = P.length, T = P.map((p, i) => { const a = P[max(0, i - 1)], b = P[min(N - 1, i + 1)], d = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; }), lo = [], hi = [], W = [], need = l.w / 2 + .95;
    for (let i = 0; i < N; i++) { const [x, z] = P[i], [ux, uz] = T[i]; let a = 99, b = 99; for (const q of near(x, z)) { const dx = q[0] - x, dz = q[1] - z, s = dx * ux + dz * uz, t = -dx * uz + dz * ux; if (Math.abs(s) > 1.7) continue; if (t > 0) b = min(b, t); else a = min(a, -t); }
      const room = a + b; W[i] = room >= 2 * need ? l.w : clamp(room - 1.5, 2.7, l.w); const g = min(need, W[i] / 2 + .75); lo[i] = room >= 2 * g ? g - a : (b - a) / 2; hi[i] = room >= 2 * g ? b - g : (b - a) / 2; if (keep.some(k => hypot(x - k[0], z - k[1]) < k[2])) lo[i] = hi[i] = 0; }
    let s = Array.from({ length: N }, (_, i) => clamp(0, lo[i], hi[i])); for (let k = 0; k < 90; k++) s = s.map((v, i) => clamp((s[max(0, i - 1)] + 2 * v + s[min(N - 1, i + 1)]) / 4, lo[i], hi[i])); let w = W; for (let k = 0; k < 3; k++) w = w.map((v, i) => min(v, (w[max(0, i - 1)] + w[i] + w[min(N - 1, i + 1)]) / 3 + .01));
    l.P = P; l.D = s.map((v, i) => [-T[i][1] * v, T[i][0] * v]); l.W = w; l.node = node; node.forEach((k, i) => { if (!k) return; const wt = i > 0 && i < N - 1 ? 4 : 1, q = nodes.get(k); if (!q) nodes.set(k, [l.D[i][0], l.D[i][1], wt]); else if (wt > q[2]) nodes.set(k, [l.D[i][0], l.D[i][1], wt]); else if (wt === q[2] && hypot(...l.D[i]) > hypot(q[0], q[1])) nodes.set(k, [l.D[i][0], l.D[i][1], wt]); });
  }
  for (const l of lanes) if (l.P) { const at = [0]; for (let i = 1; i < l.P.length; i++) at.push(at[i - 1] + hypot(l.P[i][0] - l.P[i - 1][0], l.P[i][1] - l.P[i - 1][1])); const D = l.D.map(d => [...d]); l.node.forEach((k, i) => { if (!k) return; const v = nodes.get(k), ex = v[0] - l.D[i][0], ez = v[1] - l.D[i][1]; if (hypot(ex, ez) < .01) return; for (let j = 0; j < D.length; j++) { const f = max(0, 1 - Math.abs(at[j] - at[i]) / 7); D[j][0] += ex * f * f * (3 - 2 * f); D[j][1] += ez * f * f * (3 - 2 * f); } });
    // keep only the points that carry a bend or a change of width
    const L = [], W = []; for (let i = 0; i < l.P.length; i++) { const p = [l.P[i][0] + D[i][0], l.P[i][1] + D[i][1]]; if (L.length > 1 || (L.length && i < l.P.length - 1)) { const a = L.at(-1), nx = i < l.P.length - 1 ? [l.P[i + 1][0] + D[i + 1][0], l.P[i + 1][1] + D[i + 1][1]] : null; if (nx && !l.node[i]) { const d = hypot(nx[0] - a[0], nx[1] - a[1]) || 1, off = Math.abs((p[0] - a[0]) * (nx[1] - a[1]) - (p[1] - a[1]) * (nx[0] - a[0])) / d; if (off < .035 && Math.abs(l.W[i] - W.at(-1)) < .05 && d < 26) continue; } } L.push(p); W.push(l.W[i]); }
    l.L = L; l.W = W; delete l.P; delete l.D; delete l.node; }
  return lanes;
}
