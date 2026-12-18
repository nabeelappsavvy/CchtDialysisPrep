import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await c.front();
await sleep(400);
console.log(await c.ev(`(() => {
  const boxes = [...document.querySelectorAll('input[type=checkbox]')].filter(i => i.offsetParent !== null);
  return boxes.map(b => {
    let el = b;
    for (let k = 0; k < 5 && el; k++) { el = el.parentElement; if (el && (el.innerText || '').trim()) break; }
    return (b.id || b.name || '?') + ' checked=' + b.checked + ' :: ' + ((el && el.innerText) || '').trim().replace(/\\n/g, ' ').slice(0, 60);
  }).join('\\n');
})()`));
await c.shot('b1-16-state.png');
c.ws.close();
