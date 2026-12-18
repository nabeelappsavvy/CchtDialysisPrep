import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('admob.google.com/v2/apps', 19242);
await c.front();
await sleep(10000);
const tree = await c.send('Page.getFrameTree', {});
console.log(JSON.stringify(tree).slice(0, 900));
console.log('contexts:', c.contexts.map(x => x.id + ':' + (x.origin || '')).join(' | '));
await c.shot('b3-04-frames.png');
c.ws.close();
