#!/usr/bin/env node
// B3 step 1: verify no CCHT record exists (search), then click "Add app" and capture the dialog.
import { connectApps, sleep } from './admob-ui.mjs';
const ui = await connectApps();
// search CCHT
const searchRect = await ui.ev(`(() => {
  const inp = [...document.querySelectorAll('input')].find(e => (e.placeholder || '').includes('Search by app name'));
  if (!inp) return null;
  const r = inp.getBoundingClientRect();
  return JSON.stringify({x: r.x + r.width/2, y: r.y + r.height/2});
})()`);
console.log('search box:', searchRect);
if (searchRect) {
  await ui.clickRect(searchRect);
  await ui.send('Input.insertText', { text: 'CCHT' });
  await sleep(3500);
  const body = await ui.ev('document.body.innerText');
  console.log('CCHT present in list:', body.includes('CCHT Exam Prep'));
  console.log('no-results text:', body.includes('No apps match') || body.includes('No matching'));
  await ui.shot('10-search-ccht.png');
  // clear search
  await ui.ev(`(() => { const inp = [...document.querySelectorAll('input')].find(e => (e.placeholder || '').includes('Search by app name')); if (inp) { inp.focus(); document.execCommand('selectAll'); document.execCommand('delete'); inp.dispatchEvent(new Event('input', {bubbles:true})); } return 'cleared'; })()`);
  await sleep(2500);
}
const clicked = await ui.clickText('Add app', { selector: 'button, material-button, div[role=button], *' });
console.log('Add app click:', clicked);
await sleep(5000);
await ui.shot('11-addapp-dialog.png');
console.log(await ui.ev('document.body.innerText.slice(0, 1500)'));
ui.ws.close();
process.exit(0);
