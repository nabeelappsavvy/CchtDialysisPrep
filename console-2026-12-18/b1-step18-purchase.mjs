import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await c.front();
await sleep(400);
console.log(await c.ev(`(() => {
  const b = document.getElementById('SELECT_CATEGORIES_checkbox_PURCHASE_HISTORY');
  if (!b) return 'NO BOX';
  if (!b.checked) b.click();
  return 'PURCHASE_HISTORY checked=' + b.checked;
})()`));
await sleep(800);
console.log(await c.ev(`(() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(x => (x.innerText || '').trim() === 'Save'); if (!b) return 'NO SAVE'; b.click(); return 'SAVE CLICKED'; })()`));
await sleep(6000);
await c.shot('b1-17-after-types-save.png');
console.log((await c.text(1200)).replace(/\n{2,}/g, '\n'));
c.ws.close();
