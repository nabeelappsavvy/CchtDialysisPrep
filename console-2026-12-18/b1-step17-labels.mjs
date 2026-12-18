import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await sleep(400);
console.log(await c.ev(`(() => [...document.querySelectorAll('label')].filter(l => l.offsetParent !== null && l.querySelector('input[type=checkbox]')).map(l => (l.innerText || '').trim().replace(/\\n/g, ' ') + ' :: checked=' + l.querySelector('input[type=checkbox]').checked).join('\\n'))()`));
c.ws.close();
