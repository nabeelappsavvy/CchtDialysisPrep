import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('admob.google.com/v2/apps', 19242);
await c.front();
await sleep(500);
console.log(await c.ev(`(() => { const el = [...document.querySelectorAll('a, div, span')].filter(e => e.offsetParent !== null && (e.innerText || '').trim() === 'All apps').sort((a, b) => a.innerText.length - b.innerText.length)[0]; if (!el) return 'NOT FOUND'; el.click(); return 'CLICKED'; })()`));
await sleep(9000);
for (const ctx of c.contexts) {
  const has = await c.evIn(ctx.id, `document.body && (document.body.innerText || '').includes('Add app')`);
  if (has === true) console.log('ctx', ctx.id, 'has Add app');
}
await c.shot('b3-06-allapps.png');
c.ws.close();
