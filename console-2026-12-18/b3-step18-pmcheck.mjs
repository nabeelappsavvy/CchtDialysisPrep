import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('admob.google.com', 19242);
await c.front();
await c.nav('https://admob.google.com/v2/privacymessaging', 10000);
await sleep(9000);
for (const ctx of c.contexts) {
  const has = await c.evIn(ctx.id, `document.body && (document.body.innerText || '').includes('European regulations')`);
  if (has === true) {
    const rows = await c.evIn(ctx.id, `(() => { const trs = [...document.querySelectorAll('tr, [role="row"]')]; return trs.filter(r => (r.innerText || '').match(/JFT|CCHT/)).map(r => (r.innerText || '').replace(/\\n+/g, ' | ').slice(0, 160)).join('\\n'); })()`);
    console.log('PM embed alive. rows:', rows || 'none matched');
  }
}
c.ws.close();
