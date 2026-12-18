import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await c.front();
await sleep(500);
console.log(await c.ev(`(() => { const b = [...document.querySelectorAll('button, a')].filter(x => x.offsetParent !== null).find(x => (x.innerText || '').trim() === 'Set Up Device ID'); if (!b) return 'NO LINK'; b.click(); return 'CLICKED'; })()`));
await sleep(4500);
await c.shot('b1-18-deviceid.png');
console.log(await c.ev(`(() => {
  const boxes = [...document.querySelectorAll('input[type=checkbox], input[type=radio]')].filter(i => i.offsetParent !== null);
  return boxes.map(b => (b.id || '?') + ' checked=' + b.checked).join('\\n');
})()`));
console.log((await c.text(500)).replace(/\n{2,}/g, '\n'));
c.ws.close();
