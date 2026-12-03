import {test} from 'node:test'; import assert from 'node:assert/strict';
import {frameFor,coverRect,nearestLoaded,pickSet,frameUrl} from './seq-core.mjs';
test('frameFor clamps and rounds',()=>{assert.equal(frameFor(-1,600),0);assert.equal(frameFor(2,600),599);assert.equal(frameFor(0.5,600),300)});
test('coverRect fills and centres',()=>{const r=coverRect(1000,1000,1920,1080);assert.ok(Math.abs(r.w-1777.7778)<1e-3&&r.h===1000&&Math.abs(r.x+388.8889)<1e-3&&r.y===0)});
test('nearestLoaded prefers closest, -1 when empty',()=>{assert.equal(nearestLoaded(10,new Set([2,13,40])),13);assert.equal(nearestLoaded(5,new Set()),-1)});
test('pickSet',()=>{assert.equal(pickSet(390),'m');assert.equal(pickSet(700),'m');assert.equal(pickSet(701),'d')});
test('frameUrl',()=>{assert.equal(frameUrl('/assets/v9/hero','d',0),'/assets/v9/hero/d/0001.webp')});
import {loadOrder} from './seq-core.mjs';
test('loadOrder: head first, then sparse, covers every frame once',()=>{const o=loadOrder(100,30,4);assert.deepEqual(o.slice(0,31),[...Array(30).keys(),32]);assert.equal(new Set(o).size,100);assert.equal(o.length,100)});
test('placeLabel maps a frame point through the cover crop and flips near the right edge', async () => {
  const { placeLabel } = await import('./seq-core.mjs');
  // 1080x1350 frame on a 390x844 phone: scale 0.6252, width 675.2, cropped 142.6 px each side
  const c = placeLabel(0.5, 0.5, 390, 844, 1080, 1350, 0.5, 0.5, 150);
  assert.ok(Math.abs(c.x - 195) < 1e-6 && Math.abs(c.y - 422) < 1e-6 && c.visible && !c.flip);
  const r = placeLabel(0.6, 0.5, 390, 844, 1080, 1350, 0.5, 0.5, 200);   // x = -142.6 + 0.6*675.2 = 262.5
  assert.ok(Math.abs(r.x - 262.52) < 0.05 && r.visible && r.flip);
  assert.equal(placeLabel(0.9, 0.5, 390, 844, 1080, 1350, 0.5, 0.5, 200).visible, false); // cropped off-screen
  assert.equal(placeLabel(0.5, 0.02, 1440, 725, 1920, 1080, 0.5, 0.5, 200).visible, false); // under the nav
});
test('placeLabel stacks the label above its dot when neither side fits, kept on screen', async () => {
  const { placeLabel } = await import('./seq-core.mjs');
  const a = placeLabel(0.43, 0.5, 390, 844, 1080, 1350, 0.5, 0.5, 240);   // x = 147.7: 240 fits neither side
  assert.equal(a.side, 'up');
  assert.ok(a.boxX >= 8 && a.boxX + 240 <= 382);                           // box stays inside the screen
  assert.equal(placeLabel(0.3, 0.5, 1440, 725, 1920, 1080, 0.5, 0.5, 240).side, 'r');
  assert.equal(placeLabel(0.95, 0.5, 1440, 725, 1920, 1080, 0.5, 0.5, 240).side, 'l');
});
