/* Fetches hero frames off the main thread and hands back blobs, a few at a time. */
self.addEventListener('message', async e => {
  const { urls } = e.data;
  let next = 0;
  const lane = async () => {
    while (next < urls.length) {
      const { i, url } = urls[next++];
      try {
        const r = await fetch(url);
        if (!r.ok) { self.postMessage({ i, error: r.status }); continue; }
        self.postMessage({ i, blob: await r.blob() });
      } catch (err) { self.postMessage({ i, error: String(err) }); }
    }
  };
  await Promise.all([lane(), lane(), lane(), lane(), lane(), lane()]);
  self.postMessage({ done: true });
});
