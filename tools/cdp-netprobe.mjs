#!/usr/bin/env node
// Attach to the AdMob tab, enable Network+Console, reload, log requests/failures/exceptions for N seconds.
import fs from 'node:fs';
const port = 19242;
const base = `http://127.0.0.1:${port}`;
const substr = process.argv[2] || 'admob.google.com/v2/apps';
const secs = parseInt(process.argv[3] || '30');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const r = await fetch(`${base}/json/list`);
const ts = (await r.json()).filter(t => t.type === 'page');
const t = ts.find(t => t.url.includes(substr));
if (!t) { console.error('no target'); process.exit(1); }
const ws = new WebSocket(t.webSocketDebuggerUrl);
let id = 0; const pending = new Map();
const reqs = new Map();
ws.onmessage = ev => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
  const p = m.params || {};
  if (m.method === 'Network.requestWillBeSent') reqs.set(p.requestId, { url: p.request.url, method: p.request.method, status: 'pending' });
  if (m.method === 'Network.responseReceived') { const q = reqs.get(p.requestId); if (q) { q.status = p.response.status; } }
  if (m.method === 'Network.loadingFailed') { const q = reqs.get(p.requestId); console.log('LOADFAIL', q ? q.url.slice(0, 160) : p.requestId, '::', p.errorText, p.blockedReason || ''); if (q) q.status = 'FAILED:' + p.errorText; }
  if (m.method === 'Runtime.exceptionThrown') console.log('EXCEPTION:', JSON.stringify(p.exceptionDetails).slice(0, 500));
  if (m.method === 'Log.entryAdded' && p.entry.level === 'error') console.log('LOGERR:', p.entry.text.slice(0, 300), p.entry.url || '');
};
await new Promise(res => ws.onopen = res);
function send(method, params = {}) { return new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); }); }
await send('Network.enable');
await send('Runtime.enable');
await send('Log.enable');
await send('Page.enable');
await send('Page.bringToFront');
await send('Emulation.setFocusEmulationEnabled', { enabled: true }).catch(() => {});
await send('Page.reload', { ignoreCache: false });
await sleep(secs * 1000);
console.log('--- requests not 200/pending ---');
for (const [rid, q] of reqs) if (q.status !== 200) console.log(q.status, q.method, q.url.slice(0, 180));
if (process.env.DUMP_ALL) { console.log('--- ALL requests ---'); for (const [rid, q] of reqs) console.log(q.status, q.method, q.url.slice(0, 200)); }
console.log('--- total requests:', reqs.size);
const evalRes = await send('Runtime.evaluate', { expression: '(()=>{const p=document.querySelector("apps-page"); return JSON.stringify({vis: document.visibilityState, pageHTMLlen: p?p.innerHTML.length:-1, text: document.body.innerText.length})})()', returnByValue: true });
console.log('STATE:', evalRes.result?.result?.value);
ws.close();
process.exit(0);
