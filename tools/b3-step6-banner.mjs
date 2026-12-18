#!/usr/bin/env node
// B3 step 6: click "Add ad unit", inspect the format chooser.
import { connectApps, sleep } from './admob-ui.mjs';
const ui = await connectApps();
console.log('Add ad unit:', await ui.clickText('Add ad unit', { selector: 'button, material-button, *' }));
await sleep(6000);
console.log('URL:', await ui.ev('location.href'));
await ui.shot('19-add-unit.png');
console.log(await ui.ev('document.body.innerText.slice(0, 1800)'));
ui.ws.close();
process.exit(0);
