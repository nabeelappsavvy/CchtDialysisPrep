#!/usr/bin/env node
// Check window bounds/state for the AdMob target; optionally force frames via screencast for N seconds, then re-check APPS-PAGE.
const port = 19242;
const base = `http://127.0.0.1:${port}`;
const substr = 'admob.google.com/v2/apps';
const castSecs = parseInt(process.argv[2] || '0');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const r = await fetch(`${base}/json/list`);
const ts = (await r.json()).filter(t => t.type === 'page');
const t = ts.find(t => t.url.includes(substr));
const ws = new WebSocket(t.webSocketDebuggerUrl);
let id = 0; const pending = new Map();
ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
await new Promise(res => ws.onopen = res);
function send(method, params = {}) { return new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); }); }
const win = await send('Browser.getWindowForTarget', { targetId: t.id });
console.log('WINDOW:', JSON.stringify(win.result?.bounds || win.error || win));
await send('Page.enable');
await send('Page.bringToFront');
if (castSecs > 0) {
  let frames = 0;
  const origHandler = ws.onmessage;
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.method === 'Page.screencastFrame') { frames++; send('Page.screencastFrameAck', { sessionId: m.params.sessionId }).catch(() => {}); return; }
    origHandler(ev);
  };
  await send('Page.startScreencast', { format: 'jpeg', quality: 30, maxWidth: 800, maxHeight: 600, everyNthFrame: 3 });
  await sleep(castSecs * 1000);
  await send('Page.stopScreencast');
  console.log('screencast frames:', frames);
}
const st = await send('Runtime.evaluate', { expression: '(()=>{const p=document.querySelector("apps-page"); return JSON.stringify({vis: document.visibilityState, focus: document.hasFocus(), pageHTMLlen: p?p.innerHTML.length:-1, text: document.body.innerText.length})})()', returnByValue: true });
console.log('STATE:', st.result?.result?.value);
ws.close();
process.exit(0);
