// Yacht story scenes: "Above Deck"
// Keys: yacht_0 through yacht_2
//
// ============================================================================
// THE MASTHEAD OF A SUPERYACHT. Three views from one perch at the top of her
// white radar mast, drawn by the same helpers so the yacht, the mast, its
// instrument arm and Maddie's things are the same objects each time.
//
//   ytSea(p, o)          sky, the island on the horizon, the sea far below
//   ytCam(c)             a pinhole camera over the yacht's plan
//   ytYacht(P, o)        the yacht herself, authored once as a plan and seen
//                        through a camera: long raked bow, teak decks, four
//                        tiers of white roof over dark glass, a helipad ring
//                        forward, pool and loungers aft, a tender alongside
//   ytMast(p, o)         the top of the radar mast: a sculpted keyhole pylon
//                        with a sensor band, radar bar, domes, nav light and
//                        pennant, and the instrument arm that crosses the frame
//   ytSeat(o)            Maddie's place on the starboard arm: blanket, tin
//                        mug, spyglass, the lantern hung under the arm
//   ytArmBelow(p)        the same arm and masthead seen from straight above
//   ytCompass(p)         the compass with no needle
//
// The story calls the perch "the crosstrees". On a motor yacht that is the
// instrument arm of the radar mast, the one that carries the satellite domes.
// Nothing in the rig is timber: no shrouds, no sail, no wooden spars.
//
// CAPTAIN MADDIE IS NOT DRAWN. There is no approved model for her, and a
// figure is never hand-built (scene-art rule 1). Each beat is the view from
// beside her: she sits just past the right edge of the frame, and her things
// on the arm carry her. No hand is drawn either: a hand would have fixed her
// species and sleeve before her model exists, so the compass is held out on
// its lanyard, the cord leaving the top of the frame.
//
// Palette: there is no coast or sea biome in design/tokens.json; the beach
// biome is the island's midday sea and sky (sea, seaDeep, swell, foam, canvas,
// headland), so the yacht reads that. The yacht adds one small family of her
// own: off-white, a cool shade for it, dark tinted glass, teak (the biome's
// drift), the biome's red, and the blue light she carries under the water.
// Light is upper left. Wind blows left to right in every beat.
// ============================================================================
const YT_B = bcArt.palette('beach');
const YT_ROPE = YT_B.grit;
const YT_BRASS = bcArt.mix(YT_B.grit, YT_B.gold, 0.38);
const YT_WHITE = '#f4f6f8', YT_COOL = '#cbd6e0', YT_GLASS = '#1d3550', YT_GLOW = '#58cdf6';
const YT_TEAK = YT_B.drift, YT_RED = YT_B.accent, YT_DARK = '#0a0806';
const YT_W = { base: YT_WHITE, shade: YT_COOL, hi: '#fbfcfd', ink: bcArt.ink(YT_COOL) };
const YT_OPEN = '<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg">';
// The perch is authored with the arm at y 153 to 190; a scene drops it into place.
const YT_DROP = 35;
// The pylon is authored about x 58 and then pushed toward the edge of the frame.
const YT_SIDE = -14;

function ytN(v) { return Math.round(v * 100) / 100; }
function ytRng(seed) {
  let s = (seed || 1) * 9301 + 49297;
  return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}
// Eased loops: one spline per keyTimes interval, always.
function ytEase(attr, values, dur, begin) {
  const k = values.split(';').length, times = [], ks = [];
  for (let i = 0; i < k; i++) times.push(ytN(i / (k - 1)));
  for (let i = 0; i < k - 1; i++) ks.push('0.42 0 0.58 1');
  return `<animate attributeName="${attr}" values="${values}" keyTimes="${times.join(';')}" calcMode="spline" keySplines="${ks.join(';')}" dur="${dur}s"${begin ? ` begin="${begin}s"` : ''} repeatCount="indefinite"/>`;
}
// Only ever placed on an element that carries no transform of its own.
function ytMove(type, values, dur, begin) {
  const k = values.split(';').length, times = [], ks = [];
  for (let i = 0; i < k; i++) times.push(ytN(i / (k - 1)));
  for (let i = 0; i < k - 1; i++) ks.push('0.42 0 0.58 1');
  return `<animateTransform attributeName="transform" type="${type}" values="${values}" keyTimes="${times.join(';')}" calcMode="spline" keySplines="${ks.join(';')}" dur="${dur}s"${begin ? ` begin="${begin}s"` : ''} repeatCount="indefinite"/>`;
}
function ytBody(d, t, shadeD, hiD, sw) {
  return `<path d="${d}" fill="${t.base}"/>` + (shadeD ? `<path d="${shadeD}" fill="${t.shade || bcArt.shade(t.base)}"/>` : '') + (hiD ? `<path d="${hiD}" fill="${t.hi || bcArt.light(t.base)}"/>` : '') +
    (sw ? `<path d="${d}" fill="none" stroke="${t.ink}" stroke-width="${ytN(sw)}" stroke-linejoin="round"/>` : '');
}
// Wind you can see: a long pale stroke that crosses and is gone.
function ytGust(x, y, len, dur, begin) {
  return `<path d="M${x},${y} q${ytN(len * 0.3)},-5 ${ytN(len * 0.6)},-1 t${ytN(len * 0.4)},-3" fill="none" stroke="${YT_B.foam}" stroke-width="1.2" stroke-linecap="round" opacity="0">` +
    ytMove('translate', `-60,0;40,-2;150,-3`, dur, begin) + ytEase('opacity', '0;0.55;0', dur, begin) + '</path>';
}
function ytCloud(x, y, s, dur, dx) {
  return `<g transform="translate(${x},${y}) scale(${s})"><g opacity="0.85">${ytMove('translate', `0,0;${dx},0;0,0`, dur)}` +
    `<path d="M-44,5 Q-46,-3 -30,-4 Q-26,-12 -10,-9 Q2,-17 18,-9 Q34,-12 40,-3 Q54,-3 50,5 Z" fill="${YT_B.canvas}"/><path d="M-44,5 Q0,0 50,5 Z" fill="${YT_B.headland}" opacity="0.5"/></g></g>`;
}
// A gull, small and far: it turns one wide circle on the wind, quicker down it.
function ytGull(x, y, s, rx, ry, dur, col) {
  return `<g transform="translate(${x - rx},${y})"><g><animateMotion dur="${dur}s" repeatCount="indefinite" calcMode="spline" keyPoints="0;0.5;1" keyTimes="0;0.5;1" keySplines="0.3 0 0.7 1;0.3 0 0.7 1" path="M0,0 a${rx},${ry} 0 1,1 ${rx * 2},0 a${rx},${ry} 0 1,1 ${-rx * 2},0"/>` +
    `<g transform="scale(${s})"><path d="M-8,0 Q-4,-3.6 0,-0.4 Q4,-3.6 8,0 Q4,-1.6 0,1.2 Q-4,-1.6 -8,0 Z" fill="${col || YT_B.canvas}"/><path d="M-8,0 Q-6.4,-1.6 -5,-1.9 L-5.6,-0.6 Z M8,0 Q6.4,-1.6 5,-1.9 L5.6,-0.6 Z" fill="${YT_B.rock}"/></g></g></g>`;
}

// ----------------------------------------------------------------------------
// THE SEA from the masthead: horizon at o.hy, the island low on it to the
// west, the water darkening toward the eye, whitecaps running with the wind.
// ----------------------------------------------------------------------------
function ytSea(p, o) {
  o = o || {};
  const hy = o.hy || 100, H = (h, d) => bcArt.haze(h, d, 'beach'), r = ytRng(7);
  let s = bcArt.sky('beach', p);
  s += `<defs><radialGradient id="${p}-sun" cx="0.06" cy="0" r="0.95"><stop offset="0" stop-color="${YT_B.sun}" stop-opacity="0.66"/><stop offset="1" stop-color="${YT_B.sun}" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="${p}-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${H(YT_B.sea, 'far')}"/><stop offset="0.3" stop-color="${YT_B.sea}"/><stop offset="1" stop-color="${YT_B.seaDeep}"/></linearGradient></defs>`;
  s += `<rect width="500" height="${hy + 20}" fill="url(#${p}-sun)"/>`;
  s += (o.highCloud === false ? '' : ytCloud(336, hy - 70, 1.1, 23, 46)) + ytCloud(214, hy - 42, 0.6, 31, 30) + ytCloud(444, hy - 31, 0.5, 27, 26) + ytCloud(152, hy - 22, 0.4, 35, 20);
  // the island, far: the observatory mountain is the kit's, a plane back
  s += bcArt.prop('mountain', { x: 300, y: hy + 1, w: 104, h: 42, snow: true, trail: false, depth: 'far', biome: 'beach', shadow: false });
  s += `<path d="M196,${hy} Q214,${hy - 9} 236,${hy - 8} Q262,${hy - 15} 290,${hy - 10} Q330,${hy - 14} 356,${hy - 7} Q384,${hy - 10} 410,${hy - 5} Q424,${hy - 4} 432,${hy} Z" fill="${H(YT_B.foliage, 'far')}"/>`;
  s += `<path d="M214,${hy} Q250,${hy - 7} 290,${hy - 5} Q320,${hy - 8} 350,${hy - 3} L360,${hy} Z" fill="${H(YT_B.foliage, 'bg')}" opacity="0.7"/>`;
  s += `<path d="M192,${hy + 0.6} L436,${hy + 0.6}" stroke="${H(YT_B.sand, 'bg')}" stroke-width="1.4" stroke-linecap="round"/>`;
  // sea
  s += `<rect x="0" y="${hy}" width="500" height="${260 - hy}" fill="url(#${p}-sea)"/>`;
  s += `<path d="M0,${hy} L500,${hy}" stroke="${YT_B.foam}" stroke-width="0.8" opacity="0.5"/>`;
  // the sun's road on the water, to the left
  [[40, hy + 5, 46], [28, hy + 12, 64], [50, hy + 21, 52], [20, hy + 33, 80], [44, hy + 48, 70], [10, hy + 68, 96]].forEach((g, i) => { s += `<path d="M${g[0]},${g[1]} h${g[2]}" stroke="${YT_B.sun}" stroke-width="${ytN(1 + i * 0.3)}" stroke-linecap="round" opacity="0.4">${ytEase('opacity', '0.2;0.6;0.2', ytN(2.3 + i * 0.47), ytN(i * 0.6))}</path>`; });
  // swell: rows of short marks, larger and further apart toward the eye
  let rows = '';
  for (let row = 0; row < 9; row++) {
    const k = row / 8, y = hy + 6 + k * k * 136 + row * 3, len = 5 + k * 26, gap = 30 + k * 70;
    let d = '';
    for (let x = -40 + r() * gap; x < 560; x += gap * (0.6 + r() * 0.8)) d += `M${ytN(x)},${ytN(y + (r() - 0.5) * 4)} q${ytN(len * 0.5)},${ytN(-1 - k * 3)} ${ytN(len)},0 `;
    rows += `<g>${ytMove('translate', `0,0;${ytN(6 + k * 16)},0;0,0`, ytN(4.6 + row * 0.53), ytN(row * 0.4))}<path d="${d}" fill="none" stroke="${row % 3 === 0 ? YT_B.foam : YT_B.swell}" stroke-width="${ytN(0.6 + k * 1.2)}" stroke-linecap="round" opacity="${ytN(0.3 + k * 0.3)}"/></g>`;
  }
  s += rows;
  return s;
}

