#!/usr/bin/env node
// Open AdMob apps in a NEW top-level window via the browser-level CDP session, then poll its page state.
import fs from 'node:fs';
const port = 19242;
const base = `http://127.0.0.1:${port}`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ver = await (await fetch(`${base}/json/version`)).json();
const ws = new WebSocket(ver.webSocketDebuggerUrl);
let id = 0; const pending = new Map();
ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
await new Promise(res => ws.onopen = res);
function send(method, params = {}) { return new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); }); }
const created = await send('Target.createTarget', { url: 'https://admob.google.com/v2/apps', newWindow: true });
console.log('createTarget:', JSON.stringify(created.result || created.error));
const targetId = created.result?.targetId;
await sleep(20000);
// find the page session for the new target
const ts = (await (await fetch(`${base}/json/list`)).json()).filter(t => t.type === 'page');
const mine = ts.filter(t => t.url.includes('admob.google.com/v2/apps'));
console.log('admob tabs now:', mine.map(t => t.id.slice(0, 8)).join(', '));
const t = ts.find(t => t.id === targetId) || mine[0];
const pws = new WebSocket(t.webSocketDebuggerUrl);
let pid2 = 0; const pend2 = new Map();
pws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && pend2.has(m.id)) { pend2.get(m.id)(m); pend2.delete(m.id); } };
await new Promise(res => pws.onopen = res);
function psend(method, params = {}) { return new Promise(res => { const i = ++pid2; pend2.set(i, res); pws.send(JSON.stringify({ id: i, method, params })); }); }
await psend('Page.enable');
await psend('Page.bringToFront');
for (let i = 0; i < 6; i++) {
  const st = await psend('Runtime.evaluate', { expression: '(()=>{const p=document.querySelector("apps-page"); return JSON.stringify({vis: document.visibilityState, pageLen: p?p.innerHTML.length:-1, text: document.body.innerText.length})})()', returnByValue: true });
  console.log('poll', i + 1, st.result?.result?.value);
  if (/"text":\d{4,}/.test(st.result?.result?.value || '')) break;
  await sleep(12000);
}
const shot = await psend('Page.captureScreenshot', { format: 'png' });
if (shot.result?.data) { fs.writeFileSync('/home/hatch/workspace/apps/ccht-dialysis/console-2026-12-18/b3/04-newwindow.png', Buffer.from(shot.result.data, 'base64')); console.log('shot saved'); }
console.log('NEW_TARGET_ID=' + t.id);
pws.close(); ws.close();
process.exit(0);
