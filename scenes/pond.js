// Pond story scenes: "The Quiet Catch"
// Keys: pond_0 through pond_4
//
// ============================================================================
// ONE POND, ONE BENCH, ONE ROD. Every beat calls these, so the pond that the
// fish leaps from is the pond the trail opened onto.
//
//   pdPond(p, o)                 sky, far trees, the ring of willows, the
//                                water with its reflections, both banks.
//   pdPad(x, y, s, o)            a lily pad; pdPads() the drifting set
//   pdWillow / pdReeds           the planting, each swaying from its own root
//   pdBench(x, floorY, s)        the old bench, seen from behind: it faces
//                                the water. Legs are drawn down to floorY.
//   pdRod(x0, y0, x1, y1, o)     the rod propped on it. o.glow for the ending.
//   pdArmrest(p, o)              the armrest close: carving worn smooth, and
//                                (o.near) the clue cut into it.
//   pdRim(seg, t)                a point on the pond's edge, for standing
//                                things on the bank at the water
//   pdStone / pdLeaf             a bank stone; a fallen willow leaf (on the
//                                grass, on timber, or o.float on the water)
//   pdGlint / pdDapple           light on the water; sun lying on timber
//   pdFrog, pdLadybird, pdButterfly, pdStrider   the small life of the place
//
// Nothing that grows is ever put in open water: the reeds, willows and pads
// above are the planting, and new growth goes on the bank. pond_3 is at its
// animation budget, so pdPond and pdBench draw nothing new that moves.
//
// Palette: there is no meadow biome in design/tokens.json; daylight outdoors
// reads the beach biome (sky, foliage, water, drift wood, pale haze so
// distance lightens). Light is upper left. The player is never drawn.
// ============================================================================
const PD_B = bcArt.palette('beach');
const PD_GRASS = bcArt.mix(PD_B.foliage, PD_B.sun, 0.24);
const PD_WILLOW = bcArt.mix(PD_B.foliage, PD_B.flame, 0.22);
const PD_REED = bcArt.mix(PD_B.foliage, PD_B.grit, 0.42);
const PD_BARK = bcArt.shade(PD_B.drift, 0.5);
const PD_BENCH = bcArt.mix(PD_B.drift, PD_B.rock, 0.3);
const PD_OPEN = '<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg">';
const PD_CLUE = 'Stagger on a fishing spool (4).';
const PD_POND = 'M34,152 Q40,121 150,116 Q250,112 352,116 Q462,121 468,152 Q474,187 360,193 Q250,199 140,193 Q28,187 34,152 Z';

function pdN(v) { return Math.round(v * 100) / 100; }
function pdRng(seed) {
  let s = (seed || 1) * 9301 + 49297;
  return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}
// Eased loops: one spline per keyTimes interval, always.
function pdEase(attr, values, dur, begin) {
  const k = values.split(';').length, times = [], ks = [];
  for (let i = 0; i < k; i++) times.push(pdN(i / (k - 1)));
  for (let i = 0; i < k - 1; i++) ks.push('0.42 0 0.58 1');
  return `<animate attributeName="${attr}" values="${values}" keyTimes="${times.join(';')}" calcMode="spline" keySplines="${ks.join(';')}" dur="${dur}s"${begin ? ` begin="${begin}s"` : ''} repeatCount="indefinite"/>`;
}
// Only ever placed on a group that carries no transform of its own.
function pdMove(type, values, dur, begin) {
  const k = values.split(';').length, times = [], ks = [];
  for (let i = 0; i < k; i++) times.push(pdN(i / (k - 1)));
  for (let i = 0; i < k - 1; i++) ks.push('0.42 0 0.58 1');
  return `<animateTransform attributeName="transform" type="${type}" values="${values}" keyTimes="${times.join(';')}" calcMode="spline" keySplines="${ks.join(';')}" dur="${dur}s"${begin ? ` begin="${begin}s"` : ''} repeatCount="indefinite"/>`;
}
function pdBody(d, t, shadeD, hiD, sw) {
  return `<path d="${d}" fill="${t.base}"/>` + (shadeD ? `<path d="${shadeD}" fill="${t.shade || bcArt.shade(t.base)}"/>` : '') + (hiD ? `<path d="${hiD}" fill="${t.hi || bcArt.light(t.base)}"/>` : '') +
    (sw ? `<path d="${d}" fill="none" stroke="${t.ink}" stroke-width="${pdN(sw)}" stroke-linejoin="round"/>` : '');
}
function pdShadow(x, y, rx, ry, op) {
  return `<ellipse data-contact-shadow="1" cx="${pdN(x)}" cy="${pdN(y)}" rx="${pdN(rx)}" ry="${pdN(ry == null ? Math.max(1.2, rx * 0.16) : ry)}" fill="#0a0806" opacity="${op == null ? 0.3 : op}"/>`;
}
// A ribbon through centre points [x, y, halfWidth], for the trail.
function pdRibbon(pts) {
  const P = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))], L = [], R = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    for (let j = 0; j <= 8; j++) {
      if (j === 8 && i < pts.length - 2) continue;
      const t = j / 8, t2 = t * t, t3 = t2 * t;
      const c = (k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t3);
      const dv = (k) => 0.5 * ((p2[k] - p0[k]) + 2 * (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t + 3 * (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t2);
      const x = c(0), y = c(1), w = c(2), dx = dv(0), dy = dv(1), len = Math.sqrt(dx * dx + dy * dy) || 1;
      L.push([x - w * Math.abs(dy) / len - w * 0.35, y + w * 0.12 * (dx / len)]);
      R.push([x + w * Math.abs(dy) / len + w * 0.35, y - w * 0.12 * (dx / len)]);
    }
  }
  return 'M' + L.concat(R.reverse()).map((q) => pdN(q[0]) + ',' + pdN(q[1])).join(' L') + ' Z';
}
// The pond's rim as its six curves (0 to 2 the far side, 3 to 5 the near), so
// a thing can be stood on the bank AT the water's edge and not placed by eye.
const PD_RIM = [[34, 152, 40, 121, 150, 116], [150, 116, 250, 112, 352, 116], [352, 116, 462, 121, 468, 152], [468, 152, 474, 187, 360, 193], [360, 193, 250, 199, 140, 193], [140, 193, 28, 187, 34, 152]];
function pdRim(seg, t) {
  const q = PD_RIM[seg], u = 1 - t;
  return [u * u * q[0] + 2 * u * t * q[2] + t * t * q[4], u * u * q[1] + 2 * u * t * q[3] + t * t * q[5]];
}
// A STONE on the bank. Origin where it rests; r is half its width. o.line: 0 for none.
function pdStone(x, y, r, seed, o) {
  o = o || {};
  const t = bcArt.tone(PD_B.rock), q = pdRng(seed), a = 0.78 + q() * 0.3, h = r * (0.6 + q() * 0.3), sw = o.line == null ? 0.8 : o.line;
  const d = `M${pdN(-r)},0 Q${pdN(-r * a)},${pdN(-h)} ${pdN(-r * 0.1)},${pdN(-h)} Q${pdN(r * 0.92)},${pdN(-h * 0.94)} ${pdN(r)},0 Z`;
  return `<g transform="translate(${pdN(x)},${pdN(y)})">` + pdShadow(r * 0.12, 0, r * 1.16, Math.max(0.7, r * 0.2), 0.26) + `<path d="${d}" fill="${t.base}"/>` +
    `<path d="M${pdN(r * 0.16)},${pdN(-h * 0.97)} Q${pdN(r * 0.9)},${pdN(-h * 0.9)} ${pdN(r)},0 L${pdN(r * 0.34)},0 Q${pdN(r * 0.52)},${pdN(-h * 0.5)} ${pdN(r * 0.16)},${pdN(-h * 0.97)} Z" fill="${t.shade}"/>` +
    `<path d="M${pdN(-r * 0.8)},${pdN(-h * 0.42)} Q${pdN(-r * 0.62)},${pdN(-h * 0.9)} ${pdN(-r * 0.1)},${pdN(-h * 0.9)} Q${pdN(-r * 0.5)},${pdN(-h * 0.66)} ${pdN(-r * 0.8)},${pdN(-h * 0.42)} Z" fill="${t.hi}"/>` +
    (sw ? `<path d="${d}" fill="none" stroke="${t.ink}" stroke-width="${sw}" stroke-linejoin="round"/>` : '') + '</g>';
}
// A fallen WILLOW LEAF, about 12 long, lying flat. Origin its middle.
// o.float: it lies on the water, so its shadow is the water's dark; otherwise
// it lies on wood or grass.
const PD_LEAF = bcArt.tone(bcArt.haze(PD_WILLOW, 'mid', 'beach'));
function pdLeaf(x, y, s, rot, o) {
  o = o || {};
  const d = 'M-6,0 Q-1,-2.5 6,0 Q-1,2.5 -6,0 Z';
  return `<g transform="translate(${pdN(x)},${pdN(y)}) rotate(${rot || 0}) scale(${pdN(s)})">` +
    (o.float ? `<path d="${d}" fill="${PD_B.seaDeep}" opacity="0.4" transform="translate(0.5,1)"/>` : `<path data-contact-shadow="1" d="${d}" fill="#0a0806" opacity="0.24" transform="translate(0.5,0.9)"/>`) +
    `<path d="${d}" fill="${o.dark ? PD_LEAF.base : PD_LEAF.hi}"/><path d="M-5.2,0 L5.4,0 M-2,0 l1.6,-1 M0.6,0 l1.6,0.9" fill="none" stroke="${PD_LEAF.shade}" stroke-width="0.45" stroke-linecap="round"/></g>`;
}
// Light on the water: a level glint that comes and goes on its own clock.
function pdGlint(x, y, w, dur, begin) {
  return `<path d="M${pdN(x - w)},${y} L${x},${pdN(y - w * 0.2)} L${pdN(x + w)},${y} L${x},${pdN(y + w * 0.2)} Z" fill="${PD_B.foam}" opacity="0.2">${pdEase('opacity', '0.12;0.9;0.12', dur, begin)}</path>`;
}
// Sun through the willows, lying on timber: a soft patch that breathes.
function pdDapple(x, y, rx, ry, rot, dur, begin) {
  return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${PD_B.sun}" opacity="0.1" transform="rotate(${rot} ${x} ${y})">${pdEase('opacity', '0.04;0.16;0.04', dur, begin)}</ellipse>`;
}

