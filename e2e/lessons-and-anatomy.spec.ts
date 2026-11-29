// Lessons and clue anatomy.
//
// Nobody is asked whether they want lessons (Joshua, 2026-11-17: "it should
// not be a choice"). A lesson is "show me": it opens on its practice clue and
// teaches only when the player misses or asks for a hint. The Docks story
// carries its own warm-up; every other place opens on its warm-up the first
// time the player arrives.
//
// The Learn button ALWAYS renders where a lesson exists, first in the panel.
// What the player has done changes which button leads, never where it sits.
// bcw_auto_lesson_seen is a persisted key: ALL_KEYS + a sync push.
import { test, expect } from '@playwright/test';

async function boot(page, opts: any = {}) {
  await page.addInitScript((o) => {
    if (sessionStorage.getItem('__seeded')) return;
    sessionStorage.setItem('__seeded', '1');
    localStorage.setItem('bitcryptic_progress', JSON.stringify({
      version: 2, introComplete: true, unlockedLocations: ['docks','forest','cafe','town'],
      completedStories: o.done || [], completedLessons: o.lessons || [], storyProgress: {}
    }));
    localStorage.setItem('bcw_settings', JSON.stringify(o.settings || {}));
    // Places whose warm-up has already opened once, so a test about the panel
    // is not interrupted by it.
    if (o.seen) localStorage.setItem('bcw_auto_lesson_seen', JSON.stringify(o.seen));
    localStorage.setItem('bcw_text_pace', 'instant');
    // Default to a stored answer so the once-only picker does not sit over
    // the map and swallow clicks. Pass orientation: null to get the picker.
    if (o.orientation !== null) localStorage.setItem('bcw_orientation', o.orientation || 'landscape');
    localStorage.setItem('bcw_tutorial_p1','true');
    localStorage.setItem('bcw_tutorial_p2','true');
  }, opts);
  await page.goto('/index.html' + (opts.query || ''));
  await page.waitForTimeout(400);
}

// The anatomy pill belongs to the classic look. The default look (2026-11-16)
// hides it: the switch lives in Settings, covered further down.
const CLASSIC = '?look=classic';
const ALL_SEEN = ['docks', 'forest', 'cafe', 'town'];

test('the anatomy pill renders and relabels, and there is no lessons pill', async ({ page }) => {
  await boot(page, { query: CLASSIC, settings: { anatomyEnabled: true } });
  await expect(page.locator('#hud-anatomy')).toHaveText('Anatomy: on');
  await expect(page.locator('#hud-lessons')).toHaveCount(0);
  await page.locator('#hud-anatomy').click();
  await expect(page.locator('#hud-anatomy')).toHaveText('Anatomy: off');
});

test('anatomy demo shows a clickable clue', async ({ page }) => {
  await boot(page, { query: CLASSIC, settings: { anatomyEnabled: false } });
  await page.locator('#hud-anatomy').click();
  const word = page.locator('#game-modal-body .anatomy-word').first();
  await expect(word).toBeVisible();
  await word.click();
  await expect(page.locator('#game-modal-body .anatomy-info')).toContainText('DEFINITION');
});

test('in the default look the Settings switch does what the pill did, and Settings does not ask about lessons', async ({ page }) => {
  await boot(page, { settings: { anatomyEnabled: false } });
  await expect(page.locator('#hud-anatomy')).toBeHidden();
  await page.evaluate(`BCWSettings.open()`);
  await expect(page.locator('#setting-tutorials, #setting-auto-lessons')).toHaveCount(0);
  await page.locator('#setting-anatomy').click();
  expect(await page.evaluate(`BCWSettings.isAnatomyEnabled()`)).toBe(true);
  // The panel steps aside and the demo clue is tappable.
  const word = page.locator('#game-modal-body .anatomy-word').first();
  await expect(word).toBeVisible();
  await word.click();
  await expect(page.locator('#game-modal-body .anatomy-info')).toContainText('DEFINITION');
});

test('an old save that said no to lessons still loads, and the answer is ignored', async ({ page }) => {
  await boot(page, { settings: { tutorialsEnabled: false, autoLessonsEnabled: false } });
  await page.locator('#loc-forest').click();
  await expect(page.locator('#story-panel')).toHaveClass(/active/, { timeout: 5000 });
  await expect(page.locator('#story-title')).toHaveText('Learn: Anagrams');
});

