#!/usr/bin/env node
// B3 step 8d: expand Advanced settings, inspect the eCPM floor controls.
import { connectApps, sleep } from './admob-ui.mjs';
const ui = await connectApps();
await ui.clickRect({ x: 472, y: 593 });
await sleep(2500);
await ui.shot('25-advanced-open.png');
console.log(await ui.ev('document.body.innerText.slice(0, 3500)'));
ui.ws.close();
process.exit(0);
