import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await c.front();
await sleep(400);
const clickBtn = (t) => c.ev(`(() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(x => (x.innerText || '').trim() === '${t}'); if (!b) return 'NO ${t}'; b.click(); return '${t} CLICKED'; })()`);
console.log(await c.ev(`(() => { const p = [...document.querySelectorAll('p')].find(e => (e.innerText || '').trim() === 'Set Up Purchase History'); if (!p) return 'NO P'; p.click(); return 'OPEN'; })()`));
await sleep(4000);
console.log('purpose:', await c.ev(`(() => { const b = document.getElementById('SELECT_PURPOSES_checkbox_APP_FUNCTIONALITY'); if (!b) return 'NO BOX'; if (!b.checked) b.click(); return 'APP_FUNCTIONALITY checked=' + b.checked; })()`));
await sleep(700);
console.log(await clickBtn('Next')); await sleep(3000);
console.log('linking:', await c.ev(`(() => { const r = document.getElementById('CONFIRM_LINKING_PURCHASE_HISTORY_radioButton_false'); if (!r) return 'NO RADIO'; r.click(); return 'false checked=' + r.checked; })()`));
await sleep(700);
console.log(await clickBtn('Next')); await sleep(3000); // tracking defs
console.log(await clickBtn('Next')); await sleep(3000); // tracking examples
console.log(await clickBtn('Next')); await sleep(3000); // tracking question
console.log('tracking:', await c.ev(`(() => { const r = document.getElementById('CONFIRM_TRACKING_PURCHASE_HISTORY_radioButton_true'); if (!r) return 'NO RADIO'; r.click(); return 'true checked=' + r.checked; })()`));
await sleep(700);
console.log(await clickBtn('Save')); await sleep(6000);
await c.shot('b1-27-ph-done.png');
console.log(await c.ev(`(() => {
  const t = document.body.innerText;
  const i = t.indexOf('Purchases');
  return t.slice(Math.max(0, i - 30), i + 400).replace(/\\n+/g, ' | ');
})()`));
c.ws.close();
