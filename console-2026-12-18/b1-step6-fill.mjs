import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await c.front();
await sleep(500);
console.log(await c.ev(`(() => {
  const out = [];
  const setVal = (el, v) => {
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  };
  // iOS platform checkbox
  const ios = document.getElementById('platformsById.IOS');
  if (ios && !ios.checked) { ios.click(); out.push('ios checked=' + ios.checked); }
  // name
  const name = document.getElementById('name');
  name.focus(); setVal(name, 'CCHT Exam Prep: Dialysis'); out.push('name=' + name.value);
  // primary locale
  const loc = document.getElementById('primaryLocale');
  const lopt = [...loc.options].find(o => o.text.includes('English (U.S.)'));
  loc.value = lopt.value; loc.dispatchEvent(new Event('change', { bubbles: true })); out.push('locale=' + loc.value + ' text=' + lopt.text);
  // bundle id
  const bun = document.getElementById('bundleId');
  const bopt = [...bun.options].find(o => o.text.includes('com.appsavvy.cchtdialysis'));
  bun.value = bopt.value; bun.dispatchEvent(new Event('change', { bubbles: true })); out.push('bundle=' + bopt.text + ' val=' + bun.value);
  // sku
  const sku = document.getElementById('sku');
  sku.focus(); setVal(sku, 'CCHTDIALYSIS'); out.push('sku=' + sku.value);
  // full access
  const full = document.getElementById('userAccessFull');
  if (full && !full.checked) { full.click(); out.push('full checked=' + full.checked); }
  return out.join('\\n');
})()`));
await sleep(1500);
await c.shot('b1-06-filled.png');
console.log(await c.ev(`(() => [...document.querySelectorAll('button')].filter(b => b.offsetParent !== null).map(b => (b.innerText || '').trim() + (b.disabled ? ' (disabled)' : '')).filter(Boolean).join(' | '))()`));
c.ws.close();
