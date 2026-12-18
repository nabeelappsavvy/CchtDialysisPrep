import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('console.firebase.google.com/project/appsavvy-fleet-4', 19242);
await c.front();
await sleep(400);
async function clickXY(x, y) {
  await c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await sleep(120);
  await c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await sleep(100);
  await c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
}
await clickXY(258, 642); // iOS platform
await sleep(4000);
await c.shot('b2-04-ios-form.png');
console.log(await c.ev(`(() => [...document.querySelectorAll('input')].filter(i => i.offsetParent !== null).map(i => (i.type || '') + ' ph=' + (i.placeholder || '') + ' aria=' + (i.getAttribute('aria-label') || '') + ' name=' + (i.name || '')).join('\\n'))()`));
console.log((await c.text(500)).replace(/\n{2,}/g, '\n'));
c.ws.close();
