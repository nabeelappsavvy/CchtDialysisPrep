import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('console.firebase.google.com/project/appsavvy-fleet-4', 19242);
await c.front();
await c.nav('https://console.firebase.google.com/project/appsavvy-fleet-4/settings/general', 9000);
await sleep(3000);
console.log(await c.ev(`(() => {
  const t = document.body.innerText;
  const i = t.indexOf('Your apps');
  return t.slice(i, i + 1600).replace(/\\n+/g, ' | ');
})()`));
await c.shot('b2-02-settings.png');
c.ws.close();
