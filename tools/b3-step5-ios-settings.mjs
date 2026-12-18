#!/usr/bin/env node
// B3 step 5: open the app's "App settings" page, read the full App ID + look for the privacy policy URL field.
import { connectApps, sleep } from './admob-ui.mjs';
const ui = await connectApps();
console.log('App settings:', await ui.clickText('App settings', { contains: true }));
await sleep(6000);
console.log('URL:', await ui.ev('location.href'));
await ui.shot('18-ios-app-settings.png');
console.log(await ui.ev('document.body.innerText.slice(0, 2500)'));
ui.ws.close();
process.exit(0);
