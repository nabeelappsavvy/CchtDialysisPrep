#!/usr/bin/env node
// B3 UMP step 3: in the dedicated privacymessaging tab (brought to front = window-active),
// SPA back to the parent, click Manage for real, poll up to ~3 min.
import { connectUMP, sleep } from './ump-ui.mjs';
const ui = await connectUMP();
await ui.ev(`history.pushState({}, '', '/v2/privacymessaging'); window.dispatchEvent(new PopStateEvent('popstate', {state: {}})); 'pushed'`);
await sleep(9000);
console.log('parent text len:', await ui.ev('document.body.innerText.length'));
console.log('Manage:', await ui.clickText('Manage', { selector: 'button, material-button, *' }));
for (let i = 0; i < 12; i++) {
  await sleep(12000);
  const st = await ui.ev('JSON.stringify({url: location.pathname, text: document.body.innerText.length})');
  console.log('poll', i + 1, st);
  if (/"text":\d{4,}/.test(st || '')) break;
}
await ui.shot('52-gdpr-list2.png');
console.log(await ui.ev('document.body.innerText.slice(0, 1800)'));
ui.ws.close();
process.exit(0);
