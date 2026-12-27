// Works out the lighter versions of the village away from the page, so that walking about is not held up.
import { ready, lighten } from './lod.js';
onmessage = async ({ data: d }) => { if (!await ready) { postMessage({ id: d.id }); return; } const r = lighten(d, d.eye, d.sun, d.fine); postMessage({ id: d.id, ...r }, [...r.main, ...r.shad].map(l => l[1].buffer)); };
