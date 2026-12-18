import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await c.front();
await sleep(500);
console.log(await c.ev(`(() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(x => (x.innerText || '').trim() === 'Next'); if (!b) return 'NO NEXT'; b.click(); return 'NEXT CLICKED'; })()`));
await sleep(4500);
await c.shot('b1-14-types.png');
console.log(await c.ev(`(() => {
  const t = document.body.innerText;
  const i = t.indexOf('Select the data types');
  return (i >= 0 ? t.slice(i, i + 500) : t.slice(t.indexOf('Data Types'), t.indexOf('Data Types') + 500)).replace(/\\n+/g, ' | ');
})()`));
console.log(await c.ev(`(() => [...document.querySelectorAll('input[type=checkbox]')].filter(i => i.offsetParent !== null).length + ' checkboxes')()`));
c.ws.close();
