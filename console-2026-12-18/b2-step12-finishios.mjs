import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('console.firebase.google.com/project/appsavvy-fleet-4', 19242);
await c.front();
await sleep(400);
for (let i = 0; i < 5; i++) {
  const r = await c.ev(`(() => {
    const names = ['Next', 'Continue to console', 'Done', 'Skip'];
    const bs = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null);
    for (const n of names) { const b = bs.find(x => (x.innerText || '').trim() === n); if (b) { b.click(); return n; } }
    return 'NONE';
  })()`);
  console.log('step', i, '->', r);
  if (r === 'NONE' || r === 'Continue to console' || r === 'Done') break;
  await sleep(2500);
}
await sleep(3000);
await c.shot('b2-09-ios-done.png');
console.log('URL:', await c.url());
c.ws.close();
