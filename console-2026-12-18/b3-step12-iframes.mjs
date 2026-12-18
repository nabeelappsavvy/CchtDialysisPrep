import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('admob.google.com/v2/apps', 19242);
await c.front();
await sleep(3000);
console.log(await c.ev(`(() => {
  const ifs = [...document.querySelectorAll('iframe')].map(f => (f.src || 'no-src').slice(0, 120) + ' vis=' + (f.offsetParent !== null));
  const big = [...document.querySelectorAll('div')].filter(d => { const r = d.getBoundingClientRect(); return r.width > 900 && r.height > 600 && d.children.length === 0; }).slice(0, 5).map(d => (d.className || '').toString().slice(0, 60));
  return 'iframes: ' + JSON.stringify(ifs) + '\\nbig empty divs: ' + JSON.stringify(big);
})()`));
c.ws.close();
