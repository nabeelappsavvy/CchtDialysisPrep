import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('console.firebase.google.com/project/appsavvy-fleet-4', 19242);
await sleep(400);
console.log(await c.ev(`JSON.stringify({ iw: innerWidth, ih: innerHeight, dpr: devicePixelRatio })`));
console.log(await c.ev(`(() => {
  const all = [...document.querySelectorAll('*')].filter(e => e.offsetParent !== null && (e.innerText || '').trim() === 'iOS+');
  return all.map(e => { const r = e.getBoundingClientRect(); return e.tagName + ' role=' + (e.getAttribute('role') || '') + ' rect=' + Math.round(r.x) + ',' + Math.round(r.y) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height); }).join('\\n');
})()`));
c.ws.close();
