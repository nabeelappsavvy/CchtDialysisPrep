#!/usr/bin/env node
// B3 step 13b: SPA-navigate to the app settings route via pushState+popstate; fall back to widening the window.
import { connectApps, sleep } from './admob-ui.mjs';
const ui = await connectApps();
await ui.ev(`history.pushState({}, '', '/v2/apps/2482837188/settings'); window.dispatchEvent(new PopStateEvent('popstate', {state: {}})); 'pushed'`);
await sleep(6000);
let url = await ui.ev('location.href');
console.log('URL after pushState:', url);
let txt = await ui.ev('document.body.innerText.slice(0, 400)');
if (!/App settings|App info/i.test(txt)) {
  // widen window to reveal expanded sidebar
  const win = await ui.send('Browser.getWindowForTarget', {});
  const wid = win.result?.windowId;
  console.log('windowId:', wid, 'bounds:', JSON.stringify(win.result?.bounds));
  if (wid) {
    await ui.send('Browser.setWindowBounds', { windowId: wid, bounds: { windowState: 'normal' } });
    await sleep(800);
    await ui.send('Browser.setWindowBounds', { windowId: wid, bounds: { width: 1680, height: 1000, left: 0, top: 0 } });
    await sleep(2500);
    console.log('URL now:', await ui.ev('location.href'));
  }
}
await ui.shot('36-settings-nav.png');
console.log(await ui.ev('document.body.innerText.slice(0, 2600)'));
ui.ws.close();
process.exit(0);
