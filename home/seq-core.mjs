/* Pure helpers for the homepage image-sequence player (no DOM). */

export function frameFor(progress, count) {
  const p = Math.min(1, Math.max(0, Number(progress) || 0));
  return Math.min(count - 1, Math.max(0, Math.round(p * (count - 1))));
}

/* Rectangle that covers a cw x ch canvas with an iw x ih image, anchored at (fx, fy). */
export function coverRect(cw, ch, iw, ih, fx = 0.5, fy = 0.5) {
  const s = Math.max(cw / iw, ch / ih);
  const w = iw * s, h = ih * s;
  return { x: (cw - w) * fx, y: (ch - h) * fy, w, h };
}

/* Closest loaded frame to i (ties go to the later frame, which is where a forward scroll is heading). */
export function nearestLoaded(i, loaded) {
  if (loaded.has(i)) return i;
  let best = -1, bd = Infinity;
  for (const j of loaded) {
    const d = Math.abs(j - i);
    if (d < bd || (d === bd && j > best)) { bd = d; best = j; }
  }
  return best;
}

export function pickSet(viewportW) { return viewportW <= 700 ? 'm' : 'd'; }

export function frameUrl(base, set, i) { return `${base}/${set}/${String(i + 1).padStart(4, '0')}.webp`; }

/* Load order: the first `head` frames, then every `step`th, then the rest, so a fast scroll always has a near frame. */
export function loadOrder(count, head = 30, step = 4) {
  const seen = new Set(), out = [];
  const add = i => { if (i >= 0 && i < count && !seen.has(i)) { seen.add(i); out.push(i); } };
  for (let i = 0; i < Math.min(head, count); i++) add(i);
  for (let i = 0; i < count; i += step) add(i);
  for (let i = 0; i < count; i++) add(i);
  return out;
}

/* Where a label for frame point (nx, ny) lands on a vw x vh screen after the same cover crop the canvas uses.
   side: 'r' label right of its dot, 'l' left of it, 'up' above it when neither side fits (boxX keeps the box on screen).
   flip is kept for the left case. */
export function placeLabel(nx, ny, vw, vh, iw, ih, fx, fy, labelW) {
  const r = coverRect(vw, vh, iw, ih, fx, fy);
  const x = r.x + nx * r.w, y = r.y + ny * r.h, gap = 12, edge = 8;
  const visible = x >= edge && x <= vw - edge && y >= vh * 0.08 && y <= vh * 0.92;
  const side = x + labelW + gap <= vw - edge ? 'r' : x - labelW - gap >= edge ? 'l' : 'up';
  const boxX = Math.min(Math.max(x - labelW / 2, edge), vw - edge - labelW);
  return { x, y, visible, side, boxX, flip: side === 'l' };
}
