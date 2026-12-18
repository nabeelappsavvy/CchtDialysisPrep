import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await c.front();
await sleep(500);
console.log(await c.ev(`(() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(x => (x.innerText || '').trim() === 'OK'); if (!b) return 'NO OK'; b.click(); return 'OK CLICKED'; })()`));
await sleep(2500);
console.log(await c.ev(`(() => { const b = [...document.querySelectorAll('button, a')].filter(x => x.offsetParent !== null).find(x => (x.innerText || '').trim() === 'Set Up Device ID'); if (!b) return 'NO LINK'; b.click(); return 'SETUP CLICKED'; })()`));
await sleep(4500);
await c.shot('b1-19-deviceid-form.png');
console.log(await c.ev(`(() => {
  const t = document.body.innerText;
  const i = t.indexOf('Device ID');
  return t.slice(Math.max(0, i - 100), i + 1100).replace(/\\n+/g, ' | ');
})()`));
c.ws.close();
