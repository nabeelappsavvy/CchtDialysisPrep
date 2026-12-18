#!/usr/bin/env node
// B3 step 14e: click the "No" material-radio (text ends with No), verify checked, Continue, name, create.
import { connectApps, sleep } from './admob-ui.mjs';
const ui = await connectApps();
const noRect = await ui.ev(`(() => {
  const radios = [...document.querySelectorAll('material-radio')];
  for (const r of radios) {
    const lines = (r.innerText || '').trim().split('\\n').map(s => s.trim());
    if (lines[lines.length - 1] === 'No') {
      const b = r.getBoundingClientRect();
      return JSON.stringify({x: b.x + 12, y: b.y + b.height/2});
    }
  }
  return null;
})()`);
console.log('No radio rect:', noRect);
await ui.clickRect(noRect);
await sleep(1200);
const states = await ui.ev(`[...document.querySelectorAll('material-radio')].map(r => (r.innerText || '').trim().replace(/\\n/g, ':')).join(' | ')`);
console.log('states:', states);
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
await ui.shot('41-android-created.png');
console.log(await ui.ev('document.body.innerText.slice(0, 900)'));
ui.ws.close();
process.exit(0);