// ----------------------------------------------------------------------------
// THE YACHT, authored once as a plan. Deck coordinates: u runs forward from
// the foot of the radar mast (bow at 42, stern at -58), v to starboard (beam
// 16), z up by deck. ytCam() is a pinhole camera over that plan; ytYacht()
// draws every part through it, low to high, so the forward view from the
// masthead and the view straight down are the same boat.
// ----------------------------------------------------------------------------
function ytCam(c) {
  const ct = Math.cos(c.pitch), st = Math.sin(c.pitch), cp = Math.cos(c.yaw), sp = Math.sin(c.yaw);
  const f = [ct * cp, ct * sp, -st], r = [-sp, cp, 0], d = [-st * cp, -st * sp, -ct];
  return function (u, v, z) {
    const a = u - c.u, b = v - c.v, h = (z || 0) - c.h, w = Math.max(0.6, a * f[0] + b * f[1] + h * f[2]);
    return [c.cx + c.f * (a * r[0] + b * r[1]) / w, c.cy + c.f * (a * d[0] + b * d[1] + h * d[2]) / w];
  };
}
function ytBeam(u) { return u < 2 ? 8 : 8 * (1 - Math.pow((u - 2) / 40, 2.1)); }
// Outlines run from the starboard quarter forward, round the bow, and back.
function ytMirror(s) { return s.concat(s.slice(0, -1).reverse().map((q) => [q[0], -q[1]])); }
function ytHull(ua, uf, hb) {
  const s = [], c = 2.6;
  for (let i = 0; i <= 4; i++) { const a = Math.PI - i * Math.PI / 8; s.push([ua + c + c * Math.cos(a), hb - c + c * Math.sin(a)]); }
  for (let i = 0; i <= 16; i++) { const t = i / 16; s.push([uf - 40 + 40 * t, hb * (1 - Math.pow(t, 2.1))]); }
  return ytMirror(s);
}
function ytHouse(ua, uf, hb, nose, c) {
  const s = [];
  for (let i = 0; i <= 3; i++) { const a = Math.PI - i * Math.PI / 6; s.push([ua + c + c * Math.cos(a), hb - c + c * Math.sin(a)]); }
  for (let i = 0; i <= 9; i++) { const a = Math.PI / 2 - i * Math.PI / 18; s.push([uf - nose + nose * Math.cos(a), hb * Math.sin(a)]); }
  return ytMirror(s);
}
function ytPad(u0, u1, v0, v1, c) {
  if (!c) return [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
  const s = [];
  [[u1 - c, v1 - c], [u0 + c, v1 - c], [u0 + c, v0 + c], [u1 - c, v0 + c]].forEach((k, n) => { for (let i = 0; i <= 3; i++) { const a = (n + i / 3) * Math.PI / 2; s.push([k[0] + c * Math.cos(a), k[1] + c * Math.sin(a)]); } });
  return s;
}
function ytRing(u, v, r, n) {
  const s = [];
  for (let i = 0; i < (n || 18); i++) { const a = i * 2 * Math.PI / (n || 18); s.push([u + r * Math.cos(a), v + r * Math.sin(a)]); }
  return s;
}
function ytDense(pts, step) {
  const out = [];
  pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let k = 0; k < n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); });
  return out;
}
// o.umin   nothing aft of this station is drawn (the forward view cannot see it)
// o.side   +1 when the starboard side is the near one
// o.sun    where a shadow falls, in deck units: the light is upper left on screen
// o.glow, o.chain, o.tender [u, v], o.hAlong 'u' | 'v' (which way the H reads)
// o.zw     the waterline, o.tall a stretch on the deck heights: how much hull
//          side and glass the camera is given to see
function ytYacht(P, o) {
  const um = o.umin == null ? -99 : o.umin, sd = o.side || 1, sun = o.sun, zw = o.zw || -5.5, Z = [0, 1.3, 2.6, 3.9, 5].map((z) => z * (o.tall || 1));
  const W = YT_W, G = YT_GLASS, GL = bcArt.light(YT_GLASS), T = bcArt.tone(YT_TEAK), R = bcArt.tone(YT_RED), M = bcArt.tone(YT_B.metal);
  const X = (u, v, z) => P(Math.max(um, u), v, z || 0);
  const n1 = (v) => Math.round(v * 10) / 10;
  const q = (u, v, z) => { const a = X(u, v, z); return n1(a[0]) + ',' + n1(a[1]); };
  const S = (u, v, z) => { const a = X(u, v, z), b = X(u, v + 1, z); return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  const vis = (u) => u >= um;
  const el = (d, attrs, inner) => `<path d="${d}" ${attrs}` + (inner ? `>${inner}</path>` : '/>');
  const D = (pts, z, off) => 'M' + pts.map((k) => q(k[0] + (off ? off[0] : 0), k[1] + (off ? off[1] : 0), z)).join(' L') + ' Z';
  const fill = (pts, z, c, extra, off, inner) => el(D(pts, z, off), `fill="${c}"${extra || ''}`, inner);
  const edge = (pts, z, c, w, extra) => el(D(pts, z), `fill="none" stroke="${c}" stroke-width="${ytN(w)}" stroke-linejoin="round"${extra || ''}`);
  const seg = (list, z, c, w, extra, inner) => el(list.map((k) => 'M' + q(k[0], k[1], z) + ' L' + q(k[2], k[3], k[4] == null ? z : k[4])).join(' '), `fill="none" stroke="${c}" stroke-width="${ytN(w)}" stroke-linecap="round"${extra || ''}`, inner);
  const dot = (u, v, z, r, c, extra) => { const a = X(u, v, z); return `<circle cx="${ytN(a[0])}" cy="${ytN(a[1])}" r="${ytN(r)}" fill="${c}"${extra || ''}/>`; };
  // a band of wall between two rings of the same length, every quad wound the same way
  const skin = (a, za, b, zb, c, extra) => {
    let s = '';
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length, k = [X(a[i][0], a[i][1], za), X(a[j][0], a[j][1], za), X(b[j][0], b[j][1], zb), X(b[i][0], b[i][1], zb)];
      let ar = 0;
      for (let n = 0; n < 4; n++) { const m = (n + 1) % 4; ar += k[n][0] * k[m][1] - k[m][0] * k[n][1]; }
      if (Math.abs(ar) < 0.05) continue;
      if (ar < 0) k.reverse();
      s += 'M' + k.map((e) => n1(e[0]) + ',' + n1(e[1])).join(' L') + ' Z ';
    }
    return s ? el(s, `fill="${c}" stroke="${c}" stroke-width="0.4" stroke-linejoin="round"${extra || ''}`) : '';
  };
  const shadow = (pts, z, op, k) => fill(pts, z, YT_DARK, ` opacity="${op}"`, [sun[0] * (k || 1), sun[1] * (k || 1)]);
  const hull = ytHull(-58, 42, 8), wl = hull.map((k) => [k[0] > 2 ? 2 + (k[0] - 2) * 0.9 : k[0], k[1] * 0.96]);
  const side = (t) => hull.map((k, i) => [wl[i][0] + (k[0] - wl[i][0]) * t, wl[i][1] + (k[1] - wl[i][1]) * t]);
  const onSide = (u, t) => { const b = sd * ytBeam(u), uw = u > 2 ? 2 + (u - 2) * 0.9 : u; return [uw + (u - uw) * t, b * (0.96 + 0.04 * t), zw * (1 - t)]; };
  let s = '';

  // her shadow on the water, the light she carries under it, the water lapping at her
  s += fill(wl, zw, bcArt.shade(YT_B.seaDeep, 0.4), ' opacity="0.42"', [sun[0] * 2.6, sun[1] * 2.6]);
  if (o.glow) {
    s += fill(ytHull(-61.5, 43.5, 10.8), zw, YT_GLOW, ' opacity="0.2"', null, ytEase('opacity', '0.12;0.3;0.12', 5.9));
    s += fill(ytHull(-59.8, 41.6, 9.3), zw, YT_GLOW, ' opacity="0.3"', null, ytEase('opacity', '0.2;0.42;0.2', 4.3, 1.2));
    for (let u = -52; u <= 30; u += 9) { const k = onSide(u, 0); s += dot(k[0], k[1] + sd * 1.3, zw, 1.7, bcArt.light(YT_GLOW, 0.5), ' opacity="0.75"'); }
  }
  s += el(D(wl, zw), `fill="none" stroke="${YT_B.foam}" stroke-width="1.3" stroke-linejoin="round" opacity="0.5"`, ytEase('opacity', '0.3;0.7;0.3', 3.7));
  // swim platform at the stern, a step down
  if (vis(-62)) {
    const sp = ytPad(-62.6, -56, -6.2, 6.2, 1.4);
    s += skin(sp, zw * 0.6, sp, zw, W.shade) + fill(sp, zw * 0.6, W.base) + fill(ytPad(-62, -57, -5.5, 5.5, 1), zw * 0.6, T.base) +
      seg([[-58.4, -4.6, -58.4, 4.6], [-59.8, -4.6, -59.8, 4.6], [-61.2, -4.6, -61.2, 4.6]], zw * 0.6, T.shade, 0.5);
  }
  // the hull side: white, in shade on the near side, a dark boot stripe at the water
  s += skin(hull, 0, wl, zw, W.shade) + skin(side(0.2), zw * 0.8, wl, zw, G) + skin(hull, 0, side(0.86), zw * 0.14, W.base);
  for (let u = -34; u <= -2; u += 8) {
    if (!vis(u)) continue;
    const a = onSide(u, 0.5), b = onSide(u + 4.6, 0.5), c = onSide(u + 4.6, 0.72), e = onSide(u, 0.72);
    s += el('M' + [a, b, c, e].map((k) => q(k[0], k[1], k[2])).join(' L') + ' Z', `fill="${G}"`);
  }
  [-52, -48, -44, -40, 6, 10, 14, 18, 22, 26, 30].forEach((u) => { if (vis(u)) { const k = onSide(u, 0.62); s += dot(k[0], k[1], k[2], Math.max(0.7, 0.2 * S(u, 0)), G); } });
  // main deck: white bulwark, teak inside it, planks running fore and aft
  s += fill(hull, 0, W.base) + fill(ytHull(-57, 40.4, 7.2), 0, T.base);
  const planks = [];
  for (let v = -6; v <= 6; v += 1.5) planks.push([-56.6, v, 40 * Math.pow(Math.max(0, 1 - (Math.abs(v) + 0.5) / 7.2), 1 / 2.1), v]);
  s += seg(planks, 0, T.shade, 0.5, ' opacity="0.8"') + edge(hull, 0, W.ink, 0.6, ' opacity="0.6"');
  // foredeck: the helipad ring, anchor gear, a hatch, a seat to watch the bow from
  const ps = S(27, 0);
  s += fill(ytRing(27, 0, 4.2, 24), 0, W.shade) + edge(ytRing(27, 0, 3.5, 24), 0, W.base, Math.max(0.9, 0.3 * ps)) + edge(ytRing(27, 0, 2.3, 18), 0, R.base, Math.max(0.5, 0.12 * ps));
  s += seg(o.hAlong === 'v' ? [[26.1, -0.9, 26.1, 0.9], [27.9, -0.9, 27.9, 0.9], [26.1, 0, 27.9, 0]] : [[26, -0.8, 28, -0.8], [26, 0.8, 28, 0.8], [27, -0.8, 27, 0.8]], 0, W.base, Math.max(0.8, 0.22 * ps));
  s += seg([[36.6, -1.3, 40.3, -0.4], [36.6, 1.3, 40.3, 0.4]], 0, M.ink, 0.7);
  [-1.3, 1.3].forEach((v) => { s += dot(36.6, v, 0, Math.max(1, 0.5 * S(36.6, v)), M.base, ` stroke="${M.ink}" stroke-width="0.5"`); });
  s += fill(ytPad(31.2, 33.4, -1.1, 1.1, 0.3), 0, W.base, ` stroke="${W.ink}" stroke-width="0.5"`);
  const seat = [];
  for (let i = 0; i <= 8; i++) { const a = (-70 + i * 17.5) * Math.PI / 180; seat.push([19.4 + 2.8 * Math.cos(a), 2.8 * Math.sin(a)]); }
  for (let i = 8; i >= 0; i--) { const a = (-70 + i * 17.5) * Math.PI / 180; seat.push([19.4 + 1.8 * Math.cos(a), 1.8 * Math.sin(a)]); }
  s += fill(seat, 0, W.base, ` stroke="${W.ink}" stroke-width="0.5"`) + fill(seat.slice(2, 7).concat(seat.slice(11, 16)), 0, R.base) + dot(19.6, 0, 0, Math.max(1, 0.6 * S(19.6, 0)), T.shade);
  for (let u = 17; u <= 40; u += 3.3) [-1, 1].forEach((k) => { s += dot(u, k * (ytBeam(u) - 0.35), 0, Math.max(0.5, 0.1 * S(u, 0)), M.shade); });
  const j0 = X(41.3, 0, 0), j1 = X(41.3, 0, 2.6), j2 = X(41.3, 0, 1.7);
  s += `<path d="M${ytN(j0[0])},${ytN(j0[1])} L${ytN(j1[0])},${ytN(j1[1])}" stroke="${M.ink}" stroke-width="0.8" stroke-linecap="round"/><path d="M${ytN(j1[0])},${ytN(j1[1])} L${ytN(j1[0] + 6)},${ytN((j1[1] + j2[1]) / 2)} L${ytN(j2[0])},${ytN(j2[1])} Z" fill="${R.base}"/>`;

  // a tier: its shadow on the deck below, dark glass with mullions, the white slab of roof
  // uf, hb and nose are the roof's: the brow is the tinted screen let into its nose
  const tier = (F, Rf, z0, z1, uf, hb, nose) => {
    const Fd = ytDense(F, 2.4), brow = [], lit = [];
    for (let i = 0; i <= 12; i++) { const a = (-62 + i * 124 / 12) * Math.PI / 180; brow.push([uf - nose + nose * 0.92 * Math.cos(a), hb * 0.92 * Math.sin(a)]); }
    for (let i = 12; i >= 0; i--) { const a = (-62 + i * 124 / 12) * Math.PI / 180; brow.push([uf - nose + nose * 0.8 * Math.cos(a), hb * 0.84 * Math.sin(a)]); }
    for (let i = 1; i <= 5; i++) lit.push([(brow[i][0] + brow[25 - i][0]) / 2, (brow[i][1] + brow[25 - i][1]) / 2, (brow[i + 1][0] + brow[24 - i][0]) / 2, (brow[i + 1][1] + brow[24 - i][1]) / 2]);
    return shadow(Rf, z0, 0.24) + skin(F, z0, F, z1, G) + skin(F, z0 + (z1 - z0) * 0.5, F, z1 - 0.3, GL, ' opacity="0.3"') +
      el(Fd.map((k) => 'M' + q(k[0], k[1], z0) + ' L' + q(k[0], k[1], z1)).join(' '), `fill="none" stroke="${W.shade}" stroke-width="0.6" opacity="0.75"`) +
      skin(Rf, z1 - 0.38, Rf, z1, W.shade) + fill(Rf, z1, W.base) + edge(Rf, z1, W.ink, 0.5, ' opacity="0.55"') +
      (vis(uf) ? fill(brow, z1, G) + seg(lit, z1, GL, 0.6, ' opacity="0.6"') : '');
  };
  const teak = (u0, u1, hb, z, n) => {
    const ls = [];
    for (let i = 1; i < n; i++) ls.push([u0 + 0.4, -hb + i * 2 * hb / n, u1 - 0.4, -hb + i * 2 * hb / n]);
    return fill(ytPad(u0, u1, -hb, hb, 1.1), z, T.base) + seg(ls, z, T.shade, 0.5, ' opacity="0.8"');
  };
  // loungers lie across the deck, heads outboard
  const lounger = (u, v0, v1, z, col) => vis(u - 0.6) ? fill(ytPad(u - 0.55, u + 0.55, Math.min(v0, v1), Math.max(v0, v1), 0.2), z, W.base, ` stroke="${W.ink}" stroke-width="0.4"`) + fill(ytPad(u - 0.4, u + 0.4, Math.min(v1, v1 - Math.sign(v1 - v0) * 0.8), Math.max(v1, v1 - Math.sign(v1 - v0) * 0.8), 0), z, col) : '';
  const parasol = (u, v, z) => {
    if (!vis(u)) return '';
    const c = X(u, v, z + 1.7), k = S(u, v, z) * 1.7, g = X(u + sun[0] * 0.9, v + sun[1] * 0.9, z);
    let w = '';
    for (let i = 0; i < 8; i += 2) { const a = i * Math.PI / 4 + 0.3, b = a + Math.PI / 4; w += `M${ytN(c[0])},${ytN(c[1])} L${ytN(c[0] + k * Math.cos(a))},${ytN(c[1] + k * Math.sin(a))} A${ytN(k)},${ytN(k)} 0 0 1 ${ytN(c[0] + k * Math.cos(b))},${ytN(c[1] + k * Math.sin(b))} Z `; }
    return `<ellipse cx="${ytN(g[0])}" cy="${ytN(g[1])}" rx="${ytN(k)}" ry="${ytN(k * 0.8)}" fill="${YT_DARK}" opacity="0.24"/><circle cx="${ytN(c[0])}" cy="${ytN(c[1])}" r="${ytN(k)}" fill="${R.base}" stroke="${R.ink}" stroke-width="0.6"/><path d="${w}" fill="${W.base}"/><circle cx="${ytN(c[0])}" cy="${ytN(c[1])}" r="${ytN(k * 0.16)}" fill="${W.ink}"/>`;
  };
  const dome = (u, v, z, r) => {
    if (!vis(u)) return '';
    const c = X(u, v, z + r * 0.8), k = S(u, v, z) * r, g = X(u + sun[0] * 0.7, v + sun[1] * 0.7, z), cx = c[0], cy = c[1];
    return `<ellipse cx="${ytN(g[0])}" cy="${ytN(g[1])}" rx="${ytN(k * 1.1)}" ry="${ytN(k * 0.8)}" fill="${YT_DARK}" opacity="0.26"/><circle cx="${ytN(cx)}" cy="${ytN(cy)}" r="${ytN(k)}" fill="${W.base}"/>` +
      `<path d="M${ytN(cx + 0.5 * k)},${ytN(cy - 0.866 * k)} A${ytN(k)},${ytN(k)} 0 0 1 ${ytN(cx - 0.5 * k)},${ytN(cy + 0.866 * k)} A${ytN(1.3 * k)},${ytN(1.3 * k)} 0 0 0 ${ytN(cx + 0.5 * k)},${ytN(cy - 0.866 * k)} Z" fill="${W.shade}"/>` +
      `<circle cx="${ytN(cx)}" cy="${ytN(cy)}" r="${ytN(k)}" fill="none" stroke="${W.ink}" stroke-width="0.7"/><circle cx="${ytN(cx)}" cy="${ytN(cy)}" r="${ytN(k * 0.56)}" fill="none" stroke="${W.ink}" stroke-width="0.4" opacity="0.4"/>`;
  };

  // the aft main deck first: pool, loungers, parasols, the sofa at the rail, the ensign
  if (vis(-47)) {
    for (let u = -55; u <= -33; u += 3.6) [-1, 1].forEach((k) => { s += dot(u, k * 7.6, 0, 0.6, M.shade); });
    const cope = ytPad(-51.4, -40.4, -3.6, 3.6, 1.3);
    s += fill(cope, 0, W.base) + edge(cope, 0, W.ink, 0.5, ' opacity="0.5"') + fill(ytPad(-50.7, -41.1, -2.9, 2.9, 1), 0, YT_B.seaShallow) + fill(ytPad(-50.7, -46, -2.9, 2.9, 1), 0, YT_B.sea, ' opacity="0.45"');
    s += seg([[-49.2, -1.5, -46.8, -1.1]], 0, YT_B.foam, 0.9, ' opacity="0.7"', ytEase('opacity', '0.25;0.9;0.25', 2.9)) + seg([[-45, 0.9, -42.6, 1.4]], 0, YT_B.foam, 0.9, ' opacity="0.7"', ytEase('opacity', '0.8;0.2;0.8', 3.5, 0.7));
    s += seg([[-41.8, -1.6, -41.8, 1.6], [-42.6, -1.6, -42.6, 1.6]], 0, W.base, 0.6, ' opacity="0.8"');
    [-50.2, -48.2, -43.2, -41.2].forEach((u, i) => { s += lounger(u, 4.2, 6.9, 0, i % 2 ? T.hi : R.base) + lounger(u, -4.2, -6.9, 0, i % 2 ? R.base : T.hi); });
    s += fill(ytPad(-55.2, -53.8, -4.2, 4.2, 0.5), 0, W.base, ` stroke="${W.ink}" stroke-width="0.4"`) + fill(ytPad(-54.9, -54.1, -3.6, -1.4, 0.2), 0, R.base) + fill(ytPad(-54.9, -54.1, 1.4, 3.6, 0.2), 0, R.base);
    s += parasol(-45.7, 5.6, 0) + parasol(-45.7, -5.6, 0);
    const e0 = X(-57, 0, 0), e1 = X(-57, 0, 3.2), fa = `M${ytN(e1[0])},${ytN(e1[1])} q4,-2 8,0 t7,-1 l0,5 q-4,-2 -7,1 t-8,0 Z`, fb = `M${ytN(e1[0])},${ytN(e1[1])} q4,2 8,0 t7,2 l0,5 q-4,2 -7,-1 t-8,0 Z`;
    s += `<path d="M${ytN(e0[0])},${ytN(e0[1])} L${ytN(e1[0])},${ytN(e1[1])}" stroke="${M.ink}" stroke-width="0.9" stroke-linecap="round"/><path d="${fa}" fill="${R.base}" stroke="${R.ink}" stroke-width="0.5" stroke-linejoin="round">${ytEase('d', `${fa};${fb};${fa}`, 1.4)}</path>`;
  }
  // tier one, the main deck house; its roof runs aft as the dining deck
  s += tier(ytHouse(-30, 16, 6.3, 7, 1.4), ytHouse(-38.5, 17, 7.1, 7.6, 2), Z[0], Z[1], 17, 7.1, 7.6);
  if (vis(-37)) {
    s += teak(-37.8, -20.8, 6.2, Z[1], 8);
    s += shadow(ytRing(-31.4, 0, 1.8, 14), Z[1], 0.2, 0.4) + fill(ytRing(-31.4, 0, 1.8, 14), Z[1], W.base, ` stroke="${W.ink}" stroke-width="0.4"`);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.5; s += dot(-31.4 + 2.7 * Math.cos(a), 2.7 * Math.sin(a), Z[1], 1.6, W.shade, ` stroke="${W.ink}" stroke-width="0.4"`); }
    s += fill(ytPad(-23.4, -21.6, -4.3, 4.3, 0.5), Z[1], W.base, ` stroke="${W.ink}" stroke-width="0.4"`);
    [-3, 0, 3].forEach((v) => { s += fill(ytPad(-23.1, -22, v - 1, v + 1, 0.2), Z[1], v ? R.base : T.hi); });
    s += lounger(-36, 2.2, 5, Z[1], T.hi) + lounger(-36, -2.2, -5, Z[1], T.hi);
  }
  // a sun pad on the roof ahead of the bridge
  if (vis(8)) {
    s += fill(ytPad(11.6, 15, -2.8, 2.8, 0.8), Z[1], W.shade, ` stroke="${W.ink}" stroke-width="0.4"`) + seg([[11.8, -0.9, 14.8, -0.9], [11.8, 0.9, 14.8, 0.9]], Z[1], W.ink, 0.4, ' opacity="0.5"') +
      fill(ytPad(11.9, 12.8, -2.4, -1.3, 0.2), Z[1], R.base) + fill(ytPad(11.9, 12.8, 1.3, 2.4, 0.2), Z[1], R.base);
  }
  // tier two, the bridge deck; aft of it the hot tub and two sun pads
  s += tier(ytHouse(-20, 10, 5.3, 5.5, 1.3), ytHouse(-27.5, 11, 6, 6, 1.8), Z[1], Z[2], 11, 6, 6);
  if (vis(-26)) {
    s += teak(-26.8, -10.8, 5.1, Z[2], 7);
    s += fill(ytRing(-22.6, 0, 2.3, 16), Z[2], W.base, ` stroke="${W.ink}" stroke-width="0.4"`) + fill(ytRing(-22.6, 0, 1.7, 14), Z[2], YT_B.seaShallow) +
      seg([[-23.4, -0.6, -22, -0.9]], Z[2], YT_B.foam, 0.9, ' opacity="0.7"', ytEase('opacity', '0.9;0.25;0.9', 2.3, 0.4));
    [-1, 1].forEach((k) => { s += fill(ytPad(-17.8, -13.6, k > 0 ? 1 : -4.4, k > 0 ? 4.4 : -1, 0.5), Z[2], W.base, ` stroke="${W.ink}" stroke-width="0.4"`) + seg([[-15.7, k * 1.2, -15.7, k * 4.2]], Z[2], W.shade, 0.5); });
    s += fill(ytPad(-17.2, -16, 1.5, 4, 0), Z[2], R.base) + seg([[-16.6, 1.6, -16.6, 3.9]], Z[2], YT_B.canvas, 0.7);
  }
  // skylights in the bridge roof
  if (vis(4)) [-2.9, -0.9, 1.1].forEach((v) => { s += fill(ytPad(6.6, 8.6, v, v + 1.8, 0.2), Z[2], G, ` stroke="${W.shade}" stroke-width="0.5"`); });
  // tier three, the sun deck house; the domes ride on its roof
  s += tier(ytHouse(-10, 5, 4.2, 4.5, 1.2), ytHouse(-14.5, 6, 4.9, 5, 1.5), Z[2], Z[3], 6, 4.9, 5);
  if (vis(-13)) {
    [-1, 1].forEach((k) => { s += fill(ytPad(-13.4, -11.6, Math.min(k * 0.6, k * 3.4), Math.max(k * 0.6, k * 3.4), 0.2), Z[3], G, ` stroke="${W.shade}" stroke-width="0.5"`); });
    s += dome(-8.4, 2.7, Z[3], 1.5) + dome(-8.4, -2.7, Z[3], 1.5) + dome(-5.6, 0, Z[3], 0.9);
  }
  // tier four, the hardtop the radar mast stands on
  s += tier(ytHouse(-4, 3, 2.3, 2, 0.8), ytHouse(-4.8, 3.8, 3, 2.6, 1), Z[3], Z[4], 3.8, 3, 2.6);
  if (vis(-4)) s += fill(ytPad(-4, -1.6, -2, 2, 0.4), Z[4], G, ` stroke="${W.shade}" stroke-width="0.5"`) + seg([[-2.8, -2, -2.8, 2]], Z[4], W.shade, 0.5);

  // the tender, tied off alongside and lifting on the swell
  if (o.tender && vis(o.tender[0] - 4)) {
    const tu = o.tender[0], tv = o.tender[1], at = (list) => list.map((k) => [tu + k[0], tv + k[1]]);
    const tube = at([[-3.4, -1.3], [1.2, -1.4], [3.6, 0], [1.2, 1.4], [-3.4, 1.3]]);
    s += seg([[tu + 3.6, tv, -57, sd * 6, zw * 0.6]], zw, YT_ROPE, 0.7) + fill(tube, zw, bcArt.shade(YT_B.seaDeep, 0.4), ' opacity="0.4"', [sun[0] * 1.2, sun[1] * 1.2]);
    s += `<g>${ytMove('translate', '0,0;1.1,-0.7;0,0', 4.1)}` + fill(tube, zw, M.hi, ` stroke="${M.ink}" stroke-width="1.2" stroke-linejoin="round"`) + fill(at([[-2.9, -0.7], [1, -0.8], [2.4, 0], [1, 0.8], [-2.9, 0.7]]), zw, W.base) +
      fill(at([[-0.3, -0.5], [0.8, -0.5], [0.8, 0.5], [-0.3, 0.5]]), zw, W.shade, ` stroke="${W.ink}" stroke-width="0.4"`) + fill(at([[-2.3, -0.65], [-1.2, -0.65], [-1.2, 0.65], [-2.3, 0.65]]), zw, R.base) +
      fill(at([[-4, -0.4], [-3.3, -0.4], [-3.3, 0.4], [-4, 0.4]]), zw, M.ink) + '</g>';
  }
  // she is at anchor: the chain off the near bow, and the ring where it goes under
  if (o.chain) {
    const a = onSide(37.4, 0.7), h = X(a[0], a[1], a[2]), b = X(44.5, sd * 6.6, zw), c = X(48.5, sd * 9.4, zw);
    s += `<path d="M${ytN(h[0])},${ytN(h[1])} L${ytN(b[0])},${ytN(b[1])}" stroke="${M.ink}" stroke-width="0.9" stroke-linecap="round"/><path d="M${ytN(b[0])},${ytN(b[1])} L${ytN(c[0])},${ytN(c[1])}" stroke="${M.ink}" stroke-width="0.8" stroke-dasharray="1.6 1.8" opacity="0.3"/>` +
      `<ellipse cx="${ytN(b[0])}" cy="${ytN(b[1])}" rx="2" ry="1" fill="none" stroke="${YT_B.foam}" stroke-width="0.9" opacity="0">${ytEase('rx', '1.5;5;8', 3.2)}${ytEase('ry', '0.8;2.6;4', 3.2)}${ytEase('opacity', '0;0.8;0', 3.2)}</ellipse>`;
  }
  return s;
}
// The forward view from the masthead: out on the starboard arm, looking over the bow.
const YT_FORE = ytCam({ u: -4, v: 9, h: 10.4, yaw: -0.38, pitch: Math.atan(30 / 215), f: 215, cx: 250, cy: 130 });
// Straight down: stern upper left, bow lower right, the starboard side nearest.
const YT_DOWN = ytCam({ u: 0, v: 80, h: 60, yaw: -1.782, pitch: Math.PI / 2, f: 251.4, cx: 212.3, cy: 446.8 });

