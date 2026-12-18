import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await sleep(500);
console.log('tab url:', c.tab.url);
console.log('eval url:', await c.ev('location.href'));
console.log((await c.text(800)).replace(/\n{2,}/g, '\n'));
await c.shot('b1-03b-state.png');
c.ws.close();
