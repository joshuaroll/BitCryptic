// 2026-11-17: the road network and the yacht.
//  - Roads are one network built from the ROADS table. Two roads that share a
//    place meet at exactly the same point, and each road starts and ends ON
//    its two places. They used to be hand-placed curves that stopped near
//    buildings, and two of them ran across open sea to the beach.
//  - A road shows only when every place it needs is unlocked, and a secret
//    place's path shows the moment the place appears (it used to wait for a
//    reload).
//  - The yacht is one boat everywhere, and she is a superyacht (Joshua,
//    2026-11-17): the map marker is a long white hull under three decks of
//    glass, and the maze draws the hull it is the cross-section of. No sailing
//    rig anywhere.
import { test, expect } from '@playwright/test';

const save = (unlocked: string[]) => ({ version: 2, introComplete: true, unlockedLocations: unlocked, completedStories: [], storyProgress: {} });

async function boot(page, unlocked: string[]) {
  await page.addInitScript((progress) => {
    if (sessionStorage.getItem('__seeded')) return;
    sessionStorage.setItem('__seeded', '1');
    localStorage.setItem('bitcryptic_progress', JSON.stringify(progress));
    localStorage.setItem('bcw_tutorial_p1', 'true');
    localStorage.setItem('bcw_tutorial_p2', 'true');
  }, save(unlocked));
  await page.goto('/index.html');
  await page.waitForFunction(`document.getElementById('loading-screen').classList.contains('hidden')`, null, { timeout: 30000 });
}

const shown = (page, road: string) => page.evaluate(`(() => {
  const els = [...document.querySelectorAll('#road-network [data-road="${road}"]')];
  return els.length > 0 && els.every((el) => getComputedStyle(el).display !== 'none');
})()`);

test('every road starts and ends exactly on its two places', async ({ page }) => {
  await boot(page, ['docks']);
  const report = await page.evaluate(`(() => {
    const bad = [];
    const net = document.getElementById('road-network');
    ROADS.forEach((road) => {
      const a = ROAD_NODES[road.from], b = ROAD_NODES[road.to];
      if (!a || !b) { bad.push(road.id + ': unknown place'); return; }
      const paths = net.querySelectorAll('[data-road="' + road.id + '"]');
      // border, fill and centre mark
      if (paths.length !== 3) bad.push(road.id + ': ' + paths.length + ' strokes');
      paths.forEach((p) => {
        const len = p.getTotalLength(), s = p.getPointAtLength(0), e = p.getPointAtLength(len);
        if (Math.hypot(s.x - a[0], s.y - a[1]) > 0.6) bad.push(road.id + ': start is off ' + road.from);
        if (Math.hypot(e.x - b[0], e.y - b[1]) > 0.6) bad.push(road.id + ': end is off ' + road.to);
      });
    });
    // No road may run to a point that is not a named place.
    const hand = [...document.querySelectorAll('.island-svg path')].filter((p) => !p.closest('#road-network') && /stroke-width="(16|22)"/.test(p.outerHTML));
    if (hand.length) bad.push(hand.length + ' hand-placed road strokes left in the markup');
    return { roads: ROADS.length, bad };
  })()`);
  expect(report.bad).toEqual([]);
  expect(report.roads).toBeGreaterThanOrEqual(18);
});

test('a road shows only when the places it needs are unlocked', async ({ page }) => {
  await boot(page, ['docks', 'forest']);
  expect(await shown(page, 'forest-docks')).toBe(true);
  expect(await shown(page, 'forest-cafe')).toBe(false);
  expect(await shown(page, 'docks-town')).toBe(false);
  expect(await shown(page, 'shore-beach')).toBe(false);
  // Nothing dangles: no doorstep is drawn for a place that is still locked.
  const pads = await page.evaluate(`[...document.querySelectorAll('#road-network [data-pad]')].filter((el) => getComputedStyle(el).display !== 'none').map((el) => el.getAttribute('data-pad'))`);
  expect([...new Set(pads)]).toEqual(['forest']);
});