// ----------------------------------------------------------------------------
// THE RADAR MAST, its top. A white pylon at the left of the frame with a
// keyhole through it, a dark sensor band, handholds, a radar bar turning on
// its bracket, the anchor light and a red pennant above. The instrument arm
// crosses it at y 153 to 190 and runs off both edges, carrying the domes.
// o.close: true draws the arm only (the compass shot never sees the pylon).
// ----------------------------------------------------------------------------
function ytArmBack(x) { return 153 + (x + 20) * 10 / 540; }
function ytArmLip(x) { return 158 + (x + 20) * 14 / 540; }
function ytArmFoot(x) { return 168 + (x + 20) * 22 / 540; }
function ytSparTop(x) { return 155.5 + (x + 20) * (167.5 - 155.5) / 540; }
// A satellite dome standing on the arm at x: collar, sphere, one shade band.
function ytDome(x, r) {
  const W = YT_W, m = bcArt.tone(YT_B.metal), by = ytSparTop(x), cy = by - r * 0.84 - 3.4;
  return `<ellipse cx="${ytN(x + r * 0.3)}" cy="${ytN(by + 0.6)}" rx="${ytN(r * 0.9)}" ry="${ytN(Math.max(1.2, r * 0.12))}" fill="${YT_DARK}" opacity="0.26"/>` +
    ytBody(`M${ytN(x - r * 0.5)},${ytN(by)} L${ytN(x + r * 0.5)},${ytN(by)} L${ytN(x + r * 0.42)},${ytN(by - 4.4)} L${ytN(x - r * 0.42)},${ytN(by - 4.4)} Z`, m, `M${ytN(x + r * 0.16)},${ytN(by)} L${ytN(x + r * 0.5)},${ytN(by)} L${ytN(x + r * 0.42)},${ytN(by - 4.4)} L${ytN(x + r * 0.14)},${ytN(by - 4.4)} Z`, null, 1.1) +
    `<circle cx="${x}" cy="${ytN(cy)}" r="${r}" fill="${W.base}"/><path d="M${ytN(x + 0.5 * r)},${ytN(cy - 0.866 * r)} A${r},${r} 0 0 1 ${ytN(x - 0.5 * r)},${ytN(cy + 0.866 * r)} A${ytN(1.3 * r)},${ytN(1.3 * r)} 0 0 0 ${ytN(x + 0.5 * r)},${ytN(cy - 0.866 * r)} Z" fill="${W.shade}"/>` +
    `<path d="M${ytN(x - r * 0.93)},${ytN(cy + r * 0.36)} Q${x},${ytN(cy + r * 0.66)} ${ytN(x + r * 0.93)},${ytN(cy + r * 0.36)}" fill="none" stroke="${W.ink}" stroke-width="0.7" opacity="0.5"/><circle cx="${x}" cy="${ytN(cy)}" r="${r}" fill="none" stroke="${W.ink}" stroke-width="1.5"/>`;
}
function ytMast(p, o) {
  o = o || {};
  const W = YT_W, m = bcArt.tone(YT_B.metal), rope = bcArt.tone(YT_ROPE), c = bcArt.tone(YT_RED), deep = bcArt.shade(YT_COOL, 0.16);
  let s = '';
  if (!o.close) {
    // above the cap: the anchor light, the pennant on its whip, the wind cups
    s += `<g transform="translate(${YT_SIDE},0)"><defs><radialGradient id="${p}-nav"><stop offset="0" stop-color="${YT_B.flame}" stop-opacity="0.85"/><stop offset="1" stop-color="${YT_B.flame}" stop-opacity="0"/></radialGradient></defs>`;
    const a = 'M136,6 Q152,1 168,7 Q184,13 202,9 Q190,13 172,15 Q154,11 136,18 Z', b = 'M136,6 Q152,11 168,5 Q184,1 204,13 Q190,17 172,11 Q154,19 136,18 Z';
    s += `<g transform="translate(-69,-31)"><path d="M135,48 L135,2" stroke="${m.ink}" stroke-width="2" stroke-linecap="round"/><path d="M135,48 L135,2" stroke="${m.hi}" stroke-width="0.9" stroke-linecap="round"/><circle cx="135" cy="2.4" r="1.8" fill="${YT_BRASS}" stroke="${bcArt.ink(YT_BRASS)}" stroke-width="0.7"/>` +
      `<path d="${a}" fill="${c.base}" stroke="${c.ink}" stroke-width="1.1" stroke-linejoin="round">${ytEase('d', `${a};${b};${a}`, 1.3)}</path></g>`;
    // the little yard at the very top: wind cups to port, the anchor light to starboard
    s += `<path d="M42,19 L42,9" stroke="${m.ink}" stroke-width="1.8" stroke-linecap="round"/><g transform="translate(42,8)"><g>${ytMove('scale', '1 1;-1 1;1 1', 1.1)}<path d="M-7,0 L7,0" stroke="${m.ink}" stroke-width="1.2" stroke-linecap="round"/><circle cx="-7" cy="0" r="2.3" fill="${m.base}" stroke="${m.ink}" stroke-width="0.9"/><circle cx="7" cy="0" r="2.3" fill="${m.shade}" stroke="${m.ink}" stroke-width="0.9"/></g><circle cx="0" cy="0" r="1.4" fill="${m.ink}"/></g>`;
    s += `<circle cx="76" cy="9" r="12" fill="url(#${p}-nav)">${ytEase('opacity', '0.35;0.95;0.35', 2.7)}</circle><path d="M76,19 L76,12" stroke="${m.ink}" stroke-width="1.8" stroke-linecap="round"/><circle cx="76" cy="9.4" r="3" fill="${YT_B.flame}" stroke="${m.ink}" stroke-width="0.9"/>`;
    // the pylon: tapered to a rounded head, a keyhole through it, in shade down its right side
    const outer = 'M32,240 L35,168 Q39,96 46,26 Q58,15 70,26 Q78,96 82,168 L86,240 Z', hole = 'M48.6,150 L50.4,108 Q58,90 65.6,108 L68,150 Z';
    s += `<path d="${outer} ${hole}" fill-rule="evenodd" fill="${W.base}"/><path d="M64,21.6 Q67.4,23 70,26 Q78,96 82,168 L86,240 L75,240 L72,168 Q69,96 64,21.6 Z" fill="${W.shade}"/>` +
      `<path d="M48.6,150 L50.4,108 Q58,90 65.6,108 L64,109.6 Q58,95.6 52.8,109.2 L51.4,150 Z" fill="${deep}"/>` +
      `<path d="M44.6,40 Q58,42.6 71.8,40 M40.8,84 Q58,87 75.8,84 M37.4,130 L49.4,130.4 M67.2,130.4 L79.4,130 M33.6,204 Q58,207.6 84,204" fill="none" stroke="${W.ink}" stroke-width="0.8" opacity="0.5"/>` +
      `<path d="${outer}" fill="none" stroke="${W.ink}" stroke-width="1.6" stroke-linejoin="round"/><path d="${hole}" fill="none" stroke="${W.ink}" stroke-width="1.2" stroke-linejoin="round"/>`;
    // the yard itself, and a small dome on the head of the pylon
    s += ytBody('M36,19 L82,19 L81,22.4 L37,22.4 Z', m, 'M66,19 L82,19 L81,22.4 L66,22.4 Z', null, 1.1) + `<circle cx="58" cy="12.6" r="7.4" fill="${W.base}"/><path d="M61.7,6.2 A7.4,7.4 0 0 1 54.3,19 A9.6,9.6 0 0 0 61.7,6.2 Z" fill="${W.shade}"/><circle cx="58" cy="12.6" r="7.4" fill="none" stroke="${W.ink}" stroke-width="1.3"/>`;
    // the dark sensor band, with its row of lamps
    s += `<path d="M42.5,62 Q58,65 73.9,62 L74.8,72 Q58,75 41.6,72 Z" fill="${YT_GLASS}" stroke="${W.ink}" stroke-width="0.9" stroke-linejoin="round"/><path d="M45.4,64.4 Q52,65.8 58,66" fill="none" stroke="${bcArt.light(YT_GLASS)}" stroke-width="1.2" stroke-linecap="round" opacity="0.8"/>` +
      `<circle cx="48.6" cy="69" r="1.1" fill="${YT_B.foam}"/><circle cx="58" cy="69.8" r="1.1" fill="${YT_GLOW}">${ytEase('opacity', '1;0.2;1', 1.9)}</circle><circle cx="67.4" cy="69" r="1.1" fill="${YT_B.foam}"/>`;
    // an inspection hatch, and handholds up the port leg
    s += `<path d="M53,45 L63,45 Q65,45 65,47 L65,54 Q65,56 63,56 L53,56 Q51,56 51,54 L51,47 Q51,45 53,45 Z" fill="none" stroke="${W.ink}" stroke-width="0.8" opacity="0.6"/><circle cx="62" cy="50.4" r="1" fill="${m.ink}"/>`;
    [114, 122, 138, 146].forEach((y) => { s += `<path d="M40.6,${y} h7" stroke="${m.ink}" stroke-width="2.4" stroke-linecap="round"/><path d="M40.6,${y - 0.3} h7" stroke="${m.hi}" stroke-width="1" stroke-linecap="round"/>`; });
    // the radar: a bracket off the starboard face, and the bar turning on it
    s += ytBody('M72,45 L112,39.6 L112,43.6 L73,52 Z', W, 'M73,48.6 L112,41.8 L112,43.6 L73,52 Z', null, 1.3) + `<path d="M75,62 L96,45" stroke="${W.ink}" stroke-width="2.6" stroke-linecap="round"/><path d="M75,62 L96,45" stroke="${W.shade}" stroke-width="1.2" stroke-linecap="round"/>` +
      ytBody('M93,40.8 L103,39.4 L102,31.4 L94,32 Z', m, 'M99,40 L103,39.4 L102,31.4 L98.6,31.7 Z', null, 1.1);
    s += `<g transform="translate(98,27.8)"><g>${ytMove('scale', '1 1;0.14 1;1 1', 3.1)}` + ytBody('M-27,-3.6 L27,-3.6 Q29.4,-3.6 29.4,0 Q29.4,3.6 27,3.6 L-27,3.6 Q-29.4,3.6 -29.4,0 Q-29.4,-3.6 -27,-3.6 Z', W, 'M-29.2,1 L29.2,1 Q29,3.6 27,3.6 L-27,3.6 Q-29,3.6 -29.2,1 Z', null, 1.3) +
      `<path d="M-24,-1.2 L24,-1.2 L24,0.2 L-24,0.2 Z" fill="${YT_GLASS}"/></g></g></g>`;
  }
  // THE ARM: top face lit, front face in shade with its dark sensor strip
  s += ytBody('M-20,153 L520,163 L520,172 L-20,158 Z', { base: W.hi, ink: W.ink }, null, null, 1.6);
  s += ytBody('M-20,158 L520,172 L520,190 L-20,168 Z', { base: W.shade, shade: deep, ink: W.ink }, 'M-20,165.4 L520,185.4 L520,190 L-20,168 Z', null, 1.6);
  s += `<path d="M150,166.6 L430,175.6 L430,179 L150,169 Z" fill="${YT_GLASS}"/><path d="M170,168.2 l22,0.8 M262,171.2 l12,0.4 M360,174.4 l30,1" stroke="${bcArt.light(YT_GLASS)}" stroke-width="1" stroke-linecap="round" opacity="0.8"/>`;
  // non-slip tread where a person sits, panel seams, bolts
  s += `<path d="M290,160 L424,162.5 L426,168.2 L288,164.8 Z" fill="${m.base}" opacity="0.45"/><path d="M300,160.6 l-1.4,4.2 M316,160.9 l-1.4,4.4 M348,161.5 l-1.4,4.6 M380,162 l-1.4,4.8 M412,162.6 l-1.4,5" stroke="${m.shade}" stroke-width="0.7" opacity="0.7"/>`;
  [214, 318, 444].forEach((x) => {
    s += `<path d="M${x},${ytN(ytArmBack(x))} L${x - 1.6},${ytN(ytArmLip(x))} L${x - 1.6},${ytN(ytArmFoot(x))}" fill="none" stroke="${W.ink}" stroke-width="0.8" opacity="0.5"/>` +
      `<circle cx="${x + 3.4}" cy="${ytN(ytArmLip(x) + 3)}" r="1.1" fill="${m.shade}"/><circle cx="${x + 3.4}" cy="${ytN(ytArmFoot(x) - 3)}" r="1.1" fill="${m.shade}"/>`;
  });
  if (!o.close) {
    // the fairing where arm meets pylon
    s += `<g transform="translate(${YT_SIDE},0)">` + ytBody('M29,150.6 L88,151.8 L88,176 L29,173.6 Z', W, 'M29,165.4 L88,167.4 L88,176 L29,173.6 Z', 'M29,150.6 L88,151.8 L88,155.4 L29,154.2 Z', 1.6) +
      `<path d="M58,155 L58,174.6" stroke="${W.ink}" stroke-width="0.8" opacity="0.5"/><circle cx="35" cy="159" r="1.5" fill="${m.ink}"/><circle cx="35" cy="169" r="1.5" fill="${m.ink}"/><circle cx="82" cy="160.2" r="1.5" fill="${m.ink}"/><circle cx="82" cy="170.6" r="1.5" fill="${m.ink}"/></g>`;
    // the domes the arm carries
    s += ytDome(-9, 21) + ytDome(112, 16);
  }
  s += ytDome(170, 5);
  // a whip aerial, bending to the wind
  s += `<g>${ytMove('rotate', '-1.4 189 160;2.4 189 160;-1.4 189 160', 2.45)}<path d="M189,160 L191,92" stroke="${m.ink}" stroke-width="1.5" stroke-linecap="round"/><circle cx="191" cy="91" r="1.6" fill="${c.base}" stroke="${c.ink}" stroke-width="0.6"/></g><path d="M185.6,160.8 L192.4,161 L191.2,154.8 L187,154.8 Z" fill="${m.base}" stroke="${m.ink}" stroke-width="1"/>`;
  // a safety tether left clipped round the arm
  const tx = o.close ? 414 : 148;
  s += ytBody(`M${tx},${ytN(ytArmBack(tx) - 0.8)} L${tx + 8},${ytN(ytArmBack(tx + 8) - 0.8)} L${tx + 8},${ytN(ytArmFoot(tx + 8) + 0.8)} L${tx},${ytN(ytArmFoot(tx) + 0.8)} Z`, bcArt.tone(YT_B.accentDeep), `M${tx + 5},${ytN(ytArmBack(tx + 5) - 0.8)} L${tx + 8},${ytN(ytArmBack(tx + 8) - 0.8)} L${tx + 8},${ytN(ytArmFoot(tx + 8) + 0.8)} L${tx + 5},${ytN(ytArmFoot(tx + 5) + 0.8)} Z`, null, 1.2) +
    `<ellipse cx="${tx + 4}" cy="${ytN(ytArmFoot(tx + 4) + 7)}" rx="3" ry="5.4" fill="none" stroke="${m.ink}" stroke-width="2.6"/><ellipse cx="${tx + 4}" cy="${ytN(ytArmFoot(tx + 4) + 7)}" rx="3" ry="5.4" fill="none" stroke="${m.hi}" stroke-width="1.1"/>`;
  // a coil of spare line hung under the arm, its tail in the wind
  s += `<g transform="translate(206,177)"><ellipse cx="0" cy="14" rx="9" ry="13" fill="none" stroke="${rope.ink}" stroke-width="5.4"/><ellipse cx="0" cy="14" rx="9" ry="13" fill="none" stroke="${rope.base}" stroke-width="3.6"/><ellipse cx="0" cy="14" rx="9" ry="13" fill="none" stroke="${rope.shade}" stroke-width="0.8"/><ellipse cx="0.8" cy="14" rx="6.6" ry="10.6" fill="none" stroke="${rope.hi}" stroke-width="0.9" opacity="0.7"/>` +
    `<path d="M-4,0 L4,0 L4,5 L-4,5 Z" fill="${m.shade}" stroke="${m.ink}" stroke-width="1"/><g>${ytMove('rotate', '-6 6 27;14 6 27;-6 6 27', 1.9)}<path d="M6,27 q8,4 16,1" fill="none" stroke="${rope.ink}" stroke-width="3.4" stroke-linecap="round"/><path d="M6,27 q8,4 16,1" fill="none" stroke="${rope.base}" stroke-width="1.9" stroke-linecap="round"/></g></g>`;
  return s;
}

