import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await c.front();
await sleep(800);
console.log('URL:', await c.url());
console.log(await c.ev(`(() => {
  const t = document.body.innerText;
  const hits = [];
  let i = -1;
  while ((i = t.indexOf('Icon', i + 1)) >= 0 && hits.length < 6) hits.push(t.slice(Math.max(0, i - 80), i + 120).replace(/\\n+/g, ' | '));
  return hits.join('\\n') || 'NO Icon text';
})()`));
c.ws.close();
