#!/usr/bin/env node
// B3 step 16: create Android banner (capture ID) -> Create another -> Interstitial -> name -> verify -> create (capture ID) -> Done.
import { connectApps, sleep } from './admob-ui.mjs';
const ui = await connectApps();
async function clickCreate() {
  const rect = await ui.ev(`(() => {
    const btns = [...document.querySelectorAll('material-button, button')].filter(e => (e.innerText || '').trim() === 'Create ad unit' && e.getBoundingClientRect().width > 0);
    const el = btns[btns.length - 1];
    if (!el) return null;
    el.scrollIntoView({block:'center'});
    const r = el.getBoundingClientRect();
    return JSON.stringify({x: r.x + r.width/2, y: r.y + r.height/2});
  })()`);
  await ui.clickRect(rect);
  await sleep(8000);
  return ui.ev('document.body.innerText.slice(0, 1400)');
}
console.log('--- banner create ---');
console.log(await clickCreate());
await ui.shot('43-android-banner-created.png');
console.log('Create another:', await ui.clickText('Create another ad unit', { selector: 'button, material-button, *' }));
await sleep(6000);
const sel = await ui.ev(`(() => {
  const btns = [...document.querySelectorAll('material-button')].filter(e => (e.innerText || '').trim() === 'Select' && e.getBoundingClientRect().width > 0);
  if (btns.length < 2) return 'count=' + btns.length;
  const el = btns[1];
  el.scrollIntoView({block:'center'});
  const r = el.getBoundingClientRect();
  return JSON.stringify({x: r.x + r.width/2, y: r.y + r.height/2, count: btns.length});
})()`);
console.log('select interstitial:', sel);
await ui.clickRect(sel);
await sleep(5000);
const fmt = await ui.ev(`(() => { const t = document.body.innerText; const i = t.indexOf('Ad format'); return t.slice(i, i + 50).replace(/\\n/g, ' / '); })()`);
console.log('format:', fmt);
const inp = await ui.ev(`(() => {
  const el = [...document.querySelectorAll('input')].filter(e => e.getBoundingClientRect().width > 0).pop();
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return JSON.stringify({x: r.x + r.width/2, y: r.y + r.height/2});
})()`);
await ui.clickRect(inp);
await ui.send('Input.insertText', { text: 'CCHT Android Interstitial' });
await sleep(800);
await ui.ev(`(() => { const el = document.querySelector('a.advanced-settings-toggle'); if (el) { el.scrollIntoView({block:'center'}); el.click(); } return 'ok'; })()`);
await sleep(2500);
const advTxt = await ui.ev('(() => { const t = document.body.innerText; const i = t.indexOf("eCPM floor"); return t.slice(i, i + 620); })()');
console.log('--- interstitial advanced ---');
console.log(advTxt);
console.log('--- interstitial create ---');
console.log(await clickCreate());
await ui.shot('44-android-interstitial-created.png');
console.log('Done:', await ui.clickText('Done', { selector: 'button, material-button, *' }));
await sleep(5000);
console.log('URL:', await ui.ev('location.href'));
ui.ws.close();
process.exit(0);