// ----------------------------------------------------------------------------
// MADDIE'S PLACE, on the starboard arm. She is out of frame to the right; what
// she brought up with her is here. Everything sits on the arm's top face
// (ytSparTop works out the height at any x) or hangs from it.
// ----------------------------------------------------------------------------
function ytMug(x, s) {
  const y = ytSparTop(x) + 0.4, t = bcArt.tone(YT_B.metal);
  let g = `<ellipse cx="1" cy="0" rx="9" ry="1.8" fill="${YT_DARK}" opacity="0.3"/>` +
    `<path d="M5.6,-10 C12,-11 12,-2 5,-3" fill="none" stroke="${t.ink}" stroke-width="3.4" stroke-linecap="round"/><path d="M5.6,-10 C12,-11 12,-2 5,-3" fill="none" stroke="${t.shade}" stroke-width="1.7" stroke-linecap="round"/>` +
    ytBody('M-6,-13 L-5.4,-1 Q0,1 5.4,-1 L6,-13 Z', t, 'M2.4,-13 L6,-13 L5.4,-1 Q3.6,-0.2 2,0 Z', 'M-5,-12 L-4.2,-12 L-3.6,-2 L-4.4,-2 Z', 1.3) +
    `<ellipse cx="0" cy="-13" rx="6" ry="1.5" fill="${t.hi}" stroke="${t.ink}" stroke-width="1"/><ellipse cx="0" cy="-12.8" rx="4.8" ry="1" fill="${YT_B.coffee}"/><path d="M-6,-10.4 Q0,-8.8 6,-10.4" fill="none" stroke="${bcArt.shade(YT_B.seaDeep, 0.2)}" stroke-width="1.2"/>`;
  // steam, torn off to the right by the wind
  [[2.1, 0], [2.6, 0.9], [1.8, 1.5]].forEach((q) => { g += `<path d="M0,-15 q3,-4 8,-4 t9,-3" fill="none" stroke="${YT_B.steam}" stroke-width="1.3" stroke-linecap="round" opacity="0">${ytMove('translate', '0,0;8,-3;20,-5', q[0], q[1])}${ytEase('opacity', '0;0.7;0', q[0], q[1])}</path>`; });
  return `<g transform="translate(${x},${ytN(y)}) scale(${s})">${g}</g>`;
}
// The tin mug again, from straight above.
function ytMugTop(x, y) {
  const t = bcArt.tone(YT_B.metal);
  let g = `<ellipse cx="3" cy="2.8" rx="8.6" ry="7" fill="${YT_DARK}" opacity="0.26"/>` +
    `<path d="M6,-1.6 C13,-3 13,5 6.4,3.2" fill="none" stroke="${t.ink}" stroke-width="3.2" stroke-linecap="round"/><path d="M6,-1.6 C13,-3 13,5 6.4,3.2" fill="none" stroke="${t.shade}" stroke-width="1.6" stroke-linecap="round"/>` +
    `<ellipse cx="0" cy="0" rx="7.2" ry="6.4" fill="${t.base}" stroke="${t.ink}" stroke-width="1.3"/><path d="M-5.6,3.9 A7.2,6.4 0 0 0 6.6,2.6 A8.6,7.4 0 0 1 -5.6,3.9 Z" fill="${t.shade}"/>` +
    `<ellipse cx="0" cy="-0.3" rx="5.4" ry="4.7" fill="${YT_B.coffee}" stroke="${t.ink}" stroke-width="0.8"/><path d="M-3.6,-2.2 A4.4,3.6 0 0 1 0.4,-3.9" fill="none" stroke="${t.hi}" stroke-width="0.9" stroke-linecap="round" opacity="0.5"/>`;
  [[2.2, 0.2], [2.7, 1.1]].forEach((q) => { g += `<path d="M0,-1 q3,-4 8,-4 t9,-3" fill="none" stroke="${YT_B.steam}" stroke-width="1.3" stroke-linecap="round" opacity="0">${ytMove('translate', '0,0;8,-3;20,-5', q[0], q[1])}${ytEase('opacity', '0;0.7;0', q[0], q[1])}</path>`; });
  return `<g transform="translate(${x},${ytN(y)})">${g}</g>`;
}
function ytSpyglassAt(x, y, s, rot) {
  const b = bcArt.tone(YT_BRASS), lt = bcArt.tone(bcArt.shade(YT_B.accentDeep, 0.3));
  return `<g transform="translate(${x},${ytN(y)}) scale(${s}) rotate(${rot})"><ellipse cx="2" cy="0.4" rx="27" ry="1.9" fill="${YT_DARK}" opacity="0.3"/>` +
    ytBody('M-26,-7.6 L-6,-8 L-6,-0.4 L-26,-0.8 Z', lt, 'M-26,-2.6 L-6,-2.4 L-6,-0.4 L-26,-0.8 Z', 'M-26,-7.6 L-6,-8 L-6,-6.8 L-26,-6.4 Z', 1.2) +
    ytBody('M-6,-7.2 L10,-6.8 L10,-1.2 L-6,-1 Z', b, 'M-6,-2.6 L10,-2.8 L10,-1.2 L-6,-1 Z', 'M-6,-7.2 L10,-6.8 L10,-5.8 L-6,-6.2 Z', 1.2) +
    ytBody('M10,-6.2 L24,-5.8 L24,-2 L10,-1.8 Z', b, 'M10,-3 L24,-3.2 L24,-2 L10,-1.8 Z', 'M10,-6.2 L24,-5.8 L24,-5 L10,-5.4 Z', 1.2) +
    ytBody('M-28.4,-8.4 L-25.4,-8.4 L-25.4,0 L-28.4,0 Z', b, null, null, 1.1) + ytBody('M-7.4,-8.6 L-5,-8.6 L-5,0.2 L-7.4,0.2 Z', b, null, null, 1.1) + ytBody('M23,-6.6 L26,-6.6 L26,-1.4 L23,-1.4 Z', b, null, null, 1.1) + '</g>';
}
function ytSpyglass(x, s) { return ytSpyglassAt(x, ytSparTop(x) + 0.8, s, 1.3); }
function ytSeat(o) {
  o = o || {};
  const c = bcArt.tone(YT_B.accent), st = bcArt.tone(YT_B.canvas);
  let s = '';
  // the lantern she climbed up with, hung under the arm and swinging
  if (o.lantern !== false) {
    s += `<g>${ytMove('rotate', '-5 258 180;7 258 180;-5 258 180', 2.9)}` + bcArt.prop('lantern', { x: 258, y: 180, hang: true, lit: false, biome: 'beach', depth: 'fg', scale: 1.1 }) + '</g>';
    s += `<path d="M254,176 L262,176 L262,181 L254,181 Z" fill="${bcArt.tone(YT_B.metal).shade}" stroke="${bcArt.tone(YT_B.metal).ink}" stroke-width="1"/>`;
  }
  s += ytSpyglass(332, 1) + ytMug(392, 1.15);
  // her blanket, folded over the arm where she sits: it runs out of frame
  const top = ytSparTop(436), d = `M434,${ytN(top - 3)} Q470,${ytN(top - 6)} 520,${ytN(top - 4)} L520,222 Q494,228 470,220 Q452,226 438,216 Q440,196 434,${ytN(top - 3)} Z`;
  s += ytBody(d, c, `M434,${ytN(top - 3)} Q440,196 438,216 Q446,221 452,222 Q450,196 446,${ytN(top - 2)} Z`, `M434,${ytN(top - 3)} Q470,${ytN(top - 6)} 520,${ytN(top - 4)} L520,${ytN(top + 2)} Q470,${ytN(top)} 436,${ytN(top + 3)} Z`, 1.6);
  s += `<path d="M440,${ytN(top + 14)} Q480,${ytN(top + 10)} 520,${ytN(top + 13)} M440,${ytN(top + 22)} Q480,${ytN(top + 18)} 520,${ytN(top + 21)}" fill="none" stroke="${st.base}" stroke-width="3.2" opacity="0.85"/>`;
  s += `<path d="M462,${ytN(top + 4)} Q466,200 470,220 M492,${ytN(top + 2)} Q494,200 498,224" fill="none" stroke="${c.shade}" stroke-width="1"/>`;
  // the loose corner, which the wind keeps lifting
  s += `<g>${ytMove('rotate', '-4 438 214;9 438 214;-4 438 214', 1.5)}` + ytBody('M438,214 Q428,222 422,236 Q436,236 452,222 Z', c, 'M438,214 Q444,224 452,222 Q442,232 430,236 Q438,226 438,214 Z', null, 1.4) + '</g>';
  return s;
}
// One perch, two beats: the sea, the yacht's own decks far below, then the
// mast and Maddie's things in front of them. o.mid goes between (gulls).
function ytMasthead(p, o) {
  o = o || {};
  return ytSea(p, o) + bcArt.layer('mid', ytYacht(YT_FORE, { umin: 1, side: 1, sun: [-1, 0.9], chain: true }), 'beach') + (o.mid || '') +
    `<g transform="translate(0,${YT_DROP})">` + ytMast(p, o) + ytSeat(o) + '</g>';
}

