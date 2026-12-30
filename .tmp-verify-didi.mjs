const target = await (await fetch('http://127.0.0.1:9222/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let seq = 0; const pending = new Map(); const events = [];
ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { resolve, reject } = pending.get(m.id); pending.delete(m.id); m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result); } else if (m.method) events.push(m); };
function send(method, params = {}) { const id = ++seq; return new Promise((resolve, reject) => { pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); }); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function ev(expression, awaitPromise = false) { const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails)); return r.result.value; }
await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
const out = {};
for (const [w, h, mobile, label] of [[1440, 1000, false, 'desktop'], [390, 844, true, 'mobile']]) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile });
  events.length = 0; await send('Page.navigate', { url: 'http://127.0.0.1:8765/#experience' }); await sleep(1800);
  await ev(`(async () => { document.querySelector('.role:last-child').scrollIntoView({block:'center'}); await new Promise(r=>setTimeout(r,700)); })()`, true);
  out[label] = await ev(`(() => {
    const roles = [...document.querySelectorAll('.role')];
    const last = roles[roles.length - 1];
    const img = last.querySelector('.role__logo img'); const logo = last.querySelector('.role__logo').getBoundingClientRect();
    const brand = last.querySelector('.role__brand').getBoundingClientRect(); const aside = last.querySelector('.role__aside').getBoundingClientRect();
    return {
      count: roles.length,
      indices: roles.map(r => r.querySelector('.role__index').textContent.trim()),
      names: roles.map(r => r.querySelector('.role__brand h3').textContent.trim()),
      dates: roles.map(r => r.querySelector('.role__dates').textContent.trim()),
      didiTitle: last.querySelector('.role__title').textContent.trim(),
      didiSummary: last.querySelector('.role__summary').textContent.replace(/\\s+/g,' ').trim(),
      didiHref: last.querySelector('.role__brand').href,
      imgComplete: img.complete, natural: [img.naturalWidth, img.naturalHeight], imgRendered: [Math.round(img.getBoundingClientRect().width), Math.round(img.getBoundingClientRect().height)],
      logo: [Math.round(logo.width), Math.round(logo.height)],
      brandW: Math.round(brand.width), asideW: Math.round(aside.width), brandRight: Math.round(brand.right), asideRight: Math.round(aside.right),
      overflow: document.documentElement.scrollWidth - innerWidth,
      expHeading: document.querySelector('#experience h2').textContent.replace(/\\s+/g,' ').trim(),
      stat8: document.querySelectorAll('.stat__value strong')[5].textContent.trim(),
      points: [...last.querySelectorAll('.role__points li')].map(li => li.textContent.replace(/\\s+/g,' ').trim())
    };
  })()`);
  out[label].errors = events.filter(e => e.method === 'Runtime.exceptionThrown' || (e.method === 'Log.entryAdded' && e.params.entry.level === 'error')).map(e => e.params.entry ? e.params.entry.text : 'exception');
}
console.log(JSON.stringify(out, null, 2)); ws.close();
await fetch('http://127.0.0.1:9222/json/close/' + target.id).catch(() => {});
