import { connectTab, newTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const id = await newTab(19242, 'about:blank');
await sleep(1000);
const c = await connectTab('about:blank', 19242);
await c.front();
await c.send('Emulation.setDeviceMetricsOverride', { width: 1680, height: 1050, deviceScaleFactor: 1, mobile: false }).catch(e => console.log('metrics fail', e.message));
await c.nav('https://admob.google.com/v2/apps', 12000);
await sleep(10000);
console.log('contexts:', c.contexts.map(x => x.id + ':' + (x.origin || '')).join(' | '));
for (const ctx of c.contexts) {
  const has = await c.evIn(ctx.id, `document.body && (document.body.innerText || '').includes('Add app')`);
  if (has === true) console.log('ctx', ctx.id, 'HAS Add app');
}
console.log((await c.text(400)).replace(/\n{2,}/g, '\n'));
await c.shot('b3-08-fresh.png');
c.ws.close();
