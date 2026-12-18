import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('app.revenuecat.com', 19242);
await c.front();
await sleep(500);
console.log(await c.ev(`(() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(x => (x.innerText || '').trim() === 'Select existing key'); if (!b) return 'NO BTN'; b.click(); return 'CLICKED'; })()`));
await sleep(3500);
await c.shot('b1-32-rc-keys.png');
console.log((await c.text(1000)).replace(/\n{2,}/g, '\n'));
c.ws.close();
