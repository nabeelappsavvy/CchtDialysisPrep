#!/usr/bin/env node
// B3 step 15: Done -> Android app overview (capture ID) -> Add ad unit -> Banner -> name -> verify floor -> create -> capture unit ID.
import { connectApps, sleep } from './admob-ui.mjs';
const ui = await connectApps();
console.log('Done:', await ui.clickText('Done', { selector: 'button, material-button, *' }));
await sleep(6000);
console.log('overview URL:', await ui.ev('location.href'));
console.log('Add ad unit:', await ui.clickText('Add ad unit', { selector: 'button, material-button, *' }));
await sleep(6000);
// Select Banner (index 0 material-button)
const sel = await ui.ev(`(() => {
  const btns = [...document.querySelectorAll('material-button')].filter(e => (e.innerText || '').trim() === 'Select' && e.getBoundingClientRect().width > 0);
  if (!btns.length) return null;
  const el = btns[0];
  el.scrollIntoView({block:'center'});
  const r = el.getBoundingClientRect();
  return JSON.stringify({x: r.x + r.width/2, y: r.y + r.height/2, count: btns.length});
})()`);
console.log('select banner:', sel);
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
await ui.send('Input.insertText', { text: 'CCHT Android Banner' });
await sleep(800);
const adv = await ui.ev(`(() => { const el = document.querySelector('a.advanced-settings-toggle'); if (!el) return 'none'; el.scrollIntoView({block:'center'}); el.click(); return 'clicked'; })()`);
console.log('advanced:', adv);
await sleep(2500);
const body = await ui.ev('document.body.innerText');
console.log('partner off:', body.includes('check_box_outline_blank'));
console.log('all prices checked:', /radio_button_checked\\s*\\nAll prices/.test(body));
await ui.shot('42-android-banner-form.png');
ui.ws.close();
process.exit(0);
