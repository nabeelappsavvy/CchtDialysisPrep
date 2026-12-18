import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await c.front();
await sleep(500);
console.log(await c.ev(`(() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(x => (x.innerText || '').trim() === 'Save'); if (!b) return 'NO SAVE'; b.click(); return 'SAVE CLICKED disabled=' + b.disabled; })()`));
await sleep(6000);
await c.shot('b1-10-saved.png');
console.log(await c.ev(`(() => { const s = document.getElementById('primaryCategory'); return 'primaryCategory now=' + (s ? s.options[s.selectedIndex]?.text : 'gone'); })()`));
c.ws.close();
