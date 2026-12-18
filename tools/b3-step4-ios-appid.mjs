#!/usr/bin/env node
// B3 step 4: Done -> back to list, click the CCHT app row, capture App ID from its page/App settings.
import { connectApps, sleep } from './admob-ui.mjs';
const ui = await connectApps();
console.log('Done:', await ui.clickText('Done', { selector: 'button, material-button, *' }));
await sleep(6000);
console.log('URL:', await ui.ev('location.href'));
// the new app may be at the end of the list or need a search; dump rows containing CCHT
let found = await ui.ev(`[...document.querySelectorAll('tr, [class*=row]')].map(e => e.innerText).filter(t => t && t.includes('CCHT')).slice(0,3).join(' || ')`);
console.log('rows:', found);
if (!found) {
  // try the search input (material input inside search box)
  const r = await ui.ev(`(() => {
    const inp = [...document.querySelectorAll('input')].find(e => (e.getAttribute('placeholder') || '').toLowerCase().includes('search by app'));
    if (!inp) return null;
    const b = inp.getBoundingClientRect();
    return JSON.stringify({x: b.x + b.width/2, y: b.y + b.height/2});
  })()`);
  console.log('search rect:', r);
  if (r) {
    await ui.clickRect(r);
    await ui.send('Input.insertText', { text: 'CCHT Exam Prep' });
    await sleep(4000);
    found = await ui.ev(`[...document.querySelectorAll('tr, [class*=row]')].map(e => e.innerText).filter(t => t && t.includes('CCHT')).slice(0,3).join(' || ')`);
    console.log('rows after search:', found);
  }
}
await ui.shot('16-list-with-ccht.png');
// click the app name link
console.log('open app:', await ui.clickText('CCHT Exam Prep: Dialysis', { selector: 'a, *', contains: true }));
await sleep(7000);
console.log('URL:', await ui.ev('location.href'));
await ui.shot('17-ios-app-page.png');
console.log(await ui.ev('document.body.innerText.slice(0, 1200)'));
ui.ws.close();
process.exit(0);
