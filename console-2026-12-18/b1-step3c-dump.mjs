import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await sleep(500);
console.log(await c.ev(`(() => {
  const els = [...document.querySelectorAll('button, a')].filter(e => e.offsetParent !== null);
  return els.slice(0, 30).map(e => e.tagName + ' :: ' + (e.innerText || '').trim().replace(/\\n/g, ' ').slice(0, 40) + ' :: aria=' + (e.getAttribute('aria-label') || '')).join('\\n');
})()`));
c.ws.close();
