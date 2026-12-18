#!/usr/bin/env node
// B3 UMP step 5 (final route): take tab 4B288C62, cold-navigate to AdMob Home, wait for full render,
// sidebar-click "Privacy & messaging", wait, real-click Manage, poll the GDPR list up to ~3.5 min.
import fs from 'node:fs';
const port = 19242;
const base = `http://127.0.0.1:${port}`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const SHOTDIR = '/home/hatch/workspace/apps/ccht-dialysis/console-2026-12-18/b3';
const ts = (await (await fetch(`${base}/json/list`)).json()).filter(t => t.type === 'page');
const t = ts.find(x => x.id.startsWith('4B288C62')) || ts.find(x => x.url.includes('privacymessaging'));
if (!t) { console.error('no tab'); process.exit(1); }
console.log('using tab', t.id.slice(0, 8), t.url);
const ws = new WebSocket(t.webSocketDebuggerUrl);
let id = 0; const pend = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
const send = (method, params = {}) => new Promise(res => { const i = ++id; pend.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Runtime.enable');
await send('Page.enable');
await send('Page.bringToFront');
async function ev(expr) {
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) return 'EXC ' + JSON.stringify(r.result.exceptionDetails).slice(0, 300);
  return r.result?.result?.value;
}
async function clickRect(rect) {
  if (!rect) return false;
  const { x, y } = typeof rect === 'string' ? JSON.parse(rect) : rect;
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await sleep(250);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  return true;
}
await send('Page.navigate', { url: 'https://admob.google.com/v2/home' });
for (let i = 0; i < 8; i++) {
  await sleep(10000);
  const len = await ev('document.body.innerText.length');
  console.log('home poll', i + 1, len);
  if (len > 2500) break;
}
const pm = await ev(`(() => {
  const el = [...document.querySelectorAll('primary-sidebar-menu-item, material-list-item')].find(e => (e.innerText || '').includes('Privacy & messaging'));
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return JSON.stringify({x: r.x + r.width/2, y: r.y + r.height/2});
})()`);
console.log('privacy item:', pm);
await clickRect(pm);
for (let i = 0; i < 6; i++) {
  await sleep(10000);
  const len = await ev('document.body.innerText.length');
  console.log('parent poll', i + 1, await ev('location.pathname'), len);
  if (len > 1800) break;
}
const mg = await ev(`(() => {
  const btns = [...document.querySelectorAll('material-button, button, div')].filter(e => (e.innerText || '').trim() === 'Manage' && e.getBoundingClientRect().width > 0);
  const el = btns[0];
  if (!el) return null;
  el.scrollIntoView({block:'center'});
  const r = el.getBoundingClientRect();
  return JSON.stringify({x: r.x + r.width/2, y: r.y + r.height/2});
})()`);
console.log('manage btn:', mg);
await clickRect(mg);
for (let i = 0; i < 14; i++) {
  await sleep(12000);
  const st = await ev('JSON.stringify({url: location.pathname, text: document.body.innerText.length})');
  console.log('gdpr poll', i + 1, st);
  if (/"text":\d{4,}/.test(st || '')) break;
}
const shot = await send('Page.captureScreenshot', { format: 'png' });
if (shot.result?.data) fs.writeFileSync(SHOTDIR + '/54-gdpr-list-final.png', Buffer.from(shot.result.data, 'base64'));
console.log(await ev('document.body.innerText.slice(0, 1800)'));
ws.close();
process.exit(0);
