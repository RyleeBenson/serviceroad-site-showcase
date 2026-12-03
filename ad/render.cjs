/* Render the ad frame by frame.
   NODE_PATH=$(npm root -g) node ad/render.cjs <45|916|169> [stills|video]
   Needs the site served at http://localhost:8790 (python3 -m http.server 8790). */
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');

const fmt = process.argv[2] || '45', mode = process.argv[3] || 'stills';
const SIZE = { 45: [1080, 1350], 916: [1080, 1920], 169: [1920, 1080] }[fmt];
const OUT = path.join(__dirname, 'out');
const STILLS = (process.env.STILLS || "2.6,4.6,6.6,9.4,10.6,12.6,14.1,15.0,16.6,18.0,19.3,19.9,21.8,24.4,26.6,29.5").split(",").map(Number);

(async () => {
  fs.mkdirSync(path.join(OUT, 'review'), { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width: SIZE[0], height: SIZE[1] }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('page error:', e.message));
  await page.goto(`http://localhost:8790/ad/?f=${fmt}&render`, { waitUntil: 'networkidle' });
  await page.evaluate(() => window.ready);
  const clip = { x: 0, y: 0, width: SIZE[0], height: SIZE[1] };

  if (mode === 'stills') {
    for (const t of STILLS) {
      await page.evaluate(t => window.seek(t), t);
      await page.screenshot({ path: path.join(OUT, 'review', `${fmt}-${t.toFixed(1).padStart(4, '0')}.png`), clip });
    }
    console.log('stills done');
  } else {
    const fps = await page.evaluate(() => window.FPS), dur = await page.evaluate(() => window.DUR);
    const file = path.join(OUT, `serviceroad-ad-${{ 45: '4x5', 916: '9x16', 169: '16x9' }[fmt]}.mp4`);
    // motion blur: SUB subframes per frame across a 180-degree shutter, averaged by ffmpeg
    const SUB = +(process.env.SUB || 4), SHUTTER = 0.5;
    const vf = SUB > 1 ? `tmix=frames=${SUB}:weights='${Array(SUB).fill(1).join(' ')}',select='eq(mod(n\\,${SUB})\\,${SUB - 1})',setpts=N/(${fps}*TB)` : 'null';
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps * SUB), '-i', '-',
      '-vf', vf, '-r', String(fps), '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', file], { stdio: ['pipe', 'inherit', 'inherit'] });
    const total = Math.round(dur * fps);
    for (let i = 0; i <= total; i++) {
      for (let k = 0; k < SUB; k++) {
        const t = (i + (SUB > 1 ? (k / (SUB - 1) - .5) * SHUTTER : 0)) / fps;
        await page.evaluate(t => window.seek(t), Math.max(0, t));
        const buf = await page.screenshot({ type: 'jpeg', quality: 95, clip });
        if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      }
      if (i % 90 === 0) console.log(`${fmt}: frame ${i}/${total}`);
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
    console.log('wrote', file);
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
