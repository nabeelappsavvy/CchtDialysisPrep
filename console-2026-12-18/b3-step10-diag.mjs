import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('admob.google.com/v2/apps', 19242);
await c.front();
await c.send('Emulation.setDeviceMetricsOverride', { width: 1680, height: 1050, deviceScaleFactor: 1, mobile: false }).catch(() => {});
await sleep(15000);
console.log(await c.ev(`(() => {
  const out = [];
  out.push('readyState=' + document.readyState);
  const pb = document.querySelectorAll('[role=progressbar], .spinner, md-progress-bar, [aria-busy=true]');
  out.push('progressbars=' + pb.length);
  const res = performance.getEntriesByType('resource').filter(r => r.name.includes('admob') || r.name.includes('googleapis')).slice(-12);
  out.push('resources: ' + res.map(r => r.name.split('/').slice(-1)[0].slice(0, 40) + ':' + Math.round(r.duration) + 'ms:' + (r.responseStatus || '?')).join(' | '));
  const main = document.querySelector('main, [role=main]');
  out.push('mainText=' + (main ? main.innerText.slice(0, 300).replace(/\\n+/g, ' | ') : 'NO MAIN'));
  return out.join('\\n');
})()`));
await c.shot('b3-10-diag.png');
c.ws.close();
