import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
import fs from 'node:fs';
const DL = '/home/hatch/workspace/apps/ccht-dialysis/console-2026-12-18/downloads';
fs.mkdirSync(DL, { recursive: true });
const c = await connectTab('console.firebase.google.com/project/appsavvy-fleet-4', 19242);
await c.front();
await sleep(400);
try { await c.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: DL }); console.log('Page.setDownloadBehavior ok'); }
catch (e) { console.log('Page.setDownloadBehavior failed:', e.message); }
try { await c.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DL, eventsEnabled: true }); console.log('Browser.setDownloadBehavior ok'); }
catch (e) { console.log('Browser.setDownloadBehavior failed:', e.message); }
console.log(await c.ev(`(() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(x => (x.innerText || '').includes('Download GoogleService-Info.plist')); if (!b) return 'NO BTN'; b.click(); return 'DL CLICKED'; })()`));
await sleep(6000);
console.log('files:', fs.readdirSync(DL).join(', ') || 'NONE');
c.ws.close();
