#!/usr/bin/env node
// B3 step 9b: click the real "Create ad unit" material-button (footer), capture result.
import { connectApps, sleep } from './admob-ui.mjs';
const ui = await connectApps();
const rect = await ui.ev(`(() => {
  const btns = [...document.querySelectorAll('material-button, button')].filter(e => (e.innerText || '').trim() === 'Create ad unit' && e.getBoundingClientRect().width > 0);
  const el = btns[btns.length - 1];
  if (!el) return null;
  el.scrollIntoView({block:'center'});
  const r = el.getBoundingClientRect();
  return JSON.stringify({x: r.x + r.width/2, y: r.y + r.height/2, count: btns.length});
})()`);
console.log('button rect:', rect);
await ui.clickRect(rect);
await sleep(8000);
await ui.shot('28-banner-created.png');
console.log('URL:', await ui.ev('location.href'));
console.log(await ui.ev('document.body.innerText.slice(0, 2200)'));
ui.ws.close();
process.exit(0);
