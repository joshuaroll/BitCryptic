// Cove story scenes — "Cluey Cove"
// Keys: cove_0 through cove_6
// DRAFT — for review only

// Every small chest in the cove is the KIT chest (bcArt 'chest', cove biome)
// wearing the same GLYPH PLATE over the kit lock: index.html says every lock
// wears an inscription where a keyhole should be. Kit local frame: origin =
// contact point, 60 wide, closed lid top y -54, lock plate on the seam at y
// -31.5. The plate is drawn in the old small-chest frame and scaled into kit
// units so it keeps its proportion of the chest. Marks are abstract only: a
// dot, an arc, a stacked pair of dots, a ripple.
//   glow: filter id to glow the marks (scene must define it), or null.
//   lit:  flicker the marks (the live lock); otherwise they sit dim.
function coveGlyphPlate(glow, lit, depth) {
  var flick = ' calcMode="spline" keyTimes="0;0.2;0.45;0.7;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1" repeatCount="indefinite"';
  var glyph = '<path d="M-3,-10.85 l0,0.01 M-2,-10.2 Q-1.2,-11.8 -0.4,-10.2 M0.7,-11.6 l0,0.01 M0.7,-10 l0,0.01 M1.7,-10.8 Q2.2,-11.6 2.7,-10.8 T3.4,-10.8" fill="none" stroke="#4af5a0" stroke-width="0.7" stroke-linecap="round"' +
    (glow ? ' filter="url(#' + glow + ')"' : '') + (lit ? '>' + '<animate attributeName="opacity" values="0.35;1;0.5;0.95;0.35" dur="2.3s"' + flick + '/></path>' : ' opacity="0.55"/>');
  var plate = '<path d="M-5,-15 L5,-15 Q5.6,-15 5.6,-14.4 L5.6,-8 Q5.6,-7.2 4.8,-7.2 L-4.8,-7.2 Q-5.6,-7.2 -5.6,-8 L-5.6,-14.4 Q-5.6,-15 -5,-15 Z" fill="#c09a3c" stroke="#4a3810" stroke-width="0.6"/>' +
    '<path d="M-3.8,-12.8 L3.8,-12.8 L3.8,-8.9 L-3.8,-8.9 Z" fill="#1a2420"/>';
  return '<g transform="translate(0 -31.5) scale(1.67) translate(0 11.1)">' + bcArt.layer(depth || 'fg', plate + glyph, 'cove') + '</g>';
}
function coveSmallChest(o, glow, lit) {
  o.biome = 'cove';
  return bcArt.prop('chest', o).replace(/<\/g>$/, coveGlyphPlate(glow, lit, o.depth) + '</g>');
}

