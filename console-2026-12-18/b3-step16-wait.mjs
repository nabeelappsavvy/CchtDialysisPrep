import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('admob.google.com', 19242);
await c.front();
for (let i = 0; i < 4; i++) {
  await sleep(15000);
  const s = await c.ev(`(() => 'flutter=' + (typeof window._flutter) + ' els=' + document.querySelectorAll('canvas, flt-glass-pane, flutter-view').length + ' bodyLen=' + document.body.innerText.length + ' vis=' + document.visibilityState)()`);
  console.log('t+' + (i + 1) * 15 + 's', s);
  if (String(s).includes('els=1') || String(s).includes('els=2')) break;
}
await c.shot('b3-15-wait.png');
c.ws.close();