// ── The skill order ────────────────────────────────────────────────────
// Each of the first places teaches the trick its own story then asks for.

test('the first four places teach hidden words, anagrams, initial letters, reversals', async ({ page }) => {
  await boot(page, { seen: ALL_SEEN });
  const order = await page.evaluate(`['docks','forest','cafe','town'].map(function (id) {
    var p = TUTORIALS[id].steps.find(function (s) { return s.type === 'puzzle'; });
    return TUTORIALS[id].technique + ' / ' + p.answer;
  })`);
  expect(order).toEqual(['Hidden Words / LEAF', 'Anagrams / TALES', 'Initial Letters / TEA', 'Reversals / STAR']);
  // The Skill Guide and the panel buttons say the same.
  const legend = await page.evaluate(`LEGEND_SKILLS.slice(0, 4).map(function (l) { return l.skill; })`);
  expect(legend).toEqual(['Hidden Words', 'Anagrams', 'Initial Letters', 'Reversals']);
  // Every lesson is one clue and one closing beat, with teaching held back.
  const shape = await page.evaluate(`Object.keys(TUTORIALS).map(function (id) {
    var s = TUTORIALS[id].steps;
    return s.map(function (x) { return x.type; }).join() + '|' + (s[0].teach.length > 0) + '|' + (s[1].text.indexOf(s[1].cleanText.replace(/"$/, '')) === 0);
  })`) as string[];
  expect(shape).toHaveLength(10);
  expect(new Set(shape)).toEqual(new Set(['puzzle,complete|true|true']));
  // No lesson step gives the method away ahead of the clue.
  const leads = await page.evaluate(`Object.keys(TUTORIALS).map(function (id) { return TUTORIALS[id].steps[0].text; }).join(' ')`) as string;
  expect(leads).not.toMatch(/indicator|backwards|rearrange|first letter|sounds like|inside/i);
});

// ── Show me ────────────────────────────────────────────────────────────

test('first arrival opens on the warm-up clue, once', async ({ page }) => {
  await boot(page);
  await page.locator('#loc-forest').click();
  await expect(page.locator('#story-panel')).toHaveClass(/active/, { timeout: 5000 });
  await expect(page.locator('#story-title')).toHaveText('Learn: Anagrams');
  await expect(page.locator('#story-text')).toContainText('Steal, somehow, these stories (5)');
  await expect(page.locator('.story-teach')).toHaveCount(0);
  const seen = await page.evaluate(() => localStorage.getItem('bcw_auto_lesson_seen'));
  expect(seen).toContain('forest');
  // Left and come back to: the panel waits, the lesson does not reopen.
  await page.evaluate(`closeStory()`);
  await page.locator('#loc-forest').click();
  await page.waitForTimeout(1400);
  await expect(page.locator('#story-panel')).not.toHaveClass(/active/);
});

test('a clean solve gets one line and goes straight into the story', async ({ page }) => {
  await boot(page);
  await page.locator('#loc-forest').click();
  await expect(page.locator('#story-title')).toHaveText('Learn: Anagrams', { timeout: 5000 });
  await page.locator('#story-panel input[type=text]').fill('tales');
  await page.keyboard.press('Enter');
  await expect(page.locator('#story-text')).toHaveText('Tales from steal. Spot on.');
  expect(await page.evaluate(`getProgress().completedLessons`)).toEqual(['forest']);
  // Lessons are not stories: nothing that counts stories sees them.
  expect(await page.evaluate(`getProgress().completedStories`)).toEqual([]);
  await expect(page.locator('#story-complete-btn')).toHaveText('Begin Story');
  await page.locator('#story-complete-btn').click();
  await expect(page.locator('#story-title')).toHaveText('Whispers Among the Pines');
});