// Scene 0: out at the top of the mast. The island is a long way off, the bow
// and its helipad are a long way down, the wind is in everything, and somebody
// was here first.
STORY_SCENES['yacht_0'] = YT_OPEN + ytMasthead('yt0', { mid: ytGull(408, 150, 0.9, 40, 9, 17) + ytGull(424, 226, 1.3, 46, 10, 23, YT_B.foam) }) +
  ytGust(110, 56, 90, 2.75, 0) + ytGust(200, 118, 120, 3.1, 0.9) + ytGust(300, 236, 120, 2.25, 1.6) + ytGust(300, 36, 80, 2.9, 2.2) + ytGust(340, 140, 110, 3.4, 0.4) +
  '</svg>';

// ----------------------------------------------------------------------------
// STRAIGHT DOWN. The sea from above, and the arm and masthead we are sitting
// on along the bottom of the frame. Looking straight down the pylon hides
// under its own cap, so there is no pole in this view: only the cap, with the
// radar turning on its bracket, a dome, the anchor light and the pennant.
// ----------------------------------------------------------------------------
function ytSeaBelow(p) {
  const r = ytRng(11);
  let s = `<defs><radialGradient id="${p}-sea" cx="0.5" cy="0.4" r="0.8"><stop offset="0" stop-color="${YT_B.sea}"/><stop offset="0.6" stop-color="${bcArt.mix(YT_B.sea, YT_B.seaDeep, 0.6)}"/><stop offset="1" stop-color="${bcArt.shade(YT_B.seaDeep, 0.2)}"/></radialGradient></defs>`;
  s += `<rect width="500" height="260" fill="url(#${p}-sea)"/>`;
  // the swell from above: short curved marks, all running the wind's way
  let d1 = '', d2 = '';
  for (let i = 0; i < 90; i++) { const x = r() * 520 - 10, y = r() * 270 - 5, l = 8 + r() * 16; if (i % 3) d1 += `M${ytN(x)},${ytN(y)} q${ytN(l * 0.5)},${ytN(-2 - r() * 2)} ${ytN(l)},0 `; else d2 += `M${ytN(x)},${ytN(y)} q${ytN(l * 0.5)},${ytN(-2 - r() * 2)} ${ytN(l)},0 `; }
  s += `<g>${ytMove('translate', '0,0;9,2;0,0', 5.3)}<path d="${d1}" fill="none" stroke="${YT_B.swell}" stroke-width="1" stroke-linecap="round" opacity="0.4"/></g><g>${ytMove('translate', '0,0;13,3;0,0', 6.7, 1.1)}<path d="${d2}" fill="none" stroke="${YT_B.foam}" stroke-width="1.1" stroke-linecap="round" opacity="0.5"/></g>`;
  // the sun on the water, up and to the left where the light comes from
  [[156, 14, 16], [186, 26, 22], [150, 36, 12], [214, 12, 14], [236, 30, 18], [176, 46, 20], [262, 16, 10]].forEach((g, i) => { s += `<path d="M${g[0]},${g[1]} h${g[2]}" stroke="${YT_B.sun}" stroke-width="${ytN(1.3 + (i % 3) * 0.3)}" stroke-linecap="round" opacity="0.4">${ytEase('opacity', '0.15;0.75;0.15', ytN(2.1 + i * 0.41), ytN(i * 0.5))}</path>`; });
  return s;
}
function ytArmBelow(p) {
  const W = YT_W, m = bcArt.tone(YT_B.metal), c = bcArt.tone(YT_RED), st = bcArt.tone(YT_B.canvas), rope = bcArt.tone(YT_ROPE);
  const yT = (x) => 232 - (x + 20) / 15, yB = (x) => 266 - (x + 20) / 18, yC = (x) => (yT(x) + yB(x)) / 2;
  let s = `<defs><radialGradient id="${p}-nav"><stop offset="0" stop-color="${YT_B.flame}" stop-opacity="0.85"/><stop offset="1" stop-color="${YT_B.flame}" stop-opacity="0"/></radialGradient></defs>`;
  // the radar, out on its bracket over the water, turning
  s += ytBody('M66,214 L58,190 L72,187 L82,210 Z', W, 'M75,212 L66,188.4 L72,187 L82,210 Z', null, 1.3) + `<ellipse cx="68" cy="191" rx="10" ry="1.8" fill="${YT_DARK}" opacity="0.2"/><circle cx="65" cy="186" r="8" fill="${m.base}" stroke="${m.ink}" stroke-width="1.2"/>`;
  s += `<g transform="translate(65,186)"><g><animateTransform attributeName="transform" type="rotate" values="0 0 0;360 0 0" dur="4.6s" repeatCount="indefinite"/>` +
    ytBody('M-28,-3.8 L28,-3.8 Q30.6,-3.8 30.6,0 Q30.6,3.8 28,3.8 L-28,3.8 Q-30.6,3.8 -30.6,0 Q-30.6,-3.8 -28,-3.8 Z', W, 'M-30.4,1.2 L30.4,1.2 Q30,3.8 28,3.8 L-28,3.8 Q-30,3.8 -30.4,1.2 Z', null, 1.3) + `<path d="M-25,-1.2 L25,-1.2 L25,0.2 L-25,0.2 Z" fill="${YT_GLASS}"/><circle cx="0" cy="0" r="2.4" fill="${m.shade}" stroke="${m.ink}" stroke-width="0.8"/></g></g>`;
  // the arm: its top face, the thickness of it along the near edge
  s += ytBody(`M-20,${ytN(yT(-20))} L520,${ytN(yT(520))} L520,${ytN(yB(520))} L-20,${ytN(yB(-20))} Z`, W, `M-20,${ytN(yB(-20) - 7)} L520,${ytN(yB(520) - 7)} L520,${ytN(yB(520))} L-20,${ytN(yB(-20))} Z`, null, 1.6);
  s += `<path d="M150,${ytN(yB(150) - 5)} L402,${ytN(yB(402) - 5)} L402,${ytN(yB(402) - 2.2)} L150,${ytN(yB(150) - 2.2)} Z" fill="${YT_GLASS}"/><path d="M236,${ytN(yC(236) - 5)} L398,${ytN(yC(398) - 5)} L398,${ytN(yC(398) + 4)} L236,${ytN(yC(236) + 4)} Z" fill="${m.base}" opacity="0.4"/>`;
  let tick = '';
  for (let x = 244; x < 396; x += 9) tick += `M${x},${ytN(yC(x) - 4)} l-2,7 `;
  s += `<path d="${tick}" stroke="${m.shade}" stroke-width="0.7" opacity="0.6"/>`;
  [156, 226, 410].forEach((x) => { s += `<path d="M${x},${ytN(yT(x))} L${x},${ytN(yB(x) - 7)}" stroke="${W.ink}" stroke-width="0.8" opacity="0.5"/><circle cx="${x + 4}" cy="${ytN(yT(x) + 4)}" r="1.2" fill="${m.shade}"/><circle cx="${x + 4}" cy="${ytN(yB(x) - 11)}" r="1.2" fill="${m.shade}"/>`; });
  // the head of the pylon: we are looking straight down on it, so it hides the rest
  s += ytBody('M54,262 L56,226 Q58,208 78,205 L112,203 Q134,204 138,222 L140,262 Z', W, 'M118,203.4 Q134,205 138,222 L140,262 L128,262 L126,224 Q125,211 118,203.4 Z', null, 1.6) +
    `<path d="M62,230 Q64,214 80,211.6 L110,209.8 Q128,210.6 131,226" fill="none" stroke="${W.ink}" stroke-width="0.8" opacity="0.5"/>`;
  // the little yard across it: wind cups to port, the anchor light to starboard
  s += `<path d="M66,247.4 L129,243" stroke="${m.ink}" stroke-width="4.4" stroke-linecap="round"/><path d="M66,247.4 L129,243" stroke="${m.base}" stroke-width="2.2" stroke-linecap="round"/>`;
  s += `<g transform="translate(66,247.4)"><g>${ytMove('rotate', '0 0 0;360 0 0', 1.7)}<path d="M0,0 L9,0 M0,0 L-4.5,7.8 M0,0 L-4.5,-7.8" stroke="${m.ink}" stroke-width="1.3" stroke-linecap="round"/><circle cx="9" cy="0" r="2.6" fill="${m.base}" stroke="${m.ink}" stroke-width="0.9"/><circle cx="-4.5" cy="7.8" r="2.6" fill="${m.shade}" stroke="${m.ink}" stroke-width="0.9"/><circle cx="-4.5" cy="-7.8" r="2.6" fill="${m.base}" stroke="${m.ink}" stroke-width="0.9"/></g><circle cx="0" cy="0" r="1.7" fill="${m.ink}"/></g>`;
  s += `<circle cx="129" cy="243" r="15" fill="url(#${p}-nav)">${ytEase('opacity', '0.35;0.95;0.35', 2.85)}</circle><circle cx="129" cy="243" r="4" fill="${YT_B.flame}" stroke="${m.ink}" stroke-width="0.9"/>`;
  // the small dome on the head, and the pennant streaming off its whip
  s += `<ellipse cx="101" cy="242" rx="13" ry="11" fill="${YT_DARK}" opacity="0.2"/><circle cx="97" cy="238" r="12" fill="${W.base}"/><path d="M103,227.6 A12,12 0 0 1 91,248.4 A15.6,15.6 0 0 0 103,227.6 Z" fill="${W.shade}"/><circle cx="97" cy="238" r="6.6" fill="none" stroke="${W.ink}" stroke-width="0.6" opacity="0.4"/><circle cx="97" cy="238" r="12" fill="none" stroke="${W.ink}" stroke-width="1.4"/>`;
  const fa = 'M110,224 Q124,218 138,223 Q150,227 166,221 Q152,230 138,229 Q124,225 110,229 Z', fb = 'M110,224 Q124,228 138,222 Q150,218 168,227 Q152,233 138,227 Q124,231 110,229 Z';
  s += `<path d="${fa}" fill="${c.base}" stroke="${c.ink}" stroke-width="1.1" stroke-linejoin="round">${ytEase('d', `${fa};${fb};${fa}`, 1.3)}</path><circle cx="110" cy="226.4" r="2.4" fill="${YT_BRASS}" stroke="${bcArt.ink(YT_BRASS)}" stroke-width="0.8"/>`;
  // a dome on the port arm, from above
  s += `<ellipse cx="26" cy="252" rx="22" ry="19" fill="${YT_DARK}" opacity="0.2"/><circle cx="20" cy="247" r="21" fill="${W.base}"/><path d="M30.5,228.8 A21,21 0 0 1 9.5,265.2 A27.3,27.3 0 0 0 30.5,228.8 Z" fill="${W.shade}"/><circle cx="20" cy="247" r="12" fill="none" stroke="${W.ink}" stroke-width="0.7" opacity="0.4"/><circle cx="20" cy="247" r="21" fill="none" stroke="${W.ink}" stroke-width="1.5"/>`;
  // lived in: a coil of line, a cleat, the tether, her spyglass and her mug
  [9, 6.2, 3.4].forEach((k) => { s += `<ellipse cx="186" cy="${ytN(yC(186) - 1)}" rx="${k}" ry="${ytN(k * 0.86)}" fill="none" stroke="${rope.ink}" stroke-width="3.2"/><ellipse cx="186" cy="${ytN(yC(186) - 1)}" rx="${k}" ry="${ytN(k * 0.86)}" fill="none" stroke="${rope.base}" stroke-width="1.9"/>`; });
  s += `<path d="M194,${ytN(yC(194) + 2)} q8,5 16,${ytN(yC(212) - yC(194) - 3)}" fill="none" stroke="${rope.ink}" stroke-width="3" stroke-linecap="round"/><path d="M194,${ytN(yC(194) + 2)} q8,5 16,${ytN(yC(212) - yC(194) - 3)}" fill="none" stroke="${rope.base}" stroke-width="1.7" stroke-linecap="round"/>` +
    ytBody(`M206,${ytN(yC(206) - 3.4)} L220,${ytN(yC(220) - 3.4)} L220,${ytN(yC(220) + 0.6)} L206,${ytN(yC(206) + 0.6)} Z`, m, null, null, 1.1);
  s += ytBody(`M264,${ytN(yT(264) - 1)} L272,${ytN(yT(272) - 1)} L272,${ytN(yB(272) + 1)} L264,${ytN(yB(264) + 1)} Z`, bcArt.tone(YT_B.accentDeep), `M264,${ytN(yB(264) - 7)} L272,${ytN(yB(272) - 7)} L272,${ytN(yB(272) + 1)} L264,${ytN(yB(264) + 1)} Z`, null, 1.2) +
    `<ellipse cx="268" cy="${ytN(yC(268) - 4)}" rx="3" ry="5" fill="none" stroke="${m.ink}" stroke-width="2.6"/><ellipse cx="268" cy="${ytN(yC(268) - 4)}" rx="3" ry="5" fill="none" stroke="${m.hi}" stroke-width="1.1"/>`;
  s += ytSpyglassAt(318, yC(318) + 3, 1, -3.6) + ytMugTop(372, yC(372) - 2);
  // her blanket, the same one, folded over the arm at the right
  s += '<g transform="translate(0,26)">' + ytBody('M404,174 Q460,164 520,160 L520,214 Q470,222 430,216 Q414,222 402,214 Q408,196 404,174 Z', c, 'M404,174 Q408,196 402,214 Q410,219 418,219 Q416,196 414,173 Z', 'M404,174 Q460,164 520,160 L520,167 Q460,171 405,181 Z', 1.6) +
    `<path d="M408,190 Q464,180 520,176 M407,200 Q464,190 520,186" fill="none" stroke="${st.base}" stroke-width="3.6" opacity="0.85"/><path d="M440,172 Q444,196 440,217 M478,166 Q482,192 478,219" fill="none" stroke="${c.shade}" stroke-width="1"/>` +
    `<g>${ytMove('rotate', '-4 404 212;8 404 212;-4 404 212', 1.6)}` + ytBody('M404,212 Q392,222 388,238 Q402,236 418,220 Z', c, 'M404,212 Q410,222 418,220 Q408,232 396,237 Q404,226 404,212 Z', null, 1.4) + '</g></g>';
  return s;
}

