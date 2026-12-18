import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await c.front();
await sleep(600);
console.log(await c.ev(`(() => { const b = [...document.querySelectorAll('button, a')].filter(x => x.offsetParent !== null).find(x => (x.innerText || '').trim() === 'Get Started'); if (!b) return 'NO BTN'; b.click(); return 'CLICKED'; })()`));
await sleep(4000);
await c.shot('b1-12-wizard1.png');
console.log((await c.text(1000)).replace(/\n{2,}/g, '\n'));
c.ws.close();
