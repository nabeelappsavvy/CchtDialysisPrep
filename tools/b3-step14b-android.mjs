#!/usr/bin/env node
// B3 step 14b: SPA-nav to /v2/apps/list via pushState, clear stray search text, then Add app flow for Android.
import { connectApps, sleep } from './admob-ui.mjs';
const ui = await connectApps();
await ui.ev(`history.pushState({}, '', '/v2/apps/list'); window.dispatchEvent(new PopStateEvent('popstate', {state: {}})); 'pushed'`);
await sleep(8000);
console.log('URL:', await ui.ev('location.href'));
const len = await ui.ev('document.body.innerText.length');
console.log('list text len:', len);
console.log('Add app:', await ui.clickText('Add app', { selector: 'button, material-button, *' }));
await sleep(5000);
await ui.shot('38-addapp-android.png');
console.log(await ui.ev('document.body.innerText.slice(0, 800)'));
ui.ws.close();
process.exit(0);
