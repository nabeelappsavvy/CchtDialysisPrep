import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await c.front();
await sleep(500);
console.log(await c.ev(`(() => { const bs = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null && (x.innerText || '').trim() === 'Publish'); if (!bs.length) return 'NO BTN'; bs[bs.length - 1].click(); return 'DIALOG PUBLISH CLICKED (' + bs.length + ' publish buttons)'; })()`));
await sleep(7000);
await c.shot('b1-30-published.png');
console.log(await c.ev(`(() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(x => (x.innerText || '').trim() === 'Publish'); return 'page Publish disabled=' + (b ? b.disabled : 'gone'); })()`));
c.ws.close();
