import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('app.revenuecat.com', 19242);
await c.front();
await sleep(400);
const pt = await c.ev(`(() => {
  const els = [...document.querySelectorAll('[role=option], [role=menuitem], li, button, div')].filter(e => e.offsetParent !== null && (e.innerText || '').trim().startsWith('5JSNL5D79F'));
  if (!els.length) return null;
  els.sort((a, b) => a.innerText.length - b.innerText.length);
  const r = els[0].getBoundingClientRect();
  return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2), tag: els[0].tagName, role: els[0].getAttribute('role') };
})()`);
console.log('option at', JSON.stringify(pt));
if (pt) {
  await c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pt.x, y: pt.y });
  await sleep(150);
  await c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
  await sleep(120);
  await c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
}
await sleep(2500);
await c.shot('b1-35-rc-keysel2.png');
console.log(await c.ev(`(() => { const t = document.body.innerText; const i = t.indexOf('In-app purchase key'); return t.slice(i, i + 500).replace(/\\n+/g, ' | '); })()`));
console.log('save disabled:', await c.ev(`(() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(x => (x.innerText || '').trim() === 'Save changes'); return b ? b.disabled : 'gone'; })()`));
c.ws.close();
