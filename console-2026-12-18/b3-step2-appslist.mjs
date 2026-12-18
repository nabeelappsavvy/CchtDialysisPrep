import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('admob.google.com/v2/apps', 19242);
await c.front();
await sleep(6000);
for (const ctx of c.contexts) {
  const has = await c.evIn(ctx.id, `document.body && (document.body.innerText || '').includes('Add app')`);
  if (has === true) {
    console.log('embed ctx', ctx.id);
    const t = await c.evIn(ctx.id, `document.body.innerText.slice(0, 900)`);
    console.log(t.replace(/\n{2,}/g, '\n'));
  }
}
await c.shot('b3-02-appslist.png');
c.ws.close();
