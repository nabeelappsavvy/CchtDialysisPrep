#!/usr/bin/env node
// B3 step 11: name the interstitial, open Advanced, verify floor state, create, capture unit ID.
import { connectApps, sleep } from './admob-ui.mjs';
const ui = await connectApps();
const inp = await ui.ev(`(() => {
  const el = [...document.querySelectorAll('input')].filter(e => e.getBoundingClientRect().width > 0).pop();
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return JSON.stringify({x: r.x + r.width/2, y: r.y + r.height/2});
})()`);
await ui.clickRect(inp);
await ui.send('Input.insertText', { text: 'CCHT iOS Interstitial' });
await sleep(800);
const adv = await ui.ev(`(() => { const el = document.querySelector('a.advanced-settings-toggle'); if (!el) return 'none'; el.scrollIntoView({block:'center'}); el.click(); return 'clicked'; })()`);
console.log('advanced:', adv);
await sleep(2500);
const advText = await ui.ev('document.body.innerText.slice(0, 3000)');
console.log(advText);
await ui.shot('33-interstitial-advanced.png');
ui.ws.close();
process.exit(0);
