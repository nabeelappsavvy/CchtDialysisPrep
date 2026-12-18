import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('console.firebase.google.com/project/appsavvy-fleet-4', 19242);
await c.front();
await sleep(500);
console.log(await c.ev(`(() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(x => (x.innerText || '').trim() === 'Add app'); if (!b) return 'NO BTN'; b.click(); return 'ADD CLICKED'; })()`));
await sleep(3500);
await c.shot('b2-03-platform.png');
console.log((await c.text(700)).replace(/\n{2,}/g, '\n'));
c.ws.close();
