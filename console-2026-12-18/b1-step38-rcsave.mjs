import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('app.revenuecat.com', 19242);
await c.front();
await sleep(400);
console.log(await c.ev(`(() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(x => (x.innerText || '').trim() === 'Save changes'); if (!b) return 'NO SAVE'; b.click(); return 'SAVE CLICKED disabled=' + b.disabled; })()`));
await sleep(6000);
await c.shot('b1-36-rc-saved2.png');
console.log((await c.text(400)).replace(/\n{2,}/g, '\n'));
c.ws.close();
