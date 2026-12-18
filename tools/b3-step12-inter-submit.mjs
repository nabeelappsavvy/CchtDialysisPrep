#!/usr/bin/env node
// B3 step 12: create the interstitial unit, capture its ID, click Done.
import { connectApps, sleep } from './admob-ui.mjs';
const ui = await connectApps();
const rect = await ui.ev(`(() => {
  const btns = [...document.querySelectorAll('material-button, button')].filter(e => (e.innerText || '').trim() === 'Create ad unit' && e.getBoundingClientRect().width > 0);
  const el = btns[btns.length - 1];
  if (!el) return null;
  el.scrollIntoView({block:'center'});
  const r = el.getBoundingClientRect();
  return JSON.stringify({x: r.x + r.width/2, y: r.y + r.height/2});
})()`);
console.log('create rect:', rect);
await ui.clickRect(rect);
await sleep(8000);
await ui.shot('34-interstitial-created.png');
console.log(await ui.ev('document.body.innerText.slice(0, 1600)'));
console.log('Done:', await ui.clickText('Done', { selector: 'button, material-button, *' }));
await sleep(5000);
console.log('URL:', await ui.ev('location.href'));
ui.ws.close();
process.exit(0);
