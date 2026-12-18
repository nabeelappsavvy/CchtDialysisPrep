#!/usr/bin/env node
// From the working AdMob Home tab: real-mouse-click the sidebar "Apps" item (SPA navigation), then poll the apps page.
import fs from 'node:fs';
const port = 19242;
const base = `http://127.0.0.1:${port}`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ts = (await (await fetch(`${base}/json/list`)).json()).filter(t => t.type === 'page');
const t = ts.find(t => t.url.includes('admob.google.com/v2/home'));
if (!t) { console.error('no home tab'); process.exit(1); }
const ws = new WebSocket(t.webSocketDebuggerUrl);
let id = 0; const pending = new Map();
ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
await new Promise(res => ws.onopen = res);
function send(method, params = {}) { return new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); }); }
await send('Page.enable');
await send('Page.bringToFront');
await sleep(1000);
const rectRes = await send('Runtime.evaluate', { expression: `(() => {
  const items = [...document.querySelectorAll('primary-sidebar-menu-item, material-list-item, a, div')];
  const el = items.find(e => e.innerText && e.innerText.trim() === 'Apps');
  if (!el) return null;
  el.scrollIntoView({block:'center'});
  const r = el.getBoundingClientRect();
  return JSON.stringify({x: r.x + r.width/2, y: r.y + r.height/2, tag: el.tagName});
})()`, returnByValue: true });
console.log('apps item rect:', rectRes.result?.result?.value);
const rect = JSON.parse(rectRes.result.result.value);
await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: rect.x, y: rect.y });
await sleep(300);
await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
for (let i = 0; i < 8; i++) {
  await sleep(12000);
  const st = await send('Runtime.evaluate', { expression: '(()=>{const p=document.querySelector("apps-page"); return JSON.stringify({url: location.pathname, pageLen: p?p.innerHTML.length:-1, text: document.body.innerText.length})})()', returnByValue: true });
  console.log('poll', i + 1, st.result?.result?.value);
  if (/"text":\d{4,}/.test(st.result?.result?.value || '') && (st.result?.result?.value || '').includes('/apps')) break;
}
const shot = await send('Page.captureScreenshot', { format: 'png' });
if (shot.result?.data) { fs.writeFileSync('/home/hatch/workspace/apps/ccht-dialysis/console-2026-12-18/b3/05-spa-click-apps.png', Buffer.from(shot.result.data, 'base64')); console.log('shot saved'); }
ws.close();
process.exit(0);
