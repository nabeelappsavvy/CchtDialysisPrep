import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await c.front();
await c.nav('https://appstoreconnect.apple.com/apps/6849096611/distribution/info', 9000);
await sleep(3000);
console.log('URL:', await c.url());
console.log(await c.ev(`(() => {
  const t = document.body.innerText;
  const i = t.indexOf('Categor');
  return t.slice(Math.max(0, i - 200), i + 500).replace(/\\n+/g, ' | ');
})()`));
await c.shot('b1-08-info.png');
c.ws.close();
