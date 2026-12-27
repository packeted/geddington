// Full-circle ringing: where the rope and the ringer's hands are as a bell swings from one balance to the other and back.
// u runs 0..1 over one swing. Handstroke (h = 0) starts with the hands on the woollen sally; backstroke (h = 1) with the hands high on the rope's tail.
const sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, lerp = (a, b, t) => a + (b - a) * t;
const run = (q) => .76 + 2.7 * Math.sqrt((q - .2) ** 2 + .0012);
/** Height of the middle of the sally above the ringer's floor. */
export const sally = (h, u) => { const q = sm(0, 1, u); return run(h ? 1 - q : q); };
/** Height of the ringer's hands. */
export const hands = (h, u) => { const s = sally(h, u), tail = Math.max(.8, s - 1.02) + .06 * Math.exp(-(((s - 1.82) / .12) ** 2)); return h ? lerp(tail, s + .03, sm(.68, .88, u)) : lerp(s + .03, tail, sm(.3, .64, u)); };
/** How far in front of the ringer the hands are. */
export const ahead = (h, u) => .4 - .1 * sm(1.2, 1.9, hands(h, u));
/** Share of the way to the next pull at which the clapper strikes. */
export const STRIKE = .62;
export const CLIP = 4.2; // seconds in the captured cycle: one handstroke and one backstroke
/** Orders in which the bells are called, treble = 0. Each new order is one swap of neighbours, as ringers call them. */
export const CALLS = { 6: [[0, 1, 2, 3, 4, 5], [0, 2, 1, 3, 4, 5], [0, 2, 1, 4, 3, 5], [0, 2, 4, 1, 3, 5]], 5: [[0, 1, 2, 3, 4], [0, 2, 1, 3, 4], [0, 2, 1, 4, 3], [0, 2, 4, 1, 3]] };
/** A single small bell swung by hand: height of the hands through one swing of TUG seconds. */
export const tug = (u) => 1.37 + .27 * Math.cos(u * Math.PI * 2), TUG = 2;
