#!/usr/bin/env node
// B3 step 14d: click the "No" radio button itself, verify checked, Continue, name, create.
import { connectApps, sleep } from './admob-ui.mjs';
const ui = await connectApps();
const noRect = await ui.ev(`(() => {
  const radios = [...document.querySelectorAll('material-radio')];
  for (const r of radios) {
    const t = (r.innerText || '').trim();
    if (t === 'No') {
      const b = r.getBoundingClientRect();
      return JSON.stringify({x: b.x + 12, y: b.y + b.height/2, state: r.innerText.trim(), cls: (r.className||'').toString()});
    }
  }
  return 'radios=' + radios.map(r => (r.innerText || '').trim()).join('|');
})()`);
console.log('No radio:', noRect);
await ui.clickRect(noRect);
await sleep(1000);
const state = await ui.ev(`(() => {
  const radios = [...document.querySelectorAll('material-radio')];
  return radios.map(r => (r.innerText || '').trim() + '=' + (r.querySelector('[class*=icon]')?.innerText || r.innerText)).join(' | ');
})()`);
console.log('radio states:', state);
const bodyTxt = await ui.ev('document.body.innerText');
console.log('No checked:', /radio_button_checked\\nNo/.test(bodyTxt.replace(/\\s+/g, ' ')) || bodyTxt.includes('radio_button_checked\nNo'));
console.log('Continue:', await ui.clickText('Continue', { selector: 'button, material-button, *' }));
await sleep(5000);
const inp = await ui.ev(`(() => {
  const el = [...document.querySelectorAll('input')].filter(e => e.getBoundingClientRect().width > 0).pop();
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return JSON.stringify({x: r.x + r.width/2, y: r.y + r.height/2});
})()`);
console.log('name input:', inp);
if (inp) {
  await ui.clickRect(inp);
  await ui.send('Input.insertText', { text: 'CCHT Exam Prep: Dialysis' });
  await sleep(1000);
  console.log('Add app submit:', await ui.clickText('Add app', { selector: 'button, material-button, *' }));
  await sleep(7000);
}
await ui.shot('40-android-created.png');
console.log(await ui.ev('document.body.innerText.slice(0, 900)'));
ui.ws.close();
process.exit(0);
