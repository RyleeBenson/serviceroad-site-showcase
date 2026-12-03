/* Fetches sequence frames off the main thread and hands back Blobs (the same split Terminal uses). */
self.addEventListener('message', async e => {
  const { urls, gen } = e.data || {};
  if (!urls) return;
  const BATCH = 6;
  for (let k = 0; k < urls.length; k += BATCH) {
    const part = urls.slice(k, k + BATCH);
    const got = await Promise.all(part.map(async ({ i, url }) => {
      try { const r = await fetch(url); if (!r.ok) throw new Error(r.status); return { i, blob: await r.blob() }; }
      catch (err) { return { i, error: String(err) }; }
    }));
    self.postMessage({ gen, frames: got });
  }
  self.postMessage({ gen, done: true });
});
