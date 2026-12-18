import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('admob.google.com/v2/apps', 19242);
await c.front();
await c.send('Page.reload', { ignoreCache: false }).catch(() => {});
await sleep(12000);
console.log('contexts:', c.contexts.map(x => x.id + ':' + (x.origin || '')).join(' | '));
for (const ctx of c.contexts) {
  const t = await c.evIn(ctx.id, `document.body ? document.body.innerText.slice(0, 120).replace(/\\n+/g, ' | ') : 'NO BODY'`);
  console.log('ctx', ctx.id, '=>', t);
}
await c.shot('b3-03-apps-reload.png');
c.ws.close();
