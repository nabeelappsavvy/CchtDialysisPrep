import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('admob.google.com/v2/apps', 19242);
await c.front();
await c.send('Emulation.setDeviceMetricsOverride', { width: 1680, height: 1050, deviceScaleFactor: 1, mobile: false }).catch(e => console.log('metrics fail', e.message));
await c.send('Page.reload', {}).catch(() => {});
await sleep(12000);
console.log('contexts:', c.contexts.map(x => x.id + ':' + (x.origin || '')).join(' | '));
for (const ctx of c.contexts) {
  const has = await c.evIn(ctx.id, `document.body && (document.body.innerText || '').includes('Add app')`);
  if (has === true) {
    console.log('embed ctx', ctx.id, 'has Add app');
    console.log((await c.evIn(ctx.id, `document.body.innerText.slice(0, 700)`)).replace(/\n{2,}/g, '\n'));
  }
}
await c.shot('b3-05-wide.png');
c.ws.close();
