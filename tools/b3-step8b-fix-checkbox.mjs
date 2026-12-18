#!/usr/bin/env node
// B3 step 8b: uncheck Partner bidding (verify outline_blank), then expand Advanced settings precisely.
import { connectApps, sleep } from './admob-ui.mjs';
const ui = await connectApps();
// locate the material-checkbox next to the partner bidding label
const cb = await ui.ev(`(() => {
  const label = [...document.querySelectorAll('*')].find(e => e.children.length === 0 && (e.innerText || '').startsWith('I’m using this ad unit'));
  if (!label) return 'no-label';
  let row = label; for (let i = 0; i < 6 && row; i++) { row = row.parentElement; if (row && row.querySelector('material-checkbox')) break; }
  const box = row ? row.querySelector('material-checkbox') : null;
  if (!box) return 'no-box';
  const r = box.getBoundingClientRect();
  return JSON.stringify({x: r.x + r.width/2, y: r.y + r.height/2, state: box.innerText.trim()});
})()`);
console.log('checkbox:', cb);
if (cb && cb.startsWith('{')) {
  const st = JSON.parse(cb);
  if (st.state.includes('check_box') && !st.state.includes('outline_blank')) {
    await ui.clickRect(cb);
    await sleep(1000);
    const after = await ui.ev(`(() => { const b = [...document.querySelectorAll('material-checkbox')].map(e => e.innerText.trim()); return b.join(' | '); })()`);
    console.log('checkboxes after:', after);
  } else {
    console.log('already unchecked, no click');
  }
}
// expand Advanced settings: click the element whose own text is exactly 'Advanced settings' (smallest match)
const adv = await ui.ev(`(() => {
  const els = [...document.querySelectorAll('*')].filter(e => (e.innerText || '').trim() === 'Advanced settings' && e.getBoundingClientRect().width > 0);
  els.sort((a, b) => a.innerText.length - b.innerText.length);
  const el = els[0];
  if (!el) return null;
  el.scrollIntoView({block:'center'});
  const r = el.getBoundingClientRect();
  return JSON.stringify({x: r.x + r.width/2, y: r.y + r.height/2, tag: el.tagName});
})()`);
console.log('advanced el:', adv);
if (adv) { await ui.clickRect(adv); await sleep(2500); }
await ui.shot('22-banner-advanced2.png');
console.log(await ui.ev('document.body.innerText.slice(0, 3000)'));
ui.ws.close();
process.exit(0);