// Scene 1: "He is still down there somewhere, if you hear splashing."
// The view straight down: the whole yacht at anchor, white decks stepping down
// to the pool, the tender alongside, and the rings of something splashing.
STORY_SCENES['yacht_1'] = YT_OPEN + ytSeaBelow('yt1') +
  bcArt.layer('mid', ytYacht(YT_DOWN, { side: 1, sun: [1, 0.9], glow: true, chain: true, tender: [-50, 15], hAlong: 'v', zw: -3.4, tall: 1.4 }), 'beach') +
  (function () {
    // Benson, or the splashing at least: rings off the starboard side, and
    // again a little further aft a moment later
    const ring = (x, y, R, dur, begin) => `<ellipse cx="${x}" cy="${y}" rx="1.5" ry="1.2" fill="none" stroke="${YT_B.foam}" stroke-width="2" opacity="0">${ytEase('rx', `1.5;${ytN(R * 0.6)};${R}`, dur, begin)}${ytEase('ry', `1.2;${ytN(R * 0.5)};${ytN(R * 0.82)}`, dur, begin)}${ytEase('opacity', '0;0.95;0', dur, begin)}</ellipse>`;
    let b = ring(332, 186, 24, 2.8, 0) + ring(332, 186, 21, 3.1, 0.9) + ring(332, 186, 13, 2.5, 1.7) + ring(286, 180, 15, 3.4, 1.3) + ring(286, 180, 13, 3.9, 2.4);
    b += `<path d="M326,188 q2,-11 5,-2 q2,-13 5,-1 q2,-9 4,3 Z" fill="${YT_B.foam}" opacity="0">${ytEase('opacity', '0;0.95;0.6;0', 2.2)}</path>`;
    [[326, 180, 1.4, 0, 1.4], [338, 178, 1.2, 0.3, 1.7], [333, 174, 1, 0.6, 1.2]].forEach((q) => { b += `<circle cx="${q[0]}" cy="${q[1]}" r="${q[2]}" fill="${YT_B.foam}" opacity="0">${ytMove('translate', `0,0;${q[0] < 331 ? -4 : 4},-5;${q[0] < 331 ? -7 : 7},3`, q[4], q[3])}${ytEase('opacity', '0;1;0', q[4], q[3])}</circle>`; });
    return b;
  })() +
  // gulls, below us
  ytGull(404, 44, 1.5, 34, 20, 15) + ytGull(196, 196, 1.1, 26, 12, 19, YT_B.foam) +
  ytArmBelow('yt1') +
  ytGust(60, 60, 110, 2.55, 0.3) + ytGust(300, 34, 120, 3.05, 1.4) + ytGust(120, 150, 100, 2.4, 2.1) +
  '</svg>';

