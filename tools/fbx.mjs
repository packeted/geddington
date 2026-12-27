// Load an FBX in Node with three's loader (textures ignored).
import fs from 'node:fs'; import path from 'node:path';
globalThis.self ??= globalThis; globalThis.window ??= globalThis;
globalThis.document ??= { createElementNS: () => ({ addEventListener() {}, removeEventListener() {}, set src(v) {}, style: {} }) };
export const THREE = await import('three'); const { FBXLoader } = await import('three/examples/jsm/loaders/FBXLoader.js');
export function load(f) { const b = fs.readFileSync(f); const L = new FBXLoader(); const w = console.warn; console.warn = () => {}; try { return L.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length), path.dirname(f) + '/'); } finally { console.warn = w; } }
