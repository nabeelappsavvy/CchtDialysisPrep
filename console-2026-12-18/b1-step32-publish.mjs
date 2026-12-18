import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await c.front();
await sleep(500);
console.log(await c.ev(`(() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(x => (x.innerText || '').trim() === 'Publish'); if (!b) return 'NO PUBLISH'; b.click(); return 'PUBLISH CLICKED disabled=' + b.disabled; })()`));
await sleep(5000);
await c.shot('b1-29-publish.png');
console.log((await c.text(800)).replace(/\n{2,}/g, '\n'));
c.ws.close();
