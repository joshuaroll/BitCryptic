#!/usr/bin/env node
// Scene levels: how much is drawn, how deep it reads and how much moves, per scene.
//
// The lint (tools/scene-studio/lint.js) says whether a scene breaks a rule. This says
// whether a scene is at the same LEVEL as its neighbours: a legal scene can still be
// half as detailed as the one a player saw a minute earlier.
//
//   node scripts/scene-levels.cjs                 # one line per location
//   node scripts/scene-levels.cjs --scenes        # one line per scene
//   node scripts/scene-levels.cjs docks cove      # only these locations
//   node scripts/scene-levels.cjs --json OUT.json # raw numbers
//   node scripts/scene-levels.cjs --check         # exit 1 if a HELD location slipped under the floor
//
// What is counted, from the SVG a player actually gets (after helpers have run):
//   shapes   drawn elements. The detail level.
//   colours  distinct fills and strokes.
//   planes   depth cues: gradients, soft shadows (low-opacity ellipses), and
//            translucent veils. Not a count of layers, a count of the things that
//            make layers read.
//   moves    animations. `eased` is the share on a spline (scene-art rule 3) and
//            `tempos` the number of different durations (rule: no pulsing in unison).
//
// The floor, the close-up list and the held locations live in design/scene-levels.json.
// The standard Joshua set on 2026-11-17: the look of the workshop, the detail of the
// house. See design/STYLE.md "Levels".
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.resolve(__dirname, '..');

const CONFIG = JSON.parse(fs.readFileSync(path.join(ROOT, 'design', 'scene-levels.json'), 'utf8'));
const FLOOR = CONFIG.floor;
// Close-ups (a note, a cup, a carved stone filling the frame) are one object by
// design, so they are held to a lower detail floor and the same easing rule.
const CLOSEUP_FLOOR = CONFIG.closeupFloor;
const CLOSEUPS = new Set(CONFIG.closeups);
// Locations already brought to level. `--check` fails if one of them slips.
const HELD = new Set(CONFIG.held);

function loadScenes() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const ctx = vm.createContext({ STORY_SCENES: {} });
  for (const m of html.matchAll(/<script src="(scenes\/[^"]+)"/g)) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, m[1]), 'utf8'), ctx, { filename: m[1] });
  }
  return ctx.STORY_SCENES;
}

function measure(svg) {
  const count = (re) => (svg.match(re) || []).length;
  const shapes = count(/<(path|rect|circle|ellipse|polygon|polyline|line|text)\b/g);
  const colours = new Set((svg.match(/#[0-9a-fA-F]{6}\b/g) || []).map((c) => c.toLowerCase())).size;
  const gradients = count(/<(linearGradient|radialGradient)\b/g);
  const shadows = count(/<ellipse\b[^>]*\bopacity="0?\.[0-4]\d*"/g);
  const veils = count(/<(rect|path)\b[^>]*\b(fill-)?opacity="0?\.[0-5]\d*"/g);
  const anims = svg.match(/<animate(Transform|Motion)?\b[^>]*>/g) || [];
  const eased = anims.filter((a) => /calcMode="spline"/.test(a)).length;
  const tempos = new Set(anims.map((a) => (a.match(/\bdur="([^"]+)"/) || [])[1]).filter(Boolean)).size;
  return {
    shapes, colours, planes: gradients + Math.min(shadows, 6) + Math.min(veils, 6),
    moves: anims.length, eased: anims.length ? eased / anims.length : 1, tempos,
  };
}

// A close-up is declared in design/scene-levels.json, not guessed.
function isCloseup(key) {
  return CLOSEUPS.has(key);
}

function under(m, floor) {
  const out = [];
  for (const k of ['shapes', 'colours', 'planes', 'moves', 'tempos']) if (m[k] < floor[k]) out.push(k);
  if (m.moves && m.eased < floor.eased) out.push('eased');
  return out;
}

function main() {
  const args = process.argv.slice(2);
  const flag = (f) => args.includes(f);
  const jsonAt = args.indexOf('--json');
  const only = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--json');
  const scenes = loadScenes();
  const rows = [];
  for (const [key, svg] of Object.entries(scenes)) {
    if (typeof svg !== 'string') continue;
    const loc = key.replace(/_[0-9]+[a-z]*$/, '');
    if (only.length && !only.includes(loc)) continue;
    const m = measure(svg);
    const closeup = isCloseup(key);
    rows.push({ key, loc, closeup, ...m, under: under(m, closeup ? CLOSEUP_FLOOR : FLOOR) });
  }
  if (jsonAt >= 0) fs.writeFileSync(args[jsonAt + 1], JSON.stringify(rows, null, 1));
  const pct = (v) => String(Math.round(v * 100)).padStart(4) + '%';
  const line = (name, m, tail) => name.padEnd(18) + String(Math.round(m.shapes)).padStart(7) + String(Math.round(m.colours)).padStart(8)
    + String(Math.round(m.planes)).padStart(7) + String(Math.round(m.moves)).padStart(6) + pct(m.eased) + String(Math.round(m.tempos)).padStart(7) + '  ' + (tail || '');
  console.log('scene'.padEnd(18) + ' shapes colours planes moves eased tempos');
  if (flag('--scenes')) {
    rows.forEach((r) => console.log(line(r.key + (r.closeup ? ' *' : ''), r, r.under.length ? 'UNDER: ' + r.under.join(', ') : '')));
    console.log('* close-up (design/scene-levels.json), held to the close-up floor');
  } else {
    const med = (xs) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : 0; };
    const locs = [...new Set(rows.map((r) => r.loc))];
    for (const loc of locs) {
      const rs = rows.filter((r) => r.loc === loc), wide = rs.filter((r) => !r.closeup);
      const src = wide.length ? wide : rs;
      const m = {}; for (const k of ['shapes', 'colours', 'planes', 'moves', 'eased', 'tempos']) m[k] = med(src.map((r) => r[k]));
      const n = rs.filter((r) => r.under.length).length;
      console.log(line(loc + ' (' + rs.length + ')', m, n ? n + ' under the floor' : 'at level'));
    }
    console.log('Median of the wide shots per location. --scenes lists every scene.');
  }
  console.log(line('FLOOR', FLOOR, ''));
  const bad = rows.filter((r) => r.under.length);
  console.log(`${rows.length} scenes, ${rows.length - bad.length} at level, ${bad.length} under the floor.`);
  const slipped = bad.filter((r) => HELD.has(r.loc));
  if (flag('--check')) {
    console.log('Held to the floor: ' + [...HELD].join(', ') + '.');
    slipped.forEach((r) => console.log('::error::' + r.key + ' slipped under the floor: ' + r.under.join(', ')));
    if (slipped.length) process.exit(1);
  }
}
main();
