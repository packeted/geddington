// The still pictures shown behind the title while the village loads: node tools/cover.mjs [names...]  ->  site/cover/*.webp
// Each is the very first view of the title, taken from the page itself, so that the village can fade in over it without a jump.
// Make them again when the middle of the village, the sky or the title's camera changes (with node tools/serve.mjs running).
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import sharp from 'sharp';
const URL0 = process.env.PAGE || 'http://localhost:8135/', only = process.argv.slice(2), OUT = 'site/cover', prof = fs.mkdtempSync(path.join(os.tmpdir(), 'cover-')); fs.mkdirSync(OUT, { recursive: true });
/* Wide: wider than any usual screen, which then trims the sides. Tall: for phones held upright, whose view is set a little differently. [width, height, dots to a unit, width of the file, how finely it is kept] */
const SHAPES = { '': [1960, 840, 1, 1960, 66], '-tall': [672, 840, 1.5, 1008, 62] }, NAMES = ['1290', '1294', '1944', '2026', 'boughton'];
const chrome = spawn(process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${prof}`, '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--no-first-run', '--mute-audio', '--hide-scrollbars', '--window-size=2000,900', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const done = () => { chrome.kill(); }; for (const q of ['SIGTERM', 'SIGINT', 'SIGHUP']) process.on(q, () => { done(); process.exit(1); });
try {
  const ws = await new Promise((ok, no) => { let b = ''; chrome.stderr.on('data', d => { b += d; const m = b.match(/DevTools listening on (ws:\S+)/); if (m) ok(m[1]); }); setTimeout(() => no(new Error('Chrome did not start')), 20000); });
  const tabs = await (await fetch(`http://127.0.0.1:${new URL(ws).port}/json/list`)).json(), s = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => s.onopen = r); let id = 0; const pend = new Map(); s.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); s.send(JSON.stringify({ id: i, method, params })); }), ev = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result?.result?.value, wait = (ms) => new Promise(r => setTimeout(r, ms));
  await send('Page.enable'); await send('Runtime.enable'); await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); // which also keeps the title's camera still
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('geddington', JSON.stringify({ q: 'high' }));` });
  for (const n of NAMES) for (const k in SHAPES) {
    if (only.length && !only.includes(n)) continue; const [w, h, dpr, W, q] = SHAPES[k]; await send('Page.navigate', { url: 'about:blank' }); await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile: false }); await send('Page.navigate', { url: `${URL0}#${n}` });
    let ok = false; for (let i = 0; i < 600 && !ok; i++) { await wait(100); ok = await ev('!!window.__ready'); } if (!ok) throw new Error(n + ' did not load'); await ev(`{const s=document.createElement('style');s.textContent='body>*:not(#c){visibility:hidden!important}';document.head.append(s)}`); await wait(700);
    const r = await send('Page.captureScreenshot', { format: 'png' }), f = `${OUT}/${n}${k}.webp`; const o = await sharp(Buffer.from(r.result.data, 'base64')).resize({ width: W }).webp({ quality: q, effort: 6, smartSubsample: true }).toFile(f); console.log(f, `${o.width} × ${o.height}`, (o.size / 1e3).toFixed(0) + ' KB');
  }
} finally { done(); await new Promise(r => setTimeout(r, 400)); fs.rmSync(prof, { recursive: true, force: true }); }
process.exit(0);
