import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('console.firebase.google.com/project/appsavvy-fleet-4', 19242);
await sleep(400);
console.log(await c.ev(`(() => {
  const dlg = [...document.querySelectorAll('mat-dialog-container, [role=dialog], .mdc-dialog')].find(e => e.offsetParent !== null);
  if (!dlg) return 'NO DIALOG EL';
  const els = [...dlg.querySelectorAll('button, [role=button], a')];
  return els.map(e => { const r = e.getBoundingClientRect(); return e.tagName + ' aria=' + (e.getAttribute('aria-label') || '') + ' text=' + (e.innerText || '').trim().slice(0, 20) + ' rect=' + Math.round(r.x + r.width / 2) + ',' + Math.round(r.y + r.height / 2); }).join('\\n');
})()`));
c.ws.close();
