#!/usr/bin/env node
// CDP driver for ChromeASA on xServer 1 via the existing SSH tunnel (local 19242 -> X1 9242).
// Usage:
//   list
//   newtab <url> [waitMs]
//   eval <urlSubstr> <jsFile|jsString>     (prefix @ for a file)
//   front <urlSubstr>                     (bringToFront + focus emulation + lifecycle active)
//   nav <urlSubstr> <url> [waitMs]
//   shot <urlSubstr> <outfile.png>
//   close <urlSubstr>
import fs from 'node:fs';
const port = 19242;
const base = `http://127.0.0.1:${port}`;
const [cmd, a, b, c] = process.argv.slice(2);
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function targets() {
  const r = await fetch(`${base}/json/list`);
  return (await r.json()).filter(t => t.type === 'page');
}
function connect(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let id = 0; const pending = new Map();
    ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
    ws.onerror = reject;
    ws.onopen = () => resolve({
      send(method, params = {}) { return new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); }); },
      close() { ws.close(); }
    });
  });
}
async function pick(substr) {
  const ts = await targets();
  const t = ts.find(t => t.url.includes(substr));
  if (!t) throw new Error('no page target matching ' + substr + '; have: ' + ts.map(t => t.url).join(' | '));
  return t;
}
async function frontSession(substr) {
  const t = await pick(substr);
  const s = await connect(t.webSocketDebuggerUrl);
  await s.send('Page.enable');
  await s.send('Emulation.enable').catch(() => {});
  await s.send('Page.bringToFront');
  await s.send('Emulation.setFocusEmulationEnabled', { enabled: true }).catch(e => console.error('focusEmu:', e.message || 'err'));
  await s.send('Page.setWebLifecycleState', { state: 'active' }).catch(() => {});
  return { t, s };
}
if (cmd === 'list') {
  for (const t of await targets()) console.log(t.id.slice(0, 8), '|', t.title.slice(0, 70), '|', t.url.slice(0, 160));
} else if (cmd === 'newtab') {
  const r = await fetch(`${base}/json/new?${encodeURIComponent(a)}`, { method: 'PUT' });
  const j = await r.json(); console.log(j.id, j.url);
  await sleep(parseInt(b || '8000'));
} else if (cmd === 'front') {
  const { s } = await frontSession(a);
  const r = await s.send('Runtime.evaluate', { expression: 'document.visibilityState + " hasFocus=" + document.hasFocus()', returnByValue: true });
  console.log(r.result?.result?.value);
  s.close();
} else if (cmd === 'eval') {
  const t = await pick(a); const s = await connect(t.webSocketDebuggerUrl);
  await s.send('Runtime.enable');
  const expr = b.startsWith('@') ? fs.readFileSync(b.slice(1), 'utf8') : b;
  const r = await s.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) console.log('EXC:', JSON.stringify(r.result.exceptionDetails).slice(0, 2000));
  const v = r.result?.result?.value;
  console.log(typeof v === 'string' ? v.slice(0, 30000) : JSON.stringify(v ?? r.result, null, 1).slice(0, 30000));
  s.close();
} else if (cmd === 'nav') {
  const { s } = await frontSession(a);
  await s.send('Page.navigate', { url: b });
  await sleep(parseInt(c || '8000'));
  const r = await s.send('Runtime.evaluate', { expression: 'location.href + " :: " + document.title + " :: vis=" + document.visibilityState', returnByValue: true });
  console.log(r.result?.result?.value); s.close();
} else if (cmd === 'shot') {
  const { s } = await frontSession(a);
  await sleep(500);
  const r = await s.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(b, Buffer.from(r.result.data, 'base64'));
  console.log('wrote', b);
  s.close();
} else if (cmd === 'close') {
  for (const t of await targets()) if (t.url.includes(a)) { await fetch(`${base}/json/close/${t.id}`); console.log('closed', t.url.slice(0, 120)); }
}
process.exit(0);
