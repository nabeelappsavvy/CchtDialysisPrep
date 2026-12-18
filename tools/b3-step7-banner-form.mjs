#!/usr/bin/env node
// B3 step 7: click Select on the Banner card, inspect the configure form.
import { connectApps, sleep } from './admob-ui.mjs';
const ui = await connectApps();
console.log('Select banner:', await ui.clickText('Select', { selector: 'button, material-button, *', index: 0 }));
await sleep(5000);
await ui.shot('20-banner-form.png');
console.log(await ui.ev('document.body.innerText.slice(0, 2200)'));
ui.ws.close();
process.exit(0);
