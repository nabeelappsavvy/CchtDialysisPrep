#!/usr/bin/env node
// UMP driver: connects to the privacymessaging tab. Same helper shape as admob-ui.mjs.
import fs from 'node:fs';
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const SHOTDIR = '/home/hatch/workspace/apps/ccht-dialysis/console-2026-12-18/b3';
const port = 19242;
const base = `http://127.0.0.1:${port}`;
export async function connectUMP() {
  const ts = (await (await fetch(`${base}/json/list`)).json()).filter(t => t.type === 'page');
  const t = ts.find(x => x.url.includes('privacymessaging'));
  if (!t) throw new Error('no privacymessaging tab: ' + ts.map(x => x.url).join(' | '));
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
    if (r.result?.exceptionDetails) return 'EXC ' + JSON.stringify(r.result.exceptionDetails).slice(0, 400);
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
  async function clickText(text, { selector = '*', contains = false, index = 0 } = {}) {
    const rect = await ev(`(() => {
      const els = [...document.querySelectorAll(${JSON.stringify(selector)})].filter(e => {
        const tx = (e.innerText || e.textContent || '').trim();
        const hit = ${contains ? `tx.includes(${JSON.stringify(text)})` : `tx === ${JSON.stringify(text)}`};
        const r = e.getBoundingClientRect();
        return hit && r.width > 0 && r.height > 0;
      });
      const el = els[${index}];
      if (!el) return null;
      el.scrollIntoView({block:'center'});
      const r = el.getBoundingClientRect();
      return JSON.stringify({x: r.x + r.width/2, y: r.y + r.height/2, tag: el.tagName, cls: (el.className||'').toString().slice(0,60)});
    })()`);
    if (!rect) return null;
    await clickRect(rect);
    return rect;
  }
  async function shot(name) {
    const r = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(SHOTDIR + '/' + name, Buffer.from(r.result.data, 'base64'));
    console.log('shot', name);
  }
  return { ws, send, ev, clickRect, clickText, shot, tab: t, sleep };
}
