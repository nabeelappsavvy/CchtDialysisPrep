import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('admob.google.com/v2/apps', 19242);
await c.front();
await c.send('Emulation.setDeviceMetricsOverride', { width: 1680, height: 1050, deviceScaleFactor: 1, mobile: false }).catch(() => {});
await sleep(2000);
await c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 800, y: 500 });
await c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 800, y: 500, button: 'left', clickCount: 1 });
await c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 800, y: 500, button: 'left', clickCount: 1 });
await sleep(20000);
console.log(await c.ev(`(() => {
  const cs = [...document.querySelectorAll('canvas, flt-glass-pane, flutter-view, [id*=flutter]')];
  return 'flutter els: ' + cs.map(e => e.tagName + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height)).join(' | ');
})()`));
await c.shot('b3-11-canvas.png');
c.ws.close();
