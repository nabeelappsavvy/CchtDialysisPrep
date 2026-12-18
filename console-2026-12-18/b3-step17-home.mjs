import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('admob.google.com', 19242);
await c.front();
await c.nav('https://admob.google.com/v2/home', 10000);
await sleep(10000);
console.log('contexts:', c.contexts.map(x => x.id + ':' + (x.origin || '')).join(' | '));
for (const ctx of c.contexts) {
  const t = await c.evIn(ctx.id, `document.body ? document.body.innerText.slice(0, 200).replace(/\\n+/g, ' | ') : ''`);
  console.log('ctx', ctx.id, '=>', t);
}
await c.shot('b3-16-home.png');
c.ws.close();
