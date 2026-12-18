#!/usr/bin/env node
// B3 step 8e: expand Advanced settings via chevron click; fallback to element.click() on the header.
import { connectApps, sleep } from './admob-ui.mjs';
const ui = await connectApps();
await ui.clickRect({ x: 404, y: 593 });
await sleep(2000);
let txt = await ui.ev('document.body.innerText');
if (!/Frequency capping|eCPM floor|Refresh rate/i.test(txt)) {
  const r = await ui.ev(`(() => {
    const els = [...document.querySelectorAll('*')].filter(e => (e.textContent || '').trim() === 'Advanced settings');
    els.sort((a, b) => (a.innerHTML.length - b.innerHTML.length));
    const el = els[0];
    if (!el) return 'none';
    let target = el;
    for (let i = 0; i < 4 && target.parentElement; i++) { target = target.parentElement; if ((target.className || '').toString().match(/header|toggle|expan/i)) break; }
    target.click();
    return 'clicked ' + el.tagName + ' -> ' + target.tagName + '.' + (target.className || '').toString().slice(0, 50);
  })()`);
  console.log('fallback:', r);
  await sleep(2500);
}
await ui.shot('26-advanced-open2.png');
console.log(await ui.ev('document.body.innerText.slice(0, 3800)'));
ui.ws.close();
process.exit(0);
