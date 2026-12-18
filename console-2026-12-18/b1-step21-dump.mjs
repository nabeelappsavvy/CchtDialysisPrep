import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await sleep(400);
console.log(await c.ev(`(() => {
  const all = [...document.querySelectorAll('*')].filter(e => e.offsetParent !== null && e.children.length === 0 && (e.innerText || '').includes('Set Up'));
  return all.map(e => e.tagName + ' :: ' + (e.innerText || '').trim() + ' :: role=' + (e.getAttribute('role') || '') + ' cls=' + (e.className || '').toString().slice(0, 40)).join('\\n');
})()`));
c.ws.close();
