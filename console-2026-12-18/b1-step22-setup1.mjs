import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await c.front();
await sleep(400);
console.log(await c.ev(`(() => { const p = [...document.querySelectorAll('p')].find(e => (e.innerText || '').trim() === 'Set Up Device ID'); if (!p) return 'NO P'; p.click(); return 'P CLICKED'; })()`));
await sleep(4500);
await c.shot('b1-20-deviceid-form.png');
console.log(await c.ev(`(() => {
  const t = document.body.innerText;
  const i = t.lastIndexOf('Device ID');
  return t.slice(Math.max(0, i - 50), i + 1200).replace(/\\n+/g, ' | ');
})()`));
c.ws.close();
