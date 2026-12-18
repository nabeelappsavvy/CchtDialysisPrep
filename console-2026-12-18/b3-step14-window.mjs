import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('admob.google.com', 19242);
await c.front();
const w = await c.send('Browser.getWindowForTarget', { targetId: c.tab.id }).catch(e => ({ err: e.message }));
console.log('window:', JSON.stringify(w).slice(0, 300));
if (w && w.result && w.result.windowId) {
  const wid = w.result.windowId;
  console.log('bounds before:', JSON.stringify(w.result.bounds));
  await c.send('Browser.setWindowBounds', { windowId: wid, bounds: { windowState: 'normal', left: 0, top: 0, width: 1700, height: 1000 } }).catch(e => console.log('setbounds err', e.message));
  await sleep(1500);
  const w2 = await c.send('Browser.getWindowForTarget', { targetId: c.tab.id }).catch(() => null);
  console.log('bounds after:', JSON.stringify(w2 && w2.result && w2.result.bounds));
}
console.log('visibility:', await c.ev(`document.visibilityState + ' hidden=' + document.hidden`));
await c.send('Page.reload', {}).catch(() => {});
await sleep(15000);
console.log(await c.ev(`(() => 'iframes=' + document.querySelectorAll('iframe').length + ' flutterEls=' + document.querySelectorAll('canvas, flt-glass-pane, flutter-view').length + ' bodyLen=' + document.body.innerText.length + ' vis=' + document.visibilityState)()`));
await c.shot('b3-13-window.png');
c.ws.close();
