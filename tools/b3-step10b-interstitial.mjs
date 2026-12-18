#!/usr/bin/env node
// B3 step 10b: Back to format chooser, click the Interstitial card's real Select button, verify format, name it.
import { connectApps, sleep } from './admob-ui.mjs';
const ui = await connectApps();
const back = await ui.ev(`(() => {
  const btns = [...document.querySelectorAll('material-button, button')].filter(e => (e.innerText || '').trim() === 'Back' && e.getBoundingClientRect().width > 0);
  const el = btns[btns.length - 1];
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return JSON.stringify({x: r.x + r.width/2, y: r.y + r.height/2});
})()`);
console.log('back rect:', back);
await ui.clickRect(back);
await sleep(5000);
const sel = await ui.ev(`(() => {
  const btns = [...document.querySelectorAll('material-button.select-button, material-button')].filter(e => (e.innerText || '').trim() === 'Select' && e.getBoundingClientRect().width > 0);
  const el = btns[1];
  if (!el) return 'count=' + btns.length;
  const r = el.getBoundingClientRect();
  return JSON.stringify({x: r.x + r.width/2, y: r.y + r.height/2, count: btns.length});
})()`);
console.log('interstitial select:', sel);
await ui.clickRect(sel);
await sleep(5000);
const fmt = await ui.ev(`(() => { const m = document.body.innerText.match(/Ad format \\nhelp_outline\\n(\\w+)/); return m ? m[1] : document.body.innerText.slice(0, 600); })()`);
console.log('format now:', fmt);
const inp = await ui.ev(`(() => {
  const el = [...document.querySelectorAll('input')].filter(e => e.getBoundingClientRect().width > 0).pop();
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return JSON.stringify({x: r.x + r.width/2, y: r.y + r.height/2});
})()`);
await ui.clickRect(inp);
await ui.send('Input.insertText', { text: 'CCHT iOS Interstitial' });
await sleep(800);
await ui.shot('30-interstitial-form2.png');
console.log(await ui.ev('document.body.innerText.slice(0, 1200)'));
ui.ws.close();
process.exit(0);
