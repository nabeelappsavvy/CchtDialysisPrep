#!/usr/bin/env node
// B3 step 9: click "Create ad unit" for the banner, capture the resulting unit ID.
import { connectApps, sleep } from './admob-ui.mjs';
const ui = await connectApps();
console.log('Create:', await ui.clickText('Create ad unit', { selector: 'button, material-button, *' }));
await sleep(7000);
await ui.shot('27-banner-created.png');
console.log('URL:', await ui.ev('location.href'));
console.log(await ui.ev('document.body.innerText.slice(0, 2200)'));
ui.ws.close();
process.exit(0);