// ----------------------------------------------------------------------------
// WILLOW. Origin at the foot of the trunk. The hanging strands are two layers,
// each swaying about the crown on its own clock. bank: which side of the foot
// is dry ground (-1 left, 1 right, unset both). Roots, grass and fallen leaves
// are only ever put on that side, never on the water.
// ----------------------------------------------------------------------------
function pdWillow(x, y, s, depth, seed, bank) {
  const C = (h) => bcArt.haze(h, depth, 'beach'), r = pdRng(seed), sw = depth === 'mid' ? 1 / s : 0;
  const lf = bcArt.tone(C(PD_WILLOW)), bk = bcArt.tone(C(PD_BARK));
  let back = '', front = '', ribB = '', ribF = '';
  for (let i = 0; i < 15; i++) {
    const a = -1 + 2 * i / 14, sx = a * 54 + (r() - 0.5) * 6, sy = -62 + Math.abs(a) * 8 - (1 - Math.abs(a)) * 6, len = 34 + r() * 30 + (1 - Math.abs(a)) * 10, bend = a * 5 + (r() - 0.5) * 5, w = 3.4 + r() * 2;
    const d = `M${pdN(sx - w)},${pdN(sy - 8)} Q${pdN(sx - w * 0.8 + bend * 0.5)},${pdN(sy + len * 0.5)} ${pdN(sx + bend)},${pdN(sy + len)} Q${pdN(sx + w * 0.8 + bend * 0.5)},${pdN(sy + len * 0.5)} ${pdN(sx + w)},${pdN(sy - 8)} Z`;
    if (i % 2) back += `<path d="${d}" fill="${lf.shade}"/>`; else front += `<path d="${d}" fill="${i % 4 === 0 && a < 0.2 ? lf.hi : lf.base}"/>`;
    // the stem each strand hangs on, so a strand reads as leaves on a withy
    const rib = `M${pdN(sx)},${pdN(sy - 5)} Q${pdN(sx + bend * 0.5)},${pdN(sy + len * 0.5)} ${pdN(sx + bend)},${pdN(sy + len - 3)} `;
    if (i % 2) ribB += rib; else ribF += rib;
  }
  const crown = 'M-56,-56 Q-64,-98 -24,-116 Q8,-130 40,-112 Q70,-94 58,-54 Q34,-70 0,-64 Q-32,-70 -56,-56 Z';
  // material: furrowed bark with a knot, roots flaring into the grass that has
  // grown up round them, clumps in the crown. All in the tree's own tones.
  const grass = depth === 'mid' ? bcArt.mix(PD_GRASS, PD_B.foliage, 0.5) : C(PD_B.foliage);
  const L = !bank || bank < 0, R = !bank || bank > 0;
  const bark = (L ? `<path d="M-6,0 Q-11,-1.4 -16,1 L-5,1.4 Z" fill="${bk.base}"/>` : '') + (R ? `<path d="M8,0 Q13,-1.6 19,1.4 L7,1.4 Z" fill="${bk.shade}"/>` : '') +
    `<path d="M-2.4,-5 q-2,-12 0.4,-24 M1,-10 q1.6,-11 -0.6,-22 M-2.6,-38 q1,-9 -2.6,-22 M2.6,-42 q0.6,-9 -2.4,-20" fill="none" stroke="${sw ? bk.ink : bk.shade}" stroke-width="0.8" stroke-linecap="round" opacity="${sw ? 0.45 : 0.7}"/>` +
    `<ellipse cx="-1.4" cy="-33" rx="1.5" ry="2.3" fill="${bk.shade}"/>` +
    `<path d="${L ? 'M-14,1.6 l-1.2,-5.6 M-10.6,1.8 l0.4,-7 M-7.4,2 l-0.8,-5 ' : ''}${R ? 'M9.6,2 l-0.4,-5.4 M13.6,1.8 l1.6,-6 M17,1.6 l0.4,-4.4' : ''}" fill="none" stroke="${grass}" stroke-width="1.1" stroke-linecap="round"/>`;
  const clumps = `<path d="M-44,-70 q8,-10 18,-4 M-22,-84 q10,-10 22,-2 M6,-92 q10,-8 20,0 M-8,-73 q10,-8 20,-1 M26,-78 q8,-8 18,0 M-38,-95 q8,-8 16,-3 M30,-100 q8,-5 15,2" fill="none" stroke="${lf.shade}" stroke-width="1.2" stroke-linecap="round" opacity="0.6"/>` +
    `<path d="M-30,-101 q9,-8 20,-6 M-6,-111 q10,-6 20,-2 M-46,-84 q4,-8 12,-10" fill="none" stroke="${lf.hi}" stroke-width="1.2" stroke-linecap="round" opacity="0.75"/>`;
  // leaves it has let fall, lying on the grass about its foot (near trees only)
  const fallen = depth === 'mid' ? [[-26, 5, 20], [22, 7, -30], [34, 3, 12], [-38, 9, -14], [-14, 11, 40], [44, 9, -8]].filter((q) => (q[0] < 0 ? L : R)).map((q, i) => pdLeaf(q[0], q[1], 0.62, q[2], { dark: i % 2 })).join('') : '';
  return `<g transform="translate(${x},${y}) scale(${s})">` + pdShadow(4, 0, 30, 4, 0.2 * (depth === 'mid' ? 1 : 0.6)) + fallen +
    pdBody('M-6,0 Q-8,-28 -3,-50 Q0,-62 -9,-76 L1,-80 Q8,-64 6,-50 Q4,-28 8,0 Z', bk, 'M2,0 Q0,-28 3,-50 Q5,-62 -2,-78 L1,-80 Q8,-64 6,-50 Q4,-28 8,0 Z', null, sw) + bark +
    `<g>${pdMove('rotate', '-1.3 0 -96;1.5 0 -96;-1.3 0 -96', pdN(5.7 + r() * 1.6), pdN(r() * 2))}${back}<path d="${ribB}" fill="none" stroke="${lf.base}" stroke-width="0.7" stroke-linecap="round" opacity="0.55"/></g>` +
    pdBody(crown, lf, 'M10,-122 Q46,-116 60,-88 Q64,-70 58,-54 Q40,-66 22,-66 Q44,-84 10,-122 Z', 'M-50,-78 Q-48,-104 -22,-114 Q-6,-120 8,-118 Q-20,-108 -34,-92 Q-44,-82 -50,-78 Z', sw) + clumps +
    `<g>${pdMove('rotate', '1.6 0 -96;-1.4 0 -96;1.6 0 -96', pdN(4.6 + r() * 1.4), pdN(r() * 2))}${front}<path d="${ribF}" fill="none" stroke="${lf.shade}" stroke-width="0.7" stroke-linecap="round" opacity="0.5"/></g></g>`;
}
// REEDS. A clump between x0 and x1 standing on baseY, every blade one tapered
// shape. Cat's tails on some. The clump leans in the air about its own root.
function pdReeds(x0, x1, baseY, n, hmax, seed, o) {
  o = o || {};
  const r = pdRng(seed), C = (h) => o.depth ? bcArt.haze(h, o.depth, 'beach') : h;
  const g = bcArt.tone(C(o.dark ? bcArt.shade(PD_REED, 0.3) : PD_REED)), head = C(bcArt.shade(PD_B.drift, o.dark ? 0.6 : 0.45));
  let a = '', b = '', tails = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + (x1 - x0) * (i + r() * 0.9) / n, h = hmax * (0.5 + r() * 0.5), lean = (r() - 0.5) * h * 0.22, w = (o.w || 2.4) * (0.7 + r() * 0.6);
    const d = `M${pdN(x - w)},${baseY} Q${pdN(x - w * 0.5 + lean * 0.25)},${pdN(baseY - h * 0.55)} ${pdN(x + lean)},${pdN(baseY - h)} Q${pdN(x + w * 0.6 + lean * 0.35)},${pdN(baseY - h * 0.5)} ${pdN(x + w)},${baseY} Z `;
    if (i % 2) a += d; else b += d;
    if (i % 3 === 1 && !o.bare) {
      const hx = x + lean * 0.86, hy = baseY - h * 0.9, hw = w * 0.82, hh = Math.min(h * 0.1, w * 3.6);
      tails += `<path d="M${pdN(hx)},${pdN(hy - hh - h * 0.07)} L${pdN(hx)},${pdN(hy)}" stroke="${g.shade}" stroke-width="${pdN(w * 0.4)}"/><path d="M${pdN(hx - hw)},${pdN(hy)} Q${pdN(hx - hw)},${pdN(hy - hh)} ${pdN(hx)},${pdN(hy - hh)} Q${pdN(hx + hw)},${pdN(hy - hh)} ${pdN(hx + hw)},${pdN(hy)} Q${pdN(hx + hw)},${pdN(hy + hh * 0.35)} ${pdN(hx)},${pdN(hy + hh * 0.35)} Q${pdN(hx - hw)},${pdN(hy + hh * 0.35)} ${pdN(hx - hw)},${pdN(hy)} Z" fill="${head}"/>`;
    }
  }
  const cx = pdN((x0 + x1) / 2);
  return `<g>${pdMove('rotate', `-1.1 ${cx} ${baseY};1.3 ${cx} ${baseY};-1.1 ${cx} ${baseY}`, o.dur || 5.2, o.begin || 0)}<path d="${a}" fill="${g.shade}"/><path d="${b}" fill="${g.base}"/>${tails}</g>`;
}
// LILY PAD. Origin at its centre on the water. o.flower: a bloom on it.
function pdPad(x, y, s, o) {
  o = o || {};
  // o.rot turns the NOTCH round the pad, in the plane of the water. The pad
  // itself is always a level ellipse: it lies flat however it has turned.
  const g = bcArt.tone(bcArt.mix(PD_B.foliage, PD_B.seaShallow, 0.18)), th = (o.rot || 0) * Math.PI / 180, dl = 0.2;
  const pt = (a, k) => pdN(10 * k * Math.cos(a)) + ',' + pdN(3.7 * k * Math.sin(a));
  const pad = `M0,0 L${pt(th - dl, 1)} A10,3.7 0 1 0 ${pt(th + dl, 1)} Z`;
  let d = `<ellipse cx="0.8" cy="1.4" rx="10.6" ry="4" fill="${PD_B.seaDeep}" opacity="0.4"/>`;
  d += `<path d="${pad}" fill="${g.base}"/><path d="M-9.2,-1.4 A10,3.7 0 0 1 3,-3.5 Q-3,-2.4 -9.2,-1.4 Z" fill="${g.hi}"/>` +
    `<path d="${[2.2, 2.9, 3.6, 4.3, 5].map((k) => 'M0,0 L' + pt(th + k * Math.PI / 3.6, 0.82)).join(' ')}" stroke="${g.shade}" stroke-width="0.5" fill="none"/>` +
    `<path d="${pad}" fill="none" stroke="${g.ink}" stroke-width="${pdN(0.7 / s)}" stroke-linejoin="round"/>`;
  if (o.flower) {
    const c = o.flower === 2 ? PD_B.canvas : PD_B.accentSoftLit;
    d += `<path d="M-5.4,-1 Q-4,-4.6 0,-1.4 Q4,-4.6 5.4,-1 Q2,1.8 0,0.6 Q-2,1.8 -5.4,-1 Z" fill="${bcArt.shade(c, 0.16)}"/><path d="M-3,-1.4 Q-2.2,-6.6 0,-7.6 Q2.2,-6.6 3,-1.4 Q0,0.6 -3,-1.4 Z" fill="${c}"/><path d="M-1.2,-1.6 Q-0.6,-5 0,-6 Q0.6,-5 1.2,-1.6 Z" fill="${PD_B.flame}"/>`;
  }
  // o.dew: beads of water standing on the pad, [x, y] in the pad's own units
  (o.dew || []).forEach((q) => { d += `<ellipse cx="${q[0]}" cy="${q[1]}" rx="1" ry="0.56" fill="${PD_B.swell}" opacity="0.9"/><ellipse cx="${pdN(q[0] - 0.3)}" cy="${pdN(q[1] - 0.16)}" rx="0.34" ry="0.18" fill="${PD_B.foam}"/>`; });
  return `<g transform="translate(${pdN(x)},${pdN(y)}) scale(${pdN(s)})">${d}</g>`;
}
// The drifting set: each raft of pads turns one slow circle (an ellipse on the
// foreshortened water), every raft on its own period. The drift is eased, and
// gently: a raft slows at either end of its circle and never stops.
const PD_RAFTS = [
  { at: [112, 160], rx: 9, ry: 2.6, dur: 47, pads: [[0, 0, 1, { rot: 20 }], [15, 4, 0.8, { rot: 200, flower: 1 }], [-11, 5, 0.7, { rot: 110 }]] },
  { at: [206, 146], rx: 7, ry: 2, dur: 58, pads: [[0, 0, 0.74, { rot: 300 }], [12, -2, 0.6, { rot: 80 }]] },
  { at: [306, 170], rx: 11, ry: 3, dur: 52, pads: [[0, 0, 1.1, { rot: 150, flower: 2 }], [-17, -3, 0.84, { rot: 30 }], [13, 5, 0.9, { rot: 250 }]] },
  { at: [392, 150], rx: 8, ry: 2.2, dur: 64, pads: [[0, 0, 0.8, { rot: 60 }], [-12, 3, 0.66, { rot: 220, flower: 1 }]] },
  { at: [232, 181], rx: 10, ry: 2.8, dur: 43, pads: [[0, 0, 1.2, { rot: 340 }], [18, -1, 0.9, { rot: 120 }]] },
  { at: [150, 132], rx: 5, ry: 1.4, dur: 70, pads: [[0, 0, 0.5, { rot: 10 }], [8, 1, 0.44, { rot: 190 }]] },
  { at: [340, 130], rx: 5, ry: 1.4, dur: 66, pads: [[0, 0, 0.5, { rot: 250 }], [-8, 1.4, 0.42, { rot: 40, flower: 2 }]] }
];
function pdPads() {
  return PD_RAFTS.map((f) => `<g transform="translate(${f.at[0] - f.rx},${f.at[1]})"><g><animateMotion dur="${f.dur}s" repeatCount="indefinite" calcMode="spline" keyPoints="0;0.5;1" keyTimes="0;0.5;1" keySplines="0.36 0.18 0.64 0.82;0.36 0.18 0.64 0.82" path="M0,0 a${f.rx},${f.ry} 0 1,0 ${f.rx * 2},0 a${f.rx},${f.ry} 0 1,0 ${-f.rx * 2},0"/>` +
    f.pads.map((q) => pdPad(q[0], q[1], q[2], q[3])).join('') + '</g></g>').join('');
}
// DRAGONFLY. Skims a closed track; the wings shiver far faster than it flies.
function pdDragonfly(x, y, s, col, track, dur, begin) {
  return `<g transform="translate(${x},${y}) scale(${s})"><g>${pdMove('translate', track, dur, begin)}` +
    `<g opacity="0.75">${pdEase('opacity', '0.75;0.3;0.75', 0.16)}<ellipse cx="-2.6" cy="-3" rx="5.4" ry="1.5" fill="${PD_B.canvas}" transform="rotate(-22 -2.6 -3)"/><ellipse cx="2" cy="-3.2" rx="5.4" ry="1.5" fill="${PD_B.canvas}" transform="rotate(16 2 -3.2)"/></g>` +
    `<path d="M-8,0.6 L3,0" stroke="${col}" stroke-width="1.5" stroke-linecap="round"/><circle cx="4" cy="-0.1" r="1.5" fill="${bcArt.shade(col, 0.25)}"/><path d="M-7.6,0.5 L-3,0.2" stroke="${bcArt.light(col, 0.4)}" stroke-width="0.6" stroke-linecap="round"/></g></g>`;
}
// FROG. Sits on the bank facing the water (to the left). Origin where it
// sits. live: its throat works. It is a frog, not a character: small and still.
function pdFrog(x, y, s, live) {
  const g = bcArt.tone(bcArt.mix(PD_B.foliage, PD_B.seaShallow, 0.18));
  const bodyD = 'M-7,-2.2 Q-7.4,-4.4 -4.8,-5.8 Q-4,-7.8 -2.2,-7 Q2.6,-7.6 5.6,-4 Q7,-1.6 5.6,0 L-4.4,0 Q-6.6,-0.4 -7,-2.2 Z';
  const throat = '<ellipse cx="0" cy="0" rx="1.5" ry="1.1" fill="' + PD_B.canvas + '"/>';
  return `<g transform="translate(${x},${y}) scale(${s})">` + pdShadow(0.6, 0.2, 8, 1.5, 0.28) +
    `<path d="${bodyD}" fill="${g.base}"/><path d="M-1.6,-7 Q2.6,-7.4 5.2,-4.2 Q2.4,-5.8 -1.6,-7 Z" fill="${g.hi}"/>` +
    `<path d="M-6.8,-2 Q-3,-0.8 1.4,-0.5 L-4.4,0 Q-6.4,-0.4 -6.8,-2 Z" fill="${PD_B.canvas}" opacity="0.85"/>` +
    `<g transform="translate(-5.3,-1.7)"><g>${live ? pdMove('scale', '1 1;1.5 1.4;1 1', 3.3, 0.6) : ''}${throat}</g></g>` +
    `<path d="${bodyD}" fill="none" stroke="${g.ink}" stroke-width="0.7" stroke-linejoin="round"/>` +
    // the near hind leg folded under it, the foot out behind; the near front leg
    `<path d="M1.2,0 Q0.4,-4.6 4.4,-5 Q7.6,-3.6 6.2,0 Z" fill="${g.shade}" stroke="${g.ink}" stroke-width="0.6" stroke-linejoin="round"/><path d="M3.4,0.2 L8.8,0.2 M-3.4,-2.8 Q-4.3,-1 -4.9,0.2 M-6.2,0.3 L-3.9,0.3" fill="none" stroke="${g.ink}" stroke-width="0.9" stroke-linecap="round"/>` +
    `<circle cx="-3.3" cy="-6.3" r="1.3" fill="${PD_B.flame}" stroke="${g.ink}" stroke-width="0.5"/><circle cx="-3.5" cy="-6.3" r="0.6" fill="${PD_B.printInk}"/></g>`;
}
// LADYBIRD, seen from above. Origin its middle, head toward -x, about 9 long.
// It shuffles a little where it stands.
function pdLadybird(x, y, s, rot, dur, begin) {
  const ink = bcArt.ink(PD_B.accent);
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><ellipse data-contact-shadow="1" cx="0.7" cy="1" rx="4.6" ry="3.5" fill="#0a0806" opacity="0.24"/>` +
    `<g>${pdMove('rotate', '-5 0 0;6 0 0;-5 0 0', dur, begin)}` +
    `<path d="M-2,-2.6 l-1.4,-1.7 M0.6,-3 l0,-1.9 M2.8,-2.4 l1.4,-1.5 M-2,2.6 l-1.4,1.7 M0.6,3 l0,1.9 M2.8,2.4 l1.4,1.5 M-4.8,-0.8 l-1.5,-1.1 M-4.8,0.8 l-1.5,1.1" fill="none" stroke="${PD_B.printInk}" stroke-width="0.5" stroke-linecap="round"/>` +
    `<ellipse cx="-3.5" cy="0" rx="1.7" ry="2.1" fill="${PD_B.printInk}"/><ellipse cx="0.4" cy="0" rx="4" ry="3.1" fill="${PD_B.accent}" stroke="${ink}" stroke-width="0.5"/>` +
    `<path d="M-3.4,0 L4.4,0" stroke="${ink}" stroke-width="0.5"/><path d="M-2.2,-2 Q-0.4,-2.8 1.6,-2.3" fill="none" stroke="${PD_B.accentSoftLit}" stroke-width="0.7" stroke-linecap="round"/>` +
    [[-1.2, -1.3], [1.9, -1.1], [-1.2, 1.4], [1.9, 1.2]].map((q) => `<circle cx="${q[0]}" cy="${q[1]}" r="0.7" fill="${PD_B.printInk}"/>`).join('') + '</g></g>';
}
// BUTTERFLY. Wanders a closed track over the bank's flowers.
function pdButterfly(x, y, s, col, track, dur, begin) {
  return `<g transform="translate(${x},${y}) scale(${s})"><g>${pdMove('translate', track, dur, begin)}` +
    `<g>${pdMove('scale', '1 1;0.3 1;1 1', 0.42)}<path d="M0,0 Q-5,-6.4 -6.2,-1.8 Q-5.6,1 0,0 Q-3.8,3.6 -2,4.6 Q-0.2,3 0,0 Z M0,0 Q5,-6.4 6.2,-1.8 Q5.6,1 0,0 Q3.8,3.6 2,4.6 Q0.2,3 0,0 Z" fill="${col}" stroke="${PD_B.printInk}" stroke-width="0.5" stroke-linejoin="round"/></g>` +
    `<path d="M0,-2.2 L0,3.4" stroke="${PD_B.printInk}" stroke-width="0.9" stroke-linecap="round"/></g></g>`;
}
// WATER STRIDER. Stands on the surface in four dimples, darts, stands again.
function pdStrider(x, y, s, track, dur, begin) {
  return `<g transform="translate(${x},${y}) scale(${s})"><g>${pdMove('translate', track, dur, begin)}` +
    [[-7, -2], [-7, 2.2], [7, -2], [7, 2.2]].map((q) => `<ellipse cx="${q[0]}" cy="${q[1]}" rx="2.2" ry="0.8" fill="none" stroke="${PD_B.foam}" stroke-width="0.5" opacity="0.7"/>`).join('') +
    `<ellipse cx="0.6" cy="1.6" rx="3" ry="0.7" fill="${PD_B.seaDeep}" opacity="0.4"/>` +
    `<path d="M-1,0 L-7,-2 M-1,0 L-7,2.2 M1,0 L7,-2 M1,0 L7,2.2 M2.4,0 L4.6,-0.9 M2.4,0 L4.6,0.9" fill="none" stroke="${PD_B.printInk}" stroke-width="0.45" stroke-linecap="round"/><ellipse cx="0" cy="0" rx="2.7" ry="0.75" fill="${PD_B.printInk}"/></g></g>`;
}

// ----------------------------------------------------------------------------
// THE POND. Back to front: sky, far trees, far bank, willows, water (with the
// willows' reflections and the sky's glass), pads, near bank.
// ----------------------------------------------------------------------------
function pdPond(p, o) {
  o = o || {};
  const H = (h, d) => bcArt.haze(h, d, 'beach');
  let s = bcArt.sky('beach', p);
  s += `<defs><radialGradient id="${p}-sun" cx="0.1" cy="0" r="0.9"><stop offset="0" stop-color="${PD_B.sun}" stop-opacity="0.6"/><stop offset="1" stop-color="${PD_B.sun}" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="${p}-grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${H(PD_GRASS, 'bg')}"/><stop offset="0.4" stop-color="${PD_GRASS}"/><stop offset="1" stop-color="${bcArt.mix(PD_GRASS, PD_B.foliage, 0.6)}"/></linearGradient>` +
    `<linearGradient id="${p}-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bcArt.mix(PD_B.swell, PD_B.skyBottom, 0.4)}"/><stop offset="0.45" stop-color="${PD_B.seaShallow}"/><stop offset="1" stop-color="${PD_B.sea}"/></linearGradient>` +
    `<clipPath id="${p}-clip"><path d="${PD_POND}"/></clipPath></defs>`;
  s += `<rect width="500" height="140" fill="url(#${p}-sun)"/>`;
  s += `<g opacity="0.8"><g>${pdMove('translate', '0,0;22,0;0,0', 57)}<path d="M60,34 Q56,24 68,23 Q70,13 83,16 Q90,7 102,15 Q114,13 116,23 Q126,24 122,34 Z" fill="${PD_B.canvas}"/></g></g>`;
  s += `<g opacity="0.7"><g>${pdMove('translate', '0,0;-16,0;0,0', 71)}<path d="M330,26 Q327,19 336,18 Q338,11 348,13 Q353,7 362,13 Q371,11 372,18 Q380,19 377,26 Z" fill="${PD_B.canvas}"/></g></g>`;
  // the hills beyond the wood, pale with distance
  s += `<path d="M0,78 Q58,52 130,66 Q204,44 288,62 Q362,42 432,60 Q470,52 500,64 L500,100 L0,100 Z" fill="${H(PD_B.headland, 'far')}"/><path d="M130,66 Q204,44 288,62 Q240,58 204,54 Q170,58 130,66 Z M288,62 Q362,42 432,60 Q392,54 362,51 Q326,54 288,62 Z" fill="${PD_B.sun}" opacity="0.18"/>`;
  // far wood: two soft ridges of trees, the nearer a band darker
  s += `<path d="M0,84 Q20,66 44,78 Q60,60 86,74 Q108,56 134,72 Q160,60 182,76 Q210,58 240,74 Q262,62 288,76 Q312,58 340,74 Q366,60 392,76 Q420,62 444,76 Q470,64 500,80 L500,106 L0,106 Z" fill="${H(PD_B.foliage, 'far')}"/>`;
  // the sun on the crowns of the wood (upper left of every tree), the dark
  // between the trunks under it
  s += `<path d="${[[20, 73.5], [60, 68], [108, 64.5], [160, 67], [210, 66.5], [262, 68.5], [312, 66.5], [366, 67.5], [420, 69], [470, 71]].map((q) => `M${q[0] - 13},${q[1] + 6.4} Q${q[0] - 7},${q[1] - 0.6} ${q[0] + 2},${q[1] + 0.3} Q${q[0] - 6},${q[1] + 2.6} ${q[0] - 13},${q[1] + 6.4} Z`).join(' ')}" fill="${PD_B.sun}" opacity="0.26"/>`;
  s += `<path d="${[156, 168, 181, 196, 208, 222, 236, 262, 276, 290, 304, 318, 344].map((x, i) => `M${x - 1.5},105 L${x},${91 + (i % 3) * 2} L${x + 1.5},105 Z`).join(' ')}" fill="${PD_B.foliageDeep}" opacity="0.2"/>`;
  s += `<path d="M0,96 Q26,82 50,92 Q74,80 100,92 Q130,84 150,96 L150,110 L0,110 Z M350,96 Q372,84 398,94 Q424,82 452,92 Q478,84 500,94 L500,110 L350,110 Z" fill="${H(PD_B.foliage, 'bg')}"/>`;
  s += `<path d="${[[26, 88], [74, 86], [130, 89], [372, 88.5], [424, 86.5], [478, 88.5]].map((q) => `M${q[0] - 13},${q[1] + 5} Q${q[0] - 7},${q[1] - 0.4} ${q[0] + 2},${q[1] + 0.4} Q${q[0] - 6},${q[1] + 2.2} ${q[0] - 13},${q[1] + 5} Z`).join(' ')}" fill="${PD_B.sun}" opacity="0.22"/>`;
  // ground, both banks at once; the water goes on top of it
  s += `<rect x="0" y="100" width="500" height="160" fill="url(#${p}-grass)"/>`;
  // the grass is not one green: darker clumps, and where the sun gets through
  [[90, 214, 46, 5], [212, 228, 60, 6], [404, 212, 50, 5], [330, 247, 70, 7], [118, 247, 54, 6], [468, 238, 36, 5]].forEach((q) => { s += `<ellipse cx="${q[0]}" cy="${q[1]}" rx="${q[2]}" ry="${q[3]}" fill="${bcArt.mix(PD_GRASS, PD_B.foliage, 0.6)}" opacity="0.34"/>`; });
  [[160, 207, 50, 4], [306, 213, 60, 4.5], [250, 238, 80, 6]].forEach((q) => { s += `<ellipse cx="${q[0]}" cy="${q[1]}" rx="${q[2]}" ry="${q[3]}" fill="${PD_B.sun}" opacity="0.13"/>`; });
  // the far bank's meadow: a few flowers, small with distance
  [[108, 108.6, 0], [136, 111, 1], [196, 104.6, 2], [224, 107.4, 0], [286, 104.4, 1], [304, 108, 2], [372, 106, 0], [396, 110.6, 1], [418, 107, 2], [70, 112, 0]].forEach((q) => { s += `<circle cx="${q[0]}" cy="${q[1]}" r="0.7" fill="${[PD_B.canvas, PD_B.flame, PD_B.accentSoftLit][q[2]]}" opacity="0.8"/>`; });
  s += pdWillow(170, 113, 0.44, 'bg', 3) + pdWillow(332, 112, 0.4, 'bg', 5) + pdWillow(250, 110, 0.5, 'bg', 9);
  // the bank's lip: bare earth where the water has cut it
  s += `<path d="${PD_POND}" fill="${bcArt.mix(PD_B.sandShadow, PD_B.foliageDeep, 0.5)}" transform="translate(0,-2.4)"/>`;
  s += `<path d="${PD_POND}" fill="url(#${p}-water)"/>`;
  s += `<g clip-path="url(#${p}-clip)">`;
  // reflections: the willows hang upside down in it, softened
  s += `<path d="M30,150 Q50,116 130,118 Q150,140 138,166 Q100,180 40,172 Z" fill="${PD_B.foliageDeep}" opacity="0.3"/><path d="M360,116 Q450,116 470,150 L462,174 Q410,180 372,164 Q352,140 360,116 Z" fill="${PD_B.foliageDeep}" opacity="0.3"/>`;
  s += `<path d="M150,114 Q168,134 188,116 Z M228,112 Q250,138 274,112 Z M316,113 Q332,132 348,114 Z" fill="${PD_B.foliage}" opacity="0.34"/>`;
  s += `<ellipse cx="250" cy="128" rx="96" ry="14" fill="${PD_B.canvas}" opacity="0.16"/>`;
  // glass: long level streaks of sky that barely breathe
  [[150, 136, 70, 7.3, 0], [236, 158, 96, 9.1, 2], [300, 142, 54, 8.2, 4.1], [96, 178, 60, 10.4, 1.3], [340, 184, 74, 6.7, 3]].forEach((k) => { s += `<path d="M${k[0]},${k[1]} h${k[2]}" stroke="${PD_B.foam}" stroke-width="1.1" stroke-linecap="round" opacity="0.4">${pdEase('opacity', '0.18;0.5;0.18', k[3], k[4])}</path>`; });
  // depth: the water darkens under its banks all the way round, most under
  // the near one, and the far willows' trunks stand upside down in it
  s += `<path d="${PD_POND}" fill="none" stroke="${PD_B.seaDeep}" stroke-width="9" opacity="0.14"/>`;
  s += `<path d="M468,152 Q474,187 360,193 Q250,199 140,193 Q28,187 34,152 Q32,178 140,186 Q250,191 360,186 Q468,178 468,152 Z" fill="${PD_B.foliageDeep}" opacity="0.24"/>`;
  s += `<path d="M170,115 v13 M250,113 v17 M332,114 v12" fill="none" stroke="${H(PD_BARK, 'bg')}" stroke-width="2.6" stroke-linecap="round" opacity="0.2"/>`;
  // the surface: short level ripples, and specks of light that do not move
  s += `<path d="M118,144 h9 M176,152 h12 M262,134 h8 M286,152 h13 M356,146 h10 M410,160 h9 M84,162 h8 M196,172 h11 M270,176 h12 M374,174 h9 M318,160 h7 M148,170 h8 M222,126 h7 M300,124 h6" fill="none" stroke="${PD_B.swell}" stroke-width="0.7" stroke-linecap="round" opacity="0.6"/>`;
  [[132, 150], [244, 144], [328, 152], [282, 166], [186, 164], [366, 136], [420, 148], [100, 170]].forEach((q, i) => { s += `<ellipse cx="${q[0]}" cy="${q[1]}" rx="${1.3 + (i % 3) * 0.4}" ry="0.45" fill="${PD_B.foam}" opacity="0.7"/>`; });
  s += '</g>';
  // the far bank at the water: grass leaning over the cut earth, a few stones
  let lip = '';
  const lr = pdRng(71);
  [[0, 0.5, 1, 7], [1, 0, 1, 22], [2, 0, 0.5, 7]].forEach((k) => { for (let i = 0; i <= k[3]; i++) { const q = pdRim(k[0], Math.min(1, k[1] + (k[2] - k[1]) * (i + (lr() - 0.5) * 0.7) / k[3])), x = q[0], y = q[1] - 2.2, nb = 1 + Math.floor(lr() * 3); for (let j = 0; j < nb; j++) lip += `M${pdN(x + (j - 1) * 1.5 + (lr() - 0.5))},${pdN(y)} l${pdN((lr() - 0.5) * 1.6)},${pdN(-1.8 - lr() * 2.6)} `; } });
  s += `<path d="${lip}" fill="none" stroke="${H(PD_B.foliage, 'bg')}" stroke-width="0.8" stroke-linecap="round"/>`;
  [[1, 0.3, 2.2, 3], [1, 0.36, 1.4, 7], [1, 0.72, 2, 12], [2, 0.14, 1.7, 15], [0, 0.82, 1.6, 19]].forEach((k) => { const q = pdRim(k[0], k[1]); s += pdStone(q[0], q[1] - 3, k[2], k[3], { line: 0 }); });
  // far bank's reeds, small and pale
  s += pdReeds(120, 200, 118, 16, 9, 4, { depth: 'bg', w: 1, dur: 6.1, bare: true }) + pdReeds(270, 330, 117, 12, 8, 6, { depth: 'bg', w: 1, dur: 5.4, begin: 1, bare: true }) + pdReeds(380, 430, 120, 11, 10, 8, { depth: 'bg', w: 1.1, dur: 6.6, begin: 2, bare: true });
  // o.under: anything that is IN the water goes down before the pads float on it
  // willow leaves that have come down on the water and lie there
  s += pdLeaf(278, 153, 0.8, 14, { float: true }) + pdLeaf(346, 152, 0.7, -22, { float: true, dark: true }) + pdLeaf(172, 144, 0.7, 30, { float: true });
  s += (o.under || '') + pdPads();
  // the two near willows stand on the banks either side and lean in
  s += pdWillow(34, 158, 1.02, 'mid', 11, -1) + pdWillow(472, 154, 1.08, 'mid', 14, 1);
  // stones along the near bank, bedded in the grass a little back from the water
  [[4, 0.1, 4.6, 31, 5], [4, 0.24, 2.6, 33, 3.4], [4, 0.52, 3.6, 35, 5.4], [4, 0.9, 5, 37, 6], [5, 0.16, 3, 39, 6], [3, 0.8, 3.4, 41, 5], [3, 0.6, 2.4, 43, 6]].forEach((k) => { const q = pdRim(k[0], k[1]); s += pdStone(q[0], q[1] + k[4], k[2], k[3]); });
  // near bank: grass overhanging the water's edge
  const r = pdRng(17);
  let tuft = '';
  for (let i = 0; i < 44; i++) { const x = 40 + i * 9.6 + r() * 6, y = 192 + Math.sin((x - 250) / 220 * Math.PI / 2 + Math.PI / 2) * 4 - Math.abs(x - 250) / 250 * 14 + r() * 3; tuft += `M${pdN(x - 2)},${pdN(y + 3)} l${pdN(-1 + r() * 2)},${pdN(-6 - r() * 4)} l2,${pdN(5 + r() * 2)} `; }
  s += `<path d="${tuft}" fill="none" stroke="${bcArt.mix(PD_GRASS, PD_B.foliage, 0.5)}" stroke-width="1.3" stroke-linecap="round"/>`;
  return s;
}
// Grass tufts and wild flowers of the near bank, seeded.
function pdBank(seed, n) {
  const r = pdRng(seed);
  let d = '', f = '';
  for (let i = 0; i < n; i++) {
    const x = r() * 500, y = 204 + r() * 54, k = 0.7 + (y - 204) / 54 * 0.8;
    d += `M${pdN(x - 2.4 * k)},${pdN(y)} l${pdN(-0.6 * k)},${pdN(-5 * k)} M${pdN(x)},${pdN(y)} l${pdN(0.5 * k)},${pdN(-7 * k)} M${pdN(x + 2.4 * k)},${pdN(y)} l${pdN(1.6 * k)},${pdN(-4.6 * k)} `;
    if (i % 4 === 0) f += `<circle cx="${pdN(x + 6)}" cy="${pdN(y - 3)}" r="${pdN(1 + k * 0.6)}" fill="${[PD_B.canvas, PD_B.flame, PD_B.accentSoftLit][i % 3]}" opacity="0.85"/>`;
  }
  return `<path d="${d}" fill="none" stroke="${PD_B.foliage}" stroke-width="1" stroke-linecap="round" opacity="0.7"/>${f}`;
}

// ----------------------------------------------------------------------------
// THE BENCH, from behind: it faces the water. Origin is the ground midway
// between the two near legs. Every leg is drawn from the timber down to y=0
// (near pair) or to the far foot line, so none can float.
// ----------------------------------------------------------------------------
function pdBench(x, y, s) {
  const w = bcArt.tone(PD_BENCH), sw = 1.6 / s, far = { base: w.shade, shade: w.ink, hi: w.base, ink: w.ink };
  let g = pdShadow(2, -3, 70, 8, 0.3);
  // far legs (the front of the bench, at the water side), then the seat
  g += pdBody('M-50,-7 L-44,-7 L-44,-54 L-50,-54 Z', far, null, null, sw * 0.8) + pdBody('M44,-7 L50,-7 L50,-54 L44,-54 Z', far, null, null, sw * 0.8);
  g += pdBody('M-55,-28 L55,-28 L50,-36 L-50,-36 Z', w, null, null, sw) + `<path d="M-53.4,-30.6 L53.4,-30.6 M-51.6,-33.4 L51.6,-33.4" stroke="${w.shade}" stroke-width="0.7"/>`;
  g += pdBody('M-55,-28 L55,-28 L55,-24.6 L-55,-24.6 Z', far, null, null, sw);
  // under the seat, out of the weather: an old tackle box and a bait tin
  const dk = bcArt.tone(bcArt.shade(PD_BENCH, 0.2)), br = bcArt.tone(bcArt.mix(PD_B.grit, PD_B.gold, 0.4)), tin = bcArt.tone(PD_B.rock), lichen = bcArt.mix(PD_GRASS, PD_B.headland, 0.5);
  g += pdShadow(-20, -3, 17, 2, 0.3) + pdBody('M-34,-3.4 L-8,-3.4 L-8,-14 L-34,-14 Z', dk, 'M-14,-3.4 L-8,-3.4 L-8,-14 L-14,-14 Z', null, sw * 0.8) + pdBody('M-35,-14 L-7,-14 L-9,-17.6 L-33,-17.6 Z', { base: dk.hi, ink: dk.ink }, null, null, sw * 0.8) +
    `<path d="M-25,-17.6 q4,-4.6 8,0" fill="none" stroke="${dk.ink}" stroke-width="1.1" stroke-linecap="round"/><path d="M-33,-8.8 L-9,-8.8" stroke="${dk.shade}" stroke-width="0.6"/><rect x="-22.7" y="-14.8" width="3.4" height="3.8" fill="${br.base}" stroke="${br.ink}" stroke-width="0.5"/>`;
  g += pdShadow(5, -3.2, 6, 1.2, 0.3) + `<path d="M0.4,-4 L0.4,-10 Q4.4,-11.6 8.4,-10 L8.4,-4 Q4.4,-2.6 0.4,-4 Z" fill="${tin.hi}"/><path d="M5.8,-3.2 L8.4,-4 L8.4,-10 L5.8,-10.6 Z" fill="${tin.base}"/><path d="M0.4,-4 L0.4,-10 Q4.4,-11.6 8.4,-10 L8.4,-4 Q4.4,-2.6 0.4,-4 Z" fill="none" stroke="${tin.ink}" stroke-width="0.7" stroke-linejoin="round"/>` +
    `<ellipse cx="4.4" cy="-10" rx="4" ry="1.3" fill="${tin.hi}" stroke="${tin.ink}" stroke-width="0.6"/><path d="M0.4,-7 Q4.4,-5.6 8.4,-7" fill="none" stroke="${tin.shade}" stroke-width="0.6"/>`;
  // armrests run away from us to the far posts
  g += pdBody('M-60,-48 L-50,-48 L-45,-55.6 L-54,-55.6 Z', { base: w.hi, ink: w.ink }, null, null, sw) + pdBody('M50,-48 L60,-48 L54,-55.6 L45,-55.6 Z', { base: w.hi, ink: w.ink }, null, null, sw);
  // near posts, floor to cap
  g += pdBody('M-59,0 L-51,0 L-51,-61 L-59,-61 Z', w, 'M-54,0 L-51,0 L-51,-61 L-54,-61 Z', 'M-59,0 L-57.6,0 L-57.6,-61 L-59,-61 Z', sw) + pdBody('M51,0 L59,0 L59,-61 L51,-61 Z', w, 'M56,0 L59,0 L59,-61 L56,-61 Z', 'M51,0 L52.4,0 L52.4,-61 L51,-61 Z', sw);
  // back boards: weathered, a split in the top one, a knot in the lower
  g += pdBody('M-57,-59 L57,-59 L57,-46 L-57,-46 Z', w, 'M-57,-49 L57,-49 L57,-46 L-57,-46 Z', 'M-57,-59 L57,-59 L57,-57.4 L-57,-57.4 Z', sw);
  g += pdBody('M-57,-42 L57,-42 L57,-30.6 L-57,-30.6 Z', w, 'M-57,-33.4 L57,-33.4 L57,-30.6 L-57,-30.6 Z', 'M-57,-42 L57,-42 L57,-40.6 L-57,-40.6 Z', sw);
  g += `<path d="M-40,-54 q16,-2 34,0 M4,-52 q20,2 44,0 M-46,-37 q22,-2 40,0 M10,-36 q18,2 36,0 M22,-59 l3,6 l-2,7" fill="none" stroke="${w.shade}" stroke-width="0.7" stroke-linecap="round"/><ellipse cx="-12" cy="-36.4" rx="2.6" ry="1.5" fill="${w.shade}"/>`;
  g += `<circle cx="-55" cy="-52.4" r="0.9" fill="${w.ink}"/><circle cx="55" cy="-52.4" r="0.9" fill="${w.ink}"/><circle cx="-55" cy="-36.4" r="0.9" fill="${w.ink}"/><circle cx="55" cy="-36.4" r="0.9" fill="${w.ink}"/>`;
  // weather: checks running in from the board ends, finer grain, a second
  // knot, rust under the nails, grain down the legs, lichen, a fallen leaf
  g += `<path d="M-57,-52 l9,0.6 M-57,-36 l7,-0.4 M57,-55 l-8,0.4 M57,-38 l-10,0.6 M-30,-48.6 q14,-1.6 30,0 M-14,-56.4 q12,1 26,0 M-22,-32.6 q16,-1 30,0.4 M30,-40 q10,1 20,0" fill="none" stroke="${w.shade}" stroke-width="0.6" stroke-linecap="round"/><ellipse cx="34" cy="-52.8" rx="2" ry="1.2" fill="${w.shade}"/>` +
    `<path d="M-55,-51.2 v3.4 M55,-51.2 v3 M-55,-35.2 v3.2 M55,-35.2 v3.6" fill="none" stroke="${w.ink}" stroke-width="0.9" stroke-linecap="round" opacity="0.3"/>` +
    `<path d="M-56.6,-3 q-0.8,-12 0.2,-25 M52.8,-3 q0.8,-12 -0.2,-25" fill="none" stroke="${w.shade}" stroke-width="0.6" stroke-linecap="round"/>` +
    `<path d="M36,-58.4 q3,-2.2 6,-0.4 q3,-1.4 5,0.6 q-2,2.6 -5.4,1.6 q-3.4,1.4 -5.6,-1.8 Z" fill="${lichen}" opacity="0.85"/><path d="M-59,-23 q2.8,-1 3.6,1.4 q-0.4,2.8 -3.6,2.2 Z" fill="${lichen}" opacity="0.8"/>` + pdLeaf(-27, -59.9, 0.7, -8);
  // moss and grass at the feet: it has stood here a long time
  g += `<path d="M-63,0 q3,-7 7,-1 q3,-6 7,0 Z M47,0 q4,-7 8,-1 q3,-5 7,1 Z" fill="${bcArt.mix(PD_GRASS, PD_B.foliage, 0.5)}"/>`;
  return `<g transform="translate(${x},${y}) scale(${s})">${g}</g>`;
}
// THE ROD: butt on the ground at (x0,y0), tip at (x1,y1). Cork grip, brass
// reel, three guides, the line hanging from the tip with a float on it.
// o.glow: the faint light of the ending. p is needed for the glow's gradient.
function pdRod(x0, y0, x1, y1, o) {
  o = o || {};
  const dx = x1 - x0, dy = y1 - y0, len = Math.sqrt(dx * dx + dy * dy), ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
  const at = (t, off) => [pdN(x0 + dx * t + nx * (off || 0)), pdN(y0 + dy * t + ny * (off || 0))];
  const cane = bcArt.tone(bcArt.shade(PD_B.drift, 0.42)), cork = bcArt.tone(PD_B.sandWet), br = bcArt.tone(bcArt.mix(PD_B.grit, PD_B.gold, 0.4));
  const poly = (t0, t1, w0, w1) => 'M' + [at(t0, w0), at(t1, w1), at(t1, -w1), at(t0, -w0)].map((q) => q.join(',')).join(' L') + ' Z';
  let s = '';
  if (o.glow) {
    s += `<defs><radialGradient id="${o.p}-rod"><stop offset="0" stop-color="${PD_B.glow}" stop-opacity="0.7"/><stop offset="1" stop-color="${PD_B.glow}" stop-opacity="0"/></radialGradient></defs>`;
    s += `<path d="M${at(0.04).join(',')} L${at(1).join(',')}" stroke="${PD_B.flame}" stroke-width="9" stroke-linecap="round" opacity="0.2">${pdEase('opacity', '0.1;0.3;0.1', 3.4)}</path>`;
    s += `<circle cx="${at(1)[0]}" cy="${at(1)[1]}" r="15" fill="url(#${o.p}-rod)">${pdEase('opacity', '0.45;1;0.45', 3.4, 0.4)}</circle><circle cx="${at(0.17)[0]}" cy="${at(0.17)[1]}" r="13" fill="url(#${o.p}-rod)">${pdEase('opacity', '0.4;0.9;0.4', 4.1)}</circle>`;
  }
  s += pdBody(poly(0.2, 1, 1.5, 0.45), cane, null, null, 0.9) + pdBody(poly(0, 0.2, 2.3, 2), cork, null, null, 1);
  s += `<path d="M${at(0.03, 2.2).join(',')} L${at(0.03, -2.2).join(',')} M${at(0.19, 2).join(',')} L${at(0.19, -2).join(',')}" stroke="${cork.ink}" stroke-width="1.3"/>`;
  if (o.glow) s += `<path d="M${at(0.22).join(',')} L${at(0.99).join(',')}" stroke="${PD_B.glow}" stroke-width="1" stroke-linecap="round" opacity="0.7">${pdEase('opacity', '0.35;0.9;0.35', 3.4)}</path>`;
  // reel, on the side away from the bench
  const rc = at(0.15, -5.2);
  s += `<circle cx="${rc[0]}" cy="${rc[1]}" r="4.6" fill="${br.base}" stroke="${br.ink}" stroke-width="1"/><circle cx="${rc[0]}" cy="${rc[1]}" r="2" fill="${br.shade}"/><path d="M${pdN(rc[0] - 3)},${pdN(rc[1] - 2.4)} a3.8,3.8 0 0 1 4,-1.2" fill="none" stroke="${br.hi}" stroke-width="0.9" stroke-linecap="round"/>`;
  [0.42, 0.66, 0.86].forEach((t) => { const g = at(t, -2.2); s += `<circle cx="${g[0]}" cy="${g[1]}" r="1.3" fill="none" stroke="${br.ink}" stroke-width="0.8"/>`; });
  // line: along the rod from the reel, then hanging from the tip, swinging
  const tip = at(1), drop = o.drop || 44;
  s += `<path d="M${rc.join(',')} L${at(0.42, -2.2).join(',')} L${at(0.66, -2.2).join(',')} L${at(0.86, -2.2).join(',')} L${tip.join(',')}" fill="none" stroke="${PD_B.foam}" stroke-width="0.5" opacity="0.8"/>`;
  s += `<g transform="translate(${tip[0]},${tip[1]})"><g>${pdMove('rotate', '-4 0 0;5 0 0;-4 0 0', 4.4)}<path d="M0,0 L0,${drop}" stroke="${PD_B.foam}" stroke-width="0.6" opacity="0.85"/>` +
    `<path d="M-2.2,${drop} Q-2.6,${drop + 4} 0,${drop + 6.4} Q2.6,${drop + 4} 2.2,${drop} Z" fill="${PD_B.accent}" stroke="${bcArt.ink(PD_B.accent)}" stroke-width="0.6"/><path d="M-2.2,${drop} Q0,${drop - 2.6} 2.2,${drop} Z" fill="${PD_B.canvas}" stroke="${bcArt.ink(PD_B.accent)}" stroke-width="0.6"/></g></g>`;
  return s;
}

// Scene 0: the trail through the reeds opens onto the pond.
const PD_TRAIL0 = [[304, 238, 12], [262, 240, 15], [214, 246, 20], [176, 254, 27], [150, 268, 36]];
STORY_SCENES['pond_0'] = PD_OPEN + pdPond('pd0', {
  // a fish rises in front of the frog; a leaf rides the surface; light comes and goes
  under: pdRing(160, 178, 15, 7.4, 1.6) + `<g>${pdMove('translate', '0,0;9,1.4;0,0', 8.8)}${pdLeaf(246, 141, 0.8, -10, { float: true })}</g>` +
    pdGlint(178, 160, 5, 4.3, 0) + pdGlint(268, 168, 6, 5.6, 1.7) + pdGlint(416, 168, 5, 6.4, 3.1)
}) + pdBank(5, 60) +
  `<path d="${pdRibbon(PD_TRAIL0.map((q) => [q[0], q[1], q[2] * 1.2 + 1]))}" fill="${bcArt.mix(PD_B.sandShadow, PD_B.foliage, 0.4)}" opacity="0.8"/><path d="${pdRibbon(PD_TRAIL0)}" fill="${PD_B.sandWet}"/><path d="${pdRibbon(PD_TRAIL0.map((q) => [q[0] - 2, q[1], q[2] * 0.5]))}" fill="${PD_B.sand}" opacity="0.6"/>` +
  // the trail is trodden: stones kicked to its edge, grass coming back in
  pdStone(238, 240.4, 2.4, 51) + pdStone(291, 236.2, 2, 53) + pdStone(198, 244.6, 3, 55) +
  `<path d="M222,243.6 l-1,-5 M226,244 l0.6,-6 M268,239.6 l-0.6,-4.6 M272,239.8 l1,-5.4 M302,237 l0.4,-4 M246,256 l-0.8,-5 M250,256.4 l1,-5.6" fill="none" stroke="${bcArt.mix(PD_GRASS, PD_B.foliage, 0.5)}" stroke-width="1.1" stroke-linecap="round"/>` +
  pdDragonfly(170, 142, 1.5, PD_B.deviceReversal, '0,0;40,-6;86,4;50,12;0,0', 8.6) + pdDragonfly(330, 164, 1.8, PD_B.deviceHomophone, '0,0;-36,-10;-70,2;-30,9;0,0', 10.3, 1.4) + pdDragonfly(250, 128, 1, PD_B.accent, '0,0;24,4;50,-3;22,-7;0,0', 7.1, 0.6) +
  pdBench(352, 232, 1.05) + pdRod(424, 233, 392, 112, { drop: 40 }) +
  bcArt.prop('rock', { x: 270, y: 224, size: 18, seed: 6, biome: 'beach' }) +
  pdFrog(177, 204, 1, true) + pdButterfly(232, 216, 0.9, PD_B.flame, '0,0;8,-7;18,-2;9,5;0,0', 7.7, 0.8) +
  // the reeds the trail came through, tall and close on both sides
  pdReeds(-10, 96, 262, 15, 196, 21, { dark: true, w: 4.6, dur: 6.3 }) + pdReeds(-6, 130, 264, 13, 120, 23, { w: 4, dur: 5.1, begin: 1.2 }) +
  pdReeds(448, 512, 262, 9, 176, 27, { dark: true, w: 4.6, dur: 5.8, begin: 0.7 }) + pdReeds(424, 506, 264, 9, 96, 29, { w: 3.8, dur: 4.9, begin: 2 }) +
  '</svg>';

// ----------------------------------------------------------------------------
// THE ARMREST, close. The near post and the board that runs from it toward
// the water. Far view: the carving is there but worn too smooth to read from
// here. o.near: straight over the board, and the words can be read.
// ----------------------------------------------------------------------------
function pdArmrest(p, o) {
  o = o || {};
  const w = bcArt.tone(PD_BENCH), dk = bcArt.tone(bcArt.shade(PD_BENCH, 0.2)), lichen = bcArt.mix(PD_GRASS, PD_B.headland, 0.5);
  let s = `<defs><linearGradient id="${p}-arm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${w.base}"/><stop offset="1" stop-color="${w.hi}"/></linearGradient></defs>`;
  if (!o.near) {
    // the back boards run off to the left; the seat is below and beyond
    s += `<path d="M-10,150 L246,128 L250,164 L-10,196 Z" fill="${dk.base}" stroke="${dk.ink}" stroke-width="1.6" stroke-linejoin="round"/><path d="M-10,150 L246,128 L246.4,132 L-10,155 Z" fill="${dk.hi}"/>` +
      `<path d="M-10,206 L250,172 L254,204 L-10,246 Z" fill="${dk.base}" stroke="${dk.ink}" stroke-width="1.6" stroke-linejoin="round"/><path d="M-10,206 L250,172 L250.4,176 L-10,211 Z" fill="${dk.hi}"/>` +
      `<path d="M20,170 q60,-9 120,-12 M40,226 q70,-13 150,-20" fill="none" stroke="${dk.shade}" stroke-width="1.1" stroke-linecap="round"/>`;
    // the boards' weather: finer grain, a knot, a split, two nails at the
    // board's end, lichen along its top edge
    s += `<path d="M-10,164 q80,-10 160,-15 M70,181 q70,-9 160,-20 M-10,224 q90,-13 180,-24 M96,222 q60,-10 110,-17 M30,238 q60,-10 110,-17" fill="none" stroke="${dk.shade}" stroke-width="0.8" stroke-linecap="round" opacity="0.7"/>` +
      `<ellipse cx="158" cy="152" rx="5" ry="2.4" fill="${dk.shade}" transform="rotate(-5 158 152)"/><ellipse cx="158" cy="152" rx="2" ry="0.9" fill="${dk.ink}" opacity="0.7" transform="rotate(-5 158 152)"/>` +
      `<path d="M104,141 l7,13 l-4,15" fill="none" stroke="${dk.ink}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" opacity="0.6"/>` +
      `<circle cx="236" cy="138" r="1.8" fill="${dk.ink}"/><circle cx="235.6" cy="137.6" r="0.6" fill="${dk.hi}"/><circle cx="238" cy="156" r="1.8" fill="${dk.ink}"/><circle cx="237.6" cy="155.6" r="0.6" fill="${dk.hi}"/>` +
      `<path d="M178,138.4 q6,-3 13,-1 q6,-2.4 11,0.4 q-3,5 -11,3.6 q-7,3 -13,-3 Z" fill="${lichen}" opacity="0.85"/><path d="M40,214 q5,-3 10,-1 q0,4 -5,4.4 q-4,0.4 -5,-3.4 Z" fill="${lichen}" opacity="0.8"/>`;
    // far post, small, at the water end of the armrest
    s += pdBody('M330,96 L352,96 L352,150 L330,150 Z', { base: w.shade, ink: w.ink }, null, null, 1.4);
    // the armrest board, running away from us
    s += `<path d="M196,206 L412,206 L412,218 L196,218 Z" fill="${w.shade}" stroke="${w.ink}" stroke-width="1.6" stroke-linejoin="round"/>`;
    s += `<path d="M196,206 L412,206 L362,90 L316,90 Z" fill="url(#${p}-arm)" stroke="${w.ink}" stroke-width="1.6" stroke-linejoin="round"/>`;
    // grain running with the board
    s += `<path d="M232,204 L324,94 M286,204 L336,94 M340,204 L348,94 M384,204 L358,96" fill="none" stroke="${w.shade}" stroke-width="0.9" opacity="0.7"/>`;
    s += `<path d="M214,204 L318,96 M258,204 L330,94 M312,204 L342,94 M362,204 L353,95 M398,204 L360,100" fill="none" stroke="${w.shade}" stroke-width="0.6" opacity="0.5"/>`;
    // the same board the next beat reads: its knot, the two nails at the
    // post end, checks in the near edge
    s += `<ellipse cx="353" cy="189" rx="6" ry="2.6" fill="${w.shade}"/><ellipse cx="353" cy="189" rx="2.4" ry="1" fill="${w.ink}" opacity="0.7"/>` +
      `<ellipse cx="224" cy="200" rx="2.6" ry="1.5" fill="${w.ink}"/><ellipse cx="223.4" cy="199.6" rx="0.9" ry="0.5" fill="${w.hi}"/><ellipse cx="386" cy="200" rx="2.6" ry="1.5" fill="${w.ink}"/><ellipse cx="385.4" cy="199.6" rx="0.9" ry="0.5" fill="${w.hi}"/>` +
      `<path d="M262,206 l5,-13 M334,206 l1,-9 M374,206 l-3,-11" fill="none" stroke="${w.ink}" stroke-width="0.8" stroke-linecap="round" opacity="0.55"/><path d="M200,212 h36 M262,214 h50 M340,211 h44" fill="none" stroke="${w.ink}" stroke-width="0.7" opacity="0.3"/>`;
    // the carving: three lines of cut marks, their edges gone soft
    const r = pdRng(31);
    let cut = '';
    [[168, 30, 15], [142, 24, 12], [120, 19, 10]].forEach((row, ri) => {
      const y = row[0], half = (y - 90) / 116 * 108 * 0.74, cx = 339 - (y - 90) / 116 * 35;
      let x = cx - half;
      while (x < cx + half - row[2] * 0.4) { const ww = row[2] * (0.5 + r() * 0.8), hgt = row[1] * 0.28 * (0.6 + r() * 0.6); cut += `M${pdN(x)},${pdN(y)} q${pdN(ww * 0.25)},${pdN(-hgt)} ${pdN(ww * 0.5)},0 t${pdN(ww * 0.5)},0 `; x += ww + (r() < 0.25 ? row[2] * 0.7 : row[2] * 0.14); }
    });
    s += `<path d="${cut}" fill="none" stroke="${w.hi}" stroke-width="2" stroke-linecap="round" transform="translate(0.7,1.2)" opacity="0.8"/><path d="${cut}" fill="none" stroke="${w.ink}" stroke-width="1.5" stroke-linecap="round" opacity="0.75"/>`;
    // worn smooth: a long shine where a hundred hands have rested
    s += `<path d="M236,196 Q300,150 330,100 Q318,152 262,198 Z" fill="${PD_B.sun}" opacity="0.2">${pdEase('opacity', '0.12;0.28;0.12', 5.2)}</path>`;
    // lichen at two corners, a leaf that has come down on it, a ladybird
    s += `<path d="M306,104 q3,-3 7,-1 q1,3.4 -3,4 q-3,0.4 -4,-3 Z" fill="${lichen}" opacity="0.8"/><path d="M388,178 q4,-4 9,-1 q1.4,4 -3.6,5 q-4,0.6 -5.4,-4 Z" fill="${lichen}" opacity="0.8"/>` +
      pdLeaf(248, 188, 0.9, -24) + pdLadybird(366, 131, 0.5, 70, 4.7, 0.5);
    // near post, cap toward us
    s += pdShadow(304, 258, 80, 7, 0.24);
    s += pdBody('M250,214 L358,214 L358,270 L250,270 Z', w, 'M326,214 L358,214 L358,270 L326,270 Z', 'M250,214 L256,214 L256,270 L250,270 Z', 1.6);
    s += `<path d="M266,224 q-3,20 2,44 M290,222 q4,22 -1,46 M312,224 q-3,18 1,44" fill="none" stroke="${w.shade}" stroke-width="0.9"/>`;
    // the dark under the board's overhang, a knot, two checks, lichen low down
    s += `<path d="M250,214 L358,214 L358,219.6 L250,219.6 Z" fill="${w.ink}" opacity="0.22"/><ellipse cx="300" cy="245" rx="4.4" ry="6" fill="${w.shade}"/><ellipse cx="300" cy="245" rx="1.8" ry="2.6" fill="${w.ink}" opacity="0.6"/>` +
      `<path d="M277,236 q2,10 -1,22 M340,228 q-2,14 1,30" fill="none" stroke="${w.ink}" stroke-width="0.7" stroke-linecap="round" opacity="0.4"/><path d="M250,247 q5,-3 6.4,3 q-1,6 -6.4,5 Z" fill="${lichen}" opacity="0.8"/>`;
    return s;
  }
  // straight over the armrest: the board lies across the frame
  s += `<path d="M-10,60 L510,52 L510,204 L-10,212 Z" fill="#0a0806" opacity="0.26" transform="translate(4,8)"/>`;
  s += `<path d="M-10,196 L510,188 L510,206 L-10,214 Z" fill="${w.shade}" stroke="${w.ink}" stroke-width="1.6"/>`;
  s += `<path d="M-10,58 L510,50 L510,188 L-10,196 Z" fill="url(#${p}-arm)" stroke="${w.ink}" stroke-width="1.6"/>`;
  s += `<path d="M-10,74 Q120,66 250,70 Q380,74 510,64 M-10,104 Q140,96 280,102 Q400,106 510,96 M-10,160 Q130,150 260,156 Q390,162 510,150 M-10,182 Q200,172 510,174" fill="none" stroke="${w.shade}" stroke-width="1" opacity="0.7"/>`;
  s += `<ellipse cx="78" cy="88" rx="12" ry="6" fill="${w.shade}"/><ellipse cx="78" cy="88" rx="5" ry="2.4" fill="${w.ink}" opacity="0.7"/><path d="M430,56 q6,18 -2,36 q-5,10 2,20" fill="none" stroke="${w.ink}" stroke-width="1.1" opacity="0.6"/>`;
  // finer grain between, checks running in from both ends, a second knot,
  // the front edge rubbed pale, grain on the face below it
  s += `<path d="M-10,66 Q160,59 320,62 Q420,64 510,57 M-10,90 Q150,83 300,88 Q410,91 510,82 M-10,170 Q160,161 300,166 Q420,170 510,161 M-10,190 Q260,180 510,181" fill="none" stroke="${w.shade}" stroke-width="0.6" opacity="0.5"/>` +
    `<path d="M-10,124 q24,-2 44,0.8 M-10,150 q16,1 28,0 M510,86 q-22,2 -38,0 M510,142 q-18,-1 -32,1.2 M510,166 q-10,0 -18,1" fill="none" stroke="${w.ink}" stroke-width="0.9" stroke-linecap="round" opacity="0.5"/>` +
    `<ellipse cx="396" cy="174" rx="8" ry="3.6" fill="${w.shade}"/><ellipse cx="396" cy="174" rx="3" ry="1.3" fill="${w.ink}" opacity="0.7"/>` +
    `<path d="M-10,194.6 L510,186.6" stroke="${w.hi}" stroke-width="1.4" opacity="0.6"/><path d="M20,206.6 h60 M150,203.6 h90 M300,201.4 h70 M420,199.6 h60 M90,210.4 h40 M260,207.6 h50" fill="none" stroke="${w.ink}" stroke-width="0.7" opacity="0.3"/>`;
  // worn smooth: the shine lies across the middle of the board
  s += `<path d="M40,112 Q250,88 470,104 Q250,112 40,134 Z" fill="${PD_B.sun}" opacity="0.14">${pdEase('opacity', '0.08;0.18;0.08', 5.6)}</path>`;
  // THE CLUE, cut into the wood. Frozen text. Carved, so Georgia: a lit lower
  // lip under each letter, then the dark of the cut itself.
  const txt = `x="250" y="136" font-family="Georgia,serif" font-size="27" letter-spacing="0" text-anchor="middle"`;
  s += `<g transform="rotate(-0.9 250 128)"><text ${txt} fill="${bcArt.light(PD_BENCH, 0.5)}" transform="translate(0.9,1.5)" opacity="0.9">${PD_CLUE}</text><text ${txt} fill="${bcArt.shade(PD_BENCH, 0.72)}">${PD_CLUE}</text></g>`;
  // nail heads at the post end, and lichen: it is an old bench
  s += `<circle cx="22" cy="76" r="3" fill="${w.ink}"/><circle cx="21.4" cy="75.4" r="1" fill="${w.hi}"/><circle cx="22" cy="176" r="3" fill="${w.ink}"/><circle cx="21.4" cy="175.4" r="1" fill="${w.hi}"/>`;
  // rust run down from each nail; a fallen leaf and a ladybird, both well clear of the words
  s += `<path d="M22,79.6 q1.2,7 -0.4,13 M22,179.6 q1,5 -0.4,9" fill="none" stroke="${w.ink}" stroke-width="2.2" stroke-linecap="round" opacity="0.24"/>` + pdLeaf(84, 173, 2.2, -16) + pdLadybird(340, 76, 1.5, 200, 5.3, 0.4);
  s += `<path d="M452,170 q8,-8 16,-2 q8,-6 14,2 q-4,10 -14,8 q-10,4 -16,-8 Z" fill="${bcArt.mix(PD_GRASS, PD_B.headland, 0.5)}" opacity="0.8"/><path d="M130,62 q6,6 14,2 q4,6 12,0 q-6,-6 -26,-2 Z" fill="${bcArt.mix(PD_GRASS, PD_B.headland, 0.5)}" opacity="0.7"/>`;
  return s;
}

// Scene 1: the bench, close. A message in the armrest, worn smooth.
STORY_SCENES['pond_1'] = PD_OPEN +
  `<g transform="translate(250,150) scale(1.9) translate(-300,-162)">${bcArt.layer('mid', pdPond('pd1', { under: pdRing(240, 136, 9, 7.9, 0.8) + pdGlint(212, 128, 4, 5.1, 0) }) + pdDragonfly(226, 124, 0.9, PD_B.deviceReversal, '0,0;14,-3;30,2;16,6;0,0', 9.2, 0.7), 'beach')}</g>` +
  `<rect width="500" height="260" fill="${PD_B.haze}" opacity="0.14"/>` +
  pdArmrest('pd1a', {}) +
  // sun through the willow, lying on the back boards
  pdDapple(112, 170, 46, 9, -6, 6.3, 0) + pdDapple(70, 223, 46, 7, -8, 7.4, 2.2) +
  // the rod, leaning in from the right against the post
  `<g transform="translate(380,270) scale(2.4)">${pdRod(0, 0, 34, -118, { drop: 30 })}</g>` +
  pdReeds(440, 520, 264, 8, 190, 41, { dark: true, w: 5.4, dur: 6.2 }) +
  '</svg>';

// Scene 2 (puzzle): the carving, read. Text is frozen.
STORY_SCENES['pond_2'] = PD_OPEN +
  `<g transform="translate(250,40) scale(2.6) translate(-250,-150)">${bcArt.layer('bg', pdPond('pd2', { under: pdRing(296, 146, 8, 8.3, 0.5) + pdGlint(228, 150, 4, 5.3, 0) + pdGlint(318, 141, 3.4, 6.6, 2.4) }), 'beach')}</g>` +
  `<rect width="500" height="260" fill="${PD_B.haze}" opacity="0.2"/>` +
  // the seat's boards, below the armrest and further from the eye
  `<path d="M-10,214 L510,206 L510,270 L-10,270 Z" fill="${bcArt.shade(PD_BENCH, 0.3)}"/><path d="M-10,240 L510,234" stroke="${bcArt.shade(PD_BENCH, 0.66)}" stroke-width="2.4"/><path d="M-10,243 L510,237" stroke="${PD_BENCH}" stroke-width="1" opacity="0.5"/>` +
  `<path d="M30,226 q90,-6 180,-2 M300,224 q80,-4 170,-4 M60,254 q110,-6 200,-3 M330,250 q70,-4 150,-3" fill="none" stroke="${bcArt.shade(PD_BENCH, 0.5)}" stroke-width="1" opacity="0.7"/>` +
  // the seat is old too: nail heads, a knot, a leaf that has come down on it
  `<circle cx="40" cy="226" r="2.4" fill="${bcArt.shade(PD_BENCH, 0.66)}"/><circle cx="40" cy="253" r="2.4" fill="${bcArt.shade(PD_BENCH, 0.66)}"/><ellipse cx="236" cy="257" rx="8" ry="2.6" fill="${bcArt.shade(PD_BENCH, 0.5)}"/><path d="M510,222 q-30,1 -50,-0.6 M-10,232 q20,0.6 36,-0.4" fill="none" stroke="${bcArt.shade(PD_BENCH, 0.66)}" stroke-width="1" stroke-linecap="round" opacity="0.6"/>` + pdLeaf(432, 249, 1.9, 22, { dark: true }) +
  pdArmrest('pd2a', { near: true }) +
  // sun through the willow, at two corners of the board and never on the words
  pdDapple(440, 74, 60, 13, -2, 6.3, 0) + pdDapple(110, 182, 80, 9, -1, 7.4, 2) +
  '</svg>';

// ----------------------------------------------------------------------------
// THE FISH. Origin at the middle of the body, nose toward +x, about 66 long.
// ----------------------------------------------------------------------------
function pdFish() {
  const sv = bcArt.tone(bcArt.light(PD_B.headland, 0.3)), back = bcArt.mix(PD_B.headland, PD_B.seaDeep, 0.55), fin = bcArt.tone(bcArt.mix(PD_B.headland, PD_B.sea, 0.4));
  const bodyD = 'M-26,0 Q-12,-14 12,-10 Q27,-7 33,0 Q27,7 12,9 Q-12,12 -26,0 Z';
  return pdBody('M-22,0 L-40,-13 Q-35,0 -41,12 Z', fin, 'M-22,0 L-41,12 Q-36,4 -36,0 Z', null, 1.3) +
    `<path d="M-37,-9 L-27,-2 M-38,8 L-27,2 M-36,-1 L-28,0" stroke="${fin.ink}" stroke-width="0.6" opacity="0.6"/>` +
    pdBody('M-8,-11 Q2,-22 12,-10 Z', fin, null, null, 1.2) + pdBody('M0,9 Q4,17 12,9 Z', fin, null, null, 1.1) +
    `<path d="${bodyD}" fill="${sv.base}"/><path d="M-26,0 Q-12,-14 12,-10 Q27,-7 33,0 Q20,-4 6,-4 Q-10,-4 -26,0 Z" fill="${back}"/><path d="M-20,2 Q-6,9 12,7 Q22,5 29,2 Q20,9 12,9 Q-8,11 -20,2 Z" fill="${PD_B.canvas}" opacity="0.9"/>` +
    `<path d="M-14,-2 q3,3 0,6 M-7,-3 q3,4 0,8 M0,-3 q3,4 0,8 M7,-3 q3,4 0,8 M14,-2.4 q2.6,3.4 0,6.8" fill="none" stroke="${sv.shade}" stroke-width="0.7" opacity="0.8"/>` +
    `<path d="${bodyD}" fill="none" stroke="${sv.ink}" stroke-width="1.4" stroke-linejoin="round"/>` +
    `<path d="M20,-7 Q17,0 20,7" fill="none" stroke="${sv.ink}" stroke-width="0.9"/><path d="M8,2 Q3,6 9,8 Z" fill="${fin.base}" stroke="${fin.ink}" stroke-width="0.8"/>` +
    `<circle cx="26" cy="-2" r="2.3" fill="${PD_B.canvas}" stroke="${sv.ink}" stroke-width="0.8"/><circle cx="26.5" cy="-2" r="1.1" fill="${PD_B.printInk}"/>`;
}
// A ring on the water, born at its centre, widening and gone on one clock.
function pdRing(x, y, rx, dur, begin, col) {
  return `<ellipse cx="${x}" cy="${y}" rx="2" ry="0.6" fill="none" stroke="${col || PD_B.foam}" stroke-width="1.4" opacity="0">${pdEase('rx', `2;${pdN(rx * 0.6)};${rx}`, dur, begin)}${pdEase('ry', `0.6;${pdN(rx * 0.17)};${pdN(rx * 0.28)}`, dur, begin)}${pdEase('opacity', '0;0.85;0', dur, begin)}</ellipse>`;
}

// Scene 3: the pond answers. A silver fish at the top of its leap, the sun on
// its flank, the rings spreading under it; the rod by the bench begins to glow.
STORY_SCENES['pond_3'] = PD_OPEN +
  `<g transform="translate(250,150) scale(1.42) translate(-262,-156)">${pdPond('pd3', {})}` +
  pdBank(9, 50) + pdBench(352, 232, 1.05) + pdRod(424, 233, 392, 112, { drop: 40, glow: true, p: 'pd3' }) +
  // the same bank the trail opened onto: its rock, its frog. Nothing new moves here.
  bcArt.prop('rock', { x: 270, y: 224, size: 18, seed: 6, biome: 'beach' }) + pdFrog(177, 204, 1, false) + '</g>' +
  // a shaft of sun from the upper left, laid across the water
  `<defs><linearGradient id="pd3-ray" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${PD_B.sun}" stop-opacity="0.5"/><stop offset="1" stop-color="${PD_B.sun}" stop-opacity="0"/></linearGradient>` +
  `<radialGradient id="pd3-glint"><stop offset="0" stop-color="${PD_B.sun}" stop-opacity="0.95"/><stop offset="1" stop-color="${PD_B.sun}" stop-opacity="0"/></radialGradient></defs>` +
  `<path d="M0,0 L120,0 L330,170 L170,190 Z" fill="url(#pd3-ray)" opacity="0.34">${pdEase('opacity', '0.24;0.42;0.24', 6.2)}</path>` +
  // where it broke the surface: rings, a crown of water, falling drops
  pdRing(214, 150, 46, 3.6, 0) + pdRing(214, 150, 50, 3.9, 1.2) + pdRing(214, 150, 42, 4.3, 2.4) + pdRing(214, 150, 22, 2.7, 0.5, PD_B.swell) +
  `<path d="M200,150 Q198,136 204,128 Q205,140 210,146 Q211,128 216,120 Q219,136 220,146 Q225,134 230,130 Q230,142 228,150 Q214,154 200,150 Z" fill="${PD_B.foam}" opacity="0.85"/><path d="M204,150 Q208,140 212,148 Q217,138 221,148 Q224,144 226,150 Z" fill="${PD_B.swell}"/>` +
  [[204, 122, 2.2, 2.1, 0, -6, 20], [226, 112, 1.8, 2.6, 0.4, 8, 30], [240, 126, 1.5, 1.9, 0.9, 10, 18], [192, 132, 1.4, 2.4, 1.3, -10, 14], [250, 104, 1.3, 2.9, 0.2, 6, 34]].map((d) => `<circle cx="${d[0]}" cy="${d[1]}" r="${d[2]}" fill="${PD_B.foam}" opacity="0">${pdMove('translate', `0,0;${pdN(d[5] * 0.5)},-7;${d[5]},${d[6]}`, d[3], d[4])}${pdEase('opacity', '0;0.95;0', d[3], d[4])}</circle>`).join('') +
  // the fish: hung at the top of the arc, turning over slowly
  `<g transform="translate(268,84)"><g>${pdMove('translate', '0,0;3,-6;0,0', 3.8)}<g>${pdMove('rotate', '-30 0 0;-22 0 0;-30 0 0', 3.8)}<g transform="scale(1.5)">${pdFish()}</g></g></g></g>` +
  // the sun catches it
  `<g transform="translate(276,70)"><g>${pdMove('translate', '0,0;3,-6;0,0', 3.8)}<circle r="20" fill="url(#pd3-glint)">${pdEase('opacity', '0.35;1;0.35', 2.3)}</circle>` +
  `<path d="M0,-17 L2.4,-2.4 L17,0 L2.4,2.4 L0,17 L-2.4,2.4 L-17,0 L-2.4,-2.4 Z" fill="${PD_B.sun}" opacity="0.9">${pdEase('opacity', '0.3;1;0.3', 2.3)}</path></g></g>` +
  // water streaming off the tail
  [[226, 108, 1.6, 0, 1.7], [218, 118, 1.3, 0.5, 1.9], [234, 100, 1.1, 0.9, 2.2]].map((d) => `<circle cx="${d[0]}" cy="${d[1]}" r="${d[2]}" fill="${PD_B.foam}" opacity="0">${pdMove('translate', '0,0;-3,12;-5,30', d[4], d[3])}${pdEase('opacity', '0;0.9;0', d[4], d[3])}</circle>`).join('') +
  pdReeds(-10, 70, 264, 9, 150, 51, { dark: true, w: 5, dur: 6.1 }) +
  '</svg>';

// Scene 4: the pond is open. Pads close under the eye, the float sitting
// still, and under them something large drifting past as if by accident.
STORY_SCENES['pond_4'] = PD_OPEN +
  `<g transform="translate(250,150) scale(2.6) translate(-250,-146)">` + pdPond('pd4', {
    // authored in frame units, then set back into the pond's own space, so the
    // big one lies under the pond's pads and not over them
    under: `<g transform="translate(250,146) scale(${pdN(1 / 2.6)}) translate(-250,-150)">` +
      `<defs><linearGradient id="pd4-deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PD_B.seaDeep}" stop-opacity="0"/><stop offset="1" stop-color="${PD_B.seaDeep}" stop-opacity="0.5"/></linearGradient></defs>` +
      `<rect x="-200" y="120" width="900" height="200" fill="url(#pd4-deep)"/>` +
      // the bed, dimly: stones down there, and bands of light the surface throws on them
      [[118, 248, 36, 9], [424, 252, 42, 10], [252, 258, 30, 7], [30, 196, 26, 6], [476, 176, 24, 5]].map((q) => `<ellipse cx="${q[0]}" cy="${q[1]}" rx="${q[2]}" ry="${q[3]}" fill="${PD_B.seaDeep}" opacity="0.2"/>`).join('') +
      `<path d="M20,150 q40,-5 80,0 t80,0 M300,140 q36,-4 72,0 t72,0 M120,226 q44,-5 88,0 t88,0 M340,206 q30,-4 60,0 t60,0" fill="none" stroke="${PD_B.swell}" stroke-width="2" stroke-linecap="round" opacity="0.2"/>` +
      // the big one, under the surface: a shape and no more
      `<g transform="translate(236,184)"><g>${pdMove('translate', '-34,4;30,-2;-34,4', 13)}` +
      `<ellipse cx="6" cy="6" rx="112" ry="22" fill="${PD_B.seaDeep}" opacity="0.3"/>` +
      `<g>${pdMove('rotate', '-7 -70 0;7 -70 0;-7 -70 0', 4.6)}<path d="M-64,0 Q-96,-14 -138,-30 Q-122,0 -138,30 Q-96,14 -64,0 Z" fill="${bcArt.shade(PD_B.seaDeep, 0.45)}" opacity="0.72"/></g>` +
      `<path d="M-78,0 Q-40,-30 30,-26 Q84,-22 108,0 Q84,20 30,24 Q-40,28 -78,0 Z" fill="${bcArt.shade(PD_B.seaDeep, 0.45)}" opacity="0.72"/>` +
      `<path d="M-10,-27 Q16,-46 44,-24 Z M10,25 Q24,40 44,22 Z" fill="${bcArt.shade(PD_B.seaDeep, 0.45)}" opacity="0.62"/>` +
      `<path d="M-50,-8 Q0,-22 70,-12" fill="none" stroke="${PD_B.sea}" stroke-width="3" stroke-linecap="round" opacity="0.4"/>` +
      // one eye, turned up at the float and then very carefully away
      `<circle cx="84" cy="-6" r="4.4" fill="${PD_B.swell}" opacity="0.75"/><circle cx="85" cy="-6" r="2.2" fill="${PD_B.printInk}" opacity="0.8">${pdEase('cx', '85;86.6;85;83.4;85', 6.5)}</circle>` +
      '</g></g>' +
      // slow bubbles it lets go
      [[300, 176, 2, 5.2, 0], [286, 186, 1.5, 6.1, 2.2], [312, 190, 1.2, 4.7, 3.6]].map((b) => `<circle cx="${b[0]}" cy="${b[1]}" r="${b[2]}" fill="none" stroke="${PD_B.foam}" stroke-width="0.8" opacity="0">${pdMove('translate', '0,0;3,-14;-1,-30', b[3], b[4])}${pdEase('opacity', '0;0.8;0', b[3], b[4])}</circle>`).join('') +
      '</g>'
  }) + '</g>' +
  // lily pads over it, large in the foreground and rocking a little
  [[96, 170, 3.2, { rot: 30, dew: [[-4, 1.2], [3, -1.6]] }, 5.3], [186, 214, 4.4, { rot: 200, flower: 1, dew: [[6.6, 1]] }, 6.4], [330, 232, 5, { rot: 120, dew: [[-5, -1], [2, 1.8], [5, -1.2]] }, 5.8], [404, 176, 3.4, { rot: 300, flower: 2, dew: [[-6.4, 0.8]] }, 7.1], [250, 148, 2.4, { rot: 80, dew: [[-3, -1]] }, 6.7], [52, 228, 4.2, { rot: 250, dew: [[3, 1.4], [-4, -0.6]] }, 4.9], [462, 220, 3.6, { rot: 10, dew: [[-4, 1]] }, 6]].map((q) =>
    // the ring each pad stands in stays level while the pad rocks against it
    `<ellipse cx="${q[0]}" cy="${pdN(q[1] + q[2] * 0.5)}" rx="${pdN(q[2] * 11.4)}" ry="${pdN(q[2] * 4.4)}" fill="none" stroke="${PD_B.foam}" stroke-width="0.8" opacity="0.32"/><g>${pdMove('translate', '0,0;0,1.6;0,0', q[4])}${pdPad(q[0], q[1], q[2], q[3])}</g>`).join('') +
  // willow leaves on the surface, one of them riding the air; a water strider
  pdLeaf(80, 199, 1.5, 28, { float: true }) + pdLeaf(226, 124, 1.2, -12, { float: true, dark: true }) + `<g>${pdMove('translate', '0,0;11,2;0,0', 8.3, 1)}${pdLeaf(436, 146, 1.4, 16, { float: true })}</g>` +
  pdStrider(366, 132, 1.3, '0,0;0,0;-16,3;-16,3;-6,-6;-6,-6;0,0', 7.6, 0.4) +
  // the float, and the line going up out of frame to the rod
  pdRing(290, 196, 30, 4.8, 0) + pdRing(290, 196, 34, 5.5, 2.4) +
  `<path d="M291,180 Q330,90 420,-6" fill="none" stroke="${PD_B.foam}" stroke-width="0.9" opacity="0.85"/>` +
  `<g transform="translate(290,196)"><g>${pdMove('translate', '0,0;0,2.6;0,0', 2.9)}<g>${pdMove('rotate', '-5 0 0;6 0 0;-5 0 0', 3.7)}` +
  `<path d="M0,-27 L0,-15" stroke="${PD_B.printInk}" stroke-width="1.2" stroke-linecap="round"/><path d="M-6.6,-4 Q-7.4,-15 0,-16.4 Q7.4,-15 6.6,-4 Z" fill="${PD_B.accent}" stroke="${bcArt.ink(PD_B.accent)}" stroke-width="1.2" stroke-linejoin="round"/>` +
  `<path d="M-6.6,-4 Q-7,4 0,6 Q7,4 6.6,-4 Z" fill="${PD_B.canvas}" stroke="${bcArt.ink(PD_B.accent)}" stroke-width="1.2" stroke-linejoin="round"/><path d="M-4.4,-6 Q-5,-12.6 -1,-14.2" fill="none" stroke="${PD_B.accentSoftLit}" stroke-width="1.4" stroke-linecap="round"/></g></g></g>` +
  `<ellipse cx="290" cy="199" rx="11" ry="2.6" fill="${PD_B.foam}" opacity="0.5"/>` +
  // dragonflies still working the surface
  pdDragonfly(140, 120, 1.5, PD_B.deviceReversal, '0,0;30,-8;64,2;30,10;0,0', 9.4) + pdDragonfly(400, 110, 1.2, PD_B.deviceHomophone, '0,0;-26,6;-52,-4;-24,-9;0,0', 11.2, 1.1) +
  pdReeds(-12, 60, 266, 8, 170, 61, { dark: true, w: 5.4, dur: 6.4 }) + pdReeds(452, 514, 266, 7, 150, 63, { dark: true, w: 5.2, dur: 5.5, begin: 1.4 }) +
  '</svg>';
