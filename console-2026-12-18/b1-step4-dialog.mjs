import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await c.front();
await sleep(500);
console.log(await c.ev(`(() => { const b = [...document.querySelectorAll('button')].find(x => x.getAttribute('aria-label') === 'New App'); if (!b) return 'NO BTN'; b.click(); return 'CLICKED'; })()`));
await sleep(5000);
await c.shot('b1-04-dialog.png');
console.log(await c.ev(`(() => {
  const t = document.body.innerText;
  const i = t.indexOf('New App');
  return t.slice(Math.max(0, i - 50), i + 900).replace(/\\n+/g, ' | ');
})()`));
console.log(await c.ev(`(() => [...document.querySelectorAll('input')].filter(i => i.offsetParent !== null).map(i => (i.type || '') + ' ph=' + (i.placeholder || '') + ' aria=' + (i.getAttribute('aria-label') || '') + ' id=' + i.id).join('\\n'))()`));
c.ws.close();
