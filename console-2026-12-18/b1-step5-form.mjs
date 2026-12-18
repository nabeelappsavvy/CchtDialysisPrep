import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await c.front();
await sleep(500);
console.log(await c.ev(`(() => {
  const items = [...document.querySelectorAll('[role="menuitem"], button, a, li')].filter(e => e.offsetParent !== null && (e.innerText || '').trim() === 'New App');
  if (!items.length) return 'NO ITEM';
  items.sort((a, b) => a.innerHTML.length - b.innerHTML.length);
  items[0].click();
  return 'CLICKED ' + items[0].tagName;
})()`));
await sleep(6000);
await c.shot('b1-05-form.png');
console.log(await c.ev(`(() => {
  const t = document.body.innerText;
  const i = t.indexOf('Platforms');
  return t.slice(Math.max(0, i - 100), i + 800).replace(/\\n+/g, ' | ');
})()`));
console.log(await c.ev(`(() => [...document.querySelectorAll('input, select')].filter(i => i.offsetParent !== null).map(i => i.tagName + ' type=' + (i.type || '') + ' ph=' + (i.placeholder || '') + ' aria=' + (i.getAttribute('aria-label') || '') + ' id=' + i.id + ' val=' + (i.value || '')).join('\\n'))()`));
c.ws.close();
