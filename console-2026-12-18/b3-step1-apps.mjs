import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('privacymessaging', 19242);
await c.front();
await c.nav('https://admob.google.com/v2/apps', 9000);
await sleep(3000);
console.log('URL:', await c.url());
console.log((await c.text(800)).replace(/\n{2,}/g, '\n'));
await c.shot('b3-01-apps.png');
c.ws.close();
