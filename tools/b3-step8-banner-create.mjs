#!/usr/bin/env node
// B3 step 8: name the banner unit, expand Advanced settings, inspect floor options (do NOT create yet).
import { connectApps, sleep } from './admob-ui.mjs';
const ui = await connectApps();
const inp = await ui.ev(`(() => {
  const el = [...document.querySelectorAll('input')].find(e => (e.placeholder || '') === 'Enter ad unit name') || [...document.querySelectorAll('input')].filter(e => e.getBoundingClientRect().width > 0).pop();
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return JSON.stringify({x: r.x + r.width/2, y: r.y + r.height/2});
})()`);
console.log('name input:', inp);
await ui.clickRect(inp);
await ui.send('Input.insertText', { text: 'CCHT iOS Banner' });
await sleep(800);
console.log('Advanced settings:', await ui.clickText('Advanced settings', { contains: true }));
await sleep(2500);
await ui.shot('21-banner-advanced.png');
console.log(await ui.ev('document.body.innerText.slice(0, 2600)'));
ui.ws.close();
process.exit(0);
