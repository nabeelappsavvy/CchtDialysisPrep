import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await c.front();
await sleep(400);
console.log(await c.ev(`(() => {
  const boxes = [...document.querySelectorAll('input[type=checkbox]')].filter(i => i.offsetParent !== null);
  return boxes.map(b => b.id + ' checked=' + b.checked).join('\\n');
})()`));
console.log(await c.ev(`(() => {
  const wanted = ['Third-Party Advertising', 'Analytics'];
  const out = [];
  for (const w of wanted) {
    const boxes = [...document.querySelectorAll('input[type=checkbox]')].filter(i => i.offsetParent !== null);
    const hit = boxes.find(b => {
      let el = b;
      for (let k = 0; k < 6 && el; k++) { el = el.parentElement; if (el && (el.innerText || '').trim().startsWith(w)) return true; }
      return false;
    });
    if (!hit) { out.push(w + ': NOT FOUND'); continue; }
    if (!hit.checked) hit.click();
    out.push(w + ': ' + hit.id + ' checked=' + hit.checked);
  }
  return out.join('\\n');
})()`));
await sleep(800);
console.log(await c.ev(`(() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(x => (x.innerText || '').trim() === 'Next'); if (!b) return 'NO NEXT'; b.click(); return 'NEXT CLICKED'; })()`));
await sleep(3500);
await c.shot('b1-21-did-linked.png');
console.log(await c.ev(`(() => {
  const t = document.body.innerText;
  const i = t.lastIndexOf('Device ID');
  return t.slice(Math.max(0, i - 50), i + 700).replace(/\\n+/g, ' | ');
})()`));
c.ws.close();
