#!/usr/bin/env node
// Create a GitHub repo in the signed-in ChromeASA session on X1.
// CDP via the local forward on 19242 (the 9242 paramiko tunnel was dead
// 2026-12-18; another lane's ssh forward on 19242 was live).
// Usage: gh_create_repo.mjs <RepoName>
// Opens its OWN tab, creates the repo (private default is NOT assumed —
// uses the form default), closes its tab. Touches no other tab.
const port = 19242;
const base = `http://127.0.0.1:${port}`;
const repoName = process.argv[2];
if (!repoName) { console.error('usage: gh_create_repo.mjs <RepoName>'); process.exit(2); }
const sleep = ms => new Promise(r => setTimeout(r, ms));

function connect(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let id = 0; const pending = new Map();
    ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
    ws.onerror = reject;
    ws.onopen = () => resolve({
      send(method, params = {}) { return new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); }); },
      close() { ws.close(); }
    });
  });
}

const r = await fetch(`${base}/json/new?${encodeURIComponent('https://github.com/new')}`, { method: 'PUT' });
const tab = await r.json();
console.log('tab', tab.id, tab.url);
await sleep(6000);
const s = await connect(tab.webSocketDebuggerUrl);
await s.send('Runtime.enable');
async function evalJs(expr) {
  const res = await s.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (res.result?.exceptionDetails) throw new Error(JSON.stringify(res.result.exceptionDetails).slice(0, 400));
  return res.result?.result?.value;
}
console.log('landed:', await evalJs('location.href'));
const owner = await evalJs(`document.querySelector('input[name="repository[owner]"]')?.value || document.body.innerText.match(/^[\\s\\S]{0,200}/)?.[0] || ''`);
console.log('owner probe:', String(owner).slice(0, 120));
const setRes = await evalJs(`(() => {
  const input = document.querySelector('input#repository-name-input, input[name="repository[name]"], input[data-testid="repository-name-input"]');
  if (!input) return 'NO_INPUT: ' + document.title + ' ' + location.href;
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  setter.call(input, ${JSON.stringify(repoName)});
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
  return 'SET:' + input.value;
})()`);
console.log(setRes);
await sleep(3500);
const state = await evalJs(`(() => {
  const btns = [...document.querySelectorAll('button')].filter(b => /create repository/i.test(b.textContent));
  const b = btns[0];
  return JSON.stringify({ btnFound: !!b, disabled: b ? b.disabled : null, bodyHas: document.body.innerText.includes(${JSON.stringify(repoName)}) });
})()`);
console.log('pre-click:', state);
const clickRes = await evalJs(`(() => {
  const b = [...document.querySelectorAll('button')].find(x => /create repository/i.test(x.textContent));
  if (!b) return 'NO_BUTTON';
  if (b.disabled) return 'DISABLED';
  b.click();
  return 'CLICKED';
})()`);
console.log(clickRes);
await sleep(8000);
console.log('after:', await evalJs('location.href'));
s.close();
await fetch(`${base}/json/close/${tab.id}`);
console.log('tab closed');
