import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('console.firebase.google.com/project/appsavvy-fleet-4', 19242);
await c.front();
await sleep(400);
const DL = 'C:\\Users\\Administrator\\Downloads\\firebase-ccht';
try { await c.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DL, eventsEnabled: true }); console.log('Browser DL ok'); } catch (e) { console.log('Browser DL fail', e.message); }
try { await c.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: DL }); console.log('Page DL ok'); } catch (e) { console.log('Page DL fail', e.message); }
const pt = await c.ev(`(() => { const b = [...document.querySelectorAll('button, a')].filter(x => x.offsetParent !== null).find(x => (x.innerText || '').includes('google-services.json')); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) }; })()`);
console.log('btn at', JSON.stringify(pt));
if (pt) {
  await c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pt.x, y: pt.y });
  await sleep(150);
  await c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
  await sleep(120);
  await c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
}
await sleep(8000);
await c.shot('b2-13-android-dl3.png');
c.ws.close();
