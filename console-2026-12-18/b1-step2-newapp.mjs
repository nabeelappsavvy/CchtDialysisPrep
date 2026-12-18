import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com/apps', 19224);
await c.front();
await sleep(1000);
// The + button next to "Apps" heading; also a "New App" menu item appears after click
console.log(await c.ev(`(() => {
  const btns = [...document.querySelectorAll('button')];
  const plus = btns.find(b => (b.getAttribute('aria-label') || '') === 'Add' || (b.title || '') === 'Add' || (b.innerText || '').trim() === '+');
  if (plus) { plus.click(); return 'PLUS CLICKED ' + (plus.getAttribute('aria-label') || plus.innerText); }
  return 'NO PLUS; buttons: ' + btns.slice(0, 25).map(b => (b.getAttribute('aria-label') || b.innerText || '').trim().slice(0, 30)).join(' | ');
})()`));
await sleep(2500);
console.log(await c.ev(`(() => {
  const items = [...document.querySelectorAll('[role="menuitem"], [role="menu"] *, a')].filter(e => e.offsetParent !== null && (e.innerText || '').trim().startsWith('New App'));
  return 'menu: ' + items.map(e => (e.innerText || '').trim()).join(' | ');
})()`));
await c.shot('b1-02-menu.png');
c.ws.close();
