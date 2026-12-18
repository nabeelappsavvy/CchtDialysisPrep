import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('admob.google.com', 19242);
await c.front();
await c.send('Page.addScriptToEvaluateOnNewDocument', { source: `
  try {
    Object.defineProperty(document, 'hidden', { get: () => false, configurable: true });
    Object.defineProperty(document, 'visibilityState', { get: () => 'visible', configurable: true });
    Object.defineProperty(document, 'wasDiscarded', { get: () => false, configurable: true });
  } catch (e) {}
`}).catch(e => console.log('inject err', e.message));
await c.send('Emulation.setFocusEmulationEnabled', { enabled: true }).catch(() => {});
await c.send('Page.reload', {}).catch(() => {});
await sleep(18000);
console.log(await c.ev(`(() => 'vis=' + document.visibilityState + ' hidden=' + document.hidden + ' iframes=' + document.querySelectorAll('iframe').length + ' flutterEls=' + document.querySelectorAll('canvas, flt-glass-pane, flutter-view').length + ' bodyLen=' + document.body.innerText.length)()`));
await c.shot('b3-14-vis.png');
c.ws.close();
