#!/usr/bin/env node
// Reload the AdMob tab, capture ALL console output, and sample app state every 15s for ~3 min.
const port = 19242;
const base = `http://127.0.0.1:${port}`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const r = await fetch(`${base}/json/list`);
const ts = (await r.json()).filter(t => t.type === 'page');
const t = ts.find(t => t.url.includes('admob.google.com/v2/apps'));
const ws = new WebSocket(t.webSocketDebuggerUrl);
let id = 0; const pending = new Map();
ws.onmessage = ev => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
  const p = m.params || {};
  if (m.method === 'Runtime.consoleAPICalled') {
    const args = (p.args || []).map(a => (a.value !== undefined ? String(a.value) : a.description || a.type)).join(' ').slice(0, 300);
    console.log('CONSOLE', p.type, ':', args);
  }
  if (m.method === 'Runtime.exceptionThrown') console.log('EXCEPTION:', JSON.stringify(p.exceptionDetails).slice(0, 400));
  if (m.method === 'Log.entryAdded') console.log('LOG', p.entry.level, ':', (p.entry.text || '').slice(0, 250), p.entry.url ? '@' + p.entry.url.slice(-60) : '');
};
await new Promise(res => ws.onopen = res);
function send(method, params = {}) { return new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); }); }
await send('Runtime.enable');
await send('Log.enable');
await send('Page.enable');
await send('Page.bringToFront');
await send('Emulation.setFocusEmulationEnabled', { enabled: true }).catch(() => {});
await send('Page.reload', { ignoreCache: true });
for (let i = 0; i < 12; i++) {
  await sleep(15000);
  const st = await send('Runtime.evaluate', { expression: `(()=>{const p=document.querySelector("apps-page"); const res=performance.getEntriesByType("resource"); return JSON.stringify({t:${i + 1}, pageLen: p?p.innerHTML.length:-1, text: document.body.innerText.length, resources: res.length, dartParts: res.filter(r=>r.name.includes(".part.js")).length, lastRes: res.length?res[res.length-1].name.split("/").pop().slice(0,40):null})})()`, returnByValue: true });
  console.log('SAMPLE', st.result?.result?.value);
  const v = st.result?.result?.value || '';
  if (/"text":\d{4,}/.test(v)) break;
}
ws.close();
process.exit(0);
