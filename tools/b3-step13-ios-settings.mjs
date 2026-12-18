#!/usr/bin/env node
// B3 step 13: open App settings for the iOS app (sidebar item via DOM click), inspect for privacy URL field + App ID.
import { connectApps, sleep } from './admob-ui.mjs';
const ui = await connectApps();
const r = await ui.ev(`(() => {
  const items = [...document.querySelectorAll('apps-sidebar-menu-item, secondary-sidebar-menu-item, material-list-item, a')].filter(e => (e.innerText || '').trim() === 'App settings');
  if (!items.length) return 'none';
  items[0].click();
  return 'clicked ' + items[0].tagName;
})()`);
console.log('app settings click:', r);
await sleep(7000);
console.log('URL:', await ui.ev('location.href'));
await ui.shot('35-ios-settings.png');
console.log(await ui.ev('document.body.innerText.slice(0, 2600)'));
ui.ws.close();
process.exit(0);
