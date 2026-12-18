import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await c.front();
await sleep(600);
console.log(await c.ev(`(() => {
  const lab = [...document.querySelectorAll('label')].find(l => (l.innerText || '').includes('Yes, we collect data'));
  if (!lab) return 'NO LABEL';
  lab.click();
  const r = lab.querySelector('input[type=radio]') || document.getElementById(lab.htmlFor);
  return 'label clicked; radio checked=' + (r ? r.checked : '?');
})()`));
await sleep(800);
console.log(await c.ev(`(() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(x => (x.innerText || '').trim() === 'Save'); if (!b) return 'NO SAVE'; const dis = b.disabled; b.click(); return 'SAVE CLICKED disabled=' + dis; })()`));
await sleep(5000);
await c.shot('b1-13-datatypes.png');
console.log((await c.text(700)).replace(/\n{2,}/g, '\n'));
c.ws.close();
