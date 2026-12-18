#!/usr/bin/env node
// B3 step 10c: scroll Back into view, click it, then click Interstitial's Select material-button (with render wait).
import { connectApps, sleep } from './admob-ui.mjs';
const ui = await connectApps();
const back = await ui.ev(`(() => {
  const btns = [...document.querySelectorAll('material-button, button')].filter(e => (e.innerText || '').trim() === 'Back');
  const el = btns[btns.length - 1];
  if (!el) return null;
  el.scrollIntoView({block:'center'});
  const r = el.getBoundingClientRect();
  return JSON.stringify({x: r.x + r.width/2, y: r.y + r.height/2});
})()`);
console.log('back rect:', back);
await ui.clickRect(back);
await sleep(6000);
console.log('after back text head:', (await ui.ev('document.body.innerText.slice(0, 300)')).replace(/\n/g, ' / '));
// wait for Select buttons to render
let sel = null;
for (let i = 0; i < 6; i++) {
  sel = await ui.ev(`(() => {
    const btns = [...document.querySelectorAll('material-button')].filter(e => (e.innerText || '').trim() === 'Select' && e.getBoundingClientRect().width > 0);
    if (btns.length < 2) return null;
    const el = btns[1];
    el.scrollIntoView({block:'center'});
    const r = el.getBoundingClientRect();
    return JSON.stringify({x: r.x + r.width/2, y: r.y + r.height/2, count: btns.length});
  })()`);
  if (sel) break;
  await sleep(4000);
}
console.log('interstitial select:', sel);
if (!sel) { await ui.shot('32-no-select.png'); process.exit(1); }
await ui.clickRect(sel);
await sleep(6000);
const fmt = await ui.ev(`(() => { const t = document.body.innerText; const i = t.indexOf('Ad format'); return t.slice(i, i + 60).replace(/\\n/g, ' / '); })()`);
console.log('format now:', fmt);
ui.ws.close();
process.exit(0);
