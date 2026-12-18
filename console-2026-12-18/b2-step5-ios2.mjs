import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('console.firebase.google.com/project/appsavvy-fleet-4', 19242);
await c.front();
await sleep(400);
const pt = await c.ev(`(() => {
  const els = [...document.querySelectorAll('button')].filter(e => e.offsetParent !== null);
  const ios = els.find(e => /ios/i.test(e.getAttribute('aria-label') || '') || (e.innerText || '').trim() === 'iOS+');
  if (!ios) return null;
  const r = ios.getBoundingClientRect();
  return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2), label: ios.getAttribute('aria-label') || ios.innerText };
})()`);
console.log('ios button:', JSON.stringify(pt));
if (pt) {
  await c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pt.x, y: pt.y });
  await c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
  await sleep(120);
  await c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
}
await sleep(4000);
await c.shot('b2-05-ios-form.png');
console.log(await c.ev(`(() => [...document.querySelectorAll('input')].filter(i => i.offsetParent !== null).map(i => (i.type || '') + ' ph=' + (i.placeholder || '') + ' aria=' + (i.getAttribute('aria-label') || '')).join('\\n'))()`));
c.ws.close();
