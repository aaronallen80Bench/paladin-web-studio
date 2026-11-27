// check.mjs <url> [js-to-run] : load a page in headless Chrome for Testing, run optional JS, report errors + JS result.
import { spawn } from 'node:child_process';
import { mkdtempSync, globSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join } from 'node:path';
const [url, script = '1'] = process.argv.slice(2);
// Set CHROME_BIN to a Chrome or Chrome for Testing binary.
const bin = process.env.CHROME_BIN || '/Applications/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing';
const ch = spawn(bin, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'pwc-'))}`, '--no-first-run', '--window-size=390,844', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const wsUrl = await new Promise((res, rej) => { let b = ''; ch.stderr.on('data', d => { b += d; const m = b.match(/ws:\/\/[^\s]+/); if (m) res(m[0]); }); setTimeout(() => rej(new Error('no devtools url')), 20000); });
const list = await (await fetch(wsUrl.replace('ws://', 'http://').replace(/\/devtools\/browser.*/, '/json'))).json();
const ws = new WebSocket(list.find(t => t.type === 'page').webSocketDebuggerUrl);
let id = 0; const pend = new Map(); const errs = [];
ws.onmessage = e => { const m = JSON.parse(e.data);
  if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errs.push(m.params.args.map(a => a.value).join(' '));
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
await new Promise(r => ws.onopen = r);
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Runtime.enable'); await send('Page.enable');
await send('Page.navigate', { url });
await new Promise(r => setTimeout(r, 2000));
const r = await send('Runtime.evaluate', { expression: `(async()=>{${script}})()`, awaitPromise: true, returnByValue: true });
console.log(JSON.stringify({ url, errors: errs, result: r.result ? (r.result.result?.value ?? r.result.exceptionDetails?.exception?.description) : ("no result (page navigated?) " + JSON.stringify(r.error || "")) }, null, 1));
ws.close(); ch.kill();
