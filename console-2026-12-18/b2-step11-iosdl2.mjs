import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('console.firebase.google.com/project/appsavvy-fleet-4', 19242);
await c.front();
await sleep(400);
const DL = 'C:\\Users\\Administrator\\Downloads\\firebase-ccht';
try { await c.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DL, eventsEnabled: true }); console.log('Browser DL ok'); } catch (e) { console.log('Browser DL fail', e.message); }
try { await c.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: DL }); console.log('Page DL ok'); } catch (e) { console.log('Page DL fail', e.message); }
console.log(await c.ev(`(() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(x => (x.innerText || '').includes('Download GoogleService-Info.plist')); if (!b) return 'NO BTN'; b.click(); return 'DL CLICKED'; })()`));
await sleep(6000);
await c.shot('b2-08-ios-dl.png');
c.ws.close();
