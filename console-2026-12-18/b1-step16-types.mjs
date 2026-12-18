import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await c.front();
await sleep(500);
console.log(await c.ev(`(() => {
  const wanted = ['Device ID', 'Purchase History', 'Product Interaction'];
  const out = [];
  for (const w of wanted) {
    const lab = [...document.querySelectorAll('label')].filter(l => l.offsetParent !== null).find(l => (l.innerText || '').trim() === w || (l.innerText || '').trim().startsWith(w));
    if (!lab) { out.push(w + ': NO LABEL'); continue; }
    const input = lab.querySelector('input[type=checkbox]') || document.getElementById(lab.htmlFor);
    if (input && !input.checked) lab.click();
    out.push(w + ': checked=' + (input ? input.checked : '?'));
  }
  return out.join('\\n');
})()`));
await sleep(1200);
await c.shot('b1-15-types-checked.png');
console.log(await c.ev(`(() => [...document.querySelectorAll('button')].filter(b => b.offsetParent !== null).map(b => (b.innerText || '').trim() + (b.disabled ? ' (disabled)' : '')).filter(Boolean).slice(-6).join(' | '))()`));
c.ws.close();
