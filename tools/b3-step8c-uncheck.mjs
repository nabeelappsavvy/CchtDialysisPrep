#!/usr/bin/env node
// B3 step 8c: uncheck Partner bidding by coordinates (from screenshot), verify, scroll to reveal Advanced settings.
import { connectApps, sleep } from './admob-ui.mjs';
const ui = await connectApps();
// checkbox center from the screenshot (viewport coords)
await ui.clickRect({ x: 291, y: 427 });
await sleep(1200);
const state = await ui.ev(`[...document.querySelectorAll('material-checkbox')].map(e => e.innerText.trim()).join(' | ')`);
console.log('checkbox state:', state);
await ui.shot('23-unchecked.png');
// scroll the page down to find Advanced settings
await ui.ev('window.scrollTo(0, document.body.scrollHeight); "scrolled"');
await sleep(1200);
await ui.shot('24-scrolled.png');
console.log(await ui.ev('document.body.innerText.slice(1200, 3200)'));
ui.ws.close();
process.exit(0);
