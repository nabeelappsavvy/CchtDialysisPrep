import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await c.front();
await sleep(400);
console.log(await c.ev(`(() => {
  const t = document.body.innerText;
  const i = t.lastIndexOf('Device ID');
  return t.slice(Math.max(0, i - 50), i + 600).replace(/\\n+/g, ' | ');
})()`));
console.log('buttons:', await c.ev(`(() => [...document.querySelectorAll('button')].filter(b => b.offsetParent !== null).map(b => (b.innerText || '').trim()).filter(Boolean).slice(-5).join(' | '))()`));
console.log('radios:', await c.ev(`(() => [...document.querySelectorAll('input[type=radio]')].filter(i => i.offsetParent !== null).map(r => r.id).join(', '))()`));
c.ws.close();
