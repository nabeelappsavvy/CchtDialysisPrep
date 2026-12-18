import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('console.firebase.google.com/project/appsavvy-fleet-4', 19242);
await c.front();
await sleep(400);
const DL = 'C:\\Users\\Administrator\\Downloads\\firebase-ccht';
try { await c.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DL, eventsEnabled: true }); console.log('Browser DL ok'); } catch (e) { console.log('Browser DL fail', e.message); }
try { await c.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: DL }); console.log('Page DL ok'); } catch (e) { console.log('Page DL fail', e.message); }
for (let i = 0; i < 5; i++) {
  const r = await c.ev(`(() => {
    const names = ['Next', 'Continue to console', 'Done'];
    const bs = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null);
    for (const n of names) { const b = bs.find(x => (x.innerText || '').trim() === n); if (b) { b.click(); return n; } }
    return 'NONE';
  })()`);
  console.log('step', i, '->', r);
  if (r === 'NONE' || r === 'Continue to console' || r === 'Done') break;
  await sleep(2500);
}
await sleep(3000);
console.log('URL:', await c.url());
await c.shot('b2-12-android-settings.png');
console.log(await c.ev(`(() => { const t = document.body.innerText; const i = t.indexOf('App ID'); return t.slice(Math.max(0, i - 100), i + 300).replace(/\\n+/g, ' | '); })()`));
c.ws.close();
