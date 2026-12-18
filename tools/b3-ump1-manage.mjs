#!/usr/bin/env node
// B3 UMP step 1: click Manage on the European regulations card; land on the message list.
import { connectUMP, sleep } from './ump-ui.mjs';
const ui = await connectUMP();
// The Manage button inside the European regulations card: find a button with text 'Manage'
console.log('Manage:', await ui.clickText('Manage', { selector: 'button, material-button, *' }));
await sleep(7000);
console.log('URL:', await ui.ev('location.href'));
await ui.shot('50-ump-list.png');
console.log(await ui.ev('document.body.innerText.slice(0, 1800)'));
ui.ws.close();
process.exit(0);
