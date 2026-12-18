#!/usr/bin/env node
// B3 UMP step 2: in the warm AdMob (apps) tab, SPA-navigate to the GDPR list route and poll for render.
import { connectApps, sleep } from './admob-ui.mjs';
const ui = await connectApps();
await ui.ev(`history.pushState({}, '', '/v2/privacymessaging/gdpr'); window.dispatchEvent(new PopStateEvent('popstate', {state: {}})); 'pushed'`);
for (let i = 0; i < 10; i++) {
  await sleep(12000);
  const st = await ui.ev('JSON.stringify({url: location.pathname, text: document.body.innerText.length})');
  console.log('poll', i + 1, st);
  if (/"text":\d{4,}/.test(st || '')) break;
}
await ui.shot('51-gdpr-list.png');
console.log(await ui.ev('document.body.innerText.slice(0, 1600)'));
ui.ws.close();
process.exit(0);
