import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await c.front();
await sleep(400);
console.log(await c.ev(`(() => { const r = document.getElementById('CONFIRM_TRACKING_DEVICE_ID_radioButton_true'); if (!r) return 'NO RADIO'; r.click(); return 'tracking true checked=' + r.checked; })()`));
await sleep(800);
console.log(await c.ev(`(() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(x => (x.innerText || '').trim() === 'Save'); if (!b) return 'NO SAVE'; b.click(); return 'SAVE CLICKED'; })()`));
await sleep(6000);
await c.shot('b1-26-did-done.png');
console.log(await c.ev(`(() => {
  const t = document.body.innerText;
  const i = t.indexOf('Identifiers');
  return t.slice(Math.max(0, i - 50), i + 700).replace(/\\n+/g, ' | ');
})()`));
c.ws.close();
