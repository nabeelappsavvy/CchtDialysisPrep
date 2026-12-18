import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('admob.google.com', 19242);
await c.front();
await c.send('Emulation.setDeviceMetricsOverride', { width: 1680, height: 1050, deviceScaleFactor: 1, mobile: false }).catch(e => console.log('metrics fail', e.message));
await c.nav('https://admob.google.com/v2/apps', 12000);
await sleep(6000);
console.log(await c.ev(`(() => { const el = [...document.querySelectorAll('a, div, span')].filter(e => e.offsetParent !== null && (e.innerText || '').trim() === 'All apps').sort((a, b) => a.innerText.length - b.innerText.length)[0]; if (!el) return 'NO ALLAPPS'; el.click(); return 'ALLAPPS CLICKED'; })()`));
await sleep(9000);
console.log('contexts:', c.contexts.map(x => x.id + ':' + (x.origin || '')).join(' | '));
for (const ctx of c.contexts) {
  const has = await c.evIn(ctx.id, `document.body && (document.body.innerText || '').includes('Add app')`);
  if (has === true) {
    console.log('ctx', ctx.id, 'HAS Add app');
    console.log((await c.evIn(ctx.id, `document.body.innerText.slice(0, 500)`)).replace(/\n{2,}/g, '\n'));
  }
}
await c.shot('b3-07-apps2.png');
c.ws.close();