test('a wrong answer unfolds the teaching under the clue, and the solve gets the full line', async ({ page }) => {
  await boot(page);
  await page.locator('#loc-forest').click();
  await expect(page.locator('#story-title')).toHaveText('Learn: Anagrams', { timeout: 5000 });
  await page.locator('#story-panel input[type=text]').fill('stale');
  await page.keyboard.press('Enter');
  const teach = page.locator('#story-text .story-teach');
  await expect(teach).toHaveCount(1);
  await expect(teach).toContainText('Anagrams are the most common type of cryptic clue');
  await expect(teach).toContainText('"Somehow" is the anagram indicator');
  // The nudge still arrives, below it.
  await expect(page.locator('#story-choices .story-wrong-reaction')).toBeVisible();
  // A second miss does not unfold it twice.
  await page.locator('#story-panel input[type=text]').fill('least');
  await page.keyboard.press('Enter');
  await expect(teach).toHaveCount(1);
  // Nothing is drawn over the scene or outside the story's text column.
  expect(await page.evaluate(`document.querySelector('.story-teach').parentElement.id`)).toBe('story-text');
  await page.locator('#story-panel input[type=text]').fill('tales');
  await page.keyboard.press('Enter');
  await expect(page.locator('#story-text')).toContainText('When you see a disorder word in a clue');
});

test('asking for a hint unfolds the teaching too', async ({ page }) => {
  await boot(page, { seen: ALL_SEEN });
  await page.evaluate(`startStory('_tutorial_town')`);
  await expect(page.locator('#story-text')).toContainText('Vermin returning as a celestial body (4)');
  await expect(page.locator('.story-teach')).toHaveCount(0);
  await page.locator('#story-choices .hint-btn').click();
  await expect(page.locator('#story-text .story-teach')).toContainText('Reversals are the simplest trick');
});

test('a lesson taken again opens with its teaching, and never chains into a finished story', async ({ page }) => {
  await boot(page, { done: ['forest'], lessons: ['forest'], seen: ALL_SEEN });
  await page.evaluate(`startStory('_tutorial_forest')`);
  await expect(page.locator('#story-text .story-teach')).toHaveCount(1);
  await page.locator('#story-panel input[type=text]').fill('tales');
  await page.keyboard.press('Enter');
  await expect(page.locator('#story-complete-btn')).toHaveText('Got it!');
  await page.locator('#story-complete-btn').click();
  await expect(page.locator('#story-panel')).not.toHaveClass(/active/);
});

test('the Docks story carries its own warm-up, and solving it there is the Docks lesson', async ({ page }) => {
  await boot(page, { seen: [] });
  // The Docks never opens on a bare lesson: the keeper has to speak first.
  await page.locator('#loc-docks').click();
  await page.waitForTimeout(1400);
  await expect(page.locator('#story-panel')).not.toHaveClass(/active/);
  const btns = page.locator('#detail-actions .detail-action-btn');
  await expect(btns.nth(0)).toHaveClass(/secondary/);
  await expect(btns.nth(1)).not.toHaveClass(/secondary/);
  await page.evaluate(`closePanel(); startStory('docks'); gotoStep(STORIES.docks.steps.findIndex(function (s) { return s.lessonId && s.type === 'puzzle'; }))`);
  await expect(page.locator('#story-text')).toContainText('Page found in maple aftermath (4)');
  await page.locator('#story-panel input[type=text]').fill('page');
  await page.keyboard.press('Enter');
  await expect(page.locator('#story-text .story-teach')).toContainText('A simple hidden word clue has three parts');
  await page.locator('#story-panel input[type=text]').fill('leaf');
  await page.keyboard.press('Enter');
  // Having needed the teaching, the keeper gives the whole explanation.
  await expect(page.locator('#story-text')).toContainText('Indicators to watch for');
  expect(await page.evaluate(`getProgress().completedLessons`)).toEqual(['docks']);
  // The warm-up is practice: it is not offered back as a solved story clue.
  const pool = await page.evaluate(`(function () { completeStory('docks'); return collectSolvedClues().map(function (c) { return c.answer; }); })()`);
  expect(pool).toEqual(['WELCOME']);
});

test('a place is cleared once both its story and its lesson are done', async ({ page }) => {
  await boot(page, { done: ['forest'], seen: ALL_SEEN });
  await expect(page.locator('#loc-forest')).toHaveClass(/is-done/);
  await page.evaluate(`startStory('_tutorial_forest')`);
  await page.locator('#story-panel input[type=text]').fill('tales');
  await page.keyboard.press('Enter');
  await expect(page.locator('#loc-forest')).toHaveClass(/is-cleared/);
});