// ----------------------------------------------------------------------------
// THE COMPASS. Brass hunter case, lid thrown back, a card with a rose on it,
// a pivot pin in the middle, and no needle. Origin at the centre of the card;
// the bow (ring) is at the top. About 104 across.
// ----------------------------------------------------------------------------
function ytCompass(p) {
  const b = bcArt.tone(YT_BRASS), card = bcArt.tone(YT_B.paper), ink = YT_B.printInk;
  let s = `<defs><radialGradient id="${p}-card" cx="0.4" cy="0.36" r="0.7"><stop offset="0" stop-color="${card.hi}"/><stop offset="1" stop-color="${card.base}"/></radialGradient>` +
    `<radialGradient id="${p}-halo"><stop offset="0.55" stop-color="${YT_B.gold}" stop-opacity="0.34"/><stop offset="1" stop-color="${YT_B.gold}" stop-opacity="0"/></radialGradient></defs>`;
  // it is doing something: a slow glow off the card
  s += `<circle r="84" fill="url(#${p}-halo)">${ytEase('opacity', '0.25;0.8;0.25', 4.4)}</circle>`;
  // lid, thrown back behind the case, hinge at the top
  s += ytBody('M-40,-52 A44,24 0 0 1 40,-52 Q30,-34 0,-34 Q-30,-34 -40,-52 Z', b, 'M12,-74 A44,24 0 0 1 40,-52 Q34,-40 20,-36 Q30,-52 12,-74 Z', 'M-40,-52 A44,24 0 0 1 -8,-75.6 Q-28,-66 -34,-52 Z', 1.8);
  s += `<path d="M-26,-54 A30,15 0 0 1 26,-54" fill="none" stroke="${b.shade}" stroke-width="1.2"/>`;
  // bow and stem
  s += `<circle cx="0" cy="-66" r="9" fill="none" stroke="${b.ink}" stroke-width="6.4"/><circle cx="0" cy="-66" r="9" fill="none" stroke="${b.base}" stroke-width="3.6"/><path d="M-6.6,-71.6 A9,9 0 0 1 3,-74.6" fill="none" stroke="${b.hi}" stroke-width="1.4" stroke-linecap="round"/>`;
  s += ytBody('M-7,-58 L7,-58 L8.6,-49 L-8.6,-49 Z', b, 'M3,-58 L7,-58 L8.6,-49 L4,-49 Z', null, 1.6);
  // case
  s += `<circle r="52" fill="${b.base}"/><path d="M36,-37.6 A52,52 0 0 1 -30,42.4 A58,58 0 0 0 36,-37.6 Z" fill="${b.shade}"/><path d="M-44,-27.6 A52,52 0 0 1 16,-49.4 A60,60 0 0 0 -44,-27.6 Z" fill="${b.hi}"/><circle r="52" fill="none" stroke="${b.ink}" stroke-width="1.8"/>`;
  s += `<circle r="44" fill="${b.shade}" stroke="${b.ink}" stroke-width="1.2"/><circle r="41" fill="url(#${p}-card)" stroke="${card.ink}" stroke-width="1"/>`;
  // degree ring
  let ticks = '';
  for (let i = 0; i < 48; i++) { const a = i * Math.PI / 24, r0 = i % 12 === 0 ? 31 : i % 4 === 0 ? 34 : 36.6; ticks += `M${ytN(Math.sin(a) * r0)},${ytN(-Math.cos(a) * r0)} L${ytN(Math.sin(a) * 39.4)},${ytN(-Math.cos(a) * 39.4)} `; }
  s += `<path d="${ticks}" stroke="${ink}" stroke-width="0.9" opacity="0.8"/><circle r="29.4" fill="none" stroke="${ink}" stroke-width="0.6" opacity="0.6"/>`;
  // the rose: eight points, each split light and dark
  const pt = (a, len, wd, c1, c2) => `<g transform="rotate(${a})"><path d="M0,${-len} L${-wd},0 L0,0 Z" fill="${c1}"/><path d="M0,${-len} L${wd},0 L0,0 Z" fill="${c2}"/><path d="M0,${-len} L${-wd},0 L${wd},0 Z" fill="none" stroke="${ink}" stroke-width="0.6" stroke-linejoin="round"/></g>`;
  // printed on the card and faded: every point the same ink, so none of them
  // can be taken for a needle. North is only a small mark out on the ring.
  s += '<g opacity="0.62">';
  [45, 135, 225, 315].forEach((a) => { s += pt(a, 13, 2.8, card.shade, bcArt.mix(card.shade, ink, 0.3)); });
  [0, 90, 180, 270].forEach((a) => { s += pt(a, 22, 4, card.hi, bcArt.mix(card.shade, ink, 0.42)); });
  s += '</g>';
  s += `<path d="M0,-28 L-2.6,-23.4 L2.6,-23.4 Z" fill="${YT_B.accentDeep}" opacity="0.8"/>`;
  // where a needle would turn: the pivot pin, bare, with its little shadow
  s += `<ellipse cx="2.2" cy="2.6" rx="6.4" ry="5.8" fill="${YT_DARK}" opacity="0.22"/><circle r="5.6" fill="${b.base}" stroke="${b.ink}" stroke-width="1.2"/><circle r="2.2" fill="${b.ink}"/><circle cx="-1.9" cy="-2" r="1.3" fill="${b.hi}"/>`;
  // glass: one curved glare, and a glint that comes and goes
  s += `<path d="M-33,-12 A36,36 0 0 1 -6,-35 A44,44 0 0 0 -33,-12 Z" fill="${YT_B.foam}" opacity="0.55"/><path d="M24,28 A36,36 0 0 0 33,12" fill="none" stroke="${YT_B.foam}" stroke-width="2" stroke-linecap="round" opacity="0.35"/>`;
  s += `<path d="M-36,-40 l2.4,-8 l2.4,8 l8,2.4 l-8,2.4 l-2.4,8 l-2.4,-8 l-8,-2.4 Z" fill="${YT_B.sun}" opacity="0.5">${ytEase('opacity', '0.1;0.95;0.1', 3.1)}</path>`;
  return s;
}

