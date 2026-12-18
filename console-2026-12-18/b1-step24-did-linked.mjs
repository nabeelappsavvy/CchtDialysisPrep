import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await c.front();
await sleep(400);
console.log(await c.ev(`(() => {
  const radios = [...document.querySelectorAll('input[type=radio]')].filter(i => i.offsetParent !== null);
  return radios.map(r => {
    let el = r;
    for (let k = 0; k < 6 && el; k++) { el = el.parentElement; if (el && (el.innerText || '').trim()) break; }
    return (r.id || '?') + ' :: ' + ((el && el.innerText) || '').trim().replace(/\\n/g, ' ').slice(0, 90);
  }).join('\\n');
})()`));
console.log(await c.ev(`(() => {
  const radios = [...document.querySelectorAll('input[type=radio]')].filter(i => i.offsetParent !== null);
  const no = radios.find(r => {
    let el = r;
    for (let k = 0; k < 6 && el; k++) { el = el.parentElement; if (el && /not linked/i.test(el.innerText || '')) return true; }
    return false;
  });
  if (!no) return 'NO-RADIO NOT FOUND';
  no.click();
  return 'clicked ' + (no.id || '?') + ' checked=' + no.checked;
})()`));
await sleep(800);
console.log(await c.ev(`(() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(x => (x.innerText || '').trim() === 'Next'); if (!b) return 'NO NEXT'; b.click(); return 'NEXT CLICKED'; })()`));
await sleep(3500);
await c.shot('b1-22-did-tracking.png');
console.log(await c.ev(`(() => {
  const t = document.body.innerText;
  const i = t.lastIndexOf('Device ID');
  return t.slice(Math.max(0, i - 50), i + 800).replace(/\\n+/g, ' | ');
})()`));
c.ws.close();