// ============================================================================
// THE CAVE AROUND THE CHESTS (levels pass, 2026-11-17). The chests, the pool
// and the ledges were drawn properly; the rock they sit in was flat fills, so
// the cove read as a stage set. Everything below is shared dressing:
//
//   coveCavern(part)   cove_0, the big cavern: 'far', 'roof', 'ledges',
//                      'floor', 'front'
//   coveRoom(part)     the pool room at the back, which is ONE room in six
//                      beats (cove_2 is cove_1; cove_4 to cove_6 are built
//                      from cove_3): 'wall', 'roof', 'bank', 'floor', 'front'
//
// Both are built from the same small parts (coveStrata, coveCrack, coveTite,
// coveMite, coveBarnacles, coveShell, coveKelp, coveRope, covePlank, coveOar,
// coveCrab, coveDrip, coveEdgeRock), so a crack, a shell or a drip is drawn
// one way in every beat. None of them defines a gradient or a filter, so
// nothing here has an id and build() can suffix cove_3's ids without touching
// any of it. Colours are the cove's own: rock greys, pool blues, chest oak
// and paper tans already in this file. Kelp is the algae green laid thin over
// dark rock, not a new colour.
//
// Kept clear on purpose: every chest and its lock, the glyph rows on the back
// wall (cove_1 above the chest, cove_6 on the far left), and the right-hand
// corner where cove_4 to cove_6 stand the outcrop.
// ============================================================================
function cvN(v) { return Math.round(v * 100) / 100; }
function cvRng(seed) {
  var s = seed >>> 0;
  return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
// Ease-in-out on every interval. `times` overrides the even keyTimes.
function cvSpline(n, times) {
  var t = [], k = [], i;
  for (i = 0; i < n; i++) t.push(cvN(i / (n - 1)));
  for (i = 0; i < n - 1; i++) k.push('0.42 0 0.58 1');
  return ' calcMode="spline" keyTimes="' + (times || t.join(';')) + '" keySplines="' + k.join(';') + '"';
}
function cvEase(attr, values, dur, begin, times) {
  return '<animate attributeName="' + attr + '" values="' + values + '" dur="' + dur + 's"' + (begin ? ' begin="' + begin + 's"' : '') +
    ' repeatCount="indefinite"' + cvSpline(values.split(';').length, times) + '/>';
}
function cvMove(type, values, dur, begin, times) {
  return '<animateTransform attributeName="transform" type="' + type + '" values="' + values + '" dur="' + dur + 's"' + (begin ? ' begin="' + begin + 's"' : '') +
    ' repeatCount="indefinite" additive="sum"' + cvSpline(values.split(';').length, times) + '/>';
}
function cvHit(boxes, x, y, x2, y2) {
  for (var i = 0; boxes && i < boxes.length; i++) {
    var b = boxes[i];
    if (x2 > b[0] && x < b[2] && Math.max(y, y2) > b[1] && Math.min(y, y2) < b[3]) return true;
  }
  return false;
}

// Bedding lines in the rock: short runs that share one dip and break where
// the face steps. `avoid` boxes [x0,y0,x1,y1] keep them off what a beat is about.
function coveStrata(o) {
  var r = cvRng(o.seed), s = '', i, x, y, x2, y2, bow, w, op, col;
  for (i = 0; i < o.ys.length; i++) {
    x = o.x0 + r() * 26;
    while (x < o.x1 - 18) {
      x2 = Math.min(x + 22 + r() * 44, o.x1);
      y = o.ys[i] + (x - o.x0) * o.dip + (r() - 0.5) * 6;
      y2 = y + (x2 - x) * o.dip + (r() - 0.5) * 3;
      bow = (r() - 0.5) * 5; w = 0.7 + r() * 0.7; op = o.op * (0.6 + r() * 0.5); col = r() < 0.6 ? o.col : o.col2;
      if (!cvHit(o.avoid, x, y, x2, y2))
        s += '<path d="M' + cvN(x) + ',' + cvN(y) + ' Q' + cvN((x + x2) / 2) + ',' + cvN((y + y2) / 2 + bow) + ' ' + cvN(x2) + ',' + cvN(y2) +
          '" fill="none" stroke="' + col + '" stroke-width="' + cvN(w) + '" stroke-linecap="round" opacity="' + cvN(op) + '"/>';
      x = x2 + 8 + r() * 30;
    }
  }
  return s;
}

// A crack: a jagged run down the face with one branch. A dark line, and a
// thin lit lip beside it on the side the light comes from.
function coveCrack(x, y, len, seed, dark, lit, op) {
  var r = cvRng(seed), n = 3 + Math.floor(len / 14), px = x, py = y, d = 'M' + cvN(x) + ',' + cvN(y), bx = x, by = y, i;
  for (i = 0; i < n; i++) {
    px += (r() - 0.5) * 12; py += len / n * (0.7 + r() * 0.6);
    d += ' L' + cvN(px) + ',' + cvN(py);
    if (i === 1) { bx = px; by = py; }
  }
  d += ' M' + cvN(bx) + ',' + cvN(by) + ' l' + cvN((4 + r() * 6) * (r() < 0.5 ? -1 : 1)) + ',' + cvN(5 + r() * 6);
  return '<path d="' + d + '" fill="none" stroke="' + dark + '" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round" opacity="' + op + '"/>' +
    '<path d="' + d + '" fill="none" stroke="' + lit + '" stroke-width="0.5" stroke-linejoin="round" opacity="' + cvN(op * 0.45) + '" transform="translate(-1.1 0.3)"/>';
}

// A stalactite, in the idiom of the ones already on the roof: a swollen
// shoulder tapering to a needle, hanging from (x, y) down h.
function coveTite(x, y, w, h, fill, op, lit) {
  var a = w / 2;
  return '<path d="M' + cvN(x - a) + ',' + y + ' Q' + x + ',' + cvN(y - 2) + ' ' + cvN(x + a) + ',' + y + ' Q' + cvN(x + a * 0.5) + ',' + cvN(y + h * 0.5) + ' ' + cvN(x + a * 0.1) + ',' + cvN(y + h) +
    ' Q' + cvN(x - a * 0.4) + ',' + cvN(y + h * 0.5) + ' ' + cvN(x - a) + ',' + y + ' Z" fill="' + fill + '"' + (op < 1 ? ' opacity="' + op + '"' : '') + '/>' +
    (lit ? '<path d="M' + cvN(x - a * 0.45) + ',' + cvN(y + h * 0.3) + ' Q' + cvN(x - a * 0.3) + ',' + cvN(y + h * 0.6) + ' ' + cvN(x) + ',' + cvN(y + h * 0.9) + '" fill="none" stroke="' + lit + '" stroke-width="0.8" stroke-linecap="round" opacity="0.4"/>' : '');
}

// A stalagmite standing on (x, y), rising h. With `shadow` it is seated: a
// contact shadow, a lit side and a shade band. Without, it is a far silhouette.
function coveMite(x, y, w, h, fill, op, lit, shade, shadow) {
  var a = w / 2;
  return (shadow ? '<ellipse cx="' + cvN(x + 1.2) + '" cy="' + cvN(y + 0.6) + '" rx="' + cvN(a * 1.35) + '" ry="' + cvN(Math.max(1.2, a * 0.3)) + '" fill="#061420" opacity="' + shadow + '"/>' : '') +
    '<path d="M' + cvN(x - a) + ',' + y + ' Q' + cvN(x - a * 0.45) + ',' + cvN(y - h * 0.45) + ' ' + cvN(x - a * 0.1) + ',' + cvN(y - h) + ' Q' + cvN(x + a * 0.5) + ',' + cvN(y - h * 0.5) + ' ' + cvN(x + a) + ',' + y +
    ' Q' + x + ',' + cvN(y + 1.4) + ' ' + cvN(x - a) + ',' + y + ' Z" fill="' + fill + '"' + (op < 1 ? ' opacity="' + op + '"' : '') + '/>' +
    (shade ? '<path d="M' + cvN(x - a * 0.1) + ',' + cvN(y - h) + ' Q' + cvN(x + a * 0.5) + ',' + cvN(y - h * 0.5) + ' ' + cvN(x + a) + ',' + y + ' L' + cvN(x + a * 0.3) + ',' + cvN(y + 0.6) + ' Q' + cvN(x + a * 0.2) + ',' + cvN(y - h * 0.5) + ' ' + cvN(x - a * 0.1) + ',' + cvN(y - h) + ' Z" fill="' + shade + '" opacity="0.5"/>' : '') +
    (lit ? '<path d="M' + cvN(x - a * 0.72) + ',' + cvN(y - 1.5) + ' Q' + cvN(x - a * 0.4) + ',' + cvN(y - h * 0.45) + ' ' + cvN(x - a * 0.14) + ',' + cvN(y - h * 0.86) + '" fill="none" stroke="' + lit + '" stroke-width="0.8" stroke-linecap="round" opacity="0.45"/>' : '');
}

// Barnacles: a crust of small pale knobs where the tide reaches.
function coveBarnacles(x, y, n, seed, spread) {
  var r = cvRng(seed), s = '', i;
  for (i = 0; i < n; i++)
    s += '<circle cx="' + cvN(x + (r() - 0.5) * spread) + '" cy="' + cvN(y + (r() - 0.5) * spread * 0.4) + '" r="' + cvN(0.55 + r() * 0.6) + '" fill="#8a8e9a" stroke="#22222e" stroke-width="0.3" opacity="' + cvN(0.4 + r() * 0.3) + '"/>';
  return s;
}

// Loose stones on the floor: [x, y, size] each, a flat chip with a lit top.
function covePebbles(list) {
  var s = '', i, x, y, k;
  for (i = 0; i < list.length; i++) {
    x = list[i][0]; y = list[i][1]; k = list[i][2];
    s += '<path d="M' + cvN(x - 2.6 * k) + ',' + y + ' L' + cvN(x - 1.2 * k) + ',' + cvN(y - 1.9 * k) + ' L' + cvN(x + 1.5 * k) + ',' + cvN(y - 1.7 * k) + ' L' + cvN(x + 2.7 * k) + ',' + y + ' Q' + x + ',' + cvN(y + 1.1 * k) + ' ' + cvN(x - 2.6 * k) + ',' + y + ' Z" fill="' + (i % 2 ? '#3a3a4c' : '#33333f') + '"/>';
  }
  return s;
}

// A shell on the ground with its contact shadow. kind 0 scallop, 1 limpet.
function coveShell(x, y, k, rot, kind) {
  var g = '<g transform="translate(' + x + ' ' + y + ')"><ellipse cx="0.6" cy="0.5" rx="' + cvN(3.8 * k) + '" ry="' + cvN(1.1 * k) + '" fill="#061420" opacity="0.4"/><g transform="rotate(' + rot + ') scale(' + k + ')" opacity="0.82">';
  if (kind === 1) g += '<path d="M-3,0 L0,-3.4 L3,0 Q0,1 -3,0 Z" fill="#cdbd8c"/><path d="M0,-3.4 L3,0 Q1.6,0.6 0.6,0.6 Z" fill="#8a7a4c" opacity="0.6"/><path d="M0,-3.4 L-1.4,0.2 M0,-3.4 L0.2,0.5" fill="none" stroke="#8a7a4c" stroke-width="0.4" opacity="0.7"/>';
  else g += '<path d="M0,0 L-3.6,-2.2 Q-3.4,-4.6 0,-5 Q3.4,-4.6 3.6,-2.2 Z" fill="#e2d4a6"/><path d="M0,0 L3.6,-2.2 Q3.5,-3.8 2.2,-4.5 Z" fill="#8a7a4c" opacity="0.45"/><path d="M0,-0.4 L-2.4,-3.4 M0,-0.4 L-0.8,-4.6 M0,-0.4 L0.9,-4.6 M0,-0.4 L2.4,-3.5" fill="none" stroke="#8a7a4c" stroke-width="0.4" opacity="0.75"/>';
  return g + '</g></g>';
}

// Kelp washed up and left draped over rock: a ragged dark ribbon with the
// algae green laid thin over it, and a midrib.
function coveKelp(x, y, k, rot) {
  var d = 'M0,0 Q4,-3 9,-1.5 Q14,0.5 19,-2 Q23,-3.6 27,-1 Q24,1.6 19.5,1 Q14,3.6 9,1.6 Q4,0.4 0,1.6 Z';
  return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(' + k + ')">' +
    '<path d="' + d + '" fill="#1a2030"/><path d="' + d + '" fill="#4af5a0" opacity="0.2"/>' +
    '<path d="M1,0.6 Q5,-1.4 9,0 Q14,2 19,-0.6 Q23,-2 26,-1" fill="none" stroke="#4af5a0" stroke-width="0.45" opacity="0.3"/></g>';
}

// A coil of old rope, three turns and a tail, sitting in its own shadow.
function coveRope(x, y, k) {
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' +
    '<ellipse cx="0.8" cy="1.2" rx="11" ry="3.2" fill="#061420" opacity="0.4"/>' +
    '<path d="M7,-0.6 Q12,0.6 13,2 Q13.6,3 15.6,2.8" fill="none" stroke="#8a7a4c" stroke-width="1.7" stroke-linecap="round"/>' +
    '<ellipse cx="0" cy="0" rx="9" ry="2.8" fill="none" stroke="#5e4614" stroke-width="2.4"/>' +
    '<ellipse cx="0" cy="-1.6" rx="8" ry="2.5" fill="none" stroke="#8a7a4c" stroke-width="2.2"/>' +
    '<ellipse cx="0" cy="-3.1" rx="7" ry="2.2" fill="none" stroke="#9a8a58" stroke-width="2"/>' +
    '<ellipse cx="0" cy="-3.1" rx="7" ry="2.2" fill="none" stroke="#5e4614" stroke-width="1.6" stroke-dasharray="0.6 2.6" opacity="0.5"/>' +
    '<ellipse cx="0" cy="-3.1" rx="5" ry="1.3" fill="#1c1c26" opacity="0.85"/>' +
    '<path d="M-6,-3.9 Q0,-5.6 6,-3.9" fill="none" stroke="#c9b886" stroke-width="0.6" stroke-linecap="round" opacity="0.6"/></g>';
}

// A beached plank: weathered face, lit top edge, grain, and the iron band
// that once held it to a hull. (x, y) is its middle on the ground.
function covePlank(x, y, rot, len) {
  var h = len / 2, b = cvN(h * 0.42);
  return '<g transform="translate(' + x + ' ' + y + ')"><ellipse cx="1" cy="3" rx="' + cvN(h * 0.98) + '" ry="2.2" fill="#061420" opacity="0.42"/><g transform="rotate(' + rot + ')">' +
    '<path d="M' + (-h) + ',-3 L' + (h - 2) + ',-3.4 L' + h + ',-1 L' + (h - 1) + ',2.6 L' + (-h + 1) + ',3 L' + (-h - 1) + ',0.5 Z" fill="#8a7a4c"/>' +
    '<path d="M' + (-h) + ',-3 L' + (h - 2) + ',-3.4 L' + (h - 1.2) + ',-2.2 L' + (-h + 0.4) + ',-1.8 Z" fill="#c9b886" opacity="0.5"/>' +
    '<path d="M' + (-h + 1) + ',3 L' + (h - 1) + ',2.6 L' + (h - 0.6) + ',1.3 L' + (-h + 0.3) + ',1.7 Z" fill="#5e4614" opacity="0.6"/>' +
    '<path d="M' + (-h + 3) + ',-0.6 Q' + cvN(-h / 2) + ',-1.4 0,-0.5 T' + (h - 4) + ',-0.8 M' + (-h + 5) + ',0.9 Q0,0.1 ' + (h - 6) + ',0.7" fill="none" stroke="#5e4614" stroke-width="0.45" opacity="0.7"/>' +
    '<path d="M' + (-h - 1) + ',0.5 L' + (-h + 5) + ',-0.3" fill="none" stroke="#3a2c0c" stroke-width="0.6" opacity="0.7"/>' +
    '<path d="M' + cvN(b - 1.7) + ',-3.5 L' + cvN(b + 1.7) + ',-3.5 L' + cvN(b + 1.7) + ',2.8 L' + cvN(b - 1.7) + ',2.8 Z" fill="#5a4e3a"/>' +
    '<path d="M' + cvN(b - 1.1) + ',-3.2 L' + cvN(b - 1.1) + ',2.6" fill="none" stroke="#a89870" stroke-width="0.5" opacity="0.7"/>' +
    '<circle cx="' + b + '" cy="-1.6" r="0.5" fill="#b8a878"/><circle cx="' + b + '" cy="1.2" r="0.5" fill="#b8a878"/></g></g>';
}

// An old oar LYING on the ground (never stood up: no poles at a frame edge).
// (x, y) is the blade tip; `rot` near 90 lays the loom away to the right.
function coveOar(x, y, rot, k) {
  return '<g transform="translate(' + x + ' ' + y + ')"><g transform="rotate(' + rot + ') scale(' + k + ')" opacity="0.82">' +
    '<path d="M3.2,-2 L3.4,-62 L5.2,-62 L5.6,-2 Z" fill="#061420" opacity="0.35"/>' +
    '<path d="M-1,-16 L1,-16 L0.8,-62 L-0.8,-62 Z" fill="#8a6a20"/>' +
    '<path d="M-0.5,-17 L-0.4,-61" fill="none" stroke="#c09a3c" stroke-width="0.5" opacity="0.55"/>' +
    '<path d="M-3.4,0 Q-4,-9 -1.6,-17 L1.6,-17 Q4,-9 3.4,0 Q0,1.2 -3.4,0 Z" fill="#9a7526"/>' +
    '<path d="M0.4,-17 L1.6,-17 Q4,-9 3.4,0 Q2,0.6 0.6,0.7 Z" fill="#5e4614" opacity="0.6"/>' +
    '<path d="M0,-16 L0,-1" fill="none" stroke="#5e4614" stroke-width="0.5" opacity="0.6"/>' +
    '<path d="M-1.3,-40 L1.3,-40 L1.3,-37.4 L-1.3,-37.4 Z" fill="#5a4e3a"/>' +
    '<path d="M-1.3,-62 L1.3,-62 L1.3,-66 L-1.3,-66 Z" fill="#5e4614"/></g></g>';
}

// The one living thing in the cove: a small crab that sidles along its rock,
// waits, and sidles back. (x, y) is where its feet touch; dx is how far it goes.
function coveCrab(x, y, k, dx, dur, begin) {
  return '<g transform="translate(' + x + ' ' + y + ')"><g>' + cvMove('translate', '0,0;0,0;' + dx + ',0;' + dx + ',0;0,0', dur, begin, '0;0.2;0.44;0.74;1') +
    '<g transform="scale(' + k + ')">' +
    '<ellipse cx="0" cy="0.4" rx="6.6" ry="1.3" fill="#061420" opacity="0.42"/>' +
    '<path d="M-3.4,-2.2 L-6.4,-3.2 L-7.6,-0.2 M-3.8,-1.6 L-6.8,-1.7 L-7.4,0 M-3.4,-1 L-5.6,-0.5 L-6,0.2" fill="none" stroke="#a03a2a" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M3.4,-2.2 L6.4,-3.2 L7.6,-0.2 M3.8,-1.6 L6.8,-1.7 L7.4,0 M3.4,-1 L5.6,-0.5 L6,0.2" fill="none" stroke="#a03a2a" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M4,-3 L6.4,-5 Q8,-6.4 6.8,-7.8 Q5.4,-7.6 5.6,-6.2 Q4.6,-6.6 4.4,-5.4 Z" fill="#a03a2a"/>' +
    '<g>' + cvMove('rotate', '0 -4 -3;-16 -4 -3;0 -4 -3;0 -4 -3', cvN(dur * 0.41), begin, '0;0.25;0.5;1') +
    '<path d="M-4,-3 L-6.4,-5 Q-8,-6.4 -6.8,-7.8 Q-5.4,-7.6 -5.6,-6.2 Q-4.6,-6.6 -4.4,-5.4 Z" fill="#a03a2a"/></g>' +
    '<path d="M-4.4,-2.4 Q-4,-5 0,-5.2 Q4,-5 4.4,-2.4 Q3.4,-0.6 0,-0.5 Q-3.4,-0.6 -4.4,-2.4 Z" fill="#a03a2a"/>' +
    '<path d="M-4.4,-2.4 Q-3.4,-0.6 0,-0.5 Q3.4,-0.6 4.4,-2.4 Q2.6,-1.5 0,-1.5 Q-2.6,-1.5 -4.4,-2.4 Z" fill="#3a2c0c" opacity="0.45"/>' +
    '<path d="M-2.6,-4.2 Q0,-4.8 2,-4.3" fill="none" stroke="#e2d098" stroke-width="0.5" stroke-linecap="round" opacity="0.55"/>' +
    '<path d="M-1.4,-5 L-1.5,-6.3 M1.4,-5 L1.5,-6.3" fill="none" stroke="#a03a2a" stroke-width="0.5"/>' +
    '<circle cx="-1.5" cy="-6.5" r="0.55" fill="#f4efe0"/><circle cx="1.5" cy="-6.5" r="0.55" fill="#f4efe0"/>' +
    '</g></g></g>';
}

// A drip: it swells on the tip, lets go, falls faster as it goes, and where it
// lands in water a ring spreads. The ring waits one fall before its first show,
// so it never opens without a drop.
function coveDrip(x, y0, y1, dur, begin) {
  var b = begin || 0;
  return '<circle cx="' + x + '" cy="' + y0 + '" r="1" fill="#9fd8ef" opacity="0">' +
    '<animate attributeName="cy" values="' + y0 + ';' + y0 + ';' + y1 + '" dur="' + dur + 's"' + (b ? ' begin="' + b + 's"' : '') + ' repeatCount="indefinite" calcMode="spline" keyTimes="0;0.62;1" keySplines="0.42 0 0.58 1;0.6 0 1 0.55"/>' +
    cvEase('opacity', '0;0.75;0.75;0', dur, b, '0;0.45;0.97;1') + '</circle>' +
    '<g transform="translate(' + x + ' ' + y1 + ')"><ellipse cx="0" cy="0" rx="9" ry="2.2" fill="none" stroke="#9fd8ef" stroke-width="0.7" opacity="0">' +
    cvMove('scale', '0.12;1;0.12', dur, cvN(b + dur), '0;0.42;1') + cvEase('opacity', '0.6;0;0', dur, cvN(b + dur), '0;0.42;1') + '</ellipse></g>';
}

// Light thrown up off moving water onto rock: one pale ribbon that comes and goes.
function coveCaustic(d, dur, begin, hi) {
  return '<path d="' + d + '" fill="none" stroke="#7ac5e8" stroke-width="1.2" stroke-linecap="round" opacity="0.08">' + cvEase('opacity', '0.03;' + (hi || 0.18) + ';0.03', dur, begin) + '</path>';
}

// The near rock: a boulder standing at a frame edge IN FRONT of the floor, the
// one thing in each wide shot that is closer than the action. It stands on the
// cave floor (base at y) and carries the tide's marks: barnacles, a wet line,
// a strand of kelp. side 1 = left edge, -1 = right edge. Light is upper left
// either way: only the geometry mirrors, so the shaded flank swaps sides.
function coveEdgeRock(side, y, seed) {
  var x = side > 0 ? 0 : 500, f = side > 0 ? '' : ' scale(-1 1)', lit = side > 0;
  return '<g transform="translate(' + x + ' ' + y + ')' + f + '">' +
    '<ellipse cx="34" cy="0.5" rx="16" ry="2.4" fill="#061420" opacity="0.45"/>' +
    '<path d="M-2,2 L-2,-64 L10,-70 L22,-62 L29,-44 L37,-20 L42,2 Z" fill="#3a3a4c"/>' +
    '<path d="M-2,-64 L10,-70 L22,-62 L16,-55 L4,-58 L-2,-53 Z" fill="#5c5c72" opacity="0.5"/>' +
    '<path d="M22,-62 L29,-44 L37,-20 L42,2 L27,2 L24,-22 L16,-55 Z" fill="' + (lit ? '#2a2a3a' : '#4a4a5c') + '" opacity="' + (lit ? '0.8' : '0.35') + '"/>' +
    (lit ? '' : '<path d="M-2,-53 L4,-58 L8,-34 L5,2 L-2,2 Z" fill="#2a2a3a" opacity="0.7"/>') +
    '<path d="M4,-58 L8,-34 L5,-10 M16,-55 L24,-22 L27,2" fill="none" stroke="#2a2a3a" stroke-width="1.2" stroke-linejoin="round" opacity="0.6"/>' +
    '<path d="M12,-50 L15,-38 L11,-27 L14,-14 M15,-38 L19,-32" fill="none" stroke="#1f1f2a" stroke-width="0.9" stroke-linejoin="round" opacity="0.7"/>' +
    '<path d="M-2,-64 L10,-70 L22,-62 L29,-44 L37,-20 L42,2" fill="none" stroke="#1f1f2a" stroke-width="1" stroke-linejoin="round"/>' +
    '<path d="M0,-9 Q14,-12 26,-8 Q34,-6 40,-7" fill="none" stroke="#1f1f2a" stroke-width="2.2" stroke-linecap="round" opacity="0.4"/>' +
    '<path d="M2,-6.4 Q16,-9 30,-5.4" fill="none" stroke="#7ac5e8" stroke-width="0.6" stroke-linecap="round" opacity="0.2"/>' +
    coveBarnacles(12, -4, 5, seed, 18) + coveBarnacles(31, -3.5, 4, seed + 7, 10) +
    coveKelp(6, -19, 0.62, 24) +
    '</g>';
}

// A storm lantern somebody carried in and set down: iron frame, brass cap,
// one small flame. The warm light in the big cavern. Its glow is the scene's
// own gradient (`glow`, an id the scene defines), so the lantern has no ids.
function coveLantern(x, y, k, glow) {
  return '<g transform="translate(' + x + ' ' + y + ')">' +
    '<circle cx="0" cy="' + cvN(-8 * k) + '" r="' + cvN(30 * k) + '" fill="url(#' + glow + ')" opacity="0.55">' + cvEase('opacity', '0.42;0.62;0.46;0.6;0.42', 3.1) + '</circle>' +
    '<ellipse cx="0.6" cy="0.6" rx="' + cvN(6.4 * k) + '" ry="' + cvN(1.5 * k) + '" fill="#061420" opacity="0.45"/>' +
    '<g transform="scale(' + k + ')">' +
    '<path d="M-5,0 L5,0 L4.4,-2.6 L-4.4,-2.6 Z" fill="#5a4e3a"/>' +
    '<path d="M-3.6,-2.6 L3.6,-2.6 L3,-13 L-3,-13 Z" fill="#c09a3c" opacity="0.35"/>' +
    '<path d="M0,-4 Q-1.9,-6.6 0,-11 Q1.9,-6.6 0,-4 Z" fill="#ffd700"><animate attributeName="opacity" values="0.8;1;0.85;1;0.8" dur="3.1s" repeatCount="indefinite"' + cvSpline(5) + '/></path>' +
    '<path d="M0,-4.6 Q-0.9,-6.4 0,-8.8 Q0.9,-6.4 0,-4.6 Z" fill="#fff0a0" opacity="0.9"/>' +
    '<path d="M-3.8,-2.6 L-3.2,-13 M3.8,-2.6 L3.2,-13" fill="none" stroke="#4e4434" stroke-width="0.9"/>' +
    '<path d="M-3.4,-7.6 L3.4,-7.6" fill="none" stroke="#4e4434" stroke-width="0.6" opacity="0.8"/>' +
    '<path d="M-4.6,-13 L4.6,-13 L2.6,-16.4 L-2.6,-16.4 Z" fill="#5a4e3a"/>' +
    '<path d="M-4.6,-13 L-2.6,-16.4 L-1.4,-16.4 L-3,-13 Z" fill="#a89870" opacity="0.7"/>' +
    '<path d="M-2.4,-16.6 Q0,-22.4 2.4,-16.6" fill="none" stroke="#4e4434" stroke-width="0.9" stroke-linecap="round"/>' +
    '</g></g>';
}

// ---------------------------------------------------------------------------
// cove_0, the big cavern. Parts go in back to front: 'far' behind the roof,
// 'roof' among the stalactites, 'ledges' on the two wall shelves, 'floor'
// over the cave floor, 'front' last.
// ---------------------------------------------------------------------------
function coveCavern(part) {
  var s = '';
  if (part === 'far') {
    // the cavern goes on: a far wall with a darker passage in it, a far floor
    // with stalagmites standing on it, and a thread of water light
    s += '<path d="M124,222 L146,166 L174,136 L210,118 L252,112 L294,118 L328,134 L354,160 L374,194 L388,222 Z" fill="#122839" opacity="0.32"/>' +
      '<path d="M222,222 L228,178 L244,158 L262,153 L282,159 L296,180 L302,222 Z" fill="#0e1e30" opacity="0.5"/>' +
      '<path d="M146,166 L174,136 L210,118 L252,112 L294,118" fill="none" stroke="#506073" stroke-width="1" stroke-linejoin="round" opacity="0.16"/>' +
      coveTite(204, 58, 6, 40, '#122839', 0.5) + coveTite(264, 62, 5, 30, '#122839', 0.45) + coveTite(338, 56, 6, 36, '#122839', 0.5) +
      coveMite(274, 218, 9, 22, '#122839', 0.6) + coveMite(322, 219, 11, 30, '#122839', 0.6) + coveMite(352, 220, 8, 17, '#122839', 0.55) + coveMite(254, 217, 6, 12, '#122839', 0.5) +
      '<path d="M250,214 Q290,211 344,215" fill="none" stroke="#7ac5e8" stroke-width="0.7" stroke-linecap="round" opacity="0.14"/>' +
      // bedding and cracks on the two receding faces
      coveStrata({ seed: 5, x0: 4, x1: 118, ys: [58, 74, 96, 118, 204], dip: 0.07, col: '#506073', col2: '#122839', op: 0.34 }) +
      coveStrata({ seed: 9, x0: 392, x1: 498, ys: [62, 84, 104, 186, 204], dip: -0.07, col: '#506073', col2: '#122839', op: 0.34 }) +
      coveCrack(98, 92, 44, 3, '#122839', '#506073', 0.6) + coveCrack(406, 176, 34, 8, '#122839', '#506073', 0.55);
  } else if (part === 'roof') {
    // more of the roof hangs: small ones off the lumps, in the roof's own dark
    s += coveTite(30, 44, 7, 22, '#0e1828', 1, '#2c405a') + coveTite(130, 50, 6, 20, '#0e1828', 1, '#2c405a') + coveTite(182, 52, 7, 23, '#0e1828', 1, '#2c405a') +
      coveTite(280, 52, 6, 22, '#0e1828', 1, '#2c405a') + coveTite(332, 50, 7, 21, '#0e1828', 1, '#2c405a') + coveTite(382, 48, 6, 20, '#0e1828', 1, '#2c405a') +
      '<path d="M26,12 Q80,19 134,11 M190,17 Q250,24 312,15 M362,11 Q420,19 482,13" fill="none" stroke="#1a2a3a" stroke-width="1.2" stroke-linecap="round" opacity="0.6"/>' +
      '<path d="M64,5 Q130,10 204,4 M270,7 Q350,12 444,5" fill="none" stroke="#1a2a3a" stroke-width="0.8" stroke-linecap="round" opacity="0.45"/>';
  } else if (part === 'ledges') {
    // side walls: a crack each, and the tide's crust at their feet
    s += coveCrack(12, 190, 30, 21, '#1c1c26', '#4a4a5c', 0.7) + coveCrack(488, 176, 34, 24, '#1c1c26', '#4a4a5c', 0.7) +
      // left shelf: bedding on its face, loose stones, and a coil of rope
      '<path d="M8,171 Q50,175 98,179 M30,176 Q62,180 92,182" fill="none" stroke="#1c1c26" stroke-width="0.9" stroke-linecap="round" opacity="0.7"/>' +
      '<path d="M46,172 L50,178 L45,183" fill="none" stroke="#1c1c26" stroke-width="0.9" stroke-linejoin="round" opacity="0.8"/>' +
      covePebbles([[14, 161, 0.8], [112, 171, 0.9], [124, 174.5, 0.7], [56, 166, 0.6]]) +
      coveRope(36, 164.5, 0.66) +
      coveKelp(104, 172, 0.5, 14) +
      // right shelf: the same, with a shell where the rope would be
      '<path d="M398,162 Q450,158 494,155 M410,166 Q446,164 480,160" fill="none" stroke="#1c1c26" stroke-width="0.9" stroke-linecap="round" opacity="0.7"/>' +
      '<path d="M448,159 L452,164 L447,168" fill="none" stroke="#1c1c26" stroke-width="0.9" stroke-linejoin="round" opacity="0.8"/>' +
      covePebbles([[384, 159.5, 0.7], [470, 147, 0.8], [486, 146, 0.6], [438, 152, 0.6]]) +
      coveShell(454, 151, 0.7, -12, 0) +
      coveBarnacles(392, 165.5, 4, 31, 14) + coveBarnacles(118, 180.5, 4, 33, 14);
  } else if (part === 'floor') {
    // the floor's own grain: wet lines along the rock, loose stones
    s += '<path d="M0,233 Q54,227 122,231 M132,229 Q160,232 174,230" fill="none" stroke="#3a3a4c" stroke-width="1" stroke-linecap="round" opacity="0.7"/>' +
      '<path d="M326,226 Q372,221 414,225 M440,229 Q470,232 500,228" fill="none" stroke="#3a3a4c" stroke-width="1" stroke-linecap="round" opacity="0.7"/>' +
      '<path d="M6,246 Q60,241 118,246 M420,240 Q456,244 496,240" fill="none" stroke="#2a2a3a" stroke-width="1" stroke-linecap="round" opacity="0.8"/>' +
      '<path d="M58,231 L64,227 L62,234 M430,227 L436,224 L434,231 M308,236 L314,233 L312,239" fill="none" stroke="#1c1c26" stroke-width="0.8" stroke-linejoin="round" opacity="0.8"/>' +
      covePebbles([[24, 240, 0.9], [100, 232, 0.7], [140, 240, 0.8], [234, 232, 0.7], [270, 236, 0.6], [342, 242, 0.8], [392, 234, 0.7], [466, 238, 0.9]]) +
      coveBarnacles(60, 233, 5, 41, 18) + coveBarnacles(434, 230, 5, 43, 18) + coveBarnacles(314, 239, 4, 47, 14) +
      // light off the pool on the foot of the stump
      coveCaustic('M160,227 Q170,223 180,227 T200,225', 6.7, 0.6) +
      // the lantern set down on the middle shelf, its pool of light on the
      // rock and its gold lying in the water below
      '<ellipse cx="214" cy="200.5" rx="19" ry="3.6" fill="#ffd700" opacity="0.1">' + cvEase('opacity', '0.07;0.13;0.08;0.12;0.07', 3.1) + '</ellipse>' +
      coveLantern(214, 200, 0.62, 'coveLamp0') +
      '<path d="M204,244 Q215,241.5 226,244 Q215,254 204,244 Z" fill="#ffd700" opacity="0.07">' + cvEase('opacity', '0.04;0.11;0.04', 3.7, 0.4) + '</path>' +
      '<path d="M208,245.5 Q215,244 222,245.5 M210,248.5 Q215,247.4 220,248.5" fill="none" stroke="#ffe066" stroke-width="0.7" stroke-linecap="round" opacity="0.16"/>' +
      // things the tide left: an oar and a plank on the floor, shells, a starfish
      coveOar(30, 251, 84, 0.86) + covePlank(138, 251, -5, 34) +
      coveShell(160, 249, 0.8, 10, 0) + coveShell(336, 246.5, 0.7, -8, 1) + coveShell(440, 247, 0.75, 16, 0) +
      '<path d="M316,232.4 L317,234.6 L319.4,234.8 L317.6,236.3 L318.3,238.6 L316,237.3 L313.7,238.6 L314.4,236.3 L312.6,234.8 L315,234.6 Z" fill="#a03a2a" opacity="0.8"/>' +
      '<path d="M316,233.6 L316,237 M313.8,235.2 L318.2,235.2" fill="none" stroke="#3a2c0c" stroke-width="0.4" opacity="0.6"/>' +
      coveKelp(84, 228.5, 0.5, 20) +
      // and the one living thing, on the left boulder
      coveCrab(66, 224.6, 0.8, 9, 8.7, 0.5);
  } else if (part === 'front') {
    s += coveDrip(305, 79, 248, 5.9, 0.8) + coveDrip(363, 65, 251, 7.7, 2.6) +
      coveEdgeRock(-1, 260, 51);
  }
  return s;
}

// ---------------------------------------------------------------------------
// The pool room, cove_1 to cove_6. 'wall' goes between the back wall and the
// roof, 'roof' after the stalactites, 'bank' after the rocks at the pool edge
// (so behind the chest), 'floor' after the cave floor, 'front' last.
// ---------------------------------------------------------------------------
function coveRoom(part) {
  var s = '';
  if (part === 'wall') {
    // the back wall is rock, not a curtain: planes that catch the light,
    // recesses between them, and the ridges where they meet
    s += '<path d="M0,66 L44,56 L84,82 L66,126 L22,148 L0,136 Z" fill="#1a2a3a" opacity="0.3"/>' +
      '<path d="M132,72 L180,64 L204,100 L178,138 L140,126 Z" fill="#1a2a3a" opacity="0.3"/>' +
      '<path d="M300,68 L350,60 L382,94 L358,136 L312,124 Z" fill="#1a2a3a" opacity="0.32"/>' +
      '<path d="M420,64 L468,58 L500,78 L500,138 L452,148 L428,110 Z" fill="#1a2a3a" opacity="0.36"/>' +
      '<path d="M84,82 L132,72 L140,126 L112,158 L66,126 Z" fill="#0a1420" opacity="0.45"/>' +
      '<path d="M382,94 L420,64 L428,110 L452,148 L404,160 L358,136 Z" fill="#0a1420" opacity="0.42"/>' +
      '<path d="M204,100 L236,84 L266,84 L300,68 L312,124 L288,146 L212,146 L178,138 Z" fill="#0a1420" opacity="0.4"/>' +
      '<path d="M0,66 L44,56 L84,82 M132,72 L180,64 L204,100 M300,68 L350,60 L382,94 M420,64 L468,58 L500,78" fill="none" stroke="#2c405a" stroke-width="1" stroke-linejoin="round" opacity="0.42"/>' +
      // two columns where roof and floor have met
      '<path d="M159,50 Q164,84 164,108 Q163,138 158,163 L178,163 Q173,138 172,108 Q172,84 177,50 Z" fill="#1a2a3a" opacity="0.6"/>' +
      '<path d="M162,62 Q164.6,86 164.6,108 Q164,136 160,161" fill="none" stroke="#2c405a" stroke-width="1" stroke-linecap="round" opacity="0.4"/>' +
      '<path d="M323,50 Q328,84 328,108 Q327,138 322,165 L342,165 Q337,138 336,108 Q336,84 341,50 Z" fill="#1a2a3a" opacity="0.55"/>' +
      '<path d="M326,62 Q328.6,86 328.6,108 Q328,136 324,163" fill="none" stroke="#2c405a" stroke-width="1" stroke-linecap="round" opacity="0.4"/>' +
      coveStrata({ seed: 11, x0: 0, x1: 500, ys: [76, 94, 112, 130, 148], dip: 0.012, col: '#1a2a3a', col2: '#2c405a', op: 0.6,
        avoid: [[70, 98, 156, 126], [204, 124, 296, 190], [150, 44, 186, 170], [314, 44, 350, 170]] }) +
      coveCrack(52, 62, 58, 3, '#0a1420', '#2c405a', 0.85) + coveCrack(286, 64, 40, 7, '#0a1420', '#2c405a', 0.8) +
      coveCrack(446, 60, 66, 13, '#0a1420', '#2c405a', 0.85) + coveCrack(20, 112, 44, 17, '#0a1420', '#2c405a', 0.8) + coveCrack(392, 100, 40, 19, '#0a1420', '#2c405a', 0.8) +
      // the tide's mark along the foot of the wall, crusted with barnacles
      '<path d="M0,182 Q28,176 56,180 Q92,170 128,174 L128,168.5 Q92,164.5 56,174.5 Q28,170.5 0,176.5 Z" fill="#0a1420" opacity="0.5"/>' +
      '<path d="M372,174 Q408,170 444,178 Q472,176 500,182 L500,176.5 Q472,170.5 444,172.5 Q408,164.5 372,168.5 Z" fill="#0a1420" opacity="0.5"/>' +
      coveBarnacles(40, 175, 5, 61, 30) + coveBarnacles(100, 170, 4, 63, 26) + coveBarnacles(416, 170, 4, 65, 26) + coveBarnacles(470, 175, 4, 67, 26) +
      // stalagmites standing along the foot of the wall
      coveMite(22, 185, 10, 23, '#1a2a3a', 1, '#2c405a', '#0a1420', 0.3) + coveMite(76, 180, 8, 14, '#1a2a3a', 1, '#2c405a', '#0a1420', 0.3) + coveMite(106, 177, 9, 19, '#1a2a3a', 1, '#2c405a', '#0a1420', 0.3) +
      coveMite(398, 176, 9, 17, '#1a2a3a', 1, '#2c405a', '#0a1420', 0.3) + coveMite(434, 181, 10, 23, '#1a2a3a', 1, '#2c405a', '#0a1420', 0.3) + coveMite(478, 183, 8, 15, '#1a2a3a', 1, '#2c405a', '#0a1420', 0.3) +
      // stray algae: single points of the same light, two of them breathing
      '<circle cx="58" cy="92" r="0.8" fill="#4af5a0" opacity="0.3"/><circle cx="12" cy="118" r="0.7" fill="#4af5a0" opacity="0.26"/><circle cx="50" cy="118" r="0.6" fill="#7ac5e8" opacity="0.3"/>' +
      '<circle cx="452" cy="86" r="0.7" fill="#7ac5e8" opacity="0.3"/><circle cx="492" cy="112" r="0.8" fill="#4af5a0" opacity="0.26"/><circle cx="118" cy="64" r="0.6" fill="#4af5a0" opacity="0.28"/>' +
      '<circle cx="44" cy="76" r="0.9" fill="#4af5a0" opacity="0.3">' + cvEase('opacity', '0.14;0.5;0.14', 4.9, 0.7) + '</circle>' +
      '<circle cx="462" cy="112" r="0.9" fill="#7ac5e8" opacity="0.3">' + cvEase('opacity', '0.12;0.46;0.12', 5.7, 2.1) + '</circle>';
  } else if (part === 'roof') {
    s += coveTite(26, 42, 7, 23, '#0a1420', 1, '#2c405a') + coveTite(76, 46, 6, 21, '#0a1420', 1, '#2c405a') + coveTite(226, 52, 6, 21, '#0a1420', 1, '#2c405a') +
      coveTite(276, 50, 7, 23, '#0a1420', 1, '#2c405a') + coveTite(424, 40, 6, 21, '#0a1420', 1, '#2c405a') + coveTite(474, 38, 7, 21, '#0a1420', 1, '#2c405a') +
      '<path d="M26,12 Q80,19 134,11 M190,17 Q250,24 312,15 M362,11 Q420,19 482,13" fill="none" stroke="#1a2a3a" stroke-width="1.2" stroke-linecap="round" opacity="0.6"/>' +
      '<path d="M64,5 Q130,10 204,4 M270,7 Q350,12 444,5" fill="none" stroke="#1a2a3a" stroke-width="0.8" stroke-linecap="round" opacity="0.45"/>';
  } else if (part === 'bank') {
    // the ground between wall and pool: its rise drawn in, loose stones, a puddle
    s += '<path d="M0,198 Q46,190 106,198 M396,198 Q450,190 500,198" fill="none" stroke="#2c405a" stroke-width="1" stroke-linecap="round" opacity="0.32"/>' +
      '<path d="M0,212 Q40,206 94,214 M408,214 Q460,206 500,212" fill="none" stroke="#2c405a" stroke-width="0.9" stroke-linecap="round" opacity="0.26"/>' +
      '<path d="M6,190 Q40,185 72,189 M420,189 Q456,185 494,190" fill="none" stroke="#122839" stroke-width="1.1" stroke-linecap="round" opacity="0.5"/>' +
      covePebbles([[30, 206, 0.8], [58, 217, 0.7], [92, 203, 0.7], [112, 221, 0.8], [412, 208, 0.8], [446, 217, 0.7], [470, 204, 0.7], [392, 221, 0.8]]) +
      '<path d="M72,208.5 Q84,205 97,207.5 Q103,210 96,212 Q83,214 73,212 Q67,210.4 72,208.5 Z" fill="#1a3a5a" opacity="0.55"/>' +
      '<path d="M77,208.6 Q85,206.8 93,208.4" fill="none" stroke="#7ac5e8" stroke-width="0.6" stroke-linecap="round" opacity="0.25"/>' +
      // the ledge behind the pool: bedding, a crack each side of the chest
      '<path d="M146,181 Q168,169 198,161 M140,187 Q160,179 186,173" fill="none" stroke="#2a2a3a" stroke-width="1" stroke-linecap="round" opacity="0.75"/>' +
      '<path d="M302,161 Q332,169 354,181 M314,173 Q340,179 360,187" fill="none" stroke="#2a2a3a" stroke-width="1" stroke-linecap="round" opacity="0.75"/>' +
      '<path d="M178,167 L182,175 L176,183" fill="none" stroke="#1f1f2a" stroke-width="0.9" stroke-linejoin="round" opacity="0.8"/>' +
      '<path d="M322,167 L318,176 L324,184" fill="none" stroke="#1f1f2a" stroke-width="0.9" stroke-linejoin="round" opacity="0.8"/>' +
      // where the water meets the ledge: wet stone, a line of foam, barnacles
      '<path d="M151,200.4 Q172,190 203,185.8" fill="none" stroke="#1f1f2a" stroke-width="2.2" stroke-linecap="round" opacity="0.5"/>' +
      '<path d="M297,185.6 Q334,188 364,203.2" fill="none" stroke="#1f1f2a" stroke-width="2.2" stroke-linecap="round" opacity="0.5"/>' +
      '<path d="M150,202.6 Q172,192.2 203,187.8" fill="none" stroke="#9fd8ef" stroke-width="0.7" stroke-linecap="round" opacity="0.28"/>' +
      '<path d="M297,187.6 Q334,190 365,205.4" fill="none" stroke="#9fd8ef" stroke-width="0.7" stroke-linecap="round" opacity="0.28"/>' +
      coveBarnacles(170, 191, 5, 71, 26) + coveBarnacles(336, 190, 5, 73, 28) +
      // light off the water moving on the ledge, and a glint adrift on the pool
      coveCaustic('M150,186 Q160,180 170,184 T192,176', 6.3, 0, 0.15) + coveCaustic('M306,176 Q318,172 328,178 T350,186', 8.3, 1.1, 0.14) +
      '<g>' + cvMove('translate', '0,0;8,0.6;0,0', 7.1) + '<path d="M154,223 Q162,221 170,223 M160,227 Q166,225.8 172,227" fill="none" stroke="#9fd8ef" stroke-width="0.7" stroke-linecap="round" opacity="0.3"/></g>' +
      '<path d="M316,227 Q326,225 336,227 M322,231 Q329,229.8 336,231" fill="none" stroke="#9fd8ef" stroke-width="0.7" stroke-linecap="round" opacity="0.24"/>' +
      // kelp over the near rock, barnacles on its neighbour, and the crab
      coveKelp(145, 222.5, 0.62, 12) + coveBarnacles(352, 231, 5, 75, 16) + coveBarnacles(132, 213, 4, 77, 14) +
      coveCrab(131, 202.4, 0.72, 6, 8.7, 0.5);
  } else if (part === 'floor') {
    // the two floor boulders get a lit top (as the cavern's have) and a seat
    s += '<path d="M54,222 L68,224 L71,229 Q60,230 50,227 Z" fill="#4a4a5c" opacity="0.45"/>' +
      '<path d="M434,221 L448,223 L451,228 Q440,229 430,226 Z" fill="#4a4a5c" opacity="0.4"/>' +
      '<path d="M48,236.6 Q59,239.4 72,236.4" fill="none" stroke="#061420" stroke-width="1.6" stroke-linecap="round" opacity="0.4"/>' +
      '<path d="M58,231 L64,227 L62,234" fill="none" stroke="#1c1c26" stroke-width="0.8" stroke-linejoin="round" opacity="0.8"/>' +
      coveBarnacles(54, 233.5, 5, 81, 16) +
      // wet lines along the floor rock
      '<path d="M44,243 Q84,239 128,243 M84,235 Q106,232 126,238" fill="none" stroke="#3a3a4c" stroke-width="1" stroke-linecap="round" opacity="0.6"/>' +
      '<path d="M386,242 Q412,237 442,240 M452,236 Q474,232 498,230" fill="none" stroke="#3a3a4c" stroke-width="1" stroke-linecap="round" opacity="0.6"/>' +
      covePebbles([[82, 247, 0.8], [124, 250, 0.7], [380, 248, 0.7]]) +
      // what the tide left on the near floor
      coveRope(100, 241.5, 0.72) + covePlank(88, 253.5, -4, 36) + coveShell(121, 246, 0.75, 12, 0);
  } else if (part === 'front') {
    // the near bank of the pool along the bottom of the frame, and the near rock
    s += '<path d="M228,261 L244,254.5 L286,251.5 L326,253.5 L366,251 L396,255.5 L408,261 Z" fill="#33333f"/>' +
      '<path d="M244,254.5 L286,251.5 L326,253.5 L366,251 L396,255.5 L390,257 L364,253.4 L326,255.6 L286,253.6 L250,256 Z" fill="#525266" opacity="0.45"/>' +
      '<path d="M228,261 L244,254.5 L286,251.5 L326,253.5 L366,251 L396,255.5 L408,261" fill="none" stroke="#1f1f2a" stroke-width="1" stroke-linejoin="round"/>' +
      coveBarnacles(304, 257, 5, 85, 22) + coveShell(346, 257, 0.7, -10, 1) + coveKelp(256, 256.6, 0.5, -6) +
      coveDrip(323, 63, 207, 5.9, 0.8) + coveDrip(183, 65, 205, 7.7, 2.6) +
      coveEdgeRock(1, 260, 53);
  }
  return s;
}

// Scene 0: Vast cavern interior, bioluminescent algae on walls, treasure chests on rocky ledges
STORY_SCENES['cove_0'] = `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="coveBg0" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#0e1e30"/><stop offset="50%" stop-color="#1a3a5a"/><stop offset="100%" stop-color="#2a2a3a"/>
  </linearGradient>
  <radialGradient id="algaeGlow0" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#4af5a0" stop-opacity="0.5"/><stop offset="100%" stop-color="#4af5a0" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="blueGlow0" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#7ac5e8" stop-opacity="0.4"/><stop offset="100%" stop-color="#7ac5e8" stop-opacity="0"/>
  </radialGradient>
  <filter id="coveGlow0"><feGaussianBlur stdDeviation="3" result="blur"/><feComposite in="SourceGraphic" in2="blur" operator="over"/></filter>
  <linearGradient id="waterShimmer0" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#1a3a5a"/><stop offset="30%" stop-color="#2a5070"/><stop offset="60%" stop-color="#1a3a5a"/><stop offset="100%" stop-color="#2a5070"/>
  </linearGradient>
  <linearGradient id="coveLedge0" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#4a4a5c"/><stop offset="100%" stop-color="#33333f"/>
  </linearGradient>
  <radialGradient id="coveLamp0" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#ffd700" stop-opacity="0.4"/><stop offset="100%" stop-color="#ffd700" stop-opacity="0"/>
  </radialGradient>
</defs>
<rect width="500" height="260" fill="url(#coveBg0)"/>
<!-- Receding rock faces frame the open center of the cavern. -->
<path d="M0 20L77 45L108 90L92 128L124 174L106 224H0Z" fill="#23384a" opacity=".55"/>
<path d="M500 12L430 38L402 85L416 118L388 169L410 222H500Z" fill="#25394b" opacity=".5"/>
<path d="M28 45L77 61L96 90L80 111 M37 114L76 128L90 150 M454 49L430 66L419 94 M460 109L438 132L425 138" fill="none" stroke="#506073" stroke-width="1.3" opacity=".25"/>
<path d="M50 78L62 94L57 126 M458 145L446 159L452 183" fill="none" stroke="#122839" stroke-width="2" opacity=".45"/>
<!-- far plane: the cavern going on, and the grain of the two receding faces -->
${coveCavern('far')}

<!-- ====================================================================
     CAVERN CEILING. A stalactite grows by dripping, so it is a slow taper
     with a swollen shoulder and a needle point, and the whole roof is one
     lumpy mass they hang out of. A zigzag polyline reads as sawteeth.
     ==================================================================== -->
<path d="M0,0 L500,0 L500,26 Q484,34 476,50 Q468,32 452,28 Q436,36 428,52 Q418,34 402,30 Q388,40 380,58 Q370,36 352,32 Q338,42 330,60 Q320,38 302,34 Q288,44 280,62 Q270,40 252,36 Q238,46 230,64 Q220,42 202,38 Q188,46 180,62 Q170,40 152,36 Q138,44 130,60 Q120,38 102,34 Q88,42 80,58 Q70,36 52,32 Q38,40 30,54 Q20,34 0,28 Z" fill="#0e1828"/>
<!-- the long fangs: each one tapers to a point and catches a little light -->
<path d="M60,26 Q64,24 68,26 Q67,50 65,74 Q63,50 60,26 Z" fill="#1a2a3a" opacity="0.8"/>
<path d="M63,28 Q65,27 66,28 Q65,50 65,68 Q64,50 63,28 Z" fill="#2c405a" opacity="0.45"/>
<path d="M150,30 Q155,27 160,30 Q158,58 155,86 Q153,58 150,30 Z" fill="#1a2a3a" opacity="0.72"/>
<path d="M153,32 Q155,31 157,32 Q156,58 155,80 Q154,58 153,32 Z" fill="#2c405a" opacity="0.4"/>
<path d="M300,24 Q305,21 310,24 Q308,50 305,78 Q303,50 300,24 Z" fill="#1a2a3a" opacity="0.78"/>
<path d="M303,26 Q305,25 307,26 Q306,50 305,72 Q304,50 303,26 Z" fill="#2c405a" opacity="0.42"/>
<path d="M418,28 Q423,26 428,28 Q426,50 423,72 Q421,50 418,28 Z" fill="#1a2a3a" opacity="0.8"/>
<path d="M421,30 Q423,29 425,30 Q424,48 423,66 Q422,48 421,30 Z" fill="#2c405a" opacity="0.42"/>
<!-- shorter ones packed between, so the roof reads as many not four -->
<path d="M108,36 Q111,34 114,36 Q113,52 111,68 Q110,52 108,36 Z" fill="#1a2a3a" opacity="0.5"/>
<path d="M222,32 Q225,30 228,32 Q227,50 225,66 Q224,50 222,32 Z" fill="#1a2a3a" opacity="0.5"/>
<path d="M360,34 Q363,32 366,34 Q365,50 363,64 Q362,50 360,34 Z" fill="#1a2a3a" opacity="0.48"/>
<path d="M470,32 Q473,30 476,32 Q475,48 473,62 Q472,48 470,32 Z" fill="#1a2a3a" opacity="0.5"/>
${coveCavern('roof')}

<!-- ====================================================================
     CAVE WALLS. Rock is flat planes meeting at angles, so the walls step
     in and out rather than curving smoothly.
     ==================================================================== -->
<path d="M0,40 L18,62 L6,88 L22,116 L8,146 L24,178 L10,210 L26,242 L14,260 L0,260 Z" fill="#2a2a3a"/>
<path d="M0,40 L18,62 L6,88 L22,116 L8,146 L12,150 L4,120 L14,90 L2,64 L0,48 Z" fill="#3a3a4c" opacity="0.5"/>
<path d="M500,32 L482,56 L494,84 L478,112 L492,142 L476,174 L490,206 L474,238 L486,260 L500,260 Z" fill="#2a2a3a"/>
<path d="M500,32 L482,56 L494,84 L478,112 L492,142 L488,146 L484,116 L498,88 L488,58 L500,42 Z" fill="#3a3a4c" opacity="0.42"/>

<!-- ====================================================================
     BIOLUMINESCENT ALGAE. It grows in lobed crusts on wet rock, not in
     tidy ellipses: irregular blooms with a bright core.
     ==================================================================== -->
<path d="M8,70 Q18,62 28,68 Q38,74 34,84 Q26,94 14,90 Q4,84 8,70 Z" fill="#4af5a0" opacity="0.09"><animate attributeName="opacity" values="0.05;0.13;0.05" dur="4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<circle cx="20" cy="80" r="22" fill="url(#algaeGlow0)" opacity="0.4"><animate attributeName="opacity" values="0.25;0.5;0.25" dur="4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<path d="M470,60 Q480,54 490,60 Q496,68 490,76 Q480,82 472,76 Q466,68 470,60 Z" fill="#4af5a0" opacity="0.08"><animate attributeName="opacity" values="0.04;0.11;0.04" dur="3.6s" begin="1s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<circle cx="480" cy="70" r="19" fill="url(#algaeGlow0)" opacity="0.35"><animate attributeName="opacity" values="0.2;0.45;0.2" dur="3.6s" begin="1s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<path d="M30,134 Q40,128 48,134 Q53,141 47,148 Q38,152 32,147 Q27,141 30,134 Z" fill="#7ac5e8" opacity="0.07"><animate attributeName="opacity" values="0.04;0.1;0.04" dur="5s" begin="0.5s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<circle cx="40" cy="140" r="17" fill="url(#blueGlow0)" opacity="0.3"><animate attributeName="opacity" values="0.2;0.4;0.2" dur="5s" begin="0.5s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<path d="M460,124 Q470,118 479,124 Q485,131 479,139 Q469,143 462,138 Q457,131 460,124 Z" fill="#7ac5e8" opacity="0.07"><animate attributeName="opacity" values="0.03;0.09;0.03" dur="4.6s" begin="2s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<circle cx="470" cy="130" r="18" fill="url(#blueGlow0)" opacity="0.3"><animate attributeName="opacity" values="0.18;0.38;0.18" dur="4.6s" begin="2s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<!-- Ceiling algae, smeared along the rock rather than blobbed -->
<path d="M78,32 Q100,24 122,32 Q112,40 100,40 Q86,40 78,32 Z" fill="#4af5a0" opacity="0.07"><animate attributeName="opacity" values="0.03;0.1;0.03" dur="6s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M224,20 Q250,12 276,20 Q264,29 250,29 Q234,29 224,20 Z" fill="#7ac5e8" opacity="0.06"><animate attributeName="opacity" values="0.03;0.09;0.03" dur="5.2s" begin="1.5s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M382,26 Q400,19 418,26 Q408,33 400,33 Q389,33 382,26 Z" fill="#4af5a0" opacity="0.07"><animate attributeName="opacity" values="0.04;0.11;0.04" dur="4.8s" begin="0.8s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>

<!-- ====================================================================
     ROCKY LEDGES. A shelf does not float. Each one is a wedge of the wall:
     THICK where it is rooted in the rock, thinning to a lip at the free
     end, with a buttress of flowstone running back down to the wall so the
     eye can see what is carrying the weight. The middle shelf has no wall
     to hang off, so it stands on a stump of rock rising from the floor.
     ==================================================================== -->
<!-- left shelf, rooted in the left wall -->
<path d="M0,152 L20,155 Q62,158 100,164 Q122,168 132,174 Q135,176 130,177 Q94,175 54,172 Q22,169 0,166 Z" fill="url(#coveLedge0)"/>
<path d="M0,166 Q22,169 54,172 Q94,175 130,177 Q135,176 132,174 L133,181 Q124,186 92,185 Q50,182 18,178 Q4,176 0,174 Z" fill="#22222e"/>
<path d="M8,157 Q48,160 88,166 Q110,170 120,174 Q90,172 52,169 Q22,166 8,163 Z" fill="#585868" opacity="0.45"/>
<path d="M0,176 Q14,184 22,198 Q26,208 22,216 Q16,204 8,192 Q2,184 0,182 Z" fill="#262632" opacity="0.85"/>
<path d="M64,184 Q68,196 65,208 Q61,197 61,185 Z" fill="#22222e" opacity="0.6"/>

<!-- right shelf, rooted in the right wall -->
<path d="M500,138 L478,141 Q436,145 400,151 Q380,155 370,160 Q367,162 372,163 Q406,161 444,158 Q478,155 500,152 Z" fill="url(#coveLedge0)"/>
<path d="M372,163 Q406,161 444,158 Q478,155 500,152 L500,160 Q478,164 442,167 Q404,170 378,168 Q368,166 370,163 Z" fill="#22222e"/>
<path d="M492,143 Q454,147 418,152 Q396,156 384,160 Q414,158 448,155 Q478,152 492,149 Z" fill="#585868" opacity="0.45"/>
<path d="M500,162 Q488,170 480,184 Q476,194 480,202 Q486,190 494,178 Q499,170 500,168 Z" fill="#262632" opacity="0.8"/>
<path d="M420,170 Q424,182 421,194 Q417,183 417,171 Z" fill="#22222e" opacity="0.55"/>

<!-- ====================================================================
     TREASURE CHESTS. A chest lid is a BARREL: staves curving over a domed
     top, bound by iron straps that wrap the curve. The body is planked,
     the corners are cornered in metal, and the hasp hangs off the front.
     A rect with a stripe is a filing box.
     ==================================================================== -->
<!-- Chest 1, left ledge: the kit chest, the one small-chest design in the cove -->
${coveSmallChest({ x: 83, y: 169, scale: 0.42, depth: 'mid' })}

<!-- Chest 2, right ledge -->
${coveSmallChest({ x: 410, y: 154, scale: 0.42, depth: 'mid' })}
<!-- the shelves and walls: bedding, loose stones, rope, a shell -->
${coveCavern('ledges')}

<!-- ====================================================================
     CAVE FLOOR. Wet rock, uneven, with boulders bedded in it.
     ==================================================================== -->
<path d="M0,228 Q58,220 128,224 Q198,228 250,219 Q320,213 400,221 Q460,227 500,223 L500,260 L0,260 Z" fill="#2a2a3a"/>
<path d="M0,239 Q98,231 200,235 Q300,240 400,233 Q460,237 500,234 L500,260 L0,260 Z" fill="#1a2030"/>
<!-- boulders: flat planes, a lit top and a shadowed flank -->
<path d="M52,232 L64,222 L82,224 L90,234 Q72,239 52,232 Z" fill="#33333f"/>
<path d="M64,222 L82,224 L86,229 Q70,230 60,227 Z" fill="#4a4a5c" opacity="0.45"/>
<path d="M416,228 L428,219 L444,221 L451,231 Q434,236 416,228 Z" fill="#33333f"/>
<path d="M428,219 L444,221 L448,226 Q432,227 424,224 Z" fill="#4a4a5c" opacity="0.4"/>
<path d="M300,236 L310,229 L323,231 L329,239 Q314,243 300,236 Z" fill="#2e2e3a"/>

<!-- middle shelf: a free-standing stump, so its column goes to the FLOOR -->
<path d="M164,204 L154,226 L150,244 L214,244 L210,226 L200,204 Z" fill="#262632"/>
<path d="M164,204 L154,226 L150,244 L170,244 L172,226 L176,204 Z" fill="#3a3a4c" opacity="0.42"/>
<path d="M200,204 L210,226 L214,244 L198,244 L196,226 L192,204 Z" fill="#1c1c26" opacity="0.6"/>
<path d="M158,216 Q180,213 204,216" fill="none" stroke="#1c1c26" stroke-width="1.2" opacity="0.4"/>
<path d="M138,192 Q170,186 206,190 Q230,193 240,200 Q243,203 237,204 Q202,208 166,206 Q144,204 136,200 Z" fill="url(#coveLedge0)"/>
<path d="M136,200 Q144,204 166,206 Q202,208 237,204 Q243,203 240,200 L241,209 Q230,214 196,215 Q160,215 144,211 Q134,208 134,205 Z" fill="#22222e"/>
<path d="M146,194 Q178,190 208,194 Q224,196 230,200 Q202,202 170,201 Q150,199 146,197 Z" fill="#585868" opacity="0.45"/>
<path d="M160,215 Q158,226 160,236 L166,236 Q164,225 166,214 Z" fill="#22222e" opacity="0.6"/>

<!-- Chest 3, lower ledge, smaller and further back -->
${coveSmallChest({ x: 169, y: 197, scale: 0.33, depth: 'mid' })}

<!-- Tidal pools lying in the hollows: irregular, not perfect ellipses -->
<path d="M176,246 Q214,238 254,240 Q296,242 322,249 Q296,256 252,256 Q206,255 176,246 Z" fill="#1a3a5a" opacity="0.65"/>
<path d="M176,246 Q214,238 254,240 Q296,242 322,249 Q296,256 252,256 Q206,255 176,246 Z" fill="url(#waterShimmer0)" opacity="0.3"><animate attributeName="opacity" values="0.2;0.4;0.2" dur="3s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M188,244 Q220,239 252,242" fill="none" stroke="#7ac5e8" stroke-width="0.8" opacity="0.18"/>
<path d="M348,250 Q374,244 402,246 Q422,248 418,253 Q392,258 364,256 Q346,254 348,250 Z" fill="#1a3a5a" opacity="0.55"/>
<path d="M348,250 Q374,244 402,246 Q422,248 418,253 Q392,258 364,256 Q346,254 348,250 Z" fill="url(#waterShimmer0)" opacity="0.25"><animate attributeName="opacity" values="0.15;0.35;0.15" dur="3.6s" begin="0.7s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>

<!-- Scattered glow motes drifting in the cavern air -->
<circle cx="100" cy="100" r="1.5" fill="#4af5a0" filter="url(#coveGlow0)"><animate attributeName="opacity" values="0.1;0.6;0.1" dur="4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animateMotion path="M0,0 Q9,-8 2,-15 Q-8,-8 0,0 Z" dur="7.2s" repeatCount="indefinite" calcMode="spline" keyPoints="0;0.5;1" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="200" cy="60" r="1" fill="#7ac5e8" filter="url(#coveGlow0)"><animate attributeName="opacity" values="0.2;0.7;0.2" dur="3.2s" begin="1s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animateMotion path="M0,0 Q-8,-6 -1,-13 Q7,-7 0,0 Z" dur="6.1s" begin="1s" repeatCount="indefinite" calcMode="spline" keyPoints="0;0.5;1" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="350" cy="80" r="1.5" fill="#4af5a0" filter="url(#coveGlow0)"><animate attributeName="opacity" values="0.15;0.65;0.15" dur="5s" begin="0.5s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animateMotion path="M0,0 Q10,-6 6,-14 Q-3,-8 0,0 Z" dur="8s" begin="0.5s" repeatCount="indefinite" calcMode="spline" keyPoints="0;0.5;1" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="450" cy="100" r="1" fill="#7ac5e8" filter="url(#coveGlow0)"><animate attributeName="opacity" values="0.1;0.5;0.1" dur="3.8s" begin="2s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animateMotion path="M0,0 Q-7,-7 0,-13 Q8,-6 0,0 Z" dur="6.8s" begin="2s" repeatCount="indefinite" calcMode="spline" keyPoints="0;0.5;1" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="160" cy="45" r="1" fill="#4af5a0" filter="url(#coveGlow0)"><animate attributeName="opacity" values="0.1;0.55;0.1" dur="4.5s" begin="1.2s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animateMotion path="M0,0 Q8,-7 3,-14 Q-6,-7 0,0 Z" dur="7.6s" begin="1.2s" repeatCount="indefinite" calcMode="spline" keyPoints="0;0.5;1" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<!-- Small ripples and wet fragments along the tidal pools. -->
<g fill="none" stroke="#7ac5e8" stroke-width=".8" opacity=".27"><ellipse cx="274" cy="248" rx="13" ry="2.3"/><path d="M252 250Q274 256 293 250 M364 251Q379 248 391 251 M209 249L228 250"/></g>
<path d="M324 235L334 230L342 234L340 238H325Z M105 242L116 236L126 241L121 245Z" fill="#3c414e"/>
<path d="M324 235L334 230L337 234 M105 242L116 236L119 240" fill="#586170" opacity=".55"/>
<!-- the floor's grain, what the tide left, the lantern and the crab -->
${coveCavern('floor')}
<!-- drips off the roof, and the near rock at the frame edge -->
${coveCavern('front')}
</svg>`;

// Scene 1: Largest chest at back, half-submerged in crystal tidal pool
// Scene 2: Puzzle — chest lock glows with inscription
STORY_SCENES['cove_1'] = `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="coveBg1" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#0e1828"/><stop offset="40%" stop-color="#1a3a5a"/><stop offset="100%" stop-color="#2a2a3a"/>
  </linearGradient>
  <radialGradient id="poolGlow1" cx="50%" cy="60%" r="45%">
    <stop offset="0%" stop-color="#7ac5e8" stop-opacity="0.15"/><stop offset="100%" stop-color="#7ac5e8" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="lockGlow1" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#ffd700" stop-opacity="0.4"/><stop offset="100%" stop-color="#ffd700" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="algaeGlow1" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#4af5a0" stop-opacity="0.5"/><stop offset="100%" stop-color="#4af5a0" stop-opacity="0"/>
  </radialGradient>
  <filter id="coveGlow1"><feGaussianBlur stdDeviation="2" result="blur"/><feComposite in="SourceGraphic" in2="blur" operator="over"/></filter>
  <filter id="lockTextGlow"><feGaussianBlur stdDeviation="1.5" result="blur"/><feComposite in="SourceGraphic" in2="blur" operator="over"/></filter>
  <linearGradient id="crystalWater" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#1a4a6a"/><stop offset="25%" stop-color="#2a5a80"/><stop offset="50%" stop-color="#1a4a6a"/><stop offset="75%" stop-color="#2a5a80"/><stop offset="100%" stop-color="#1a4a6a"/>
  </linearGradient>
  <linearGradient id="cove1Oak" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#6a5018"/><stop offset="22%" stop-color="#9a7526"/><stop offset="60%" stop-color="#8a6a20"/><stop offset="100%" stop-color="#5e4614"/>
  </linearGradient>
  <linearGradient id="cove1Lid" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#c09a3c"/><stop offset="55%" stop-color="#a07a28"/><stop offset="100%" stop-color="#7a5c1a"/>
  </linearGradient>
  <clipPath id="cove1PoolClip"><path d="M132,212 Q168,192 216,187 Q262,183 306,188 Q356,194 376,214 Q360,238 306,245 Q254,250 202,244 Q148,236 132,212 Z"/></clipPath>
</defs>
<rect width="500" height="260" fill="url(#coveBg1)"/>

<!-- Cavern back wall: an uneven rock face, not a smooth arc -->
<path d="M0,0 L0,182 Q28,176 56,180 Q92,170 128,174 Q176,162 214,158 Q250,152 286,158 Q324,163 372,174 Q408,170 444,178 Q472,176 500,182 L500,0 Z" fill="#0e1828"/>
<!-- the rock of the back wall: planes, bedding, cracks, columns, the tide's mark -->
${coveRoom('wall')}
<!-- Ceiling mass with stalactites hanging out of it -->
<path d="M0,0 L500,0 L500,24 Q482,32 474,48 Q464,30 448,26 Q432,34 424,50 Q414,32 398,28 Q384,38 376,56 Q366,34 348,30 Q334,40 326,58 Q316,36 298,32 Q284,42 276,60 Q266,38 248,34 Q234,44 226,62 Q216,40 198,36 Q184,44 176,60 Q166,38 148,34 Q134,42 126,58 Q116,36 98,32 Q84,40 76,56 Q66,34 48,30 Q34,38 26,52 Q16,32 0,26 Z" fill="#0a1420"/>
<path d="M120,26 Q125,23 130,26 Q128,54 125,82 Q123,54 120,26 Z" fill="#1a2a3a" opacity="0.75"/>
<path d="M123,28 Q125,27 127,28 Q126,54 125,76 Q124,54 123,28 Z" fill="#2c405a" opacity="0.42"/>
<path d="M248,24 Q253,21 258,24 Q256,50 253,76 Q251,50 248,24 Z" fill="#1a2a3a" opacity="0.7"/>
<path d="M251,26 Q253,25 255,26 Q254,50 253,70 Q252,50 251,26 Z" fill="#2c405a" opacity="0.4"/>
<path d="M378,26 Q383,24 388,26 Q386,50 383,72 Q381,50 378,26 Z" fill="#1a2a3a" opacity="0.72"/>
<path d="M381,28 Q383,27 385,28 Q384,50 383,66 Q382,50 381,28 Z" fill="#2c405a" opacity="0.4"/>
<path d="M64,32 Q67,30 70,32 Q69,48 67,64 Q66,48 64,32 Z" fill="#1a2a3a" opacity="0.5"/>
<path d="M180,30 Q183,28 186,30 Q185,48 183,64 Q182,48 180,30 Z" fill="#1a2a3a" opacity="0.5"/>
<path d="M320,28 Q323,26 326,28 Q325,46 323,62 Q322,46 320,28 Z" fill="#1a2a3a" opacity="0.48"/>
<path d="M440,30 Q443,28 446,30 Q445,46 443,60 Q442,46 440,30 Z" fill="#1a2a3a" opacity="0.5"/>
${coveRoom('roof')}

<!-- Algae crusts on the wet wall -->
<path d="M16,88 Q28,80 42,88 Q52,96 46,108 Q34,116 22,110 Q12,100 16,88 Z" fill="#4af5a0" opacity="0.07"><animate attributeName="opacity" values="0.04;0.1;0.04" dur="4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<circle cx="30" cy="100" r="24" fill="url(#algaeGlow1)" opacity="0.35"><animate attributeName="opacity" values="0.2;0.45;0.2" dur="4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<path d="M462,84 Q474,77 486,84 Q494,92 488,102 Q476,109 466,103 Q458,94 462,84 Z" fill="#7ac5e8" opacity="0.06"><animate attributeName="opacity" values="0.03;0.09;0.03" dur="5s" begin="1s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<circle cx="475" cy="95" r="21" fill="url(#algaeGlow1)" opacity="0.3"><animate attributeName="opacity" values="0.18;0.4;0.18" dur="5s" begin="1s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<path d="M86,54 Q98,48 110,54 Q116,61 110,68 Q98,72 90,67 Q84,61 86,54 Z" fill="#4af5a0" opacity="0.06"><animate attributeName="opacity" values="0.03;0.09;0.03" dur="4.5s" begin="0.5s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M386,48 Q400,42 412,48 Q418,56 412,63 Q399,67 391,62 Q384,55 386,48 Z" fill="#7ac5e8" opacity="0.05"><animate attributeName="opacity" values="0.02;0.08;0.02" dur="5.5s" begin="1.5s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>

<!-- ====================================================================
     ROCK LEDGE BEHIND THE POOL. Faceted planes, a lit crest and a
     shadowed apron, with boulders bedded along its foot.
     ==================================================================== -->
<path d="M132,184 L162,168 Q200,154 250,151 Q300,154 338,168 L368,184 L372,192 L128,192 Z" fill="#3a3a4c"/>
<path d="M162,168 Q200,154 250,151 Q300,154 338,168 L330,172 Q294,161 250,159 Q206,161 170,172 Z" fill="#525266" opacity="0.55"/>
<path d="M128,192 L372,192 L376,201 L124,201 Z" fill="#2a2a3a"/>
<path d="M124,201 L376,201 L378,206 L122,206 Z" fill="#1f1f2a" opacity="0.7"/>
<path d="M196,170 L206,178 L192,182 Z" fill="#2a2a3a" opacity="0.5"/>
<path d="M298,172 L310,180 L294,183 Z" fill="#2a2a3a" opacity="0.45"/>

<!-- ====================================================================
     CRYSTAL TIDAL POOL. The waterline is not a perfect ellipse: it laps
     into the rock. A dark bed, a shimmer sheet over it, then a rim of
     brighter water where it meets stone.
     ==================================================================== -->
<path d="M132,212 Q168,192 216,187 Q262,183 306,188 Q356,194 376,214 Q360,238 306,245 Q254,250 202,244 Q148,236 132,212 Z" fill="#0a2a40"/>
<path d="M132,212 Q168,192 216,187 Q262,183 306,188 Q356,194 376,214 Q360,238 306,245 Q254,250 202,244 Q148,236 132,212 Z" fill="url(#crystalWater)" opacity="0.5"><animate attributeName="opacity" values="0.35;0.6;0.35" dur="4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M132,212 Q168,192 216,187 Q262,183 306,188 Q356,194 376,214 Q360,238 306,245 Q254,250 202,244 Q148,236 132,212 Z" fill="url(#poolGlow1)"/>
<!-- surface lines: the water reads as a plane only if something lies on it -->
<path d="M156,206 Q194,196 240,193" fill="none" stroke="#7ac5e8" stroke-width="0.9" opacity="0.22"/>
<path d="M292,192 Q330,197 358,210" fill="none" stroke="#7ac5e8" stroke-width="0.8" opacity="0.18"/>
<path d="M176,232 Q222,240 274,240" fill="none" stroke="#7ac5e8" stroke-width="0.7" opacity="0.14"/>

<!-- Rocks bedding the pool edge: flat planes, lit top, dark flank -->
<path d="M118,214 L128,200 L142,199 L148,212 Q134,219 118,214 Z" fill="#3a3a4c"/>
<path d="M128,200 L142,199 L146,206 Q134,208 124,205 Z" fill="#525266" opacity="0.5"/>
<path d="M356,206 L366,193 L380,193 L386,206 Q370,212 356,206 Z" fill="#3a3a4c"/>
<path d="M366,193 L380,193 L383,199 Q372,201 362,199 Z" fill="#525266" opacity="0.45"/>
<path d="M140,232 L150,220 L163,220 L168,231 Q154,237 140,232 Z" fill="#2a2a3a" opacity="0.85"/>
<path d="M338,234 L348,222 L360,222 L366,233 Q352,239 338,234 Z" fill="#2a2a3a" opacity="0.85"/>
<!-- the bank and the ledge: bedding, the waterline, light off the pool, the crab -->
${coveRoom('bank')}

<!-- ====================================================================
     THE GREAT CHEST, CLOSED. The same box as cove_3 in the same local
     frame (origin = front face bottom centre on the waterline, 250,212;
     front face x -46..46, y -30..0), so closed and open read as one chest.
     The lid sits shut on the rim. The lock carries an inscription band of
     glowing glyphs where a keyhole would be; the clue sits on a front plaque.
     ==================================================================== -->
<g clip-path="url(#cove1PoolClip)">
<g transform="translate(250 203.5) scale(1 -1)" opacity="0.28">
<path d="M-46,0 L46,0 L46,-30 L-46,-30 Z" fill="#8a6a20"/>
<path d="M-47,-30 L47,-30 L47,-38 L-47,-38 Z" fill="#7a5c1a"/>
<path d="M-31,0 L-27,0 L-27,-38 L-31,-38 Z M27,0 L31,0 L31,-38 L27,-38 Z" fill="#3a2c0c"/>
</g>
<path d="M206,222 Q250,219 294,222 M212,231 Q250,228 288,231 M220,239 Q250,237 280,239" fill="none" stroke="#0a2a40" stroke-width="2.2" opacity="0.55"/>
</g>
<!-- PHOSPHORESCENT LINE above the chest: algae light gathered into a band -->
<!-- of abstract marks on the back wall (dots, arcs, ripples; no letters) -->
<ellipse cx="250" cy="139" rx="42" ry="9" fill="url(#algaeGlow1)" opacity="0.45"><animate attributeName="opacity" values="0.3;0.55;0.3" dur="4.6s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></ellipse>
<path d="M220,139 l0,0.01 M225,140.5 Q228,136.5 231,140.5 M236,137.5 l0,0.01 M236,141 l0,0.01 M241,139 Q242.5,137 244,139 T247,139 M252,138 l0,0.01 M255,140.5 Q258,136.5 261,140.5 M265,137 l0,0.01 M265,139.5 l0,0.01 M265,142 l0,0.01 M270,139 Q271.5,137 273,139 T276,139 M280,139 l0,0.01" fill="none" stroke="#4af5a0" stroke-width="1.3" stroke-linecap="round" filter="url(#coveGlow1)" opacity="0.7"><animate attributeName="opacity" values="0.45;0.9;0.55;0.85;0.45" dur="3.9s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.2;0.45;0.7;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<circle cx="250" cy="182" r="40" fill="url(#lockGlow1)" opacity="0.5"><animate attributeName="opacity" values="0.35;0.65;0.35" dur="3s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<g transform="translate(250 212)">
<!-- contact shadow where the box stands in the water -->
<ellipse cx="0" cy="2" rx="54" ry="5" fill="#061420" opacity="0.22"/>

<!-- LID, shut: top face seen from slightly above, back edge y -48 -->
<path d="M-47,-38 L47,-38 L44,-48 Q0,-51 -44,-48 Z" fill="#a07a28"/>
<path d="M-40,-46.6 Q0,-49.4 40,-46.6" fill="none" stroke="#e0bc58" stroke-width="1.2" opacity="0.55"/>
<path d="M22,-38 L47,-38 L44,-48 Q34,-48.8 24,-49.2 Z" fill="#5e4614" opacity="0.35"/>
<!-- iron straps running over the lid top, continuing the front straps -->
<path d="M-31,-38 L-27,-38 L-26,-49.6 L-29.6,-49.4 Z M27,-38 L31,-38 L29.6,-49.4 L26,-49.6 Z" fill="#3a2c0c" opacity="0.7"/>
<path d="M-47,-38 L-42,-38 L-39.5,-48.4 L-44,-48 Z M42,-38 L47,-38 L44,-48 L39.5,-48.4 Z" fill="#3a2c0c" opacity="0.8"/>
<!-- lid skirt: the front edge of the shut lid -->
<path d="M-47,-38 L47,-38 L47,-30.5 L-47,-30.5 Z" fill="url(#cove1Lid)"/>
<path d="M-47,-37.4 L47,-37.4" fill="none" stroke="#e0bc58" stroke-width="0.8" opacity="0.5"/>
<path d="M-47,-38 L-42,-38 L-42,-30.5 L-47,-30.5 Z M42,-38 L47,-38 L47,-30.5 L42,-30.5 Z" fill="#3a2c0c" opacity="0.8"/>
<path d="M-31,-38 L-27,-38 L-27,-30.5 L-31,-30.5 Z M27,-38 L31,-38 L31,-30.5 L27,-30.5 Z" fill="#3a2c0c" opacity="0.7"/>
<!-- the seam where lid meets box -->
<path d="M-47,-30.5 L47,-30.5" fill="none" stroke="#2a1e08" stroke-width="1.1" opacity="0.8"/>

<!-- FRONT FACE, planked and banded (as cove_3) -->
<path d="M-46,-30 L46,-30 L46,0 L-46,0 Z" fill="url(#cove1Oak)"/>
<path d="M-23,-30 L-23,0 M0,-30 L0,0 M23,-30 L23,0" fill="none" stroke="#5e4614" stroke-width="1" opacity="0.5"/>
<path d="M-46,-15 L46,-15 L46,-12 L-46,-12 Z" fill="#6a5018" opacity="0.75"/>
<path d="M-46,-15 L46,-15 L46,-14 L-46,-14 Z" fill="#a5832e" opacity="0.35"/>
<path d="M-46,-30 L-41,-30 L-41,0 L-46,0 Z M41,-30 L46,-30 L46,0 L41,0 Z" fill="#3a2c0c" opacity="0.8"/>
<path d="M-31,-30 L-27,-30 L-27,0 L-31,0 Z M27,-30 L31,-30 L31,0 L27,0 Z" fill="#3a2c0c" opacity="0.7"/>

<!-- LOCK PLATE hung over the lid seam: an inscription band of abstract -->
<!-- marks (dots, arcs, a ripple) where the keyhole would be. No letters. -->
<path d="M-8,-38.4 L8,-38.4 Q9,-38.4 9,-37.4 L9,-29 Q9,-28 8,-28 L-8,-28 Q-9,-28 -9,-29 L-9,-37.4 Q-9,-38.4 -8,-38.4 Z" fill="#ffd700" opacity="0.88"/>
<path d="M-7,-37.4 L7,-37.4" fill="none" stroke="#fff0a0" stroke-width="0.8" opacity="0.45"/>
<path d="M-6.6,-35.4 L6.6,-35.4 L6.6,-31.2 L-6.6,-31.2 Z" fill="#2a1e08"/>
<path d="M-5.4,-33.3 l0,0.01 M-4,-32.5 Q-2.8,-34.5 -1.6,-32.5 M0,-34.3 l0,0.01 M0,-32.3 l0,0.01 M1.4,-33.2 Q2.1,-34.4 2.8,-33.2 T4.2,-33.2 M5.5,-33.3 l0,0.01" fill="none" stroke="#ffe066" stroke-width="0.8" stroke-linecap="round" filter="url(#lockTextGlow)"><animate attributeName="opacity" values="0.6;1;0.6" dur="2.7s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>

<!-- FRONT PLAQUE carrying the clue, riveted high on the face so it -->
<!-- stays clear of the water -->
<path d="M-38,-27.5 L38,-27.5 Q39.5,-27.5 39.5,-26 L39.5,-12.5 Q39.5,-11 38,-11 L-38,-11 Q-39.5,-11 -39.5,-12.5 L-39.5,-26 Q-39.5,-27.5 -38,-27.5 Z" fill="#3e2e0c"/>
<path d="M-38,-27.5 L38,-27.5 Q39.5,-27.5 39.5,-26 L39.5,-12.5 Q39.5,-11 38,-11 L-38,-11 Q-39.5,-11 -39.5,-12.5 L-39.5,-26 Q-39.5,-27.5 -38,-27.5 Z" fill="none" stroke="#a5832e" stroke-width="0.9"/>
<circle cx="-37" cy="-25" r="0.8" fill="#c9a32c"/><circle cx="37" cy="-25" r="0.8" fill="#c9a32c"/><circle cx="-37" cy="-13.5" r="0.8" fill="#c9a32c"/><circle cx="37" cy="-13.5" r="0.8" fill="#c9a32c"/>
<g filter="url(#lockTextGlow)">
  <text x="0" y="-20.2" text-anchor="middle" fill="#ffd700" font-family="'JetBrains Mono',monospace" font-size="6.2" opacity="0.95" letter-spacing="0">Shelter endlessly</text>
  <text x="0" y="-13.4" text-anchor="middle" fill="#ffd700" font-family="'JetBrains Mono',monospace" font-size="6.2" opacity="0.95" letter-spacing="0">is a bay (4)</text>
</g>

<!-- WATER over the lower third of the box: the chest is half-sunk in the -->
<!-- pool. A translucent tint across the planks, a bright surface line, -->
<!-- and ripples drifting over the wood beneath it. -->
<path d="M-52,-8.4 Q-26,-9.8 0,-8.6 Q26,-9.8 52,-8.4 L52,3 Q0,6 -52,3 Z" fill="#0e3a58" opacity="0.62"/>
<path d="M-52,-6 Q0,-4.6 52,-6 L52,3 Q0,6 -52,3 Z" fill="#0a2a40" opacity="0.45"/>
<path d="M-40,-6.4 Q-30,-7.4 -20,-6.4 M-6,-6.8 Q6,-7.8 18,-6.8 M28,-4.2 Q36,-5 44,-4.2 M-34,-2.6 Q-22,-3.6 -10,-2.6 M6,-2.4 Q16,-3.2 26,-2.4" fill="none" stroke="#9fd8ef" stroke-width="0.6" opacity="0.3"><animate attributeName="opacity" values="0.18;0.38;0.18" dur="3.7s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M-52,-8.4 Q-26,-9.8 0,-8.6 Q26,-9.8 52,-8.4" fill="none" stroke="#9fd8ef" stroke-width="0.9" opacity="0.5"/>
<!-- the silhouette line, drawn last -->
<path d="M-46,-1 L-46,-30.5 L-47,-30.5 L-47,-38 L-44,-48 Q0,-51 44,-48 L47,-38 L47,-30.5 L46,-30.5 L46,-1" fill="none" stroke="#2a1e08" stroke-width="1.1" opacity="0.7" stroke-linejoin="round"/>
</g>

<!-- gold reflected down into the water under the lock -->
<path d="M226,214 Q250,211 274,214 Q250,232 226,214 Z" fill="#ffd700" opacity="0.07"><animate attributeName="opacity" values="0.04;0.11;0.04" dur="3.4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<!-- ripples spreading from where the chest breaks the surface -->
<path d="M186,214 Q250,204 314,214 Q250,228 186,214 Z" fill="none" stroke="#7ac5e8" stroke-width="0.6" opacity="0.2"><animate attributeName="opacity" values="0.2;0.04;0.2" dur="4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M170,218 Q250,206 330,218 Q250,234 170,218 Z" fill="none" stroke="#7ac5e8" stroke-width="0.6" opacity="0.14"><animate attributeName="opacity" values="0.14;0.02;0.14" dur="5s" begin="1s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>

<!-- Cave floor either side of the pool -->
<path d="M0,224 Q40,232 82,230 Q116,228 132,236 L132,260 L0,260 Z" fill="#2a2a3a"/>
<path d="M376,236 Q396,228 430,230 Q466,232 500,224 L500,260 L376,260 Z" fill="#2a2a3a"/>
<path d="M0,246 Q120,240 250,248 Q380,254 500,244 L500,260 L0,260 Z" fill="#1a2030" opacity="0.7"/>
<path d="M44,232 L54,222 L68,224 L74,234 Q58,239 44,232 Z" fill="#33333f"/>
<path d="M424,230 L434,221 L448,223 L454,232 Q438,237 424,230 Z" fill="#33333f"/>
<!-- the floor's grain and what the tide left on it -->
${coveRoom('floor')}

<!-- Motes drifting in the cavern -->
<circle cx="180" cy="130" r="1.5" fill="#4af5a0" filter="url(#coveGlow1)"><animate attributeName="opacity" values="0.1;0.5;0.1" dur="4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animateMotion path="M0,0 Q9,-7 2,-14 Q-8,-7 0,0 Z" dur="7.4s" repeatCount="indefinite" calcMode="spline" keyPoints="0;0.5;1" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="320" cy="110" r="1" fill="#7ac5e8" filter="url(#coveGlow1)"><animate attributeName="opacity" values="0.15;0.6;0.15" dur="3.6s" begin="0.8s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animateMotion path="M0,0 Q-8,-6 -1,-12 Q7,-6 0,0 Z" dur="6.2s" begin="0.8s" repeatCount="indefinite" calcMode="spline" keyPoints="0;0.5;1" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="80" cy="160" r="1" fill="#4af5a0" filter="url(#coveGlow1)"><animate attributeName="opacity" values="0.1;0.45;0.1" dur="5s" begin="1.5s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animateMotion path="M0,0 Q8,-6 4,-13 Q-5,-7 0,0 Z" dur="8.1s" begin="1.5s" repeatCount="indefinite" calcMode="spline" keyPoints="0;0.5;1" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="420" cy="150" r="1.5" fill="#7ac5e8" filter="url(#coveGlow1)"><animate attributeName="opacity" values="0.1;0.5;0.1" dur="4.2s" begin="2s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animateMotion path="M0,0 Q-7,-8 1,-14 Q8,-6 0,0 Z" dur="6.9s" begin="2s" repeatCount="indefinite" calcMode="spline" keyPoints="0;0.5;1" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<!-- the near bank, drips off the roof, and the near rock at the frame edge -->
${coveRoom('front')}
</svg>`;

// Scene 2 (puzzle step) shares the same visual as scene 1
STORY_SCENES['cove_2'] = STORY_SCENES['cove_1'];

// Scene 3: Chest open, golden light spilling out, relics visible
STORY_SCENES['cove_3'] = `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="coveBg3" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#0e1828"/><stop offset="40%" stop-color="#1a3a5a"/><stop offset="100%" stop-color="#2a2a3a"/>
  </linearGradient>
  <radialGradient id="chestLight3" cx="50%" cy="40%" r="50%">
    <stop offset="0%" stop-color="#ffd700" stop-opacity="0.3"/><stop offset="40%" stop-color="#ffd700" stop-opacity="0.1"/><stop offset="100%" stop-color="#ffd700" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="algaeGlow3" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#4af5a0" stop-opacity="0.5"/><stop offset="100%" stop-color="#4af5a0" stop-opacity="0"/>
  </radialGradient>
  <filter id="coveGlow3"><feGaussianBlur stdDeviation="2" result="blur"/><feComposite in="SourceGraphic" in2="blur" operator="over"/></filter>
  <filter id="goldGlow3"><feGaussianBlur stdDeviation="4" result="blur"/><feComposite in="SourceGraphic" in2="blur" operator="over"/></filter>
  <linearGradient id="crystalWater3" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#1a4a6a"/><stop offset="25%" stop-color="#2a5a80"/><stop offset="50%" stop-color="#1a4a6a"/><stop offset="75%" stop-color="#2a5a80"/><stop offset="100%" stop-color="#1a4a6a"/>
  </linearGradient>
  <linearGradient id="cove3Oak" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#6a5018"/><stop offset="22%" stop-color="#9a7526"/><stop offset="60%" stop-color="#8a6a20"/><stop offset="100%" stop-color="#5e4614"/>
  </linearGradient>
  <linearGradient id="cove3Lid" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#7a5c1a"/><stop offset="60%" stop-color="#a07a28"/><stop offset="100%" stop-color="#c09a3c"/>
  </linearGradient>
  <linearGradient id="cove3Inside" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#6a4e16"/><stop offset="100%" stop-color="#1e1404"/>
  </linearGradient>
  <clipPath id="cove3PoolClip"><path d="M132,212 Q168,192 216,187 Q262,183 306,188 Q356,194 376,214 Q360,238 306,245 Q254,250 202,244 Q148,236 132,212 Z"/></clipPath>
  <linearGradient id="cove3Beam" x1="0" y1="1" x2="0" y2="0">
    <stop offset="0%" stop-color="#ffe066" stop-opacity="0.4"/><stop offset="100%" stop-color="#ffe066" stop-opacity="0"/>
  </linearGradient>
</defs>
<rect width="500" height="260" fill="url(#coveBg3)"/>
<!-- Golden light washing the whole cavern -->
<circle cx="250" cy="175" r="160" fill="url(#chestLight3)"><animate attributeName="opacity" values="0.7;1;0.7" dur="3s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>

<!-- Cavern back wall and ceiling -->
<path d="M0,0 L0,182 Q28,176 56,180 Q92,170 128,174 Q176,162 214,158 Q250,152 286,158 Q324,163 372,174 Q408,170 444,178 Q472,176 500,182 L500,0 Z" fill="#0e1828"/>
<!-- the rock of the back wall: planes, bedding, cracks, columns, the tide's mark -->
${coveRoom('wall')}
<path d="M0,0 L500,0 L500,24 Q482,32 474,48 Q464,30 448,26 Q432,34 424,50 Q414,32 398,28 Q384,38 376,56 Q366,34 348,30 Q334,40 326,58 Q316,36 298,32 Q284,42 276,60 Q266,38 248,34 Q234,44 226,62 Q216,40 198,36 Q184,44 176,60 Q166,38 148,34 Q134,42 126,58 Q116,36 98,32 Q84,40 76,56 Q66,34 48,30 Q34,38 26,52 Q16,32 0,26 Z" fill="#0a1420"/>
<path d="M120,26 Q125,23 130,26 Q128,54 125,82 Q123,54 120,26 Z" fill="#1a2a3a" opacity="0.75"/>
<path d="M123,28 Q125,27 127,28 Q126,54 125,76 Q124,54 123,28 Z" fill="#3a4a5e" opacity="0.4"/>
<path d="M248,24 Q253,21 258,24 Q256,50 253,76 Q251,50 248,24 Z" fill="#1a2a3a" opacity="0.7"/>
<path d="M251,26 Q253,25 255,26 Q254,50 253,70 Q252,50 251,26 Z" fill="#3a4a5e" opacity="0.4"/>
<path d="M378,26 Q383,24 388,26 Q386,50 383,72 Q381,50 378,26 Z" fill="#1a2a3a" opacity="0.72"/>
<path d="M381,28 Q383,27 385,28 Q384,50 383,66 Q382,50 381,28 Z" fill="#3a4a5e" opacity="0.4"/>
<path d="M64,32 Q67,30 70,32 Q69,48 67,64 Q66,48 64,32 Z" fill="#1a2a3a" opacity="0.5"/>
<path d="M180,30 Q183,28 186,30 Q185,48 183,64 Q182,48 180,30 Z" fill="#1a2a3a" opacity="0.5"/>
<path d="M320,28 Q323,26 326,28 Q325,46 323,62 Q322,46 320,28 Z" fill="#1a2a3a" opacity="0.48"/>
<path d="M440,30 Q443,28 446,30 Q445,46 443,60 Q442,46 440,30 Z" fill="#1a2a3a" opacity="0.5"/>
${coveRoom('roof')}

<!-- Algae, dimmed: the chest is now the brighter source -->
<path d="M16,88 Q28,80 42,88 Q52,96 46,108 Q34,116 22,110 Q12,100 16,88 Z" fill="#4af5a0" opacity="0.045"><animate attributeName="opacity" values="0.03;0.06;0.03" dur="4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<circle cx="30" cy="100" r="23" fill="url(#algaeGlow3)" opacity="0.2"/>
<path d="M462,84 Q474,77 486,84 Q494,92 488,102 Q476,109 466,103 Q458,94 462,84 Z" fill="#7ac5e8" opacity="0.035"><animate attributeName="opacity" values="0.02;0.05;0.02" dur="5s" begin="1s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>

<!-- Rock ledge behind the pool -->
<path d="M132,184 L162,168 Q200,154 250,151 Q300,154 338,168 L368,184 L372,192 L128,192 Z" fill="#3a3a4c"/>
<path d="M162,168 Q200,154 250,151 Q300,154 338,168 L330,172 Q294,161 250,159 Q206,161 170,172 Z" fill="#5c5c72" opacity="0.55"/>
<path d="M128,192 L372,192 L376,201 L124,201 Z" fill="#2a2a3a"/>
<path d="M124,201 L376,201 L378,206 L122,206 Z" fill="#1f1f2a" opacity="0.7"/>

<!-- Crystal tidal pool -->
<path d="M132,212 Q168,192 216,187 Q262,183 306,188 Q356,194 376,214 Q360,238 306,245 Q254,250 202,244 Q148,236 132,212 Z" fill="#0a2a40"/>
<path d="M132,212 Q168,192 216,187 Q262,183 306,188 Q356,194 376,214 Q360,238 306,245 Q254,250 202,244 Q148,236 132,212 Z" fill="url(#crystalWater3)" opacity="0.5"><animate attributeName="opacity" values="0.35;0.6;0.35" dur="4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<!-- gold thrown down into the water, broken up by the surface -->
<path d="M198,214 Q250,206 302,214 Q286,234 250,238 Q214,234 198,214 Z" fill="#ffd700" opacity="0.08"><animate attributeName="opacity" values="0.05;0.12;0.05" dur="3s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M212,222 Q250,217 288,222" fill="none" stroke="#ffe066" stroke-width="1" opacity="0.18"/>
<path d="M222,230 Q250,226 278,230" fill="none" stroke="#ffe066" stroke-width="0.8" opacity="0.13"/>
<path d="M156,206 Q194,196 240,193" fill="none" stroke="#7ac5e8" stroke-width="0.9" opacity="0.2"/>
<path d="M292,192 Q330,197 358,210" fill="none" stroke="#7ac5e8" stroke-width="0.8" opacity="0.16"/>

<!-- Rocks bedding the pool edge -->
<path d="M118,214 L128,200 L142,199 L148,212 Q134,219 118,214 Z" fill="#3a3a4c"/>
<path d="M128,200 L142,199 L146,206 Q134,208 124,205 Z" fill="#5c5c72" opacity="0.5"/>
<path d="M356,206 L366,193 L380,193 L386,206 Q370,212 356,206 Z" fill="#3a3a4c"/>
<path d="M366,193 L380,193 L383,199 Q372,201 362,199 Z" fill="#5c5c72" opacity="0.45"/>
<!-- the two low rocks in the pool, as in cove_1: this is the same pool -->
<path d="M140,232 L150,220 L163,220 L168,231 Q154,237 140,232 Z" fill="#2a2a3a" opacity="0.85"/>
<path d="M338,234 L348,222 L360,222 L366,233 Q352,239 338,234 Z" fill="#2a2a3a" opacity="0.85"/>
<!-- the bank and the ledge (cove_3) -->
${coveRoom('bank')}

<!-- ====================================================================
     THE OPEN CHEST, one prop in one local frame. Origin = centre of the
     front face's bottom edge, which is also the WATERLINE (y 212), so no
     part can drift off another. Box: front face x -46..46, y -30..0; the
     top of the walls is a rim quad, front edge y -30, back edge y -40.
     The lid hinges on that BACK edge and swings up behind the box, so we
     see its underside. Paint order, back to front: reflection, contact
     shadow, lid, hinges on the seam, rim, dark cavity, relics, front rim,
     front face, water lapping the foot.
     ==================================================================== -->
<g clip-path="url(#cove3PoolClip)">
<!-- reflection: the chest above water mirrored about the waterline. The -->
<!-- water stands at local y -8.5 (abs 203.5), as in cove_1, so the mirror -->
<!-- maps local y to 195 - y and only the dry part (y -8.5 up) is drawn. -->
<g transform="translate(250 195) scale(1 -1)" opacity="0.28">
<path d="M-46,-8.5 L46,-8.5 L46,-30 L-46,-30 Z" fill="#8a6a20"/>
<path d="M-44,-40 L44,-40 L40,-72 Q0,-75 -40,-72 Z" fill="#5e4614"/>
<path d="M-43,-32 L43,-32 L41,-38 L-41,-38 Z" fill="#ffd700" opacity="0.6"/>
<path d="M-31,-8.5 L-27,-8.5 L-27,-30 L-31,-30 Z M27,-8.5 L31,-8.5 L31,-30 L27,-30 Z" fill="#3a2c0c"/>
</g>
<!-- ripples breaking the reflection up -->
<path d="M206,222 Q250,219 294,222 M212,231 Q250,228 288,231 M220,239 Q250,237 280,239" fill="none" stroke="#0a2a40" stroke-width="2.2" opacity="0.55"/>
</g>
<g transform="translate(250 212)">
<!-- contact shadow where the box stands in the water -->
<ellipse cx="0" cy="2" rx="54" ry="5" fill="#061420" opacity="0.5"/>

<!-- LID, swung back past upright. Its bottom edge IS the back rim line -->
<!-- (y -40, x -44..44), so it pivots exactly on the box. -->
<path d="M-44,-40 L44,-40 L40,-72 Q0,-76 -40,-72 Z" fill="url(#cove3Lid)"/>
<!-- underside panel, recessed inside the lid's frame -->
<path d="M-39,-42 L39,-42 L36,-68 Q0,-71 -36,-68 Z" fill="#4a3810"/>
<path d="M-34,-44 L34,-44 L32,-64 Q0,-67 -32,-64 Z" fill="#5e4614" opacity="0.7"/>
<!-- battens across the underside -->
<path d="M-14,-43 L-13,-67 M14,-43 L13,-67" fill="none" stroke="#3a2c0c" stroke-width="1.4" opacity="0.6"/>
<!-- the lid's front edge, now on top, catching the glow -->
<path d="M-40,-72 Q0,-76 40,-72 L39,-70 Q0,-73.5 -39,-70 Z" fill="#d4ac48" opacity="0.7"/>
<!-- hasp hanging off that edge, the lid being open -->
<path d="M-5,-77 L5,-77 Q6,-77 6,-75 L6,-70 L-6,-70 L-6,-75 Q-6,-77 -5,-77 Z" fill="#ffd700" opacity="0.85"/>
<path d="M-1.2,-74 L1.2,-74 L1.2,-71.5 L-1.2,-71.5 Z" fill="#3a2c0c" opacity="0.7"/>

<!-- RIM: the top of all four walls, seen from slightly above -->
<path d="M-46,-30 L46,-30 L44,-40 L-44,-40 Z" fill="#a07a28"/>
<path d="M-44,-40 L44,-40" fill="none" stroke="#2a1e08" stroke-width="0.9" opacity="0.7"/>
<!-- HINGES on the lid/back-rim seam: strap up the lid, knuckle on the seam -->
<g transform="translate(-35 0)"><path d="M-2.5,-42 L-2,-57 L2,-57 L2.5,-42 Z" fill="#5a4e3a"/><path d="M-2,-56.5 L-2.3,-43" fill="none" stroke="#a89870" stroke-width="0.6" opacity="0.7"/><circle cx="0" cy="-51" r="0.9" fill="#b8a878"/><path d="M-6,-43.5 L6,-43.5 Q7,-43.5 7,-42.5 L7,-38.5 L-7,-38.5 L-7,-42.5 Q-7,-43.5 -6,-43.5 Z" fill="#4e4434"/><path d="M-6,-42.7 L6,-42.7" fill="none" stroke="#b8a878" stroke-width="0.9" opacity="0.8"/><path d="M0,-43.5 L0,-38.5" fill="none" stroke="#1a1406" stroke-width="0.7" opacity="0.7"/></g>
<g transform="translate(35 0)"><path d="M-2.5,-42 L-2,-57 L2,-57 L2.5,-42 Z" fill="#5a4e3a"/><path d="M-2,-56.5 L-2.3,-43" fill="none" stroke="#a89870" stroke-width="0.6" opacity="0.7"/><circle cx="0" cy="-51" r="0.9" fill="#b8a878"/><path d="M-6,-43.5 L6,-43.5 Q7,-43.5 7,-42.5 L7,-38.5 L-7,-38.5 L-7,-42.5 Q-7,-43.5 -6,-43.5 Z" fill="#4e4434"/><path d="M-6,-42.7 L6,-42.7" fill="none" stroke="#b8a878" stroke-width="0.9" opacity="0.8"/><path d="M0,-43.5 L0,-38.5" fill="none" stroke="#1a1406" stroke-width="0.7" opacity="0.7"/></g>

<!-- the CAVITY inside the walls: the dark mouth that says "open" -->
<path d="M-43,-32 L43,-32 L41.5,-38.5 L-41.5,-38.5 Z" fill="url(#cove3Inside)"/>

<!-- RELICS, seated IN the cavity. Drawn before the front wall, which -->
<!-- crosses their bases. -->
<!-- SALT-STIFF PAGES: loose sheets dried hard by the sea, standing up at -->
<!-- angles where they set. Rime crusts their edges; the ruling on them is -->
<!-- abstract strokes only, never readable text. -->
<path d="M-39,-33 L-36.5,-47 L-23,-49.5 L-24.5,-35 Z" fill="#d8c99a"/>
<path d="M-36.5,-47 L-23,-49.5" fill="none" stroke="#f4efe0" stroke-width="1" stroke-dasharray="1.6 0.9" opacity="0.85"/>
<path d="M-34.5,-44 L-25.5,-45.6 M-34.8,-41 L-25.2,-42.5 M-35,-38 L-28,-39" fill="none" stroke="#8a7a4c" stroke-width="0.6" opacity="0.45"/>
<path d="M23,-35 L29,-50 L41.5,-46 L38.5,-33 Z" fill="#e2d4a6"/>
<path d="M29,-50 L41.5,-46" fill="none" stroke="#f4efe0" stroke-width="1" stroke-dasharray="1.6 0.9" opacity="0.85"/>
<path d="M29.4,-46 L39.6,-43 M28.2,-43 L38.8,-40 M27.2,-40 L34,-38" fill="none" stroke="#8a7a4c" stroke-width="0.6" opacity="0.45"/>
<path d="M-4,-38 L3,-47.5 L17,-45.5 L12,-37 Z" fill="#cdbd8c"/>
<path d="M3,-47.5 L17,-45.5" fill="none" stroke="#f4efe0" stroke-width="0.9" stroke-dasharray="1.4 0.9" opacity="0.8"/>
<!-- the bed of pages the scrolls lie on, buckled into stiff ridges -->
<path d="M-42,-31 L-40.5,-35 L-33,-38.6 L-25,-37 L-18,-40.6 L-9,-38.8 L-2,-41.6 L7,-39.4 L15,-41.2 L24,-38.2 L33,-39.4 L40.5,-35 L42.5,-31 Z" fill="#c9b886"/>
<path d="M-40.5,-35 L-33,-38.6 L-25,-37 L-18,-40.6 L-9,-38.8 L-2,-41.6 L7,-39.4 L15,-41.2 L24,-38.2 L33,-39.4 L40.5,-35" fill="none" stroke="#f4efe0" stroke-width="0.9" stroke-dasharray="1.8 1" opacity="0.7"/>
<path d="M-33,-38.6 L-31,-33 M-18,-40.6 L-16,-34 M-2,-41.6 L-1,-34 M15,-41.2 L14,-34 M33,-39.4 L31,-33.5" fill="none" stroke="#9a8a58" stroke-width="0.6" opacity="0.5"/>
<!-- ROLLED SCROLLS (the clues) lying on the pages, one end tipped up -->
<g transform="translate(-16 -40.5) rotate(-9)">
<path d="M-11,-3.5 L11,-3.5 Q13,-3.5 13,0 Q13,3.5 11,3.5 L-11,3.5 Q-13,3.5 -13,0 Q-13,-3.5 -11,-3.5 Z" fill="#e8d8a0"/>
<ellipse cx="-11" cy="0" rx="2" ry="3.5" fill="#cbb87e"/>
<path d="M-11.5,-1.2 Q-10.4,0 -11.5,1.2" fill="none" stroke="#9a8a58" stroke-width="0.7"/>
<path d="M-9,-2.6 L11,-2.6" fill="none" stroke="#f4e8bc" stroke-width="1" opacity="0.7"/>
<path d="M-1,-3.5 L1,-3.5 L1,3.5 L-1,3.5 Z" fill="#a03a2a" opacity="0.8"/>
</g>
<!-- second scroll, shorter, lying across the middle of the pages -->
<g transform="translate(9 -41.5) rotate(7) scale(0.82)">
<path d="M-11,-3.5 L11,-3.5 Q13,-3.5 13,0 Q13,3.5 11,3.5 L-11,3.5 Q-13,3.5 -13,0 Q-13,-3.5 -11,-3.5 Z" fill="#e2d098"/>
<ellipse cx="11" cy="0" rx="2" ry="3.5" fill="#c4b076"/>
<path d="M11.5,-1.2 Q10.4,0 11.5,1.2" fill="none" stroke="#9a8a58" stroke-width="0.7"/>
<path d="M-11,-2.6 L9,-2.6" fill="none" stroke="#f4e8bc" stroke-width="1" opacity="0.7"/>
<path d="M-3,-3.5 L-1,-3.5 L-1,3.5 L-3,3.5 Z" fill="#3a5a6a" opacity="0.8"/>
</g>
<!-- third scroll propped against the right-hand pages, end up -->
<g transform="translate(26 -40) rotate(-58) scale(0.78)">
<path d="M-11,-3.5 L11,-3.5 Q13,-3.5 13,0 Q13,3.5 11,3.5 L-11,3.5 Q-13,3.5 -13,0 Q-13,-3.5 -11,-3.5 Z" fill="#ead9a4"/>
<ellipse cx="11" cy="0" rx="2" ry="3.5" fill="#cbb87e"/>
<path d="M11.5,-1.2 Q10.4,0 11.5,1.2" fill="none" stroke="#9a8a58" stroke-width="0.7"/>
<path d="M-9,-2.6 L9,-2.6" fill="none" stroke="#f4e8bc" stroke-width="1" opacity="0.7"/>
<path d="M2,-3.5 L4,-3.5 L4,3.5 L2,3.5 Z" fill="#a03a2a" opacity="0.8"/>
</g>
<!-- one stiff page leaning on the inside of the front wall -->
<path d="M-40,-31 L-37,-38 L-29.5,-36.6 L-32,-31 Z" fill="#e6d9ae"/>
<path d="M-37,-38 L-29.5,-36.6" fill="none" stroke="#f4efe0" stroke-width="0.8" stroke-dasharray="1.2 0.8" opacity="0.8"/>

<!-- FRONT RIM: the top of the front wall, in front of the relics -->
<path d="M-46,-30 L46,-30 L43,-32 L-43,-32 Z" fill="#d4ac48"/>

<!-- FRONT FACE, planked and banded -->
<path d="M-46,-30 L46,-30 L46,0 L-46,0 Z" fill="url(#cove3Oak)"/>
<path d="M-23,-30 L-23,0 M0,-30 L0,0 M23,-30 L23,0" fill="none" stroke="#5e4614" stroke-width="1" opacity="0.5"/>
<path d="M-46,-15 L46,-15 L46,-12 L-46,-12 Z" fill="#6a5018" opacity="0.75"/>
<path d="M-46,-15 L46,-15 L46,-14 L-46,-14 Z" fill="#a5832e" opacity="0.35"/>
<!-- iron corner bands and straps -->
<path d="M-46,-30 L-41,-30 L-41,0 L-46,0 Z M41,-30 L46,-30 L46,0 L41,0 Z" fill="#3a2c0c" opacity="0.8"/>
<path d="M-31,-30 L-27,-30 L-27,0 L-31,0 Z M27,-30 L31,-30 L31,0 L27,0 Z" fill="#3a2c0c" opacity="0.7"/>
<path d="M-46,-29.4 L46,-29.4" fill="none" stroke="#3a2c0c" stroke-width="1.2" opacity="0.6"/>
<!-- GLYPH BAND where the hasp would close: an engraved inscription band -->
<!-- (as cove_1's lock), abstract marks only (dots, arcs, a ripple). No -->
<!-- keyhole, no letters. -->
<path d="M-15,-28.8 L15,-28.8 Q16,-28.8 16,-27.8 L16,-20.2 Q16,-19.2 15,-19.2 L-15,-19.2 Q-16,-19.2 -16,-20.2 L-16,-27.8 Q-16,-28.8 -15,-28.8 Z" fill="#ffd700" opacity="0.85"/>
<path d="M-14,-28 L14,-28" fill="none" stroke="#fff0a0" stroke-width="0.7" opacity="0.45"/>
<path d="M-13.4,-26.6 L13.4,-26.6 L13.4,-21.4 L-13.4,-21.4 Z" fill="#2a1e08"/>
<path d="M-11.6,-24 l0,0.01 M-9.4,-23 Q-8,-25.4 -6.6,-23 M-4.4,-25 l0,0.01 M-4.4,-22.8 l0,0.01 M-2.4,-24 Q-1.6,-25.4 -0.8,-24 T0.8,-24 M2.8,-24.2 l0,0.01 M4.6,-23 Q6,-25.4 7.4,-23 M9.4,-25 l0,0.01 M9.4,-22.8 l0,0.01 M11.6,-24 l0,0.01" fill="none" stroke="#ffe066" stroke-width="0.9" stroke-linecap="round"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.9s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<!-- glow catching the front rim from inside -->
<path d="M-43,-31.4 L43,-31.4" fill="none" stroke="#ffe066" stroke-width="0.8" opacity="0.6"/>

<!-- WATERLINE, matched to cove_1: the chest stands half-sunk, water over -->
<!-- the lower part of the box (surface at local y -8.5, abs 203.5). -->
<path d="M-52,-8.4 Q-26,-9.8 0,-8.6 Q26,-9.8 52,-8.4 L52,3 Q0,6 -52,3 Z" fill="#0e3a58" opacity="0.62"/>
<path d="M-52,-6 Q0,-4.6 52,-6 L52,3 Q0,6 -52,3 Z" fill="#0a2a40" opacity="0.45"/>
<path d="M-40,-6.4 Q-30,-7.4 -20,-6.4 M-6,-6.8 Q6,-7.8 18,-6.8 M28,-4.2 Q36,-5 44,-4.2 M-34,-2.6 Q-22,-3.6 -10,-2.6 M6,-2.4 Q16,-3.2 26,-2.4" fill="none" stroke="#9fd8ef" stroke-width="0.6" opacity="0.3"><animate attributeName="opacity" values="0.18;0.38;0.18" dur="3.9s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M-52,-8.4 Q-26,-9.8 0,-8.6 Q26,-9.8 52,-8.4" fill="none" stroke="#9fd8ef" stroke-width="0.9" opacity="0.5"/>
<path d="M-52,-8.4 Q-26,-9.8 0,-8.6 Q26,-9.8 52,-8.4 L52,3 Q0,6 -52,3 Z" fill="#ffd700" opacity="0.06"><animate attributeName="opacity" values="0.03;0.09;0.03" dur="3.3s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
</g>

<!-- ====================================================================
     LIGHT SPILLING OUT of the mouth (y 172..180). It must ADD, so the
     beams are a light gradient fading upward, widening as they rise.
     ==================================================================== -->
<path d="M228,178 L212,178 L192,112 L218,112 Z" fill="url(#cove3Beam)" opacity="0.4"><animate attributeName="opacity" values="0.25;0.5;0.25" dur="3s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M262,176 L238,176 L228,96 L268,96 Z" fill="url(#cove3Beam)" opacity="0.5"><animate attributeName="opacity" values="0.32;0.66;0.32" dur="2.6s" begin="0.5s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M272,178 L288,178 L308,112 L282,112 Z" fill="url(#cove3Beam)" opacity="0.36"><animate attributeName="opacity" values="0.22;0.46;0.22" dur="3.4s" begin="1s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<!-- the hot core right at the mouth of the chest -->
<path d="M210,177 Q250,166 290,177 Q250,183 210,177 Z" fill="#ffe066" opacity="0.28"><animate attributeName="opacity" values="0.18;0.4;0.18" dur="2.8s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>

<!-- Cave floor either side -->
<path d="M0,224 Q40,232 82,230 Q116,228 132,236 L132,260 L0,260 Z" fill="#2a2a3a"/>
<path d="M376,236 Q396,228 430,230 Q466,232 500,224 L500,260 L376,260 Z" fill="#2a2a3a"/>
<path d="M0,246 Q120,240 250,248 Q380,254 500,244 L500,260 L0,260 Z" fill="#1a2030" opacity="0.7"/>
<path d="M44,232 L54,222 L68,224 L74,234 Q58,239 44,232 Z" fill="#33333f"/>
<path d="M424,230 L434,221 L448,223 L454,232 Q438,237 424,230 Z" fill="#33333f"/>
<!-- the floor's grain and what the tide left on it -->
${coveRoom('floor')}

<!-- Golden motes rising out of the chest -->
<circle cx="240" cy="172" r="2" fill="#ffd700" opacity="0.5" filter="url(#goldGlow3)"><animate attributeName="cy" values="172;142;112" dur="4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.5;0.8;0" dur="4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="255" cy="170" r="1.5" fill="#ffd700" opacity="0.4" filter="url(#goldGlow3)"><animate attributeName="cy" values="170;138;106" dur="3.6s" begin="0.8s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.4;0.7;0" dur="3.6s" begin="0.8s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="266" cy="174" r="1.5" fill="#ffd700" opacity="0.3" filter="url(#goldGlow3)"><animate attributeName="cy" values="174;144;114" dur="4.6s" begin="1.5s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.3;0.6;0" dur="4.6s" begin="1.5s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="248" cy="170" r="1" fill="#ffe840" opacity="0.4" filter="url(#goldGlow3)"><animate attributeName="cy" values="170;140;110" dur="3.1s" begin="0.3s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.4;0.7;0" dur="3.1s" begin="0.3s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="230" cy="176" r="2" fill="#ffd700" opacity="0.35" filter="url(#goldGlow3)"><animate attributeName="cy" values="176;146;116" dur="5s" begin="2s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.35;0.65;0" dur="5s" begin="2s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>

<!-- Motes elsewhere in the cavern -->
<circle cx="80" cy="160" r="1" fill="#4af5a0" filter="url(#coveGlow3)"><animate attributeName="opacity" values="0.1;0.4;0.1" dur="4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animateMotion path="M0,0 Q8,-6 3,-13 Q-6,-7 0,0 Z" dur="7.8s" repeatCount="indefinite" calcMode="spline" keyPoints="0;0.5;1" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="420" cy="150" r="1.5" fill="#7ac5e8" filter="url(#coveGlow3)"><animate attributeName="opacity" values="0.1;0.4;0.1" dur="4.2s" begin="2s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animateMotion path="M0,0 Q-7,-7 1,-13 Q8,-6 0,0 Z" dur="6.6s" begin="2s" repeatCount="indefinite" calcMode="spline" keyPoints="0;0.5;1" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<!-- the near bank, drips off the roof, and the near rock at the frame edge -->
${coveRoom('front')}
</svg>`;

// Scenes 4-6: the cove_3 room (first chest open, untouched) plus the SECOND,
// smaller chest wedged in a crack in the right-hand rock.
//   4: CAVE puzzle. Small domed chest, locked, algae light flickering on its
//      glyph band. The clue itself stays in the puzzle dialog (index.html).
//   5: small chest open, a stone tablet standing in it (abstract glyphs only).
//   6: both chests open; algae on the far wall gathering into glyphs.
// Built from the cove_3 string with every id suffixed, so no id collides.
(function () {
  var EASE = ' calcMode="spline" keySplines="0.42 0 0.58 1;0.42 0 0.58 1" keyTimes="0;0.5;1" repeatCount="indefinite"';
  var FLICK = ' calcMode="spline" keyTimes="0;0.2;0.45;0.7;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1" repeatCount="indefinite"';

  function defs(s) {
    return '<radialGradient id="coveNookLit' + s + '" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#4af5a0" stop-opacity="0.55"/><stop offset="100%" stop-color="#4af5a0" stop-opacity="0"/></radialGradient>' +
      '<filter id="coveNookGlow' + s + '" x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation="1.4" result="blur"/><feComposite in="SourceGraphic" in2="blur" operator="over"/></filter>' +
      '<linearGradient id="coveFloorFade' + s + '" gradientUnits="userSpaceOnUse" x1="360" y1="0" x2="420" y2="0"><stop offset="0" stop-color="#1a2030" stop-opacity="0"/><stop offset="1" stop-color="#1a2030" stop-opacity="0.7"/></linearGradient>';
  }

  // The rock outcrop on the right and the crack the chest is jammed into.
  function rockBack() {
    return '<!-- OUTCROP on the right, split by a crack -->' +
      '<path d="M386,242 L390,214 L398,190 L410,168 L426,150 L442,136 L462,134 L482,144 L496,158 L500,162 L500,246 Z" fill="#3a3a4c"/>' +
      '<path d="M398,190 L410,168 L426,150 L442,136 L462,134 L482,144 L476,149 L460,141 L445,143 L430,156 L415,175 L404,194 Z" fill="#5c5c72" opacity="0.5"/>' +
      '<path d="M482,144 L496,158 L500,162 L500,246 L484,246 L490,196 Z" fill="#2a2a3a" opacity="0.8"/>' +
      '<!-- the crack: a dark V from the crest down to the floor, wide enough -->' +
      '<!-- that the chest body sits INSIDE it with dark showing either side -->' +
      '<path d="M404,240 L410,206 L414,188 L422,168 L436,150 L446,140 L456,146 L468,160 L476,178 L482,200 L484,240 Z" fill="#0b0f18"/>' +
      '<path d="M440,150 L446,140 L453,146 L447,152 Z" fill="#1a2030"/>' +
      '<!-- the floor of the crack the chest is jammed down onto -->' +
      '<path d="M406,230 L478,224 L484,240 L402,242 Z" fill="#22222e"/>';
  }
  function rockFront(s) {
    return '<!-- near lips of the crack: one broad rock mass in front, rising -->' +
      '<!-- either side over the chest flanks so the chest sits in a notch -->' +
      '<path d="M390,250 L393,232 L400,216 L410,206 L421,204.5 L427,213 L428,224 Q446,225 462,219.5 L462,213 L468,203.5 L480,205.5 L489,218 L495,234 L497,250 Z" fill="#3a3a4c"/>' +
      '<path d="M400,216 L410,206 L421,204.5 L424,209 L412,211.5 Z" fill="#5c5c72" opacity="0.6"/>' +
      '<path d="M468,203.5 L480,205.5 L486,213 L473,209.5 Z" fill="#5c5c72" opacity="0.5"/>' +
      '<path d="M428,224 Q446,225 462,219.5" fill="none" stroke="#525266" stroke-width="1.2" opacity="0.8"/>' +
      '<path d="M410,250 L414,232 L420,224 M478,250 L476,232 L484,226" fill="none" stroke="#2a2a3a" stroke-width="1.4" opacity="0.6"/>' +
      '<path d="M393,232 L400,216 L410,206 L421,204.5 L427,213 L428,224 Q446,225 462,219.5 L462,213 L468,203.5 L480,205.5 L489,218 L495,234" fill="none" stroke="#1f1f2a" stroke-width="1"/>' +
      '<!-- floor shadow band under the outcrop, feathered in from the left -->' +
      '<path d="M360,247 Q440,250 500,244 L500,260 L360,260 Z" fill="url(#coveFloorFade' + s + ')"/>';
  }

  // The small chests: the shared kit chest + glyph plate (coveSmallChest, top
  // of file). Only the niche chest's plate glows; the live lock flickers.
  function smallClosed(s) {
    return coveSmallChest({ x: 0, y: 0, scale: 0.74 }, 'coveNookGlow' + s, true);
  }

  function smallOpen(s) {
    // POLISHED STONE TABLET set down in the chest, carved with abstract marks
    // only: dashes, dots and broken arcs. No letter shapes. Authored in the old
    // small-chest frame (base y -17), scaled into kit units, seated on the
    // kit's 'inside' anchor by the contents slot.
    var tablet = '<g transform="scale(1.67) translate(0 17)">' +
      '<g transform="rotate(-3 0 -17)">' +
      '<path d="M-7.5,-17 L-7.5,-31 Q-7.5,-35.5 0,-35.5 Q7.5,-35.5 7.5,-31 L7.5,-17 Z" fill="#8a8e9a"/>' +
      '<path d="M3.8,-34.7 Q7.5,-33.6 7.5,-31 L7.5,-17 L3.8,-17 Z" fill="#5c6070" opacity="0.7"/>' +
      '<path d="M-6.5,-18 L-6.5,-30.6 Q-6.5,-33.7 -2.8,-34.6" fill="none" stroke="#c4c8d2" stroke-width="0.9" opacity="0.6"/>' +
      '<path d="M-4.5,-30 L-2,-30 M0,-30 l0,0.01 M2,-30 L4.5,-30 M-4.2,-26.2 l0,0.01 M-2.6,-25.6 Q-1.2,-27.8 0.2,-25.6 M2,-26.2 l0,0.01 M4,-26.2 l0,0.01 M-4.5,-22.4 L-0.8,-22.4 M1.4,-22.4 l0,0.01 M3.2,-22.4 L4.5,-22.4" fill="none" stroke="#3a3e4a" stroke-width="0.9" stroke-linecap="round"/>' +
      '<path d="M-4.5,-30 L-2,-30 M0,-30 l0,0.01 M2,-30 L4.5,-30 M-4.2,-26.2 l0,0.01 M-2.6,-25.6 Q-1.2,-27.8 0.2,-25.6 M2,-26.2 l0,0.01 M4,-26.2 l0,0.01 M-4.5,-22.4 L-0.8,-22.4 M1.4,-22.4 l0,0.01 M3.2,-22.4 L4.5,-22.4" fill="none" stroke="#4af5a0" stroke-width="0.55" stroke-linecap="round" filter="url(#coveNookGlow' + s + ')"><animate attributeName="opacity" values="0.2;0.6;0.2" dur="4.2s"' + EASE + '/></path>' +
      '<path d="M-7.5,-17 L-7.5,-31 Q-7.5,-35.5 0,-35.5 Q7.5,-35.5 7.5,-31 L7.5,-17" fill="none" stroke="#3a3e4a" stroke-width="0.9"/>' +
      '</g></g>';
    return coveSmallChest({ x: 0, y: 0, scale: 0.74, open: true, contents: tablet }, 'coveNookGlow' + s, false);
  }

  // Algae light on the chest: the crust above the crack throws it down.
  function algaeOnChest(s, strength, dur) {
    var lo = (0.25 * strength).toFixed(2), hi = (0.7 * strength).toFixed(2), mid = (0.35 * strength).toFixed(2), hi2 = (0.6 * strength).toFixed(2);
    return '<path d="M467,148 Q474,144 481,147 Q483,152 478,155 Q472,156 468,153 Z" fill="#4af5a0" opacity="0.1"><animate attributeName="opacity" values="0.05;0.14;0.05" dur="4.4s"' + EASE + '/></path>' +
      '<ellipse cx="446" cy="196" rx="34" ry="28" fill="url(#coveNookLit' + s + ')" opacity="' + lo + '"><animate attributeName="opacity" values="' + lo + ';' + hi + ';' + mid + ';' + hi2 + ';' + lo + '" dur="' + dur + '"' + FLICK + '/></ellipse>';
  }

  // Far-wall algae gathering into glyphs (scene 6). The SAME phosphorescent
  // row as cove_1/_2 (same marks, stroke, glow and flicker), moved onto the
  // far wall and split into four runs that light up out of step, so the row
  // reads as gathering. Dots, arcs and ripples only: nothing alphabetic.
  function wallGlyphs(s) {
    var g = [
      'M220,139 l0,0.01 M225,140.5 Q228,136.5 231,140.5',
      'M236,137.5 l0,0.01 M236,141 l0,0.01 M241,139 Q242.5,137 244,139 T247,139',
      'M252,138 l0,0.01 M255,140.5 Q258,136.5 261,140.5 M265,137 l0,0.01 M265,139.5 l0,0.01 M265,142 l0,0.01',
      'M270,139 Q271.5,137 273,139 T276,139 M280,139 l0,0.01'
    ];
    var out = '<!-- far wall: algae light gathering into the glyph row -->' +
      '<ellipse cx="112" cy="112" rx="42" ry="9" fill="url(#coveNookLit' + s + ')" opacity="0.45"><animate attributeName="opacity" values="0.3;0.55;0.3" dur="5.2s"' + EASE + '/></ellipse>' +
      '<g transform="translate(-138 -27)">';
    for (var i = 0; i < g.length; i++) {
      var b = (i * 0.6).toFixed(1), d = [3.9, 4.3, 3.6, 4.7][i];
      out += '<path d="' + g[i] + '" fill="none" stroke="#4af5a0" stroke-width="1.3" stroke-linecap="round" filter="url(#coveNookGlow' + s + ')" opacity="0.7">' +
        '<animate attributeName="opacity" values="0.45;0.9;0.55;0.85;0.45" dur="' + d + 's" begin="' + b + 's"' + FLICK + '/></path>';
    }
    out += '</g>';
    // motes drifting in from the crusts toward the glyphs
    var motes = [[40, 132, 'M0,0 Q20,-8 34,-20'], [176, 140, 'M0,0 Q-14,-12 -30,-26'], [96, 150, 'M0,0 Q6,-16 8,-34']];
    for (var j = 0; j < motes.length; j++) {
      var m = motes[j], md = (4.6 + j * 0.7).toFixed(1), mb = (j * 1.1).toFixed(1);
      out += '<circle cx="' + m[0] + '" cy="' + m[1] + '" r="1.2" fill="#4af5a0" filter="url(#coveNookGlow' + s + ')" opacity="0">' +
        '<animateMotion path="' + m[2] + '" dur="' + md + 's" begin="' + mb + 's" repeatCount="indefinite" calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines="0.42 0 0.58 1"/>' +
        '<animate attributeName="opacity" values="0;0.8;0" dur="' + md + 's" begin="' + mb + 's"' + EASE + '/></circle>';
    }
    return out;
  }

  // Scene 6: "Others sit locked on the higher ledges." Two more small chests
  // (the same kit chest), shut and unlit, on rock shelves up the back wall.
  // Opaque: they are set back a plane by the kit's mid-depth haze (bcArt.layer
  // for the hand-drawn rock, depth:'mid' for the chest), not by transparency
  // or a veil box.
  function ledgeChests() {
    var spots = [[40, 166, 0.43, 4], [372, 150, 0.37, -3]];
    var out = '<!-- higher ledges with more chests, still locked -->';
    for (var i = 0; i < spots.length; i++) {
      var x = spots[i][0], y = spots[i][1], k = spots[i][2], r = spots[i][3];
      out += '<g transform="translate(' + x + ' ' + y + ')">' +
        '<!-- the buttress the shelf grows out of, running down to the floor -->' +
        bcArt.layer('mid',
          '<path d="M-22,6 L-30,' + (230 - y) + ' L28,' + (230 - y) + ' L20,8 Z" fill="#2a2a3a"/>' +
          '<path d="M-22,6 L-30,' + (230 - y) + '" fill="none" stroke="#3a3a4c" stroke-width="1.6" opacity="0.7"/>' +
          '<path d="M-30,0 L-24,-1.5 L24,-2 L31,0.5 L24,7 L4,11 L-20,8 Z" fill="#33333f"/>' +
          '<path d="M-30,0 L-24,-1.5 L24,-2 L31,0.5" fill="none" stroke="#525266" stroke-width="1" opacity="0.7"/>' +
          '<path d="M-20,8 L4,11 L24,7 L10,16 Z" fill="#22222e"/>', 'cove') +
        '<g transform="translate(0 -1) rotate(' + r + ')">' + coveSmallChest({ x: 0, y: 0, scale: k, depth: 'mid' }) + '</g>' +
        '</g>';
    }
    return out;
  }

  function build(sfx, opts) {
    var s = STORY_SCENES['cove_3'].replace(/(id="|url\(#)([A-Za-z0-9_]+)/g, function (m, a, b) { return a + b + '_' + sfx; });
    var chest = '<g transform="translate(445 224) rotate(-4) scale(1.15)">' + (opts.open ? smallOpen(sfx) : smallClosed(sfx)) + '</g>';
    var overlay = '<!-- SECOND CHEST, wedged in the crack -->' + (opts.ledges ? ledgeChests() : '') + rockBack() + chest + rockFront(sfx) +
      algaeOnChest(sfx, opts.algae, opts.flickDur) + (opts.glyphs ? wallGlyphs(sfx) : '') + '\n';
    s = s.replace('</defs>', defs(sfx) + '</defs>');
    return s.replace('<!-- Golden motes rising out of the chest -->', overlay + '<!-- Golden motes rising out of the chest -->');
  }

  STORY_SCENES['cove_4'] = build('c4', { open: false, algae: 1, flickDur: '2.3s' });
  STORY_SCENES['cove_5'] = build('c5', { open: true, algae: 1.4, flickDur: '3.6s' });
  STORY_SCENES['cove_6'] = build('c6', { open: true, algae: 1.1, flickDur: '4.1s', glyphs: true, ledges: true });
})();