// Scene 2: the compass with no needle, held out to you on its lanyard. Past it,
// the island you came from and the bow below. Her spyglass, mug and blanket on
// the arm, as before.
STORY_SCENES['yacht_2'] = YT_OPEN +
  `<g transform="translate(250,150) scale(1.5) translate(-330,-165)">` + ytMasthead('yt2', { highCloud: false, close: true, lantern: false }) + '</g>' +
  `<rect width="500" height="260" fill="${YT_B.haze}" opacity="0.1"/>` +
  ytGust(20, 60, 130, 2.8, 0.2) + ytGust(260, 226, 120, 3.3, 1.5) +
  // the lanyard comes down from the top of the frame (her side), and the
  // compass hangs on it, turning a little in the wind
  `<g transform="translate(22,0)"><g>${ytMove('rotate', '-2.6 238 -40;3.4 238 -40;-2.6 238 -40', 3.7)}` +
  `<path d="M235,-10 L226,60 M241,-10 L232,60" stroke="${bcArt.ink(YT_B.accentDeep)}" stroke-width="3.6" stroke-linecap="round"/><path d="M235,-10 L226,60 M241,-10 L232,60" stroke="${YT_B.accentDeep}" stroke-width="2" stroke-linecap="round"/>` +
  `<path d="M224,57 L234,58.6 L233,66 L223,64.4 Z" fill="${YT_BRASS}" stroke="${bcArt.ink(YT_BRASS)}" stroke-width="1.1" stroke-linejoin="round"/>` +
  `<g transform="translate(222,118) rotate(7) scale(0.88)">${ytCompass('yt2c')}</g></g></g>` +
  '</svg>';
