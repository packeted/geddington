// Small maths used everywhere.
export const { sin, cos, PI, max, min, abs, hypot, sqrt, floor, ceil, round, exp, pow, atan2, sign, acos, tan } = Math, TAU = PI * 2;
export const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
/** Repeatable random numbers. */
export function rng(seed = 1) { let s = seed * 2654435761 >>> 0 || 1; const f = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }; f.r = (a, b) => a + (b - a) * f(); f.i = (n) => floor(f() * n); f.pick = (a) => a[floor(f() * a.length)]; for (let i = 0; i < 5; i++) f(); return f; }
export const hash2 = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - floor(s); };
export function noise(x, y) { const i = floor(x), j = floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(hash2(i, j), hash2(i + 1, j), a), lerp(hash2(i, j + 1), hash2(i + 1, j + 1), a), b); }
export const fbm = (x, y, n = 4) => { let s = 0, a = .5, t = 0; for (let i = 0; i < n; i++) { s += a * noise(x, y); t += a; x = x * 2.03 + 17; y = y * 2.03 + 9; a *= .5; } return s / t; };
/** Distance from (x,z) to a segment, with how far along. */
export function seg(x, z, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1e-9, t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / l); return [hypot(x - a[0] - dx * t, z - a[1] - dz * t), t]; }
export function inside(x, z, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
export const area = (P) => { let s = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) s += (P[j][0] - P[i][0]) * (P[j][1] + P[i][1]); return s / 2; };
export const hex = (h) => { const n = parseInt(h.slice(1), 16), f = (v) => { v /= 255; return v <= .04045 ? v / 12.92 : pow((v + .055) / 1.055, 2.4); }; return [f(n >> 16), f(n >> 8 & 255), f(n & 255)]; };
