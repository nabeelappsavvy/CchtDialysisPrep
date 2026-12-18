import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await c.front();
await c.nav('https://appstoreconnect.apple.com/apps/6849096611/distribution/privacy', 9000);
await sleep(3000);
console.log('URL:', await c.url());
console.log((await c.text(900)).replace(/\n{2,}/g, '\n'));
await c.shot('b1-11-privacy.png');
c.ws.close();
