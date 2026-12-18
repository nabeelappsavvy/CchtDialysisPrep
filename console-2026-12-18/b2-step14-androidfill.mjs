import { connectTab, sleep } from '/home/hatch/workspace/apps/jft-basic/ump-redo-2026-12-18/lib.mjs';
const c = await connectTab('console.firebase.google.com/project/appsavvy-fleet-4', 19242);
await c.front();
await sleep(400);
console.log(await c.ev(`(() => {
  const out = [];
  const setVal = (el, v) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const pkg = document.querySelector('input[name=packageName]');
  pkg.focus(); setVal(pkg, 'com.appsavvy.cchtdialysis'); out.push('pkg=' + pkg.value);
  const nick = [...document.querySelectorAll('input')].find(i => i.placeholder === 'My Android App');
  if (nick) { nick.focus(); setVal(nick, 'CCHT Dialysis Prep'); out.push('nick=' + nick.value); }
  return out.join('\\n');
})()`));
await sleep(1000);
console.log(await c.ev(`(() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(x => (x.innerText || '').trim() === 'Register app'); if (!b) return 'NO BTN'; b.click(); return 'REGISTER CLICKED disabled=' + b.disabled; })()`));
await sleep(7000);
await c.shot('b2-11-android-registered.png');
console.log(await c.ev(`(() => { const t = document.body.innerText; const i = t.indexOf('Download config'); return t.slice(Math.max(0, i - 200), i + 400).replace(/\\n+/g, ' | '); })()`));
console.log(await c.ev(`(() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(x => (x.innerText || '').includes('Download google-services.json')); if (!b) return 'NO DL BTN'; b.click(); return 'DL CLICKED'; })()`));
await sleep(6000);
c.ws.close();
