import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('appstoreconnect.apple.com', 19224);
await c.front();
await sleep(800);
console.log(await c.ev(`(() => {
  const sels = [...document.querySelectorAll('select')].filter(s => s.offsetParent !== null);
  return sels.map((s, i) => i + ': id=' + s.id + ' val=' + s.value + ' selText=' + (s.options[s.selectedIndex]?.text || '') + ' opts=' + s.options.length).join('\\n');
})()`));
console.log(await c.ev(`(() => {
  const sels = [...document.querySelectorAll('select')].filter(s => [...s.options].some(o => o.text === 'Education'));
  if (!sels.length) return 'NO CAT SELECT';
  const s = sels[0]; // primary is first
  const opt = [...s.options].find(o => o.text === 'Education');
  s.value = opt.value;
  s.dispatchEvent(new Event('change', { bubbles: true }));
  s.dispatchEvent(new Event('input', { bubbles: true }));
  return 'primary set -> ' + s.options[s.selectedIndex].text + ' val=' + s.value;
})()`));
await sleep(1200);
await c.shot('b1-09-catset.png');
console.log(await c.ev(`(() => [...document.querySelectorAll('button')].filter(b => b.offsetParent !== null).map(b => (b.innerText || '').trim() + (b.disabled ? ' (disabled)' : '')).filter(Boolean).slice(0, 20).join(' | '))()`));
c.ws.close();
