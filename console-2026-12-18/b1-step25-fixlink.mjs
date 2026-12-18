import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await c.front();
await sleep(400);
console.log(await c.ev(`(() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(x => (x.innerText || '').trim() === 'Back'); if (!b) return 'NO BACK'; b.click(); return 'BACK CLICKED'; })()`));
await sleep(3000);
console.log(await c.ev(`(() => {
  const no = document.getElementById('CONFIRM_LINKING_DEVICE_ID_radioButton_false');
  if (!no) return 'NO RADIO';
  no.click();
  const yes = document.getElementById('CONFIRM_LINKING_DEVICE_ID_radioButton_true');
  return 'false checked=' + no.checked + ' true checked=' + (yes ? yes.checked : '?');
})()`));
await sleep(800);
console.log(await c.ev(`(() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(x => (x.innerText || '').trim() === 'Next'); if (!b) return 'NO NEXT'; b.click(); return 'NEXT CLICKED'; })()`));
await sleep(3500);
await c.shot('b1-23-did-tracking2.png');
console.log(await c.ev(`(() => {
  const radios = [...document.querySelectorAll('input[type=radio]')].filter(i => i.offsetParent !== null);
  return radios.map(r => r.id).join('\\n');
})()`));
c.ws.close();
