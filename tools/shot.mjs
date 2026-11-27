// shot.mjs <url> <out.png> <width> [full|viewport] [height]
// Headless Chrome for Testing screenshot via CDP (separate throwaway profile).
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, globSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join } from 'node:path';
const [url, out, width = '1440', mode = 'full', height = '900'] = process.argv.slice(2);
// Set CHROME_BIN to a Chrome or Chrome for Testing binary.
const bin = process.env.CHROME_BIN || '/Applications/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing';
const prof = mkdtempSync(join(tmpdir(), 'pws-'));
const W = +width, H = +height, mobile = W < 600 && !process.env.DPR;
const DPR = +(process.env.DPR || (mobile ? 2 : 1));
const ch = spawn(bin, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${prof}`, '--no-first-run', '--hide-scrollbars', '--allow-file-access-from-files', `--window-size=${W},${H}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const wsUrl = await new Promise((res, rej) => { let b = ''; ch.stderr.on('data', d => { b += d; const m = b.match(/ws:\/\/[^\s]+/); if (m) res(m[0]); }); setTimeout(() => rej(new Error('no devtools url')), 20000); });
const list = await (await fetch(wsUrl.replace('ws://', 'http://').replace(/\/devtools\/browser.*/, '/json'))).json();
const ws = new WebSocket(list.find(t => t.type === 'page').webSocketDebuggerUrl);
let id = 0; const pend = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
await new Promise(r => ws.onopen = r);
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: DPR, mobile });
if (process.env.TRANSPARENT) await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
await send('Page.navigate', { url });
await new Promise(r => setTimeout(r, 2500));
// trigger lazy images
await send('Runtime.evaluate', { expression: `(async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,80))}scrollTo(0,0);document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager');await Promise.all([...document.images].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r})));await document.fonts.ready;return 1})()`, awaitPromise: true });
await new Promise(r => setTimeout(r, 600));
let clip;
if (mode === 'full') {
  const { result } = await send('Runtime.evaluate', { expression: 'document.documentElement.scrollHeight', returnByValue: true });
  clip = { x: 0, y: 0, width: W, height: result.result.value, scale: 1 };
}
const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: mode === 'full', ...(clip ? { clip } : {}) });
writeFileSync(out, Buffer.from(r.result.data, 'base64'));
console.log('saved', out);
ws.close(); ch.kill();
