import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('admob.google.com', 19242);
const w = await c.send('Browser.getWindowForTarget', { targetId: c.tab.id }).catch(() => null);
if (w && w.result) {
  await c.send('Browser.setWindowBounds', { windowId: w.result.windowId, bounds: { windowState: 'maximized' } }).catch(e => console.log('err', e.message));
  console.log('window restored to maximized');
}
c.ws.close();
