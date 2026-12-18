import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('admob.google.com', 19242);
await c.front();
await c.send('Emulation.setDeviceMetricsOverride', { width: 1680, height: 1050, deviceScaleFactor: 1, mobile: false }).catch(() => {});
await c.nav('https://admob.google.com/v2/apps', 12000);
await sleep(15000);
console.log('contexts:', c.contexts.map(x => x.id + ':' + (x.origin || '')).join(' | '));
console.log(await c.ev(`(() => {
  const ifs = [...document.querySelectorAll('iframe')].length;
  const fl = document.querySelectorAll('canvas, flt-glass-pane, flutter-view').length;
  return 'iframes=' + ifs + ' flutterEls=' + fl + ' bodyLen=' + document.body.innerText.length;
})()`));
await c.shot('b3-12-oldtab-apps.png');
c.ws.close();