// Button POSITION is fixed everywhere: lesson first, story second, in every
// state and at every location. Only the emphasis changes.
// A button that moves between panels costs the player a re-read each time.
test('lesson sits first and leads until it is solved', async ({ page }) => {
  await boot(page, { seen: ALL_SEEN });
  await page.locator('#loc-cafe').click();
  await page.waitForTimeout(400);
  const btns = page.locator('#detail-actions .detail-action-btn');
  await expect(btns.filter({ hasText: 'Learn:' })).toHaveCount(1);
  expect(await btns.nth(0).textContent()).toBe('Learn: Initial Letters');
  expect(await btns.nth(1).textContent()).toContain('Story');
  await expect(btns.nth(0)).not.toHaveClass(/secondary/);
  await expect(btns.nth(1)).toHaveClass(/secondary/);
});

test('once the lesson is solved the story leads, and the lesson still sits first', async ({ page }) => {
  await boot(page, { lessons: ['cafe'], seen: ALL_SEEN });
  await page.locator('#loc-cafe').click();
  await page.waitForTimeout(400);
  const btns = page.locator('#detail-actions .detail-action-btn');
  expect(await btns.nth(0).textContent()).toContain('Learn:');
  await expect(btns.nth(0)).toHaveClass(/secondary/);
  await expect(btns.nth(1)).not.toHaveClass(/secondary/);
});

test('lesson still sits first after the story is finished', async ({ page }) => {
  await boot(page, { done: ['docks'], seen: ALL_SEEN });
  await page.locator('#loc-docks').click();
  await page.waitForTimeout(400);
  const btns = page.locator('#detail-actions .detail-action-btn');
  expect(await btns.nth(0).textContent()).toBe('Learn: Hidden Words');
  expect(await btns.nth(1).textContent()).toContain('Replay Story');
});

// ── Vertical (9:8) mode ────────────────────────────────────────────────
// The layout follows the screen shape and nothing is asked (Joshua,
// 2026-11-16, replacing the first-visit picker). A choice made in Settings is
// stored and wins. Landscape must be byte-for-byte unaffected.

test('a wide screen plays wide without being asked', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await boot(page, { orientation: null });
  await expect(page.locator('.orientation-overlay')).toHaveCount(0);
  await expect(page.locator('body')).not.toHaveClass(/vertical-mode/);
  // Picked, not chosen: nothing is stored until the player uses Settings.
  expect(await page.evaluate(() => localStorage.getItem('bcw_orientation'))).toBeNull();
});

test('a tall screen plays vertical without being asked', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await boot(page, { orientation: null });
  await expect(page.locator('.orientation-overlay')).toHaveCount(0);
  await expect(page.locator('body')).toHaveClass(/vertical-mode/);
  expect(await page.evaluate(() => localStorage.getItem('bcw_orientation'))).toBeNull();
  // Settings shows the layout in use, not a blank default.
  await page.evaluate(`BCWSettings.open()`);
  await expect(page.locator('#setting-vertical')).toBeChecked();
});

test('a stored choice wins over the screen shape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await boot(page, { orientation: 'landscape' });
  await expect(page.locator('body')).not.toHaveClass(/vertical-mode/);
});

test('vertical frame is 9:8 and the map fills it', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 800 });
  await boot(page, { orientation: 'portrait' });
  const shell = await page.locator('#vertical-shell').boundingBox();
  const map = await page.locator('#map-container').boundingBox();
  expect(shell!.width / shell!.height).toBeCloseTo(9 / 8, 1);
  expect(map!.width).toBeCloseTo(shell!.width, 0);
  // Never wider than the window.
  expect(shell!.width).toBeLessThanOrEqual(900);
});

test('landscape leaves the map full-bleed', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 800 });
  await boot(page, { orientation: 'landscape' });
  const map = await page.locator('#map-container').boundingBox();
  expect(map!.width).toBeCloseTo(1200, 0);
});

test('Settings switches orientation live', async ({ page }) => {
  await boot(page, { orientation: 'landscape' });
  await page.evaluate(() => eval('BCWSettings.open()'));
  await page.locator('#setting-vertical').check();
  await expect(page.locator('body')).toHaveClass(/vertical-mode/);
  expect(await page.evaluate(() => localStorage.getItem('bcw_orientation'))).toBe('portrait');
});
