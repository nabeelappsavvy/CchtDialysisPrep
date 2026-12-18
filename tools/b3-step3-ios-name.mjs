#!/usr/bin/env node
// B3 step 3: type the app name and click "Add app".
import { connectApps, sleep } from './admob-ui.mjs';
const ui = await connectApps();
const inp = await ui.ev(`(() => {
  const els = [...document.querySelectorAll('input')].filter(e => e.getBoundingClientRect().width > 0);
  const el = els[els.length - 1];
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return JSON.stringify({x: r.x + r.width/2, y: r.y + r.height/2, ph: el.placeholder || ''});
})()`);
console.log('name input:', inp);
await ui.clickRect(inp);
await ui.send('Input.insertText', { text: 'CCHT Exam Prep: Dialysis' });
await sleep(1200);
await ui.shot('14-name-typed.png');
console.log('Add app:', await ui.clickText('Add app', { selector: 'button, material-button, *' }));
await sleep(6000);
await ui.shot('15-ios-created.png');
console.log('URL:', await ui.ev('location.href'));
console.log(await ui.ev('document.body.innerText.slice(0, 1500)'));
ui.ws.close();
process.exit(0);