test('the beach is reached by one sandbar from the shore, not by roads across the sea', async ({ page }) => {
  await boot(page, ['docks', 'forest', 'cafe', 'town', 'workshop', 'beach', 'cove']);
  for (const road of ['workshop-shore', 'shore-cove', 'shore-beach']) expect(await shown(page, road)).toBe(true);
  const kinds = await page.evaluate(`ROADS.filter((r) => r.to === 'beach' || r.from === 'beach').map((r) => r.kind)`);
  expect(kinds).toEqual(['sand']);
});

test('a secret place brings its path with it, without a reload', async ({ page }) => {
  await boot(page, ['docks', 'forest', 'cafe', 'town', 'workshop']);
  expect(await shown(page, 'workshop-house')).toBe(false);
  expect(await shown(page, 'pond-spur')).toBe(false);
  await page.evaluate(`spawnHouse(); spawnPond();`);
  expect(await shown(page, 'workshop-house')).toBe(true);
  expect(await shown(page, 'pond-spur')).toBe(true);
});

test('the yacht on the map is a superyacht, drawn inside its own box', async ({ page }) => {
  await boot(page, ['docks']);
  await page.evaluate(`spawnYacht()`);
  const yacht = page.locator('#loc-yacht');
  await expect(yacht).toBeVisible();
  const box = await page.evaluate(`(() => {
    const svg = document.querySelector('#loc-yacht .loc-building svg');
    const vb = svg.viewBox.baseVal, bb = svg.getBBox();
    const fills = [...svg.querySelectorAll('path')].map((p) => p.getAttribute('fill'));
    return {
      long: vb.width / vb.height,
      shapes: svg.querySelectorAll('path, circle, ellipse').length,
      // three bands of dark glass, one per deck, and a white hull
      glass: fills.filter((f) => f === '#1d3550').length,
      white: fills.filter((f) => f === '#f4f6f8').length,
      inside: bb.x >= -0.5 && bb.y >= -0.5 && bb.x + bb.width <= vb.width + 0.5 && bb.y + bb.height <= vb.height + 0.5,
      // no timber mast, no furled sail
      timber: fills.filter((f) => f === '#b28d68').length,
    };
  })()`);
  expect(box.long).toBeGreaterThan(1.8);
  expect(box.shapes).toBeGreaterThan(30);
  expect(box.glass).toBeGreaterThanOrEqual(4);
  expect(box.white).toBeGreaterThanOrEqual(8);
  expect(box.timber).toBe(0);
  expect(box.inside).toBe(true);
  // The panel shows a motor yacht, not a sailing boat.
  expect(await page.evaluate(`locations.yacht.icon`)).toBe('&#x1F6E5;');
});

test('the yacht maze draws one clean hull around every corridor', async ({ page }) => {
  await boot(page, ['docks']);
  await page.evaluate(`spawnYacht(); openYachtMaze();`);
  await expect(page.locator('#maze-viewport svg')).toBeVisible();
  const maze = await page.evaluate(`(() => {
    const svg = document.querySelector('#maze-viewport svg');
    const hull = [...svg.querySelectorAll('path')].find((p) => p.getAttribute('stroke') === '#dfe7ee' && p.getAttribute('fill') === '#0c2233');
    if (!hull) return { hull: false };
    const hb = hull.getBBox(), vb = svg.viewBox.baseVal;
    const outside = [...svg.querySelectorAll('rect')].filter((r) => r.getAttribute('fill') === '#17425f').filter((r) => {
      const x = +r.getAttribute('x') + 6.5, y = +r.getAttribute('y') + 6.5;
      return !hull.isPointInFill(new DOMPoint(x, y));
    }).length;
    const ring = [...svg.querySelectorAll('circle')].find((c) => c.getAttribute('stroke') === '#64D9A0');
    const rb = ring.getBBox();
    return { hull: true, outside, ringInside: rb.y >= vb.y && rb.y + rb.height <= vb.y + vb.height, hullInside: hb.y >= vb.y && hb.x >= vb.x - 1 && hb.x + hb.width <= vb.x + vb.width + 1 };
  })()`);
  expect(maze).toEqual({ hull: true, outside: 0, ringInside: true, hullInside: true });
  // Still playable: the deckhand moves.
  const before = await page.evaluate(`mazeState.x + ',' + mazeState.y`);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowUp');
  const after = await page.evaluate(`mazeState.moves`);
  expect(after).toBeGreaterThan(0);
  expect(before).toMatch(/^\d+,\d+$/);
});
