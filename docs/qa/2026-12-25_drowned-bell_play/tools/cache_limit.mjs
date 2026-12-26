// At how many files does Cache.keys() refuse? node cache_limit.mjs <game url> : the real list of that build's offline.json, stored with one-byte bodies in a cache of the test browser only.
import { launch, load } from './lib.mjs';
const b = await launch(), p = await (await b.newContext()).newPage(); await p.goto(process.argv[2], { waitUntil: 'commit' }); await p.waitForFunction(() => window.Offline, null, { timeout: 90000 });
console.log(process.argv[2], JSON.stringify(await p.evaluate(async () => { const j = await (await fetch('offline.json')).json(), L = j.list.filter(e => !e.alt || e.alt === 'opus' || e.alt === 'webm'), c = await caches.open('qa-limit'), base = new URL('./', location.href).href, out = { version: j.version, files: L.length, at: [] };
  let i = 0; const ask = async () => { try { return (await c.keys()).length + ' ok'; } catch (e) { return i + ' ' + e.message.replace(/.*: /, ''); } };
  const marks = [5000, 10000, 15000, 17000, 18000, 19000, 20000, L.length]; for (const m of marks) { while (i < Math.min(m, L.length)) { const part = L.slice(i, Math.min(i + 50, m, L.length)); await Promise.all(part.map(e => c.put(base + e.p, new Response('x', { headers: { 'Content-Type': 'image/webp', 'Content-Length': String(e.b), 'X-Offline-Hash': e.h } })))); i += part.length; } out.at.push(await ask()); }
  await caches.delete('qa-limit'); return out; }))); await b.close();
