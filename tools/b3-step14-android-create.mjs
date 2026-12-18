#!/usr/bin/env node
// B3 step 14: back to Apps list (SPA), Add app -> Android -> No -> name -> create. Capture the new app overview URL.
import { connectApps, sleep } from './admob-ui.mjs';
const ui = await connectApps();
// SPA to apps list via sidebar
const appsItem = await ui.ev(`(() => {
  const el = [...document.querySelectorAll('primary-sidebar-menu-item, material-list-item')].find(e => (e.innerText || '').trim().endsWith('Apps'));
  if (!el) return 'none';
  el.click();
  return 'clicked';
})()`);
console.log('sidebar Apps:', appsItem);
await sleep(7000);
console.log('URL:', await ui.ev('location.href'));
console.log('Add app:', await ui.clickText('Add app', { selector: 'button, material-button, *' }));
await sleep(5000);
console.log('Android radio:', await ui.clickText('Android'));
await sleep(800);
console.log('No radio:', await ui.clickText('No'));
await sleep(800);
console.log('Continue:', await ui.clickText('Continue', { selector: 'button, material-button, *' }));
await sleep(5000);
const inp = await ui.ev(`(() => {
  const el = [...document.querySelectorAll('input')].filter(e => e.getBoundingClientRect().width > 0).pop();
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return JSON.stringify({x: r.x + r.width/2, y: r.y + r.height/2});
})()`);
console.log('name input:', inp);
await ui.clickRect(inp);
await ui.send('Input.insertText', { text: 'CCHT Exam Prep: Dialysis' });
await sleep(1000);
console.log('Add app submit:', await ui.clickText('Add app', { selector: 'button, material-button, *' }));
await sleep(7000);
await ui.shot('37-android-created.png');
console.log(await ui.ev('document.body.innerText.slice(0, 900)'));
ui.ws.close();
process.exit(0);
