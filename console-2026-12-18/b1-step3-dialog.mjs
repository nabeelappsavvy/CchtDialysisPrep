import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com/apps', 19224);
await c.front();
await sleep(800);
console.log(await c.ev(`(() => { const b = [...document.querySelectorAll('button')].find(x => (x.innerText || '').trim() === 'New App'); if (!b) return 'NO BTN'; b.click(); return 'CLICKED'; })()`));
await sleep(5000);
await c.shot('b1-03-dialog.png');
console.log(await c.ev(`(() => {
  const dlg = document.querySelector('[role="dialog"], .modal, form');
  const inputs = [...document.querySelectorAll('input')].filter(i => i.offsetParent !== null).map(i => (i.type || '') + ' ph=' + (i.placeholder || '') + ' aria=' + (i.getAttribute('aria-label') || '') + ' name=' + (i.name || '')).join('\\n');
  return 'inputs:\\n' + inputs;
})()`));
c.ws.close();
