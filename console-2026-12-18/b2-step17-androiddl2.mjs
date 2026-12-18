import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('console.firebase.google.com/project/appsavvy-fleet-4', 19242);
await c.front();
await sleep(400);
console.log(await c.ev(`(() => { const b = [...document.querySelectorAll('button, a')].filter(x => x.offsetParent !== null).find(x => (x.innerText || '').includes('google-services.json')); if (!b) return 'NO LINK'; b.click(); return 'DL CLICKED ' + b.tagName; })()`));
await sleep(7000);
c.ws.close();
