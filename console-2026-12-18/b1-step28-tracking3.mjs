import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await c.front();
await sleep(400);
console.log(await c.ev(`(() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(x => (x.innerText || '').trim() === 'Next'); if (!b) return 'NO NEXT'; b.click(); return 'NEXT CLICKED'; })()`));
await sleep(3500);
await c.shot('b1-25-did-tracking3.png');
console.log(await c.ev(`(() => {
  const ins = [...document.querySelectorAll('input[type=radio], input[type=checkbox]')].filter(i => i.offsetParent !== null);
  return ins.map(r => r.id + ' checked=' + r.checked).join('\\n');
})()`));
console.log(await c.ev(`(() => {
  const t = document.body.innerText;
  const i = t.lastIndexOf('Device ID');
  return t.slice(Math.max(0, i - 50), i + 700).replace(/\\n+/g, ' | ');
})()`));
c.ws.close();
