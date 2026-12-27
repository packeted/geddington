// Lighter versions of shapes for the distance: corners that make less than a dot's difference are left out.
import { MeshoptSimplifier as MS } from './vendor/meshopt_simplifier.js'; const round = Math.round, imul = Math.imul;
let ok = false; export const ready = MS.ready.then(() => ok = true, () => false), able = () => ok;
/** Join corners that share a place, a facing, a colour and a spot on their texture, so the simplifier can see how the faces meet. at: which corner of the original each one stands for. keep: corners where one material meets another. */
export function weld({ p, n, ns = 4, u, c, x, i }, step = .002, turn = 60) {
  const N = p.length / 3, k = 1 / step; let x0 = 1e9, y0 = 1e9, z0 = 1e9; for (let a = 0; a < N * 3; a += 3) { if (p[a] < x0) x0 = p[a]; if (p[a + 1] < y0) y0 = p[a + 1]; if (p[a + 2] < z0) z0 = p[a + 2]; }
  let size = 1; while (size < N * 2) size *= 2; const T = new Int32Array(size).fill(-1), S = new Int32Array(size).fill(-1), W = 7, K = new Int32Array(N * W), re = new Uint32Array(N), at = new Uint32Array(N), place = new Int32Array(N), stuff = [], keep = new Uint8Array(N); let m = 0; const q = new Int32Array(W);
  for (let a = 0; a < N; a++) { q[0] = round((p[a * 3] - x0) * k); q[1] = round((p[a * 3 + 1] - y0) * k); q[2] = round((p[a * 3 + 2] - z0) * k); q[3] = (round(n[a * ns] / turn) + 4) * 81 + (round(n[a * ns + 1] / turn) + 4) * 9 + round(n[a * ns + 2] / turn) + 4; q[4] = c[a * 4] | c[a * 4 + 1] << 8 | c[a * 4 + 2] << 16 | c[a * 4 + 3] << 24; q[5] = round(u[a * 2] * 50) ^ imul(round(u[a * 2 + 1] * 50), 65599); q[6] = x[a * 4 + 1] | (x[a * 4 + 2] >> 2) << 8 | (x[a * 4 + 3] >> 4) << 16; const h3 = imul(q[0], 73856093) ^ imul(q[1], 19349663) ^ imul(q[2], 83492791); let h = h3; for (let j = 3; j < W; j++) h = imul(h ^ q[j], 0x5bd1e995) ^ h >>> 15; h = (h ^ h >>> 13) & size - 1;
    for (;;) { const e = T[h]; if (e < 0) { T[h] = m; K.set(q, m * W); at[m] = a; re[a] = m;
        { let g = (h3 ^ h3 >>> 13) & size - 1; const mt = q[4] >>> 24 | x[a * 4 + 1] << 8; for (;;) { const f = S[g]; if (f < 0) { S[g] = m; place[m] = m; stuff[m] = mt; break; } const o = f * W; if (K[o] === q[0] && K[o + 1] === q[1] && K[o + 2] === q[2]) { place[m] = f; if (stuff[f] !== mt) keep[f] = 2; break; } g = g + 1 & size - 1; } } m++; break; }
      const o = e * W; let same = 1; for (let j = 0; j < W; j++) if (K[o + j] !== q[j]) { same = 0; break; } if (same) { re[a] = e; break; } h = h + 1 & size - 1; } }
  const P = new Float32Array(m * 3), A = new Float32Array(m * 10), L = new Uint8Array(m); for (let e = 0; e < m; e++) { const a = at[e], o = e * 10; for (let j = 0; j < 3; j++) { P[e * 3 + j] = p[a * 3 + j]; A[o + j] = n[a * ns + j] / 127; A[o + 3 + j] = c[a * 4 + j] / 255; } A[o + 6] = u[a * 2]; A[o + 7] = u[a * 2 + 1]; A[o + 8] = (c[a * 4 + 3] * 37 % 64) / 64; A[o + 9] = x[a * 4 + 3] / 255; L[e] = keep[place[e]]; }
  const I = new Uint32Array(i.length); for (let e = 0; e < I.length; e++) I[e] = re[i[e]]; const J = new Uint32Array(i.length); for (let e = 0; e < J.length; e++) J[e] = place[I[e]]; return { I, J, P, A, L, at: at.slice(0, m) };
}
const W = [.05, .05, .05, .2, .2, .2, .06, .06, .5, .05];
/** The faces left when the shape may be out by err metres; numbered as in w. */
const F = (k) => [k, k, k, .02, .02, .02, .02, .02, .5, .02]; export const thin = (w, err, I = w.I, least = 0, W0 = W) => MS.simplifyWithAttributes(I, w.P, 3, w.A, 10, W0, w.L, Math.min(I.length, least * 3), err, ['ErrorAbsolute', 'Prune', 'Permissive'])[0];
/** The same for a shadow, where only the outline counts. */
export const shade = (w, err, I = w.J) => MS.simplify(I, w.P, 3, 0, err, ['ErrorAbsolute', 'Prune'])[0];
/** The same faces numbered as in the original. */
export const back = (w, I) => { let big = w.at[w.at.length - 1] > 65535; const o = big ? new Uint32Array(I.length) : new Uint16Array(I.length); for (let q = 0; q < I.length; q++) o[q] = w.at[I[q]]; return o; };
/** A whole patch of village: versions for the eye and for the shadow maps, each good to its error. */
export function lighten(g, eye, sun, fine) { const w = fine ? weld(g, .0005, 24) : weld(g), main = [], shad = []; let I = w.I, n = I.length; for (const e of eye || []) { I = thin(w, e, I, 0, fine ? F(fine) : W); if (I.length < n * .8) { main.push([e, back(w, I)]); n = I.length; } } I = w.J; for (const e of sun || []) { I = shade(w, e, I); shad.push([e, back(w, I)]); } return { main, shad }; }
