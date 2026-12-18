#!/usr/bin/env node
// B3 step 10: "Create another ad unit" -> Select Interstitial (2nd card) -> name it -> open Advanced, report state (no create yet).
import { connectApps, sleep } from './admob-ui.mjs';
const ui = await connectApps();
console.log('Create another:', await ui.clickText('Create another ad unit', { selector: 'button, material-button, *' }));
await sleep(5000);
console.log('Select interstitial:', await ui.clickText('Select', { selector: 'button, material-button, *', index: 1 }));
await sleep(5000);
const inp = await ui.ev(`(() => {
  const el = [...document.querySelectorAll('input')].filter(e => e.getBoundingClientRect().width > 0).pop();
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return JSON.stringify({x: r.x + r.width/2, y: r.y + r.height/2});
})()`);
console.log('name input:', inp);
await ui.clickRect(inp);
await ui.send('Input.insertText', { text: 'CCHT iOS Interstitial' });
await sleep(800);
// open advanced settings via the toggle anchor
const adv = await ui.ev(`(() => {
  const el = document.querySelector('a.advanced-settings-toggle');
  if (!el) return 'none';
  el.scrollIntoView({block:'center'});
  el.click();
  return 'clicked';
})()`);
console.log('advanced:', adv);
await sleep(2500);
await ui.shot('29-interstitial-form.png');
console.log(await ui.ev('document.body.innerText.slice(0, 3200)'));
ui.ws.close();
process.exit(0);
