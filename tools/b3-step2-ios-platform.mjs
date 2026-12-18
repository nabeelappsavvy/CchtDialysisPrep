#!/usr/bin/env node
// B3 step 2: in the Set up a new app dialog — select iOS, select "No" (not listed), Continue.
import { connectApps, sleep } from './admob-ui.mjs';
const ui = await connectApps();
console.log('iOS radio:', await ui.clickText('iOS'));
await sleep(800);
console.log('No radio:', await ui.clickText('No'));
await sleep(800);
await ui.shot('12-dialog-ios-no.png');
console.log('Continue:', await ui.clickText('Continue', { selector: 'button, material-button, *' }));
await sleep(5000);
await ui.shot('13-after-continue.png');
console.log(await ui.ev('document.body.innerText.slice(0, 1800)'));
ui.ws.close();
process.exit(0);
