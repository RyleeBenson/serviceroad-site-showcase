/* Canvas image-sequence player: scroll progress (0..1) -> frame, cover-fit at devicePixelRatio.
   Frames stream in through a worker (first 30, then every 4th, then the rest); until a frame
   arrives, the nearest loaded one is drawn, so a fast flick never shows a blank canvas. */
import { frameFor, coverRect, nearestLoaded, pickSet, frameUrl, loadOrder } from './seq-core.mjs?v=4';

export function mountSequence(canvas, { base, counts, poster, focus = { d: [0.5, 0.5], m: [0.5, 0.62] } }) {
  const ctx = canvas.getContext('2d', { alpha: false });
  let set = pickSet(innerWidth), frames = [], loaded = new Set(), gen = 0, last = -1, progress = 0, posterImg = null;
  const worker = new Worker(new URL('./seq.worker.js?v=2', import.meta.url));

  if (poster) { posterImg = new Image(); posterImg.decoding = 'async'; posterImg.src = poster; posterImg.onload = () => { last = -1; draw(progress); }; }

  worker.onmessage = async e => {
    const d = e.data; if (d.gen !== gen || !d.frames) return;
    for (const f of d.frames) {
      if (!f.blob) continue;
      try {
        frames[f.i] = 'createImageBitmap' in self ? await createImageBitmap(f.blob) : await blobImage(f.blob);
        loaded.add(f.i);
      } catch (_) { /* a bad frame stays a gap; the nearest one covers it */ }
    }
    if (d.gen === gen) { last = -1; draw(progress); }
  };

  function blobImage(blob) {
    return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = URL.createObjectURL(blob); });
  }

  function load() {
    gen++; frames.forEach(f => f && f.close && f.close()); frames = []; loaded = new Set(); last = -1;
    const n = counts[set];
    worker.postMessage({ gen, urls: loadOrder(n).map(i => ({ i, url: new URL(frameUrl(base, set, i), document.baseURI).href })) });  /* absolute: a worker resolves relative URLs against its own script */
  }

  function size() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; last = -1; }
  }

  function draw(p) {
    progress = p;
    const want = frameFor(p, counts[set]);
    const i = nearestLoaded(want, loaded);
    const img = i >= 0 ? frames[i] : posterImg;
    if (!img || (i === last && i >= 0)) return;
    const iw = img.width || img.naturalWidth, ih = img.height || img.naturalHeight; if (!iw) return;
    const [fx, fy] = focus[set];
    const r = coverRect(canvas.width, canvas.height, iw, ih, fx, fy);
    ctx.drawImage(img, r.x, r.y, r.w, r.h); last = i;
  }

  const onResize = () => { size(); const s = pickSet(innerWidth); if (s !== set) { set = s; load(); } draw(progress); };
  addEventListener('resize', onResize);
  size(); load();
  return { draw, stats: () => ({ set, loaded: loaded.size, last, gen }), destroy() { removeEventListener('resize', onResize); worker.terminate(); } };
}
