// Observatory story scenes, "The Star Watcher's Puzzle"
// Keys: observatory_0 through observatory_9
// DRAFT, for review only

// The Mystic Peak is ONE asset: advPeak() in scenes/adventure.js, which the
// browser (and the renderer and lint) load before this file, so the mountain,
// trail and dome the player just climbed in adventure_3-5 are the same ones
// they arrive at here. check-scenes evaluates each file alone, without
// adventure.js; there the kit mountain (same purple biome, observatory on the
// summit) stands in so the file still evaluates.
function obsPeak() {
  if (typeof advPeak === 'function') return advPeak('obs0Pk', -26, 4, 1.1, { foot: '#2a1a4a' });
  return bcArt.prop('mountain', { x: 250, y: 257, w: 414, h: 150, observatory: true, trail: true, biome: 'adventure', depth: 'mid' });
}

// ---------------------------------------------------------------------------
// LEVELS (design/STYLE.md "Levels", 2026-11-17), observatory_0. The arrival
// shot keeps its composition and its colours and gains the detail the dome
// interior already has, all of it additive: the sky the slot shows from inside
// (the same band of light, the same four-point stars), a nearer ridge and cloud
// behind the peak, rock, snow and masonry on the peak itself, boulders that
// stand on the slope, wind and mist, a night bird, and a dark ledge at the
// frame edge. Every colour below is one this file already used.
// ---------------------------------------------------------------------------
function obsN(v) { return Math.round(v * 100) / 100; }
// Seeded random, so the scatter is the same scatter on every load.
function obsRng(seed) {
  var s = (seed || 1) * 9301 + 49297;
  return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}
// Eased timing for a values list: even keyTimes, one spline per interval. sp is
// one curve for every interval, or a whole "a;b" list when the intervals differ.
function obsTiming(values, sp) {
  var k = values.split(';').length, t = [], ks = [], i;
  for (i = 0; i < k; i++) t.push(Math.round(i / (k - 1) * 10000) / 10000);
  for (i = 0; i < k - 1; i++) ks.push(sp || '0.42 0 0.58 1');
  return ' calcMode="spline" keyTimes="' + t.join(';') + '" keySplines="' + (sp && sp.indexOf(';') > 0 ? sp : ks.join(';')) + '"';
}
// Eased loop on an attribute. dur and begin in seconds.
function obsEase(attr, values, dur, begin, sp) {
  return '<animate attributeName="' + attr + '" values="' + values + '" dur="' + dur + 's"' + (begin ? ' begin="' + begin + 's"' : '') + ' repeatCount="indefinite"' + obsTiming(values, sp) + '/>';
}
// Eased transform loop. Additive, so it is safe on a shape that is also placed.
function obsMove(type, values, dur, begin, sp) {
  return '<animateTransform attributeName="transform" type="' + type + '" values="' + values + '" dur="' + dur + 's"' + (begin ? ' begin="' + begin + 's"' : '') + ' repeatCount="indefinite" additive="sum"' + obsTiming(values, sp) + '/>';
}
// A four-point star, the shape the interior's starfield is made of: k near r
// is a soft diamond (a faint star), k near 0 a cross of light (a bright one).
function obsStar(x, y, r, k) {
  var p = function (dx, dy) { return obsN(x + dx) + ',' + obsN(y + dy); };
  return 'M' + p(-r, 0) + ' Q' + p(-k, -k) + ' ' + p(0, -r) + ' Q' + p(k, -k) + ' ' + p(r, 0) + ' Q' + p(k, k) + ' ' + p(0, r) + ' Q' + p(-k, k) + ' ' + p(-r, 0) + ' Z';
}
// A flat lens of cloud or mist: arched on top, shallower underneath.
function obsLens(x, y, w, h) {
  return 'M' + x + ',' + y + ' q' + obsN(w / 2) + ',' + obsN(-h) + ' ' + w + ',0 q' + obsN(-w / 2) + ',' + obsN(h * 0.5) + ' ' + obsN(-w) + ',0 Z';
}
// A trail cairn, built the way the two beside the trail are built: flat stones,
// widest at the ground and stepping in as it climbs, lit from the upper left.
function obsCairn(x, y, s) {
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
    '<ellipse cx="1" cy="0" rx="8" ry="1.8" fill="#140f28" opacity="0.55"/>' +
    '<ellipse cx="0" cy="-2.6" rx="6.6" ry="2.8" fill="#3a2c5c"/>' +
    '<ellipse cx="0.8" cy="-6.9" rx="5" ry="2.4" fill="#4a3a72"/>' +
    '<ellipse cx="-0.2" cy="-10.6" rx="3.8" ry="2" fill="#5c4a88"/>' +
    '<ellipse cx="0.5" cy="-13.7" rx="2.6" ry="1.6" fill="#6a5698"/>' +
    '<path d="M-5.6,-3.6 Q-3,-5.2 1,-5.2 M-3.4,-8 Q-1.4,-9.1 1.6,-9.1 M-3,-11.4 Q-1.2,-12.4 0.8,-12.4 M-1.4,-14.4 Q0,-15.2 1.4,-15.1" fill="none" stroke="#a492d0" stroke-width="0.7" stroke-linecap="round" opacity="0.6"/>' +
    '<path d="M-1.6,-14.2 Q0.4,-15.9 2.6,-14.3 Q0.6,-14.9 -1.6,-14.2 Z" fill="#dfe6f4" opacity="0.55"/>' +
    '</g>';
}
// A boulder standing on the slope: contact point at (x, y), its own contact
// shadow, a body, one lit top plane, one highlight on the lit edge, and snow
// where it would lie. Two shapes (v), both lit from the upper left. dark is
// the same boulder on the shadowed east face.
function obs0Rock(x, y, s, o) {
  o = o || {};
  var body = o.dark ? '#221a3e' : '#3a2c5c', top = o.dark ? '#3a2c5c' : '#5c4a88', edge = o.dark ? '#5c4a88' : '#a492d0';
  var d = o.v ? ['M-9,0 L-8.4,-3.4 L-3,-6 L4.4,-5.6 L8.6,-2.6 L9,0 Z', 'M-8.4,-3.4 L-3,-6 L4.4,-5.6 L1.4,-3.4 L-4.6,-2.4 Z', 'M-8.4,-3.4 L-3,-6 L4.4,-5.6', 'M-6.6,-4.2 L-3,-6 L3,-5.7 L0.4,-4.7 L-3.4,-4.6 Z']
    : ['M-8,0 L-7,-5 L-2.4,-8.6 L3.6,-7.4 L7.6,-3.4 L8,0 Z', 'M-7,-5 L-2.4,-8.6 L3.6,-7.4 L0.6,-4.6 L-4.6,-3.6 Z', 'M-7,-5 L-2.4,-8.6 L3.6,-7.4', 'M-5.4,-6.2 L-2.4,-8.6 L2.4,-7.6 L0.2,-6.5 L-3,-6.5 Z'];
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
    '<ellipse cx="1" cy="0" rx="9.6" ry="1.8" fill="#140f28" opacity="0.5"/>' +
    '<path d="' + d[0] + '" fill="' + body + '"/>' +
    '<path d="' + d[1] + '" fill="' + top + '"/>' +
    '<path d="' + d[2] + '" fill="none" stroke="' + edge + '" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/>' +
    (o.snow ? '<path d="' + d[3] + '" fill="#dfe6f4" opacity="' + (o.dark ? 0.3 : 0.5) + '"/>' : '') +
    '</g>';
}
// A tuft of mountain grass rooted at (x, y). With a dur it leans in the wind
// and settles, turning about its own root.
function obs0Tuft(x, y, s, ink, dur, begin) {
  var blades = '<path d="M0,0 Q-1.6,-4 -3.8,-6 M0,0 Q-0.5,-5 0.7,-8.2 M0,0 Q1.6,-4 4,-5.6 M0,0 Q0.9,-3 2.4,-3.6" fill="none" stroke="' + ink + '" stroke-width="0.7" stroke-linecap="round" opacity="0.85"/>';
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
    (dur ? '<g>' + obsMove('rotate', '-2 0 0;6 0 0;1 0 0;-2 0 0', dur, begin) + blades + '</g>' : blades) + '</g>';
}

// FAR: the sky. The band of unresolved light and the four-point stars are the
// ones the dome's slot shows from inside (obsInterior), so the sky the player
// climbs under is the sky they then look up at. Stars keep clear of the dome
// and of the ranges, thin toward the horizon, and a few of them breathe.
function obs0Sky() {
  var r = obsRng(23), s = '', i, j, x, y, rad, op, n = 0, tw = 0;
  var tint = ['#f4f8ff', '#dfe8ff', '#f4f8ff', '#d8e4ff', '#fff0d8', '#f4f8ff', '#ffd8c8'];
  var durs = [3.4, 5.8, 4.4, 6.3, 3.9, 5.3, 4.8, 6.9];
  var far = [[0, 176], [60, 150], [130, 166], [180, 142], [250, 128], [300, 146], [360, 130], [420, 154], [500, 136]];
  function ridge(px) {
    for (j = 1; j < far.length; j++) if (px <= far[j][0]) return far[j - 1][1] + (far[j][1] - far[j - 1][1]) * (px - far[j - 1][0]) / (far[j][0] - far[j - 1][0]);
    return 136;
  }
  s += '<path d="M0,44 Q120,84 250,66 Q380,48 500,90 L500,126 Q380,86 250,104 Q120,122 0,82 Z" fill="#3a4a80" opacity="0.075"/>' +
    '<path d="M0,58 Q120,92 250,76 Q380,60 500,98 L500,114 Q380,78 250,94 Q120,110 0,76 Z" fill="#6a7ab0" opacity="0.045"/>';
  for (i = 0; i < 90 && n < 46; i++) {
    x = obsN(5 + r() * 490); y = obsN(4 + r() * 128); rad = obsN(0.45 + r() * r() * 1.1); op = 0.3 + r() * 0.42;
    if (x > 196 && x < 312 && y > 28) continue;
    if (y > ridge(x) - 10) continue;
    n++; op = obsN(op * (1 - y / 280));
    s += '<path d="' + obsStar(x, y, rad, obsN(rad * 0.55)) + '" fill="' + tint[n % tint.length] + '" opacity="' + op + '">' +
      (n % 6 === 0 ? obsEase('opacity', obsN(op * 0.5) + ';' + obsN(Math.min(0.95, op * 1.5)) + ';' + obsN(op * 0.5), durs[tw], obsN(tw++ * 0.7)) : '') + '</path>';
  }
  // the brightest few throw a cross of light
  [[96, 26, 4.2, '#f4f8ff', 7.3], [356, 72, 3.4, '#dfe8ff', 0], [456, 18, 3, '#fff0d8', 8.1], [24, 104, 2.8, '#d8e4ff', 0]].forEach(function (b) {
    s += '<path d="' + obsStar(b[0], b[1], b[2], obsN(b[2] * 0.12)) + '" fill="' + b[3] + '" opacity="0.6">' +
      (b[4] ? obsEase('opacity', '0.36;0.8;0.36', b[4], 1.2) : '') + '</path>' +
      '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + obsN(b[2] * 0.22) + '" fill="' + b[3] + '" opacity="0.9"/>';
  });
  // thin cloud, high and far, sliding on the wind
  s += '<g>' + obsMove('translate', '0,0;9,0;0,0', 8.2) +
    '<path d="' + obsLens(92, 128, 72, 5) + '" fill="#8a7aaa" opacity="0.1"/><path d="' + obsLens(58, 137, 46, 3.4) + '" fill="#a898c8" opacity="0.08"/></g>' +
    '<g>' + obsMove('translate', '0,0;-8,0;0,0', 9, 1.5) +
    '<path d="' + obsLens(326, 118, 86, 5.4) + '" fill="#8a7aaa" opacity="0.1"/><path d="' + obsLens(384, 127, 54, 3.4) + '" fill="#a898c8" opacity="0.08"/></g>';
  // the one living thing: a night bird wheeling beside the peak, wings flexing
  s += '<g transform="translate(386 84)"><g>' + obsMove('translate', '0,0;13,-5;27,-1;15,5;0,0', 8.9, 0, '0.3 0.2 0.7 0.8') +
    '<path d="M-5,-0.4 Q-2.6,-3 0,0 Q2.6,-3 5,-0.4" fill="none" stroke="#a898c8" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" opacity="0.8">' +
    obsEase('d', 'M-5,-0.4 Q-2.6,-3 0,0 Q2.6,-3 5,-0.4;M-5,1 Q-2.6,-1 0,0 Q2.6,-1 5,1;M-5,-0.4 Q-2.6,-3 0,0 Q2.6,-3 5,-0.4', 3.05) + '</path>' +
    '<ellipse cx="0" cy="0.2" rx="1" ry="0.6" fill="#a898c8" opacity="0.8"/></g></g>';
  return s;
}

// FAR and BG: what the lesser ranges are made of (snow on the summits, a crest
// and a gully under each), a bank of cloud lying against them, and one nearer
// ridge either side, which comes out from behind the peak and puts a plane
// between the far ranges and the mountain.
function obs0Ranges() {
  return '<path d="M60,150 L71,152.5 L65,155.5 L60,153.6 L54,156.6 L47,155.6 Z" fill="#c8d4e8" opacity="0.16"/>' +
    '<path d="M360,130 L372,134.8 L366,137.6 L360,134.6 L353,138.4 L346,133.7 Z" fill="#c8d4e8" opacity="0.16"/>' +
    '<path d="M500,136 L500,141 L493,143 L484,139.6 Z" fill="#c8d4e8" opacity="0.14"/>' +
    '<path d="M60,150 L0,176 L0,214 L38,186 Z" fill="#2a1a4a" opacity="0.45"/>' +
    '<path d="M60,150 L52,170 L58,192 L46,220 L60,222 L70,190 L64,170 Z" fill="#140f28" opacity="0.3"/>' +
    '<path d="M60,150 L52,170 L58,192 L46,220" fill="none" stroke="#3a2c5c" stroke-width="0.8" stroke-linejoin="round" opacity="0.5"/>' +
    '<path d="M360,130 L366,150 L360,172 L370,198 L384,198 L376,172 L380,150 Z" fill="#140f28" opacity="0.28"/>' +
    '<path d="M360,130 L366,150 L360,172 L370,198" fill="none" stroke="#3a2c5c" stroke-width="0.8" stroke-linejoin="round" opacity="0.45"/>' +
    '<path d="M500,136 L464,144.1 L478,168 Z" fill="#2a1a4a" opacity="0.4"/>' +
    '<path d="M500,136 L488,160 L494,182 L484,206" fill="none" stroke="#3a2c5c" stroke-width="0.8" stroke-linejoin="round" opacity="0.45"/>' +
    // cloud lying against the far ranges
    '<ellipse cx="96" cy="182" rx="92" ry="9" fill="#8a7aaa" opacity="0.1" filter="url(#mistBlur)">' + obsEase('cx', '96;108;96', 7.4) + '</ellipse>' +
    '<ellipse cx="412" cy="176" rx="84" ry="8" fill="#8a7aaa" opacity="0.09" filter="url(#mistBlur)">' + obsEase('cx', '412;402;412', 8.6, 2) + '</ellipse>' +
    // the nearer ridge, left and right, each with its lit west planes and snow
    '<path d="M0,206 L22,196 L40,202 L62,190 L84,204 L104,198 L120,214 L120,260 L0,260 Z" fill="#221a3e"/>' +
    '<path d="M22,196 L0,206 L0,224 L14,209 Z" fill="#2a1a4a" opacity="0.6"/>' +
    '<path d="M62,190 L40,202 L47,217 L58,204 Z" fill="#2a1a4a" opacity="0.6"/>' +
    '<path d="M104,198 L84,204 L92,216 L101,207 Z" fill="#2a1a4a" opacity="0.5"/>' +
    '<path d="M62,190 L69,194.5 L64,195.8 L60,193.6 L55,195.4 L53,194.9 Z" fill="#c8d4e8" opacity="0.2"/>' +
    '<path d="M22,196 L29,198.3 L24,200 L20,198.6 L15,199.2 Z" fill="#c8d4e8" opacity="0.16"/>' +
    '<path d="M500,214 L482,204 L462,212 L444,200 L424,214 L404,208 L388,224 L388,260 L500,260 Z" fill="#221a3e"/>' +
    '<path d="M444,200 L424,214 L431,228 L441,214 Z" fill="#2a1a4a" opacity="0.6"/>' +
    '<path d="M482,204 L462,212 L469,225 L479,214 Z" fill="#2a1a4a" opacity="0.55"/>' +
    '<path d="M404,208 L388,224 L396,232 L402,219 Z" fill="#2a1a4a" opacity="0.45"/>' +
    '<path d="M444,200 L451,204.9 L446,205.6 L442,203.6 L437,205 Z" fill="#c8d4e8" opacity="0.2"/>' +
    '<path d="M482,204 L489,207.9 L484,208.8 L480,206.8 L475,207.6 Z" fill="#c8d4e8" opacity="0.16"/>';
}

// MID: what the peak is made of, laid over the shared mountain in ITS frame
// (the same translate and scale obsPeak gives advPeak), so every mark sits on
// the face, the trail or the building it belongs to. Strata on the lit west
// face and the shadowed east one, snow held on ledges, steps cut in the last
// climb, kerb stones, the dome's seams and base ring, the drum's courses, the
// window bars, and the light: the lamps at the turns, the windows and the
// door, each breathing on its own time.
function obs0PeakDress() {
  var pts = typeof ADV_TRAIL_PTS !== 'undefined' ? ADV_TRAIL_PTS : [[198, 230], [304, 200], [176, 174], [284, 148], [216, 124], [252, 96]];
  var wide = function (y) { return 3.4 + (Math.max(100, y) - 100) / 130 * 7.6; };
  var west = 'M130,193 l12,-2 l9,1 M144,212 l14,-2 l12,1.5 M84,224 l16,-2 l12,1.4 M186,204 l10,-1.4 M222,210 l12,-1.8 l8,0.8 M230,197 l10,-1.4 M222,172 l12,-1.6 l8,1 M190,137 l10,-1.6 l8,1 M168,160 l10,-1.5 l8,1';
  var east = 'M300,132 l10,2 l6,-0.6 M316,160 l12,2.4 l8,-0.8 M322,180 l10,2.2 l8,-0.6 M352,206 l14,2.4 l12,-0.6 M300,214 l12,1.8 l10,-0.8 M384,220 l14,2 M286,118 l8,1.6';
  var s = '<g transform="translate(-26 4) scale(1.1)">', i, t, a, b, len, ux, uy, px, py, h, d = '';
  // strata: a lit edge with its crack underneath
  s += '<path d="' + west + '" fill="none" stroke="#3a2c5c" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round" opacity="0.5"/>' +
    '<path transform="translate(0.4 -1.1)" d="' + west + '" fill="none" stroke="#a492d0" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.32"/>' +
    '<path d="' + east + '" fill="none" stroke="#221a3e" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round" opacity="0.5"/>' +
    '<path transform="translate(-0.4 -1)" d="' + east + '" fill="none" stroke="#5c4a88" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.35"/>';
  // snow: along the windward skyline, in the gullies, on the outcrops
  s += '<path d="M196,126 L203,114 L205.5,115.5 L200,125 Z" fill="#dfe6f4" opacity="0.3"/>' +
    '<path d="M174,152 L184,139 L186,141 L178,151.6 Z" fill="#dfe6f4" opacity="0.22"/>' +
    '<path d="M148,174 L160,163 L161.6,165 L152,174 Z" fill="#dfe6f4" opacity="0.16"/>' +
    '<path d="M110,212 L122,204.6 L134,209 L122,209.4 Z" fill="#dfe6f4" opacity="0.3"/>' +
    '<path d="M352,185.6 L362,179 L371,185 L360,185.4 Z" fill="#c8d4e8" opacity="0.2"/>' +
    '<path d="M206,150 q5,-2.2 9,0 q-4,1.6 -9,0 Z" fill="#dfe6f4" opacity="0.26"/>' +
    '<path d="M186,188 q6,-2.4 11,0.2 q-5,1.6 -11,-0.2 Z" fill="#dfe6f4" opacity="0.22"/>' +
    '<path d="M158,220 q7,-2.6 13,0 q-6,1.8 -13,0 Z" fill="#dfe6f4" opacity="0.2"/>' +
    '<path d="M236,146 q4,-1.6 8,0.2 q-4,1.2 -8,-0.2 Z" fill="#dfe6f4" opacity="0.24"/>' +
    '<path d="M318,146 q5,-1.8 9,0.4 q-5,1 -9,-0.4 Z" fill="#c8d4e8" opacity="0.16"/>' +
    '<path d="M366,200 q6,-2 11,0.4 q-6,1.2 -11,-0.4 Z" fill="#c8d4e8" opacity="0.14"/>';
  // steps cut across the tread on the last, steepest leg
  a = pts[pts.length - 2]; b = pts[pts.length - 1];
  len = Math.hypot(b[0] - a[0], b[1] - a[1]); ux = (b[0] - a[0]) / len; uy = (b[1] - a[1]) / len;
  for (i = 0; i < 6; i++) {
    t = 0.3 + i * 0.12; px = a[0] + (b[0] - a[0]) * t; py = a[1] + (b[1] - a[1]) * t; h = wide(py) / 2 - 0.3;
    d += 'M' + obsN(px + uy * h) + ',' + obsN(py - ux * h) + ' L' + obsN(px - uy * h) + ',' + obsN(py + ux * h) + ' ';
  }
  s += '<path d="' + d + '" fill="none" stroke="#4a3a72" stroke-width="0.5" opacity="0.6"/>';
  // kerb stones on the outer edge of the three lower legs
  [[0, 0.25], [0, 0.5], [0, 0.75], [1, 0.3], [1, 0.55], [1, 0.8], [2, 0.35], [2, 0.65]].forEach(function (k) {
    a = pts[k[0]]; b = pts[k[0] + 1];
    len = Math.hypot(b[0] - a[0], b[1] - a[1]); ux = (b[0] - a[0]) / len; uy = (b[1] - a[1]) / len;
    px = a[0] + (b[0] - a[0]) * k[1]; py = a[1] + (b[1] - a[1]) * k[1]; h = wide(py) / 2 + 1.7;
    // the downhill side of the leg, whichever way it runs
    if (ux < 0) { ux = -ux; uy = -uy; }
    s += '<ellipse cx="' + obsN(px - uy * h) + '" cy="' + obsN(py + ux * h) + '" rx="1.4" ry="0.8" fill="#3a2c5c" opacity="0.8"/>';
  });
  // the lamps at the turns
  pts.slice(1, -1).forEach(function (m, n) {
    s += '<circle cx="' + m[0] + '" cy="' + (m[1] - 0.6) + '" r="5" fill="url(#obsStarGlow)" opacity="0.5">' +
      obsEase('opacity', '0.25;0.75;0.25', [3.1, 4.3, 5.5, 6.1][n % 4], [0, 1.1, 2.3, 0.6][n % 4]) + '</circle>';
  });
  // THE DOME: plate seams, the ring it turns on, the slot's rails, and the end
  // of the telescope just showing in the slot
  s += '<path d="M232.4,48.6 Q228.6,57 228,68 M243.6,43.2 Q241.2,55 240.6,68 M262.6,43.6 Q264.6,55 265.2,68 M271.6,48.6 Q275.4,57 276,68" fill="none" stroke="#4a3a72" stroke-width="0.6" opacity="0.32"/>' +
    '<path d="M225.7,58 Q237,55.6 248,55.2 M258,55.2 Q268,55.6 278.3,58" fill="none" stroke="#4a3a72" stroke-width="0.6" opacity="0.3"/>' +
    '<path d="M225,62 Q226.6,46.6 247,42.4" fill="none" stroke="#dfe6f4" stroke-width="0.7" stroke-linecap="round" opacity="0.35"/>' +
    '<path d="M230,52 Q238,44.5 247.6,42.5 Q240,45.8 233,53.4 Z" fill="#f4f8ff" opacity="0.3"/>' +
    '<path d="M247.7,43 V66.4 M258.3,43.6 V66.4" fill="none" stroke="#dfe6f4" stroke-width="0.5" opacity="0.28"/>' +
    '<path d="M250.2,56.4 L255.4,53 L257,55.6 L251.8,59 Z" fill="#5a6a86"/>' +
    '<path d="M250.2,56.4 L255.4,53 L255.9,53.9 L250.7,57.3 Z" fill="#8a9ab0" opacity="0.6"/>' +
    '<circle cx="256.1" cy="54.4" r="0.9" fill="#9fb6e8" opacity="0.6"/>' +
    '<path d="M223.4,66.6 L280.6,66.6 L280.6,68.6 L223.4,68.6 Z" fill="#4a3a72" opacity="0.45"/>' +
    '<path d="M223.4,66.6 L280.6,66.6" fill="none" stroke="#dfe6f4" stroke-width="0.5" opacity="0.3"/>';
  [229, 237, 245, 261, 269, 277].forEach(function (x) { s += '<circle cx="' + x + '" cy="67.7" r="0.45" fill="#dfe6f4" opacity="0.5"/>'; });
  // THE DRUM: stone courses broken round the openings, bars in the windows,
  // sills, and a lintel over the door
  s += '<path d="M226.6,80 H231 M241,80 H243.4 M258.6,80 H261 M271,80 H277.4 M226.4,85 H231 M241,85 H243.4 M258.6,85 H261 M271,85 H277.6 M228.6,75 V80 M274.6,75 V80 M229.6,85 V90 M273.4,85 V90 M227.8,80 V85 M275.6,80 V85 M234,68.6 V72 M246,68.6 V72 M258,68.6 V72 M270,68.6 V72" fill="none" stroke="#3a2c5c" stroke-width="0.5" opacity="0.42"/>' +
    '<path d="M236,76.6 V86.6 M232.2,81.6 H239.8 M266,76.6 V86.6 M262.2,81.6 H269.8" fill="none" stroke="#2a1a4a" stroke-width="0.55" opacity="0.7"/>' +
    '<path d="M231,86.8 h10 v1.3 h-10 Z" fill="#dfe6f4" opacity="0.3"/>' +
    '<path d="M261,86.8 h10 v1.3 h-10 Z" fill="#dfe6f4" opacity="0.24"/>' +
    '<path d="M243,76.6 h16 v1.5 h-16 Z" fill="#dfe6f4" opacity="0.26"/>' +
    // snow drifted against the footing
    '<path d="M217,97 Q220,94.6 225,95.6 Q229,96.4 232,97 Z" fill="#dfe6f4" opacity="0.4"/>' +
    '<path d="M272,97 Q277,95 282,95.8 Q286,96.4 288,97 Z" fill="#c8d4e8" opacity="0.3"/>' +
    // THE LIGHT: the windows and the door breathe, and the door puts a pool on the top of the trail
    '<path d="M232,78 Q236,76 240,78 L240,85 Q236,87 232,85 Z" fill="#ffd700" opacity="0.1">' + obsEase('opacity', '0.04;0.24;0.1;0.2;0.04', 4.6) + '</path>' +
    '<path d="M262,78 Q266,76 270,78 L270,85 Q266,87 262,85 Z" fill="#ffd700" opacity="0.1">' + obsEase('opacity', '0.05;0.2;0.08;0.22;0.05', 5.1, 0.9) + '</path>' +
    '<path d="M246,80 Q251,77 256,80 L256,90 L246,90 Z" fill="#ffd700" opacity="0.1">' + obsEase('opacity', '0.06;0.22;0.06', 3.7, 0.4) + '</path>' +
    '<path d="M246,97 L256,97 L261,101.6 Q251,104.6 241,101.6 Z" fill="#ffd700" opacity="0.07">' + obsEase('opacity', '0.04;0.11;0.04', 4.9, 0.2) + '</path>';
  return s + '</g>';
}

// MID: boulders standing on the slope between the legs of the trail, each with
// its own contact shadow, scree at the foot, and grass where rock holds soil.
function obs0Slope() {
  var r = obsRng(41), s = '', i, x;
  s += obs0Rock(138, 227, 0.85, { snow: true }) + obs0Rock(208, 228, 1, { v: 1 }) + obs0Rock(252, 199, 0.7, { snow: true }) +
    obs0Rock(176, 245, 1.1, { v: 1, snow: true }) + obs0Rock(128, 251, 0.9) +
    obs0Rock(303, 199, 0.8, { v: 1, dark: true }) + obs0Rock(348, 227, 0.9, { dark: true, snow: true }) + obs0Rock(398, 241, 1, { v: 1, dark: true });
  for (i = 0; i < 12; i++) {
    x = obsN(64 + i * 31 + r() * 18);
    if (x > 178 && x < 206) x = obsN(x + 34);
    s += '<ellipse cx="' + x + '" cy="' + obsN(246 + r() * 9) + '" rx="' + obsN(1.3 + r() * 1.3) + '" ry="' + obsN(0.7 + r() * 0.5) + '" fill="' + (x > 276 ? '#3a2c5c' : '#5c4a88') + '" opacity="' + obsN(0.5 + r() * 0.3) + '"/>';
  }
  return s + obs0Tuft(147, 227, 0.8, '#6a5698') + obs0Tuft(218, 228, 0.9, '#6a5698') + obs0Tuft(165, 245, 1, '#6a5698') +
    obs0Tuft(246, 199, 0.7, '#6a5698') + obs0Tuft(340, 227, 0.8, '#4a3a72') + obs0Tuft(137, 251, 0.9, '#6a5698');
}

// AIR and FG, over the cloud line: wisps of mist crossing the foot of the
// trail, spindrift blown off the summit's lee side, and the near ground at
// both lower corners: a dark ledge with snow on it, a third cairn (the same
// marker, seen close, where the trail begins), a boulder, and grass in the wind.
function obs0Near() {
  var s = '<g>' + obsMove('translate', '0,0;10,0;0,0', 7.8) + '<path d="' + obsLens(96, 234, 112, 6) + '" fill="#b4a6d0" opacity="0.09"/></g>' +
    '<g>' + obsMove('translate', '0,0;-11,0;0,0', 8.8, 1) + '<path d="' + obsLens(262, 245, 134, 7) + '" fill="#b4a6d0" opacity="0.1"/></g>' +
    '<path d="' + obsLens(170, 254, 96, 5) + '" fill="#a898c8" opacity="0.07"/>';
  // spindrift: born at the lee edge, carried out and gone; the fade hides the seam
  [[292, 108, '0,0;16,-4;34,-1', 4.7, 0], [284, 99, '0,0;14,-5;30,-3', 5.6, 1.3], [300, 117, '0,0;18,-2;38,3', 6.6, 2.6]].forEach(function (p) {
    s += '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><path d="M0,0 q4,-1.4 8,0 q-4,0.6 -8,0 Z" fill="#dfe6f4" opacity="0">' +
      obsMove('translate', p[2], p[3], p[4], '0.42 0 1 1;0 0 0.58 1') + obsEase('opacity', '0;0.42;0', p[3], p[4]) + '</path></g>';
  });
  // the near ledge, lower left
  s += '<path d="M0,222 L14,217 L30,219 L46,226 L64,231 L80,241 L92,252 L98,260 L0,260 Z" fill="#140f28"/>' +
    '<path d="M0,222 L14,217 L30,219 L46,226 L64,231 L80,241 L92,252 L78,247 L62,238 L44,233 L28,227 L12,226 L0,229 Z" fill="#221a3e"/>' +
    '<path d="M28,227 L44,233 L40,260 L22,260 Z" fill="#1a1432" opacity="0.7"/>' +
    '<path d="M20,227 L24,240 L18,252 M52,235 L58,248 L54,260 M36,230 L40,238" fill="none" stroke="#050a18" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.6"/>' +
    '<path d="M0,222 L14,217 L30,219 L46,226 L64,231 L80,241 L92,252" fill="none" stroke="#5c4a88" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round" opacity="0.6"/>' +
    '<path d="M2,221.6 L14,217.6 L27,219.2 L18,221.4 L8,223 Z" fill="#c8d4e8" opacity="0.4"/>' +
    '<path d="M48,227 L62,231 L72,236.6 L60,234 Z" fill="#c8d4e8" opacity="0.3"/>' +
    obsCairn(24, 220.5, 1.5) +
    obs0Tuft(45, 226.5, 1.5, '#4a3a72', 4.15) + obs0Tuft(67, 232.5, 1.3, '#4a3a72', 5.25, 0.8) + obs0Tuft(7, 221, 1.2, '#4a3a72', 3.45, 1.6);
  // and lower right
  s += '<path d="M500,228 L488,225 L474,229 L460,238 L446,244 L434,254 L430,260 L500,260 Z" fill="#140f28"/>' +
    '<path d="M500,228 L488,225 L474,229 L460,238 L446,244 L434,254 L446,250 L462,243 L476,235 L490,232 L500,234 Z" fill="#221a3e"/>' +
    '<path d="M478,236 L474,248 L480,260 M456,243 L452,254" fill="none" stroke="#050a18" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.6"/>' +
    '<path d="M500,228 L488,225 L474,229 L460,238 L446,244 L434,254" fill="none" stroke="#5c4a88" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round" opacity="0.5"/>' +
    '<path d="M499,227.8 L488,225.4 L476,229 L486,229.6 Z" fill="#c8d4e8" opacity="0.35"/>' +
    obs0Rock(487, 228.5, 1.3, { v: 1, dark: true, snow: true }) +
    obs0Tuft(466, 235, 1.4, '#4a3a72', 6.4, 0.5);
  return s;
}

// Scene 0: Mountain trail, swirling mist, the Mystic Peak dome above the clouds, starfield
STORY_SCENES['observatory_0'] = `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="obsSkyBg" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#050a18"/><stop offset="45%" stop-color="#120f2c"/><stop offset="100%" stop-color="#2a1a4a"/>
  </linearGradient>
  <radialGradient id="obsStarGlow" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#ffd700" stop-opacity="0.6"/><stop offset="100%" stop-color="#ffd700" stop-opacity="0"/>
  </radialGradient>
  <filter id="obsGlow"><feGaussianBlur stdDeviation="2" result="blur"/><feComposite in="SourceGraphic" in2="blur" operator="over"/></filter>
  <filter id="mistBlur"><feGaussianBlur stdDeviation="6"/></filter>
</defs>
<rect width="500" height="260" fill="url(#obsSkyBg)"/>
<!-- Stars -->
<circle cx="45" cy="18" r="1.2" fill="#fff" opacity="0.7"><animate attributeName="opacity" values="0.5;1;0.5" dur="3s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="120" cy="35" r="0.8" fill="#fff" opacity="0.5"><animate attributeName="opacity" values="0.3;0.8;0.3" dur="4s" repeatCount="indefinite" begin="0.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="200" cy="12" r="1" fill="#fff" opacity="0.6"><animate attributeName="opacity" values="0.4;0.9;0.4" dur="3.5s" repeatCount="indefinite" begin="1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="280" cy="28" r="0.7" fill="#fff" opacity="0.5"><animate attributeName="opacity" values="0.3;0.7;0.3" dur="5s" repeatCount="indefinite" begin="0.3s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="340" cy="8" r="1.1" fill="#fff" opacity="0.6"><animate attributeName="opacity" values="0.5;1;0.5" dur="2.8s" repeatCount="indefinite" begin="1.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="410" cy="22" r="0.9" fill="#fff" opacity="0.55"><animate attributeName="opacity" values="0.4;0.9;0.4" dur="4.2s" repeatCount="indefinite" begin="0.8s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="470" cy="40" r="0.8" fill="#fff" opacity="0.45"><animate attributeName="opacity" values="0.3;0.7;0.3" dur="3.8s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="75" cy="55" r="0.6" fill="#fff" opacity="0.4"><animate attributeName="opacity" values="0.2;0.6;0.2" dur="4.5s" repeatCount="indefinite" begin="1.2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="160" cy="48" r="1" fill="#ffd700" opacity="0.5" filter="url(#obsGlow)"><animate attributeName="opacity" values="0.3;0.7;0.3" dur="3s" repeatCount="indefinite" begin="0.7s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="380" cy="45" r="0.7" fill="#fff" opacity="0.5"><animate attributeName="opacity" values="0.3;0.8;0.3" dur="3.3s" repeatCount="indefinite" begin="1.8s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="440" cy="58" r="0.9" fill="#fff" opacity="0.4"><animate attributeName="opacity" values="0.2;0.7;0.2" dur="5s" repeatCount="indefinite" begin="0.4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="30" cy="70" r="0.6" fill="#fff" opacity="0.35"><animate attributeName="opacity" values="0.2;0.5;0.2" dur="4s" repeatCount="indefinite" begin="2.2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
` + obs0Sky() + `
<!-- FAR: the lesser ranges below the cloud line, veiled toward the night
     haze so they sit a plane behind the peak. -->
<path d="M0,260 L0,176 L60,150 L130,166 L180,142 L250,128 L300,146 L360,130 L420,154 L500,136 L500,260 Z" fill="#1a1432"/>
<path d="M60,150 L130,166 L96,260 L0,260 L0,176 Z" fill="#221a3e" opacity="0.5"/>
<path d="M360,130 L420,154 L400,260 L330,260 Z" fill="#221a3e" opacity="0.42"/>
` + obs0Ranges() + `
<!-- ====================================================================
     MID: THE MYSTIC PEAK, the shared asset (advPeak, scenes/adventure.js):
     the lilac dome, the purple switchback and the lit door, exactly as the
     player saw them from the tower and the trail.
     ==================================================================== -->
` + obsPeak() + obs0PeakDress() + obs0Slope() + `
<!-- weather-worn cairns beside two of the trail's turns -->
<!-- each is a stack of flat stones, widest at the ground and stepping in as
     it climbs, slightly off plumb, lit from the upper left -->
<g transform="translate(150 203)">
<ellipse cx="1" cy="0" rx="8" ry="1.8" fill="#140f28" opacity="0.55"/>
<ellipse cx="0" cy="-2.6" rx="6.6" ry="2.8" fill="#3a2c5c"/>
<ellipse cx="0.8" cy="-6.9" rx="5" ry="2.4" fill="#4a3a72"/>
<ellipse cx="-0.2" cy="-10.6" rx="3.8" ry="2" fill="#5c4a88"/>
<ellipse cx="0.5" cy="-13.7" rx="2.6" ry="1.6" fill="#7a66a6"/>
<path d="M-5.6,-3.6 Q-3,-5.2 1,-5.2 M-3.4,-8 Q-1.4,-9.1 1.6,-9.1 M-3,-11.4 Q-1.2,-12.4 0.8,-12.4 M-1.4,-14.4 Q0,-15.2 1.4,-15.1" fill="none" stroke="#a492d0" stroke-width="0.7" stroke-linecap="round" opacity="0.6"/>
</g>
<g transform="translate(326 229) scale(0.85)">
<ellipse cx="1" cy="0" rx="8" ry="1.8" fill="#140f28" opacity="0.55"/>
<ellipse cx="0" cy="-2.6" rx="6.4" ry="2.8" fill="#3a2c5c"/>
<ellipse cx="-0.7" cy="-6.8" rx="4.8" ry="2.3" fill="#4a3a72"/>
<ellipse cx="0.3" cy="-10.4" rx="3.4" ry="1.9" fill="#6a5698"/>
<path d="M-5.4,-3.6 Q-3,-5.2 1,-5.2 M-4.2,-7.9 Q-2.2,-9 0.8,-9 M-2.4,-11.2 Q-0.8,-12.2 1,-12.2" fill="none" stroke="#a492d0" stroke-width="0.7" stroke-linecap="round" opacity="0.6"/>
</g>
<!-- Cloud / mist layer -->
<!-- BG: the cloud line. Banks of mist drift across the lower slopes, so the
     summit and its dome stand clear above them. Each bank closes its own loop. -->
<ellipse cx="250" cy="236" rx="300" ry="26" fill="#8a7aaa" opacity="0.16" filter="url(#mistBlur)"/>
<ellipse cx="170" cy="214" rx="150" ry="16" fill="#a898c8" opacity="0.12" filter="url(#mistBlur)"><animate attributeName="cx" values="170;196;170" dur="12s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></ellipse>
<ellipse cx="360" cy="224" rx="130" ry="15" fill="#8a7aaa" opacity="0.13" filter="url(#mistBlur)"><animate attributeName="cx" values="360;334;360" dur="10s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></ellipse>
<ellipse cx="250" cy="252" rx="280" ry="14" fill="#b4a6d0" opacity="0.1" filter="url(#mistBlur)"><animate attributeName="cx" values="250;270;250" dur="15.5s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></ellipse>
` + obs0Near() + `
</svg>`;

// ====================================================================
// THE INTERIOR is ONE picture (obsInterior) with each story beat laid over it,
// so the dome, telescope and floor never drift between steps 1-3 and 5-9:
//   lit      how many of the three constellations burn (0 dim white .. 3)
//   closed   the dome opaque (step 1, before she dissolves it into glass)
//   watcher  'work' (at the eyepiece with her chart), 'chalk' (the same pose
//            with the chart swapped for a chalk stick), 'discover', 'seated'
//   sky      overlay drawn on the glass (the nova, the comet, the shut slot)
//   floor    overlay drawn on the deck (her chalk marks)
//   instr    overlay drawn over the telescope (the brass eyepiece, step 5)
//   sfx      id suffix, so every variant's gradient ids stay unique
// ====================================================================
function obsC(o, i, svg) {
  if ((o.lit || 0) > i) return svg;
  // unlit: the same stars, dim white, no gold and no glow behind them
  return '<g opacity="0.6">' + svg.replace(/<circle[^>]*url\(#constGlow\)[\s\S]*?<\/circle>/, '')
    .split('#ffd700').join('#b8c4d8').split('#ffeaa7').join('#dfe6f4') + '</g>';
}
// Step 4 draws its own sky, with the constellations at blaze strength. Only
// two are lit by then (the third waits for step 9), and only ONE blazes:
// obs4Calm takes a constellation back to the ordinary lit strength of
// steps 3 and 5, obs4Unlit takes it to the same dim white obsC uses.
function obs4Calm(svg) {
  return svg.split('opacity="0.45"').join('opacity="0.3"').split('0.26;0.62;0.26').join('0.16;0.42;0.16');
}
function obs4Unlit(svg) {
  return '<g opacity="0.6">' + obs4Calm(svg).replace(/<circle[^>]*url\(#constGlow4\)[\s\S]*?<\/circle>/, '')
    .split('#ffd700').join('#b8c4d8').split('#ffeaa7').join('#dfe6f4') + '</g>';
}
function obsSuffix(svg, sfx) {
  if (!sfx) return svg;
  var ids = [], m, re = /id="([^"]+)"/g;
  while ((m = re.exec(svg))) ids.push(m[1]);
  ids.forEach(function (id) {
    svg = svg.split('id="' + id + '"').join('id="' + id + sfx + '"')
             .split('url(#' + id + ')').join('url(#' + id + sfx + ')')
             .split('href="#' + id + '"').join('href="#' + id + sfx + '"');
  });
  return svg;
}
// Her approved 'work' pose holds a folded sky chart in a gripping hand. For the
// chalk beats the chart is swapped for a stick of chalk, drawn in the same
// place in the order, so the same fingers close over it.
var OBS_CHART = '<path d="M126 174L159 183L150 207L119 195Z" fill="#CECCB1"/><path d="M130 184L147 192M127 190L141 196" fill="none" stroke="#849590" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>';
var OBS_CHALK = '<path d="M147.5 165L152 166.2L145 199L140.6 197.8Z" fill="#e4e8ef"/><path d="M147.5 165L152 166.2L151.3 169.2L146.8 168Z" fill="#f4f6fa"/><path d="M150 166L145 197.4" stroke="#b9c1cf" stroke-width="1" fill="none"/>';
// SEATED, cross-legged, eyes closed. The mission cast has no seated pose, so
// this is her approved 'ready' pose (Stillness: eyes closed, hands folded)
// cut at the hips and set down on a lap of the same robe, knees out, the two
// shoes tucked at the front. Everything above the lap is the approved model.
function obsSeated(x, F, H, cid) {
  var s = H / 280, lap = 15, cut = 216, fl = +(F - lap + (294 - cut) * s).toFixed(2);
  var p = function (dx, dy) { return +(x + dx).toFixed(1) + ',' + +(F + dy).toFixed(1); };
  return '<ellipse cx="' + x + '" cy="' + F + '" rx="40" ry="4.2" fill="#0a0806" opacity="0.32"/>' +
    '<clipPath id="' + cid + '"><rect x="' + (x - 70) + '" y="0" width="140" height="' + (F - lap + 3) + '"/></clipPath>' +
    '<g clip-path="url(#' + cid + ')">' + bcMissionPlace('star-watcher', 'ready', x, fl, H, false, { shadow: false }) + '</g>' +
    // the lap: robe over two crossed knees, lit from the upper left
    '<path d="M' + p(-36, -2) + ' Q' + p(-41, -12) + ' ' + p(-24, -15.5) + ' Q' + p(-10, -18) + ' ' + p(0, -14) + ' Q' + p(10, -18) + ' ' + p(24, -15.5) + ' Q' + p(41, -12) + ' ' + p(36, -2) + ' Q' + p(0, 3) + ' ' + p(-36, -2) + ' Z" fill="#536E8F"/>' +
    '<path d="M' + p(-36, -2) + ' Q' + p(0, 3) + ' ' + p(36, -2) + ' Q' + p(38, -7) + ' ' + p(33, -10) + ' Q' + p(26, -4) + ' ' + p(0, -3) + ' Q' + p(-24, -4) + ' ' + p(-34, -6) + ' Z" fill="#405774"/>' +
    '<path d="M' + p(-35, -7) + ' Q' + p(-36, -13) + ' ' + p(-24, -14.5) + '" fill="none" stroke="#7185A0" stroke-width="1.4" stroke-linecap="round"/>' +
    '<path d="M' + p(-18, -14) + ' Q' + p(-4, -9) + ' ' + p(4, -3) + ' M' + p(18, -14.5) + ' Q' + p(8, -10) + ' ' + p(3, -6) + '" fill="none" stroke="#405774" stroke-width="1.4" stroke-linecap="round"/>' +
    '<path d="M' + p(-15, -1.5) + ' q6,-4.5 14,-1.5 q-5,3 -14,1.5 Z" fill="#AC946D"/>' +
    '<path d="M' + p(3, -1) + ' q7,-4.5 15,-1.2 q-5,3 -15,1.2 Z" fill="#AC946D"/>';
}
// Her approved 'work' pose draws the near sleeve BEFORE the robe, so the robe
// buries the forearm and the near hand sits on the cloth with nothing behind
// it. Lift that one approved sleeve stroke out and lay it back down after the
// robe (with a robe-shade edge so it parts from the same-blue cloth), so the
// approved hand ends a visible forearm. Geometry is the cast's, untouched.
// The edge skips the first 12 units of the stroke: there it lies INSIDE the
// robe beside the collar, and its round start cap drew a stray S-shaped hook.
function obsWorkArm(fig) {
  var m = fig.match(/<path d="M82 156Q49 173 90 186"[^>]*\/>/);
  if (!m) return fig;
  var arm = m[0], edge = arm.replace('stroke="#526D8D" stroke-width="19"', 'stroke="#405774" stroke-width="22" stroke-dasharray="200 17" stroke-dashoffset="200"');
  var rest = fig.replace(arm, '');
  var i = rest.indexOf('<path d="M79 204L73 271M124 213L130 271"');
  if (i < 0) return fig;
  var j = rest.indexOf('/>', i) + 2;
  return rest.slice(0, j) + edge + arm + rest.slice(j);
}
var OBS_LENS_X = 150;
// the same folded chart (OBS_CHART at the cast's scale), set down flat on the
// notebook stand's sloped top
var OBS_CHART_DOWN = '<g transform="translate(362 191.5) rotate(-17) scale(0.42) translate(-139 -190)">' + OBS_CHART + '</g>';
function obsWatcher(o) {
  var w = o.watcher || 'work';
  if (w === 'seated') return obsSeated(314, 226, 145, 'obsSitClip');
  // Step 5: she has stepped round to the eyepiece end of the tube (the only end
  // a hand can adjust), eyes open and on the eyepiece. Her approved 'work' pose
  // with the chart set down: the far sleeve is swapped for a reach baked from
  // BCRig.arm(shoulder 118,156 -> wrist 193.3,152, elbow dropped well below so the sleeve passes UNDER the inscribed barrel) at the
  // approved sleeve width, and the approved gripping hand moves to that wrist,
  // turned -124 degrees so its fingers close up ACROSS the brass focus collar behind
  // the eyepiece. The inscribed barrel itself stays clear of the hand. The
  // chart she carried in steps 2-4 now lies on her notebook stand.
  if (w === 'lens') {
    var lf = obsWorkArm(bcMissionPlace('star-watcher', 'work', OBS_LENS_X, 224, 145)).split(OBS_CHART).join('')
      .replace('<path d="M118 156Q151 171 146 184"', '<path d="M118 156Q155.7 191.5 193.3 152"')
      .replace('transform="translate(146 184) scale(1 1)"', 'transform="translate(193.3 152) rotate(-124) scale(1 1)"');
    return lf + OBS_CHART_DOWN +
      '<path d="M' + (OBS_LENS_X - 12) + ',152 Q' + (OBS_LENS_X - 20) + ',180 ' + (OBS_LENS_X - 18) + ',224 L' + (OBS_LENS_X - 12) + ',224 Q' + (OBS_LENS_X - 14) + ',180 ' + (OBS_LENS_X - 8) + ',152 Z" fill="#8a9ab0" opacity="0.07"/>';
  }
  var fig = obsWorkArm(bcMissionPlace('star-watcher', w === 'chalk' ? 'work' : w, 322, 224, 145));
  if (w === 'chalk') fig = fig.split(OBS_CHART).join(OBS_CHALK);
  // the light off the sky, catching the side of her that faces the slot
  return fig + '<path d="M310,152 Q302,180 304,224 L310,224 Q308,180 314,152 Z" fill="#8a9ab0" opacity="0.07"/>';
}

// Scene 2: Interior, transparent dome and dense starfield, constellations unlit
function obsInterior(o) {
  o = o || {};
  var svg = `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="obsInteriorBg" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#050a18"/><stop offset="40%" stop-color="#080e20"/><stop offset="100%" stop-color="#0c1830"/>
  </linearGradient>
  <radialGradient id="domeEdge" cx="50%" cy="100%" r="60%">
    <stop offset="80%" stop-color="#050a18" stop-opacity="0"/><stop offset="100%" stop-color="#6a7a9a" stop-opacity="0.15"/>
  </radialGradient>
  <radialGradient id="constGlow" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#ffd700" stop-opacity="0.35"/><stop offset="100%" stop-color="#ffd700" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="obs2Pier" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#1e2536"/><stop offset="38%" stop-color="#3e485e"/><stop offset="100%" stop-color="#181e2d"/>
  </linearGradient>
  <linearGradient id="obs2Floor" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#141e38"/><stop offset="100%" stop-color="#0a1226"/>
  </linearGradient>
  <filter id="starSoft"><feGaussianBlur stdDeviation="1.5" result="blur"/><feComposite in="SourceGraphic" in2="blur" operator="over"/></filter>
  <filter id="constFilter"><feGaussianBlur stdDeviation="0.8" result="blur"/><feComposite in="SourceGraphic" in2="blur" operator="over"/></filter>
  <radialGradient id="nebulaA" cx="30%" cy="25%" r="25%">
    <stop offset="0%" stop-color="#6a2090" stop-opacity="0.08"/><stop offset="100%" stop-color="#6a2090" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="nebulaB" cx="75%" cy="35%" r="20%">
    <stop offset="0%" stop-color="#3040a0" stop-opacity="0.06"/><stop offset="100%" stop-color="#3040a0" stop-opacity="0"/>
  </radialGradient>
</defs>
<rect width="500" height="260" fill="url(#obsInteriorBg)"/>
<!-- Nebula washes -->
<circle cx="150" cy="65" r="80" fill="url(#nebulaA)"/>
<circle cx="375" cy="90" r="70" fill="url(#nebulaB)"/>
<!-- ====================
     THE MILKY WAY, a band of unresolved light running across the opening.
     It is what makes the gap in the shutter read as a view of the real sky
     rather than as a dark panel with dots on it.
     ==================== -->
<path d="M0,44 Q120,84 250,66 Q380,48 500,90 L500,126 Q380,86 250,104 Q120,122 0,82 Z" fill="#3a4a80" opacity="0.055"/>
<path d="M0,58 Q120,92 250,76 Q380,60 500,98 L500,114 Q380,78 250,94 Q120,110 0,76 Z" fill="#6a7ab0" opacity="0.04"/>
<!-- ====================
     THE STARFIELD. The draft laid 23 identical white circles in a grid of
     rows. A sky is not uniform: stars vary in SIZE, in COLOUR temperature
     from cold blue to warm amber, and the brightest few throw a diffraction
     cross. They also clear the three constellations, so the puzzle shapes
     stay legible against them.
     ==================== -->
<path d="M252.9,32.7 Q253.2,32.2 253.7,31.8 Q254.2,32.2 254.6,32.7 Q254.2,33.1 253.7,33.5 Q253.2,33.1 252.9,32.7 Z" fill="#f4f8ff" opacity="0.5"/><path d="M444.7,143.9 Q444.8,143.6 445.1,143.5 Q445.5,143.6 445.6,143.9 Q445.5,144.2 445.1,144.3 Q444.8,144.2 444.7,143.9 Z" fill="#f4f8ff" opacity="0.4"/><path d="M237,138.6 Q237.1,138.2 237.4,138.1 Q237.7,138.2 237.9,138.6 Q237.7,138.9 237.4,139 Q237.1,138.9 237,138.6 Z" fill="#f4f8ff" opacity="0.3"/><path d="M313.4,38.8 Q314.6,38.2 315.2,37.1 Q315.8,38.2 316.9,38.8 Q315.8,39.4 315.2,40.6 Q314.6,39.4 313.4,38.8 Z" fill="#f4f8ff" opacity="0.7"/><path d="M93.8,40.2 Q95,39.6 95.6,38.3 Q96.3,39.6 97.5,40.2 Q96.3,40.8 95.6,42.1 Q95,40.8 93.8,40.2 Z" fill="#ffd8c8" opacity="0.3"/><path d="M111.6,11.4 Q114.8,10.6 115.6,7.4 Q116.3,10.6 119.5,11.4 Q116.3,12.1 115.6,15.3 Q114.8,12.1 111.6,11.4 Z" fill="#fff0d8" opacity="0.7"/><path d="M109.1,11.4 L115.6,10.7 L122,11.4 L115.6,12 Z" fill="#fff0d8" opacity="0.2"/><path d="M115.6,4.9 L116.2,11.4 L115.6,17.8 L114.9,11.4 Z" fill="#fff0d8" opacity="0.2"/><path d="M293.7,40.7 Q293.8,40.4 294.1,40.2 Q294.4,40.4 294.5,40.7 Q294.4,41 294.1,41.1 Q293.8,41 293.7,40.7 Z" fill="#fff0d8" opacity="0.5"/><path d="M219.1,125.4 Q219.2,125 219.6,124.9 Q220,125 220.1,125.4 Q220,125.8 219.6,125.9 Q219.2,125.8 219.1,125.4 Z" fill="#fff0d8" opacity="0.2"/><path d="M432.9,68.3 Q433.1,68 433.4,67.8 Q433.8,68 434,68.3 Q433.8,68.7 433.4,68.9 Q433.1,68.7 432.9,68.3 Z" fill="#f4f8ff" opacity="0.4"/><path d="M137.2,140.4 Q137.4,140.1 137.7,140 Q138,140.1 138.2,140.4 Q138,140.7 137.7,140.9 Q137.4,140.7 137.2,140.4 Z" fill="#ffd8c8" opacity="0.3"/><path d="M285.9,142.9 Q287.2,142.3 287.9,140.9 Q288.5,142.3 289.9,142.9 Q288.5,143.6 287.9,144.9 Q287.2,143.6 285.9,142.9 Z" fill="#ffd8c8" opacity="0.2"/><path d="M430.4,105.9 Q430.5,105.6 430.8,105.5 Q431.1,105.6 431.3,105.9 Q431.1,106.2 430.8,106.3 Q430.5,106.2 430.4,105.9 Z" fill="#d8e4ff" opacity="0.6"><animate attributeName="opacity" values="0.2;0.9;0.2" dur="4.2s" repeatCount="indefinite" begin="1.0s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M223.1,28.2 Q223.2,27.9 223.6,27.8 Q223.9,27.9 224,28.2 Q223.9,28.5 223.6,28.6 Q223.2,28.5 223.1,28.2 Z" fill="#ffd8c8" opacity="0.6"/><path d="M365.8,33.6 Q365.9,33.2 366.4,33 Q366.8,33.2 367,33.6 Q366.8,34.1 366.4,34.2 Q365.9,34.1 365.8,33.6 Z" fill="#dfe8ff" opacity="0.4"><animate attributeName="opacity" values="0.1;0.5;0.1" dur="4.6s" repeatCount="indefinite" begin="0.4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M134.6,34.7 Q134.8,34.3 135.2,34.1 Q135.6,34.3 135.8,34.7 Q135.6,35.1 135.2,35.3 Q134.8,35.1 134.6,34.7 Z" fill="#dfe8ff" opacity="0.3"/><path d="M412.6,30.4 Q414.4,29.7 415.1,27.9 Q415.8,29.7 417.6,30.4 Q415.8,31 415.1,32.9 Q414.4,31 412.6,30.4 Z" fill="#fff0d8" opacity="0.3"><animate attributeName="opacity" values="0.1;0.4;0.1" dur="4.2s" repeatCount="indefinite" begin="0.8s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M256.5,114.1 Q256.8,113.6 257.3,113.2 Q257.8,113.6 258.2,114.1 Q257.8,114.6 257.3,114.9 Q256.8,114.6 256.5,114.1 Z" fill="#f4f8ff" opacity="0.4"/><path d="M70.4,64.6 Q71.2,64.1 71.8,63.3 Q72.3,64.1 73.1,64.6 Q72.3,65.2 71.8,66 Q71.2,65.2 70.4,64.6 Z" fill="#d8e4ff" opacity="0.3"><animate attributeName="opacity" values="0.1;0.5;0.1" dur="4.9s" repeatCount="indefinite" begin="3.9s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M442,63 Q443.4,62.4 444.1,61 Q444.7,62.4 446.1,63 Q444.7,63.7 444.1,65.1 Q443.4,63.7 442,63 Z" fill="#d8e4ff" opacity="0.4"/><path d="M481.7,40.7 Q481.9,40.3 482.2,40.2 Q482.6,40.3 482.7,40.7 Q482.6,41 482.2,41.1 Q481.9,41 481.7,40.7 Z" fill="#f4f8ff" opacity="0.3"><animate attributeName="opacity" values="0.1;0.5;0.1" dur="4.7s" repeatCount="indefinite" begin="2.1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M53.2,124.7 Q53.5,124.3 54,123.9 Q54.4,124.3 54.8,124.7 Q54.4,125.2 54,125.5 Q53.5,125.2 53.2,124.7 Z" fill="#ffd8c8" opacity="0.6"><animate attributeName="opacity" values="0.3;1;0.3" dur="4.3s" repeatCount="indefinite" begin="1.3s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M293.2,47 Q293.5,46.5 294,46.2 Q294.5,46.5 294.7,47 Q294.5,47.4 294,47.7 Q293.5,47.4 293.2,47 Z" fill="#f4f8ff" opacity="0.4"/><path d="M458.5,80.5 Q459,79.9 459.5,79.4 Q460.1,79.9 460.6,80.5 Q460.1,81 459.5,81.5 Q459,81 458.5,80.5 Z" fill="#f4f8ff" opacity="0.3"><animate attributeName="opacity" values="0.1;0.5;0.1" dur="5.3s" repeatCount="indefinite" begin="3.3s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M203.8,116.1 Q203.9,115.7 204.2,115.6 Q204.5,115.7 204.6,116.1 Q204.5,116.4 204.2,116.5 Q203.9,116.4 203.8,116.1 Z" fill="#fff0d8" opacity="0.5"/><path d="M429.4,22.6 Q431.8,21.9 432.5,19.6 Q433.2,21.9 435.5,22.6 Q433.2,23.3 432.5,25.7 Q431.8,23.3 429.4,22.6 Z" fill="#f4f8ff" opacity="0.6"/><path d="M32.2,116.5 Q33.5,115.8 34.2,114.6 Q34.8,115.8 36.1,116.5 Q34.8,117.1 34.2,118.4 Q33.5,117.1 32.2,116.5 Z" fill="#ffd8c8" opacity="0.4"/><path d="M435.9,9.8 Q436.2,9.3 436.6,9.1 Q437.1,9.3 437.3,9.8 Q437.1,10.2 436.6,10.5 Q436.2,10.2 435.9,9.8 Z" fill="#ffd8c8" opacity="0.6"/><path d="M63.8,45.8 Q63.9,45.5 64.3,45.3 Q64.7,45.5 64.8,45.8 Q64.7,46.2 64.3,46.3 Q63.9,46.2 63.8,45.8 Z" fill="#f4f8ff" opacity="0.4"/><path d="M119.6,38.7 Q121.8,38 122.5,35.8 Q123.2,38 125.4,38.7 Q123.2,39.4 122.5,41.6 Q121.8,39.4 119.6,38.7 Z" fill="#d8e4ff" opacity="0.6"/><path d="M376.8,34.5 Q377,34 377.4,33.9 Q377.9,34 378,34.5 Q377.9,34.9 377.4,35.1 Q377,34.9 376.8,34.5 Z" fill="#f4f8ff" opacity="0.5"/><path d="M322.9,59.7 Q323,59.3 323.5,59.1 Q323.9,59.3 324.1,59.7 Q323.9,60.1 323.5,60.3 Q323,60.1 322.9,59.7 Z" fill="#d8e4ff" opacity="0.2"><animate attributeName="opacity" values="0.1;0.3;0.1" dur="5.1s" repeatCount="indefinite" begin="3.6s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M40.9,20.3 Q41.2,19.9 41.7,19.5 Q42.2,19.9 42.6,20.3 Q42.2,20.8 41.7,21.2 Q41.2,20.8 40.9,20.3 Z" fill="#f4f8ff" opacity="0.5"/><path d="M210.6,86.8 Q210.8,86.4 211.2,86.2 Q211.6,86.4 211.7,86.8 Q211.6,87.2 211.2,87.3 Q210.8,87.2 210.6,86.8 Z" fill="#dfe8ff" opacity="0.7"/><path d="M91.4,131.5 Q91.6,131 92,130.8 Q92.5,131 92.7,131.5 Q92.5,131.9 92,132.1 Q91.6,131.9 91.4,131.5 Z" fill="#dfe8ff" opacity="0.3"/><path d="M420.1,52.9 Q420.2,52.6 420.5,52.5 Q420.9,52.6 421,52.9 Q420.9,53.2 420.5,53.3 Q420.2,53.2 420.1,52.9 Z" fill="#ffd8c8" opacity="0.2"><animate attributeName="opacity" values="0.1;0.4;0.1" dur="4.7s" repeatCount="indefinite" begin="1.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M58.2,77.7 Q60.4,77 61.1,74.9 Q61.8,77 63.9,77.7 Q61.8,78.4 61.1,80.6 Q60.4,78.4 58.2,77.7 Z" fill="#dfe8ff" opacity="0.4"/><path d="M323.8,50.1 Q324,49.6 324.4,49.5 Q324.9,49.6 325.1,50.1 Q324.9,50.5 324.4,50.7 Q324,50.5 323.8,50.1 Z" fill="#fff0d8" opacity="0.6"/><path d="M15.4,107.8 Q15.6,107.3 16,107.1 Q16.5,107.3 16.6,107.8 Q16.5,108.2 16,108.4 Q15.6,108.2 15.4,107.8 Z" fill="#dfe8ff" opacity="0.2"/><path d="M337.5,32 Q338.9,31.3 339.6,30 Q340.2,31.3 341.6,32 Q340.2,32.6 339.6,34 Q338.9,32.6 337.5,32 Z" fill="#dfe8ff" opacity="0.6"/><path d="M42.3,85.1 Q42.9,84.5 43.5,83.9 Q44,84.5 44.6,85.1 Q44,85.6 43.5,86.2 Q42.9,85.6 42.3,85.1 Z" fill="#ffd8c8" opacity="0.6"/><path d="M42,85.6 Q42.1,85.2 42.4,85.1 Q42.7,85.2 42.8,85.6 Q42.7,85.9 42.4,86 Q42.1,85.9 42,85.6 Z" fill="#ffd8c8" opacity="0.5"/><path d="M79.9,52.8 Q80,52.5 80.3,52.4 Q80.6,52.5 80.7,52.8 Q80.6,53.1 80.3,53.2 Q80,53.1 79.9,52.8 Z" fill="#d8e4ff" opacity="0.2"/><path d="M309.9,13 Q313.3,12.2 314,8.8 Q314.8,12.2 318.2,13 Q314.8,13.7 314,17.1 Q313.3,13.7 309.9,13 Z" fill="#f4f8ff" opacity="0.3"/><path d="M307.4,13 L314,12.3 L320.6,13 L314,13.6 Z" fill="#f4f8ff" opacity="0.1"/><path d="M314,6.4 L314.7,13 L314,19.6 L313.4,13 Z" fill="#f4f8ff" opacity="0.1"/><path d="M74.9,82 Q75.4,81.5 75.9,81 Q76.4,81.5 76.9,82 Q76.4,82.5 75.9,83 Q75.4,82.5 74.9,82 Z" fill="#ffd8c8" opacity="0.4"/><path d="M22.7,116 Q22.8,115.6 23.2,115.5 Q23.5,115.6 23.6,116 Q23.5,116.3 23.2,116.4 Q22.8,116.3 22.7,116 Z" fill="#ffd8c8" opacity="0.6"/><path d="M34.4,124.2 Q34.6,123.9 34.9,123.7 Q35.3,123.9 35.4,124.2 Q35.3,124.6 34.9,124.7 Q34.6,124.6 34.4,124.2 Z" fill="#ffd8c8" opacity="0.7"/><path d="M160.8,102.4 Q160.9,102 161.3,101.9 Q161.7,102 161.8,102.4 Q161.7,102.8 161.3,102.9 Q160.9,102.8 160.8,102.4 Z" fill="#f4f8ff" opacity="0.7"/><path d="M128.6,6.1 Q128.7,5.8 129.1,5.7 Q129.4,5.8 129.5,6.1 Q129.4,6.4 129.1,6.5 Q128.7,6.4 128.6,6.1 Z" fill="#f4f8ff" opacity="0.4"/><path d="M449.2,107.8 Q450.4,107.2 451,106 Q451.7,107.2 452.9,107.8 Q451.7,108.4 451,109.6 Q450.4,108.4 449.2,107.8 Z" fill="#fff0d8" opacity="0.6"/><path d="M438.4,77.7 Q438.6,77.3 439,77.1 Q439.5,77.3 439.7,77.7 Q439.5,78.1 439,78.3 Q438.6,78.1 438.4,77.7 Z" fill="#d8e4ff" opacity="0.4"><animate attributeName="opacity" values="0.2;0.6;0.2" dur="5.8s" repeatCount="indefinite" begin="2.2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M457.5,27.5 Q457.6,27.2 458,27 Q458.4,27.2 458.5,27.5 Q458.4,27.9 458,28.1 Q457.6,27.9 457.5,27.5 Z" fill="#dfe8ff" opacity="0.5"><animate attributeName="opacity" values="0.2;0.7;0.2" dur="4.7s" repeatCount="indefinite" begin="1.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M478.1,58.9 Q478.2,58.5 478.6,58.4 Q478.9,58.5 479.1,58.9 Q478.9,59.2 478.6,59.4 Q478.2,59.2 478.1,58.9 Z" fill="#fff0d8" opacity="0.6"><animate attributeName="opacity" values="0.2;0.9;0.2" dur="2.8s" repeatCount="indefinite" begin="2.7s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M435.9,27.8 Q436,27.5 436.3,27.4 Q436.6,27.5 436.7,27.8 Q436.6,28.1 436.3,28.2 Q436,28.1 435.9,27.8 Z" fill="#ffd8c8" opacity="0.2"/><path d="M107,37.3 Q107.5,36.8 108,36.2 Q108.5,36.8 109.1,37.3 Q108.5,37.8 108,38.3 Q107.5,37.8 107,37.3 Z" fill="#dfe8ff" opacity="0.4"/><path d="M398.1,9.1 Q399.7,8.4 400.3,6.9 Q401,8.4 402.6,9.1 Q401,9.8 400.3,11.3 Q399.7,9.8 398.1,9.1 Z" fill="#f4f8ff" opacity="0.4"/><path d="M53.6,99.9 Q53.8,99.5 54.2,99.3 Q54.6,99.5 54.8,99.9 Q54.6,100.3 54.2,100.5 Q53.8,100.3 53.6,99.9 Z" fill="#f4f8ff" opacity="0.6"/><path d="M175.2,145.6 Q175.9,145.1 176.4,144.4 Q177,145.1 177.6,145.6 Q177,146.2 176.4,146.8 Q175.9,146.2 175.2,145.6 Z" fill="#dfe8ff" opacity="0.4"/><path d="M476.5,31.5 Q476.7,31.1 477.1,30.9 Q477.5,31.1 477.7,31.5 Q477.5,31.9 477.1,32.1 Q476.7,31.9 476.5,31.5 Z" fill="#ffd8c8" opacity="0.7"/><path d="M62.6,19.9 Q63,19.4 63.5,19 Q64,19.4 64.4,19.9 Q64,20.4 63.5,20.8 Q63,20.4 62.6,19.9 Z" fill="#f4f8ff" opacity="0.5"/><path d="M339.2,13.1 Q341.1,12.4 341.8,10.5 Q342.5,12.4 344.4,13.1 Q342.5,13.8 341.8,15.7 Q341.1,13.8 339.2,13.1 Z" fill="#f4f8ff" opacity="0.3"/><path d="M94.1,145.2 Q94.6,144.7 95.1,144.2 Q95.6,144.7 96.1,145.2 Q95.6,145.8 95.1,146.3 Q94.6,145.8 94.1,145.2 Z" fill="#d8e4ff" opacity="0.3"/><path d="M266.8,145.9 Q266.9,145.6 267.2,145.5 Q267.6,145.6 267.7,145.9 Q267.6,146.3 267.2,146.4 Q266.9,146.3 266.8,145.9 Z" fill="#dfe8ff" opacity="0.2"/><path d="M46.7,148.7 Q47.3,148.1 47.8,147.5 Q48.4,148.1 49,148.7 Q48.4,149.2 47.8,149.8 Q47.3,149.2 46.7,148.7 Z" fill="#f4f8ff" opacity="0.4"/><path d="M282.5,92.7 Q285.2,91.9 285.9,89.2 Q286.6,91.9 289.3,92.7 Q286.6,93.4 285.9,96.1 Q285.2,93.4 282.5,92.7 Z" fill="#ffd8c8" opacity="0.5"/><path d="M279.9,92.7 L285.9,92.1 L291.9,92.7 L285.9,93.3 Z" fill="#ffd8c8" opacity="0.1"/><path d="M285.9,86.6 L286.5,92.7 L285.9,98.7 L285.3,92.7 Z" fill="#ffd8c8" opacity="0.1"/><path d="M447.6,65.2 Q448,64.7 448.5,64.3 Q449,64.7 449.3,65.2 Q449,65.7 448.5,66 Q448,65.7 447.6,65.2 Z" fill="#dfe8ff" opacity="0.6"/><path d="M453.7,48 Q454,47.6 454.4,47.4 Q454.9,47.6 455.1,48 Q454.9,48.5 454.4,48.7 Q454,48.5 453.7,48 Z" fill="#dfe8ff" opacity="0.4"/><path d="M474.3,124.1 Q474.4,123.8 474.7,123.7 Q475.1,123.8 475.2,124.1 Q475.1,124.4 474.7,124.5 Q474.4,124.4 474.3,124.1 Z" fill="#f4f8ff" opacity="0.5"/><path d="M174.8,129.4 Q175.9,128.8 176.5,127.7 Q177.1,128.8 178.2,129.4 Q177.1,130 176.5,131.1 Q175.9,130 174.8,129.4 Z" fill="#fff0d8" opacity="0.5"/><path d="M170.6,80.3 Q170.7,80 171,79.9 Q171.3,80 171.5,80.3 Q171.3,80.7 171,80.8 Q170.7,80.7 170.6,80.3 Z" fill="#f4f8ff" opacity="0.5"/><path d="M426.2,141.7 Q426.3,141.3 426.7,141.1 Q427.1,141.3 427.3,141.7 Q427.1,142.1 426.7,142.2 Q426.3,142.1 426.2,141.7 Z" fill="#dfe8ff" opacity="0.6"/><path d="M283.5,63 Q283.7,62.5 284.1,62.4 Q284.5,62.5 284.7,63 Q284.5,63.4 284.1,63.5 Q283.7,63.4 283.5,63 Z" fill="#f4f8ff" opacity="0.4"/><path d="M12.7,49.8 Q12.8,49.5 13.1,49.4 Q13.4,49.5 13.5,49.8 Q13.4,50.2 13.1,50.3 Q12.8,50.2 12.7,49.8 Z" fill="#ffd8c8" opacity="0.4"/><path d="M437.1,54.5 Q437.8,53.9 438.3,53.2 Q438.9,53.9 439.6,54.5 Q438.9,55 438.3,55.7 Q437.8,55 437.1,54.5 Z" fill="#ffd8c8" opacity="0.5"><animate attributeName="opacity" values="0.2;0.8;0.2" dur="4.7s" repeatCount="indefinite" begin="0.6s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M203.4,39.7 Q207.6,38.9 208.4,34.7 Q209.2,38.9 213.4,39.7 Q209.2,40.5 208.4,44.7 Q207.6,40.5 203.4,39.7 Z" fill="#f4f8ff" opacity="0.6"/><path d="M201.2,39.7 L208.4,39 L215.6,39.7 L208.4,40.4 Z" fill="#f4f8ff" opacity="0.1"/><path d="M208.4,32.5 L209.1,39.7 L208.4,46.9 L207.7,39.7 Z" fill="#f4f8ff" opacity="0.1"/><path d="M169.6,13.5 Q169.7,13.1 170.1,13 Q170.5,13.1 170.7,13.5 Q170.5,13.9 170.1,14.1 Q169.7,13.9 169.6,13.5 Z" fill="#ffd8c8" opacity="0.7"/><path d="M213.6,59.8 Q213.7,59.4 214.1,59.2 Q214.6,59.4 214.7,59.8 Q214.6,60.2 214.1,60.4 Q213.7,60.2 213.6,59.8 Z" fill="#d8e4ff" opacity="0.3"><animate attributeName="opacity" values="0.1;0.4;0.1" dur="4.9s" repeatCount="indefinite" begin="1.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M263.2,127.7 Q265.3,127 266,124.9 Q266.7,127 268.8,127.7 Q266.7,128.4 266,130.5 Q265.3,128.4 263.2,127.7 Z" fill="#fff0d8" opacity="0.2"/><path d="M450.9,21.1 Q451.1,20.8 451.4,20.6 Q451.8,20.8 451.9,21.1 Q451.8,21.5 451.4,21.6 Q451.1,21.5 450.9,21.1 Z" fill="#dfe8ff" opacity="0.7"/><path d="M344.3,10.2 Q345.8,9.6 346.5,8.1 Q347.1,9.6 348.6,10.2 Q347.1,10.9 346.5,12.4 Q345.8,10.9 344.3,10.2 Z" fill="#fff0d8" opacity="0.4"/><path d="M152.3,69.2 Q153.3,68.6 153.9,67.5 Q154.5,68.6 155.5,69.2 Q154.5,69.8 153.9,70.8 Q153.3,69.8 152.3,69.2 Z" fill="#dfe8ff" opacity="0.7"/><path d="M427.8,114.1 Q428,113.7 428.3,113.6 Q428.7,113.7 428.9,114.1 Q428.7,114.5 428.3,114.6 Q428,114.5 427.8,114.1 Z" fill="#f4f8ff" opacity="0.7"><animate attributeName="opacity" values="0.3;1;0.3" dur="2.8s" repeatCount="indefinite" begin="2.1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M198.3,128.2 Q198.4,127.8 198.7,127.7 Q199.1,127.8 199.2,128.2 Q199.1,128.5 198.7,128.6 Q198.4,128.5 198.3,128.2 Z" fill="#dfe8ff" opacity="0.3"><animate attributeName="opacity" values="0.1;0.5;0.1" dur="5.7s" repeatCount="indefinite" begin="1.8s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M285.5,133.1 Q285.7,132.8 286.1,132.6 Q286.4,132.8 286.6,133.1 Q286.4,133.5 286.1,133.6 Q285.7,133.5 285.5,133.1 Z" fill="#dfe8ff" opacity="0.5"/><path d="M313.8,23.9 Q316.6,23.2 317.3,20.4 Q318,23.2 320.8,23.9 Q318,24.7 317.3,27.5 Q316.6,24.7 313.8,23.9 Z" fill="#dfe8ff" opacity="0.4"/><path d="M311.2,23.9 L317.3,23.3 L323.4,23.9 L317.3,24.5 Z" fill="#dfe8ff" opacity="0.1"/><path d="M317.3,17.8 L317.9,23.9 L317.3,30 L316.7,23.9 Z" fill="#dfe8ff" opacity="0.1"/><path d="M30.1,129.4 Q32.2,128.7 32.9,126.5 Q33.6,128.7 35.8,129.4 Q33.6,130.1 32.9,132.3 Q32.2,130.1 30.1,129.4 Z" fill="#ffd8c8" opacity="0.4"/><path d="M401,120.1 Q401.2,119.8 401.5,119.6 Q401.9,119.8 402,120.1 Q401.9,120.5 401.5,120.6 Q401.2,120.5 401,120.1 Z" fill="#ffd8c8" opacity="0.4"/><path d="M221.4,52.4 Q221.6,52.1 221.9,51.9 Q222.3,52.1 222.4,52.4 Q222.3,52.8 221.9,52.9 Q221.6,52.8 221.4,52.4 Z" fill="#dfe8ff" opacity="0.6"/><path d="M277.8,11 Q280,10.3 280.7,8.1 Q281.4,10.3 283.6,11 Q281.4,11.7 280.7,13.8 Q280,11.7 277.8,11 Z" fill="#d8e4ff" opacity="0.7"/><path d="M363,110.5 Q363.7,110 364.3,109.3 Q364.8,110 365.5,110.5 Q364.8,111.1 364.3,111.8 Q363.7,111.1 363,110.5 Z" fill="#dfe8ff" opacity="0.2"/><path d="M51.5,79 Q51.6,78.7 51.9,78.6 Q52.2,78.7 52.3,79 Q52.2,79.3 51.9,79.4 Q51.6,79.3 51.5,79 Z" fill="#f4f8ff" opacity="0.6"/><path d="M394,30.7 Q394.8,30.1 395.3,29.3 Q395.9,30.1 396.7,30.7 Q395.9,31.3 395.3,32.1 Q394.8,31.3 394,30.7 Z" fill="#f4f8ff" opacity="0.5"/><path d="M72.5,131.6 Q73.2,131 73.8,130.3 Q74.3,131 75.1,131.6 Q74.3,132.2 73.8,132.9 Q73.2,132.2 72.5,131.6 Z" fill="#fff0d8" opacity="0.6"><animate attributeName="opacity" values="0.2;0.8;0.2" dur="5.7s" repeatCount="indefinite" begin="2.1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M420.4,72.9 Q420.7,72.5 421.1,72.2 Q421.6,72.5 421.8,72.9 Q421.6,73.4 421.1,73.6 Q420.7,73.4 420.4,72.9 Z" fill="#f4f8ff" opacity="0.3"/><path d="M178.4,106 Q178.5,105.7 178.9,105.5 Q179.3,105.7 179.4,106 Q179.3,106.4 178.9,106.5 Q178.5,106.4 178.4,106 Z" fill="#f4f8ff" opacity="0.3"/><path d="M371.4,143 Q371.9,142.5 372.4,141.9 Q372.9,142.5 373.5,143 Q372.9,143.5 372.4,144 Q371.9,143.5 371.4,143 Z" fill="#dfe8ff" opacity="0.6"><animate attributeName="opacity" values="0.2;0.8;0.2" dur="3.1s" repeatCount="indefinite" begin="1.8s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M92.6,32.1 Q95.4,31.4 96.2,28.6 Q96.9,31.4 99.7,32.1 Q96.9,32.9 96.2,35.7 Q95.4,32.9 92.6,32.1 Z" fill="#f4f8ff" opacity="0.5"/><path d="M90,32.1 L96.2,31.5 L102.3,32.1 L96.2,32.8 Z" fill="#f4f8ff" opacity="0.1"/><path d="M96.2,26 L96.8,32.1 L96.2,38.3 L95.6,32.1 Z" fill="#f4f8ff" opacity="0.1"/><path d="M223.7,22.3 Q223.8,21.9 224.2,21.8 Q224.6,21.9 224.7,22.3 Q224.6,22.7 224.2,22.8 Q223.8,22.7 223.7,22.3 Z" fill="#fff0d8" opacity="0.4"/><path d="M424.1,124.4 Q425.9,123.7 426.6,121.9 Q427.3,123.7 429.1,124.4 Q427.3,125.1 426.6,126.9 Q425.9,125.1 424.1,124.4 Z" fill="#dfe8ff" opacity="0.5"/><path d="M167.6,29.2 Q167.7,28.8 168,28.7 Q168.3,28.8 168.4,29.2 Q168.3,29.5 168,29.6 Q167.7,29.5 167.6,29.2 Z" fill="#ffd8c8" opacity="0.3"/><path d="M176,79 Q176.1,78.6 176.5,78.5 Q176.8,78.6 176.9,79 Q176.8,79.3 176.5,79.4 Q176.1,79.3 176,79 Z" fill="#ffd8c8" opacity="0.6"/><path d="M47.8,27.9 Q50,27.2 50.7,25 Q51.4,27.2 53.5,27.9 Q51.4,28.6 50.7,30.8 Q50,28.6 47.8,27.9 Z" fill="#f4f8ff" opacity="0.3"/><path d="M275.4,63.4 Q275.5,63.1 275.8,63 Q276.1,63.1 276.2,63.4 Q276.1,63.7 275.8,63.8 Q275.5,63.7 275.4,63.4 Z" fill="#f4f8ff" opacity="0.6"/><path d="M144.9,6.7 Q145.5,6.2 146.1,5.6 Q146.6,6.2 147.2,6.7 Q146.6,7.2 146.1,7.8 Q145.5,7.2 144.9,6.7 Z" fill="#f4f8ff" opacity="0.6"/><path d="M329.2,113.2 Q329.3,112.9 329.7,112.7 Q330,112.9 330.1,113.2 Q330,113.5 329.7,113.6 Q329.3,113.5 329.2,113.2 Z" fill="#d8e4ff" opacity="0.5"/><path d="M359,21.9 Q359.1,21.6 359.5,21.5 Q359.8,21.6 359.9,21.9 Q359.8,22.3 359.5,22.4 Q359.1,22.3 359,21.9 Z" fill="#d8e4ff" opacity="0.5"/><path d="M236.6,130 Q236.9,129.5 237.4,129.2 Q237.9,129.5 238.2,130 Q237.9,130.5 237.4,130.8 Q236.9,130.5 236.6,130 Z" fill="#f4f8ff" opacity="0.3"/><path d="M485.3,17.4 Q485.5,17 485.9,16.8 Q486.3,17 486.5,17.4 Q486.3,17.8 485.9,18 Q485.5,17.8 485.3,17.4 Z" fill="#f4f8ff" opacity="0.6"><animate attributeName="opacity" values="0.2;0.9;0.2" dur="5.7s" repeatCount="indefinite" begin="1.9s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M84.2,72.2 Q84.4,71.8 84.8,71.6 Q85.2,71.8 85.3,72.2 Q85.2,72.6 84.8,72.8 Q84.4,72.6 84.2,72.2 Z" fill="#d8e4ff" opacity="0.6"/><path d="M444.4,17.6 Q444.6,17.1 445.1,17 Q445.5,17.1 445.7,17.6 Q445.5,18 445.1,18.2 Q444.6,18 444.4,17.6 Z" fill="#fff0d8" opacity="0.7"><animate attributeName="opacity" values="0.3;1;0.3" dur="3.6s" repeatCount="indefinite" begin="0.1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M487.6,16.9 Q487.8,16.5 488.1,16.4 Q488.5,16.5 488.6,16.9 Q488.5,17.2 488.1,17.4 Q487.8,17.2 487.6,16.9 Z" fill="#dfe8ff" opacity="0.7"/><path d="M152.4,118.1 Q154.1,117.4 154.8,115.7 Q155.5,117.4 157.2,118.1 Q155.5,118.8 154.8,120.5 Q154.1,118.8 152.4,118.1 Z" fill="#f4f8ff" opacity="0.7"><animate attributeName="opacity" values="0.3;1;0.3" dur="3.3s" repeatCount="indefinite" begin="2.1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M74.7,124 Q75.2,123.5 75.7,123 Q76.2,123.5 76.7,124 Q76.2,124.5 75.7,125 Q75.2,124.5 74.7,124 Z" fill="#fff0d8" opacity="0.5"/><path d="M428.4,113.6 Q428.7,113.1 429.2,112.8 Q429.7,113.1 430.1,113.6 Q429.7,114.1 429.2,114.5 Q428.7,114.1 428.4,113.6 Z" fill="#f4f8ff" opacity="0.5"/><path d="M427.9,64.7 Q428,64.4 428.4,64.2 Q428.7,64.4 428.8,64.7 Q428.7,65 428.4,65.1 Q428,65 427.9,64.7 Z" fill="#fff0d8" opacity="0.3"><animate attributeName="opacity" values="0.1;0.4;0.1" dur="5.9s" repeatCount="indefinite" begin="2.7s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M53.3,141.1 Q56,140.4 56.7,137.7 Q57.4,140.4 60.2,141.1 Q57.4,141.8 56.7,144.6 Q56,141.8 53.3,141.1 Z" fill="#ffd8c8" opacity="0.2"/><path d="M50.7,141.1 L56.7,140.5 L62.8,141.1 L56.7,141.7 Z" fill="#ffd8c8" opacity="0.1"/><path d="M56.7,135.1 L57.3,141.1 L56.7,147.2 L56.1,141.1 Z" fill="#ffd8c8" opacity="0.1"/><path d="M58.5,65.3 Q58.6,65 59,64.9 Q59.3,65 59.4,65.3 Q59.3,65.7 59,65.8 Q58.6,65.7 58.5,65.3 Z" fill="#ffd8c8" opacity="0.6"/><path d="M42.9,8.6 Q43.5,8 44.1,7.4 Q44.6,8 45.3,8.6 Q44.6,9.1 44.1,9.7 Q43.5,9.1 42.9,8.6 Z" fill="#dfe8ff" opacity="0.4"/><path d="M287.4,72 Q287.6,71.6 288,71.4 Q288.4,71.6 288.6,72 Q288.4,72.4 288,72.6 Q287.6,72.4 287.4,72 Z" fill="#d8e4ff" opacity="0.3"><animate attributeName="opacity" values="0.1;0.5;0.1" dur="3.5s" repeatCount="indefinite" begin="0.7s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M276.8,136.3 Q277.4,135.7 277.9,135.1 Q278.4,135.7 279,136.3 Q278.4,136.8 277.9,137.4 Q277.4,136.8 276.8,136.3 Z" fill="#ffd8c8" opacity="0.4"/><path d="M170.5,60.2 Q172.9,59.5 173.6,57.2 Q174.3,59.5 176.7,60.2 Q174.3,61 173.6,63.3 Q172.9,61 170.5,60.2 Z" fill="#dfe8ff" opacity="0.4"/><path d="M29.6,79.7 Q32.2,79 32.9,76.5 Q33.6,79 36.2,79.7 Q33.6,80.4 32.9,83 Q32.2,80.4 29.6,79.7 Z" fill="#fff0d8" opacity="0.2"><animate attributeName="opacity" values="0.1;0.3;0.1" dur="3.2s" repeatCount="indefinite" begin="3.6s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M27,79.7 L32.9,79.1 L38.8,79.7 L32.9,80.3 Z" fill="#fff0d8" opacity="0.1"/><path d="M32.9,73.8 L33.5,79.7 L32.9,85.6 L32.3,79.7 Z" fill="#fff0d8" opacity="0.1"/><path d="M69.4,65.4 Q69.6,65 69.9,64.9 Q70.3,65 70.5,65.4 Q70.3,65.8 69.9,65.9 Q69.6,65.8 69.4,65.4 Z" fill="#d8e4ff" opacity="0.6"><animate attributeName="opacity" values="0.2;0.9;0.2" dur="5.4s" repeatCount="indefinite" begin="4.0s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M278.2,206.4 Q278.9,205.8 279.4,205.2 Q280,205.8 280.7,206.4 Q280,206.9 279.4,207.6 Q278.9,206.9 278.2,206.4 Z" fill="#f4f8ff" opacity="0.7"/><path d="M90.6,180.8 Q91.9,180.1 92.6,178.7 Q93.2,180.1 94.6,180.8 Q93.2,181.4 92.6,182.8 Q91.9,181.4 90.6,180.8 Z" fill="#dfe8ff" opacity="0.7"><animate attributeName="opacity" values="0.3;1;0.3" dur="4.4s" repeatCount="indefinite" begin="3.7s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M433.6,195.3 Q433.7,194.9 434.1,194.8 Q434.5,194.9 434.6,195.3 Q434.5,195.7 434.1,195.8 Q433.7,195.7 433.6,195.3 Z" fill="#f4f8ff" opacity="0.3"/><path d="M66.1,181.9 Q66.5,181.4 67,181 Q67.5,181.4 67.9,181.9 Q67.5,182.4 67,182.8 Q66.5,182.4 66.1,181.9 Z" fill="#f4f8ff" opacity="0.5"><animate attributeName="opacity" values="0.2;0.7;0.2" dur="4.4s" repeatCount="indefinite" begin="3.6s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M439.6,174.7 Q439.9,174.2 440.3,174 Q440.8,174.2 441.1,174.7 Q440.8,175.2 440.3,175.4 Q439.9,175.2 439.6,174.7 Z" fill="#d8e4ff" opacity="0.5"/><path d="M81.7,195.1 Q81.9,194.7 82.2,194.6 Q82.6,194.7 82.7,195.1 Q82.6,195.4 82.2,195.6 Q81.9,195.4 81.7,195.1 Z" fill="#ffd8c8" opacity="0.2"/><path d="M313.8,192.6 Q315.4,191.9 316.1,190.3 Q316.8,191.9 318.3,192.6 Q316.8,193.2 316.1,194.8 Q315.4,193.2 313.8,192.6 Z" fill="#f4f8ff" opacity="0.5"/><path d="M151.4,187.1 Q151.5,186.8 151.8,186.7 Q152.1,186.8 152.3,187.1 Q152.1,187.4 151.8,187.5 Q151.5,187.4 151.4,187.1 Z" fill="#dfe8ff" opacity="0.2"><animate attributeName="opacity" values="0.1;0.4;0.1" dur="4.7s" repeatCount="indefinite" begin="2.4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M436.4,182.4 Q436.6,182.1 436.9,181.9 Q437.3,182.1 437.4,182.4 Q437.3,182.8 436.9,182.9 Q436.6,182.8 436.4,182.4 Z" fill="#dfe8ff" opacity="0.6"/><path d="M476.7,186.6 Q477,186.1 477.5,185.9 Q477.9,186.1 478.2,186.6 Q477.9,187.1 477.5,187.3 Q477,187.1 476.7,186.6 Z" fill="#fff0d8" opacity="0.7"/><path d="M109,206.2 Q109.8,205.6 110.4,204.8 Q111,205.6 111.8,206.2 Q111,206.8 110.4,207.6 Q109.8,206.8 109,206.2 Z" fill="#d8e4ff" opacity="0.3"/><path d="M50,162.7 Q50.1,162.4 50.4,162.3 Q50.7,162.4 50.8,162.7 Q50.7,163 50.4,163.2 Q50.1,163 50,162.7 Z" fill="#f4f8ff" opacity="0.7"/><path d="M385.2,157.3 Q385.3,156.9 385.7,156.8 Q386.1,156.9 386.2,157.3 Q386.1,157.7 385.7,157.8 Q385.3,157.7 385.2,157.3 Z" fill="#f4f8ff" opacity="0.4"/><path d="M288.4,163.8 Q288.6,163.4 289,163.2 Q289.4,163.4 289.6,163.8 Q289.4,164.2 289,164.4 Q288.6,164.2 288.4,163.8 Z" fill="#dfe8ff" opacity="0.7"/><path d="M45.5,190.4 Q46.1,189.8 46.7,189.2 Q47.2,189.8 47.8,190.4 Q47.2,190.9 46.7,191.6 Q46.1,190.9 45.5,190.4 Z" fill="#f4f8ff" opacity="0.5"/><path d="M20.1,183.9 Q20.5,183.4 21,182.9 Q21.5,183.4 22,183.9 Q21.5,184.4 21,184.8 Q20.5,184.4 20.1,183.9 Z" fill="#ffd8c8" opacity="0.6"><animate attributeName="opacity" values="0.2;0.9;0.2" dur="5.0s" repeatCount="indefinite" begin="2.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M223.5,152.6 Q224.2,152 224.8,151.3 Q225.4,152 226,152.6 Q225.4,153.1 224.8,153.8 Q224.2,153.1 223.5,152.6 Z" fill="#dfe8ff" opacity="0.4"/><path d="M23.9,166.8 Q24.5,166.2 25,165.7 Q25.5,166.2 26.1,166.8 Q25.5,167.3 25,167.8 Q24.5,167.3 23.9,166.8 Z" fill="#d8e4ff" opacity="0.3"/><path d="M437,164.4 Q437.1,164 437.6,163.8 Q438,164 438.2,164.4 Q438,164.9 437.6,165 Q437.1,164.9 437,164.4 Z" fill="#d8e4ff" opacity="0.6"/><path d="M346.7,159.8 Q347,159.3 347.4,159.1 Q347.9,159.3 348.1,159.8 Q347.9,160.2 347.4,160.5 Q347,160.2 346.7,159.8 Z" fill="#ffd8c8" opacity="0.5"/><path d="M87.4,192.4 Q87.6,192.1 87.9,191.9 Q88.3,192.1 88.4,192.4 Q88.3,192.8 87.9,192.9 Q87.6,192.8 87.4,192.4 Z" fill="#f4f8ff" opacity="0.6"/><path d="M300.5,166.2 Q301.8,165.6 302.4,164.3 Q303,165.6 304.2,166.2 Q303,166.8 302.4,168 Q301.8,166.8 300.5,166.2 Z" fill="#f4f8ff" opacity="0.2"/><path d="M114.5,155.1 Q114.6,154.7 115,154.5 Q115.5,154.7 115.6,155.1 Q115.5,155.5 115,155.7 Q114.6,155.5 114.5,155.1 Z" fill="#d8e4ff" opacity="0.4"/><path d="M154.1,152 Q154.3,151.6 154.7,151.4 Q155.2,151.6 155.4,152 Q155.2,152.5 154.7,152.7 Q154.3,152.5 154.1,152 Z" fill="#f4f8ff" opacity="0.2"><animate attributeName="opacity" values="0.1;0.4;0.1" dur="4.0s" repeatCount="indefinite" begin="1.0s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M30.7,153.8 Q33.7,153 34.4,150.1 Q35.2,153 38.1,153.8 Q35.2,154.5 34.4,157.4 Q33.7,154.5 30.7,153.8 Z" fill="#f4f8ff" opacity="0.5"/><path d="M28.2,153.8 L34.4,153.1 L40.7,153.8 L34.4,154.4 Z" fill="#f4f8ff" opacity="0.1"/><path d="M34.4,147.5 L35.1,153.8 L34.4,160 L33.8,153.8 Z" fill="#f4f8ff" opacity="0.1"/><path d="M389.7,210.5 Q389.9,210.2 390.3,210 Q390.7,210.2 390.8,210.5 Q390.7,210.9 390.3,211.1 Q389.9,210.9 389.7,210.5 Z" fill="#ffd8c8" opacity="0.7"/><path d="M396.5,190.7 Q396.7,190.3 397.1,190.1 Q397.6,190.3 397.8,190.7 Q397.6,191.1 397.1,191.3 Q396.7,191.1 396.5,190.7 Z" fill="#f4f8ff" opacity="0.3"/><path d="M347.6,198.1 Q347.7,197.7 348.1,197.5 Q348.5,197.7 348.7,198.1 Q348.5,198.5 348.1,198.6 Q347.7,198.5 347.6,198.1 Z" fill="#ffd8c8" opacity="0.3"/><path d="M75.2,180.9 Q75.4,180.5 75.7,180.4 Q76.1,180.5 76.3,180.9 Q76.1,181.3 75.7,181.4 Q75.4,181.3 75.2,180.9 Z" fill="#fff0d8" opacity="0.6"/><path d="M223.2,154.8 Q223.5,154.3 223.9,154 Q224.4,154.3 224.7,154.8 Q224.4,155.3 223.9,155.6 Q223.5,155.3 223.2,154.8 Z" fill="#d8e4ff" opacity="0.6"/><path d="M189,176.9 Q189.1,176.6 189.4,176.5 Q189.7,176.6 189.9,176.9 Q189.7,177.2 189.4,177.4 Q189.1,177.2 189,176.9 Z" fill="#f4f8ff" opacity="0.5"/><path d="M88.9,184.6 Q90,183.9 90.6,182.8 Q91.3,183.9 92.4,184.6 Q91.3,185.2 90.6,186.3 Q90,185.2 88.9,184.6 Z" fill="#f4f8ff" opacity="0.3"><animate attributeName="opacity" values="0.1;0.4;0.1" dur="4.3s" repeatCount="indefinite" begin="1.2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M11,191.5 Q11.1,191.2 11.4,191.1 Q11.7,191.2 11.8,191.5 Q11.7,191.8 11.4,191.9 Q11.1,191.8 11,191.5 Z" fill="#fff0d8" opacity="0.5"/><path d="M167.5,161.7 Q170.8,160.9 171.6,157.6 Q172.3,160.9 175.6,161.7 Q172.3,162.4 171.6,165.7 Q170.8,162.4 167.5,161.7 Z" fill="#f4f8ff" opacity="0.3"/><path d="M165,161.7 L171.6,161 L178.1,161.7 L171.6,162.3 Z" fill="#f4f8ff" opacity="0.1"/><path d="M171.6,155.1 L172.2,161.7 L171.6,168.2 L170.9,161.7 Z" fill="#f4f8ff" opacity="0.1"/><path d="M195.4,197.3 Q197,196.7 197.7,195 Q198.3,196.7 200,197.3 Q198.3,198 197.7,199.7 Q197,198 195.4,197.3 Z" fill="#ffd8c8" opacity="0.7"/><path d="M365,162.7 Q365.8,162.1 366.4,161.2 Q367,162.1 367.8,162.7 Q367,163.2 366.4,164.1 Q365.8,163.2 365,162.7 Z" fill="#fff0d8" opacity="0.3"/><path d="M117.1,205.5 Q117.7,205 118.2,204.4 Q118.7,205 119.4,205.5 Q118.7,206.1 118.2,206.7 Q117.7,206.1 117.1,205.5 Z" fill="#fff0d8" opacity="0.2"/><path d="M83.9,195.7 Q85.6,195.1 86.3,193.4 Q86.9,195.1 88.6,195.7 Q86.9,196.4 86.3,198.1 Q85.6,196.4 83.9,195.7 Z" fill="#dfe8ff" opacity="0.7"/><path d="M401.4,187.6 Q401.6,187.3 401.9,187.1 Q402.3,187.3 402.4,187.6 Q402.3,188 401.9,188.2 Q401.6,188 401.4,187.6 Z" fill="#f4f8ff" opacity="0.6"/><path d="M103,189.8 Q103.1,189.5 103.5,189.3 Q103.9,189.5 104,189.8 Q103.9,190.2 103.5,190.3 Q103.1,190.2 103,189.8 Z" fill="#ffd8c8" opacity="0.3"><animate attributeName="opacity" values="0.1;0.4;0.1" dur="5.8s" repeatCount="indefinite" begin="3.8s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M36.5,160.5 Q36.6,160.2 36.9,160.1 Q37.2,160.2 37.3,160.5 Q37.2,160.8 36.9,160.9 Q36.6,160.8 36.5,160.5 Z" fill="#d8e4ff" opacity="0.7"/><path d="M353.9,209.7 Q354.4,209.2 355,208.6 Q355.5,209.2 356,209.7 Q355.5,210.2 355,210.7 Q354.4,210.2 353.9,209.7 Z" fill="#f4f8ff" opacity="0.4"/><path d="M124,188.4 Q125.7,187.8 126.4,186 Q127.1,187.8 128.9,188.4 Q127.1,189.1 126.4,190.9 Q125.7,189.1 124,188.4 Z" fill="#ffd8c8" opacity="0.4"/><path d="M394.1,209.7 Q395,209.1 395.5,208.3 Q396.1,209.1 396.9,209.7 Q396.1,210.3 395.5,211.1 Q395,210.3 394.1,209.7 Z" fill="#d8e4ff" opacity="0.5"><animate attributeName="opacity" values="0.2;0.7;0.2" dur="3.6s" repeatCount="indefinite" begin="0.6s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M30.1,157.9 Q30.3,157.5 30.8,157.3 Q31.2,157.5 31.4,157.9 Q31.2,158.4 30.8,158.6 Q30.3,158.4 30.1,157.9 Z" fill="#f4f8ff" opacity="0.5"/><path d="M99.9,163 Q100,162.6 100.5,162.4 Q100.9,162.6 101,163 Q100.9,163.4 100.5,163.6 Q100,163.4 99.9,163 Z" fill="#fff0d8" opacity="0.3"/>
<!-- ====================
     THE THREE CONSTELLATIONS. Still eight, six and five stars in the S, K
     and Y the puzzle needs, and still with NO connecting lines: the player
     joins them. What changed is that each star is now a star, with a cross
     of light on it, rather than a flat gold button.
     ==================== -->
${obsC(o, 0, `<g filter="url(#constFilter)">
<g opacity="0.9"><path d="M122,55 Q128.9,53.9 130,47 Q131.1,53.9 138,55 Q131.1,56.1 130,63 Q128.9,56.1 122,55 Z" fill="#ffd700" opacity="0.3"><animate attributeName="opacity" values="0.16;0.42;0.16" dur="2.9s" repeatCount="indefinite" begin="0.00s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M130,53.1 Q131.2,53.8 131.9,55 Q131.2,56.2 130,56.9 Q128.8,56.2 128.1,55 Q128.8,53.8 130,53.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.00s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M110,52 Q116.9,50.9 118,44 Q119.1,50.9 126,52 Q119.1,53.1 118,60 Q116.9,53.1 110,52 Z" fill="#ffd700" opacity="0.3"><animate attributeName="opacity" values="0.16;0.42;0.16" dur="2.9s" repeatCount="indefinite" begin="0.15s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M118,50.1 Q119.2,50.8 119.9,52 Q119.2,53.2 118,53.9 Q116.8,53.2 116.1,52 Q116.8,50.8 118,50.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.15s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M100,57 Q106.9,55.9 108,49 Q109.1,55.9 116,57 Q109.1,58.1 108,65 Q106.9,58.1 100,57 Z" fill="#ffd700" opacity="0.3"><animate attributeName="opacity" values="0.16;0.42;0.16" dur="2.9s" repeatCount="indefinite" begin="0.30s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M108,55.1 Q109.2,55.8 109.9,57 Q109.2,58.2 108,58.9 Q106.8,58.2 106.1,57 Q106.8,55.8 108,55.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.30s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M104,70 Q110.9,68.9 112,62 Q113.1,68.9 120,70 Q113.1,71.1 112,78 Q110.9,71.1 104,70 Z" fill="#ffd700" opacity="0.3"><animate attributeName="opacity" values="0.16;0.42;0.16" dur="2.9s" repeatCount="indefinite" begin="0.45s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M112,68.1 Q113.2,68.8 113.9,70 Q113.2,71.2 112,71.9 Q110.8,71.2 110.1,70 Q110.8,68.8 112,68.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.45s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M114,78 Q120.9,76.9 122,70 Q123.1,76.9 130,78 Q123.1,79.1 122,86 Q120.9,79.1 114,78 Z" fill="#ffd700" opacity="0.3"><animate attributeName="opacity" values="0.16;0.42;0.16" dur="2.9s" repeatCount="indefinite" begin="0.60s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M122,76.1 Q123.2,76.8 123.9,78 Q123.2,79.2 122,79.9 Q120.8,79.2 120.1,78 Q120.8,76.8 122,76.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.60s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M124,85 Q130.9,83.9 132,77 Q133.1,83.9 140,85 Q133.1,86.1 132,93 Q130.9,86.1 124,85 Z" fill="#ffd700" opacity="0.3"><animate attributeName="opacity" values="0.16;0.42;0.16" dur="2.9s" repeatCount="indefinite" begin="0.75s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M132,83.1 Q133.2,83.8 133.9,85 Q133.2,86.2 132,86.9 Q130.8,86.2 130.1,85 Q130.8,83.8 132,83.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.75s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M117,95 Q123.9,93.9 125,87 Q126.1,93.9 133,95 Q126.1,96.1 125,103 Q123.9,96.1 117,95 Z" fill="#ffd700" opacity="0.3"><animate attributeName="opacity" values="0.16;0.42;0.16" dur="2.9s" repeatCount="indefinite" begin="0.90s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M125,93.1 Q126.2,93.8 126.9,95 Q126.2,96.2 125,96.9 Q123.8,96.2 123.1,95 Q123.8,93.8 125,93.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.90s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M104,98 Q110.9,96.9 112,90 Q113.1,96.9 120,98 Q113.1,99.1 112,106 Q110.9,99.1 104,98 Z" fill="#ffd700" opacity="0.3"><animate attributeName="opacity" values="0.16;0.42;0.16" dur="2.9s" repeatCount="indefinite" begin="1.05s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M112,96.1 Q113.2,96.8 113.9,98 Q113.2,99.2 112,99.9 Q110.8,99.2 110.1,98 Q110.8,96.8 112,96.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="1.05s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g>
<circle cx="120" cy="75" r="24" fill="url(#constGlow)"><animate attributeName="opacity" values="0.4;0.72;0.4" dur="4.4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
</g>`)}
${obsC(o, 1, `<g filter="url(#constFilter)">
<g opacity="0.9"><path d="M232,55 Q238.9,53.9 240,47 Q241.1,53.9 248,55 Q241.1,56.1 240,63 Q238.9,56.1 232,55 Z" fill="#ffd700" opacity="0.3"><animate attributeName="opacity" values="0.16;0.42;0.16" dur="2.9s" repeatCount="indefinite" begin="0.10s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M240,53.1 Q241.2,53.8 241.9,55 Q241.2,56.2 240,56.9 Q238.8,56.2 238.1,55 Q238.8,53.8 240,53.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.10s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M232,70 Q238.9,68.9 240,62 Q241.1,68.9 248,70 Q241.1,71.1 240,78 Q238.9,71.1 232,70 Z" fill="#ffd700" opacity="0.3"><animate attributeName="opacity" values="0.16;0.42;0.16" dur="2.9s" repeatCount="indefinite" begin="0.25s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M240,68.1 Q241.2,68.8 241.9,70 Q241.2,71.2 240,71.9 Q238.8,71.2 238.1,70 Q238.8,68.8 240,68.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.25s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M232,85 Q238.9,83.9 240,77 Q241.1,83.9 248,85 Q241.1,86.1 240,93 Q238.9,86.1 232,85 Z" fill="#ffd700" opacity="0.3"><animate attributeName="opacity" values="0.16;0.42;0.16" dur="2.9s" repeatCount="indefinite" begin="0.40s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M240,83.1 Q241.2,83.8 241.9,85 Q241.2,86.2 240,86.9 Q238.8,86.2 238.1,85 Q238.8,83.8 240,83.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.40s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M232,100 Q238.9,98.9 240,92 Q241.1,98.9 248,100 Q241.1,101.1 240,108 Q238.9,101.1 232,100 Z" fill="#ffd700" opacity="0.3"><animate attributeName="opacity" values="0.16;0.42;0.16" dur="2.9s" repeatCount="indefinite" begin="0.55s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M240,98.1 Q241.2,98.8 241.9,100 Q241.2,101.2 240,101.9 Q238.8,101.2 238.1,100 Q238.8,98.8 240,98.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.55s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M247,60 Q253.9,58.9 255,52 Q256.1,58.9 263,60 Q256.1,61.1 255,68 Q253.9,61.1 247,60 Z" fill="#ffd700" opacity="0.3"><animate attributeName="opacity" values="0.16;0.42;0.16" dur="2.9s" repeatCount="indefinite" begin="0.70s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M255,58.1 Q256.2,58.8 256.9,60 Q256.2,61.2 255,61.9 Q253.8,61.2 253.1,60 Q253.8,58.8 255,58.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.70s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M247,95 Q253.9,93.9 255,87 Q256.1,93.9 263,95 Q256.1,96.1 255,103 Q253.9,96.1 247,95 Z" fill="#ffd700" opacity="0.3"><animate attributeName="opacity" values="0.16;0.42;0.16" dur="2.9s" repeatCount="indefinite" begin="0.85s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M255,93.1 Q256.2,93.8 256.9,95 Q256.2,96.2 255,96.9 Q253.8,96.2 253.1,95 Q253.8,93.8 255,93.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.85s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g>
<circle cx="245" cy="78" r="24" fill="url(#constGlow)"><animate attributeName="opacity" values="0.4;0.72;0.4" dur="5.1s" repeatCount="indefinite" begin="1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
</g>`)}
${obsC(o, 2, `<g filter="url(#constFilter)">
<g opacity="0.9"><path d="M362,55 Q368.9,53.9 370,47 Q371.1,53.9 378,55 Q371.1,56.1 370,63 Q368.9,56.1 362,55 Z" fill="#ffd700" opacity="0.3"><animate attributeName="opacity" values="0.16;0.42;0.16" dur="2.9s" repeatCount="indefinite" begin="0.20s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M370,53.1 Q371.2,53.8 371.9,55 Q371.2,56.2 370,56.9 Q368.8,56.2 368.1,55 Q368.8,53.8 370,53.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.20s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M382,55 Q388.9,53.9 390,47 Q391.1,53.9 398,55 Q391.1,56.1 390,63 Q388.9,56.1 382,55 Z" fill="#ffd700" opacity="0.3"><animate attributeName="opacity" values="0.16;0.42;0.16" dur="2.9s" repeatCount="indefinite" begin="0.35s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M390,53.1 Q391.2,53.8 391.9,55 Q391.2,56.2 390,56.9 Q388.8,56.2 388.1,55 Q388.8,53.8 390,53.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.35s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M372,70 Q378.9,68.9 380,62 Q381.1,68.9 388,70 Q381.1,71.1 380,78 Q378.9,71.1 372,70 Z" fill="#ffd700" opacity="0.3"><animate attributeName="opacity" values="0.16;0.42;0.16" dur="2.9s" repeatCount="indefinite" begin="0.50s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M380,68.1 Q381.2,68.8 381.9,70 Q381.2,71.2 380,71.9 Q378.8,71.2 378.1,70 Q378.8,68.8 380,68.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.50s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M372,85 Q378.9,83.9 380,77 Q381.1,83.9 388,85 Q381.1,86.1 380,93 Q378.9,86.1 372,85 Z" fill="#ffd700" opacity="0.3"><animate attributeName="opacity" values="0.16;0.42;0.16" dur="2.9s" repeatCount="indefinite" begin="0.65s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M380,83.1 Q381.2,83.8 381.9,85 Q381.2,86.2 380,86.9 Q378.8,86.2 378.1,85 Q378.8,83.8 380,83.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.65s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M372,100 Q378.9,98.9 380,92 Q381.1,98.9 388,100 Q381.1,101.1 380,108 Q378.9,101.1 372,100 Z" fill="#ffd700" opacity="0.3"><animate attributeName="opacity" values="0.16;0.42;0.16" dur="2.9s" repeatCount="indefinite" begin="0.80s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M380,98.1 Q381.2,98.8 381.9,100 Q381.2,101.2 380,101.9 Q378.8,101.2 378.1,100 Q378.8,98.8 380,98.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.80s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g>
<circle cx="380" cy="78" r="24" fill="url(#constGlow)"><animate attributeName="opacity" values="0.4;0.72;0.4" dur="4.7s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
</g>`)}
${o.closed ? OBS_CLOSED_DOME : ''}
<!-- ====================
     THE DOME, seen from inside. Two nested outline arcs is a rainbow. A dome
     reads as a dome because its RIBS converge on the crown and its latitude
     rings crowd together as they climb, and because the shutter is a real
     opening with two leaves standing either side of it.
     ==================== -->
<path d="M480.7,236 Q376.9,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0"/><path d="M470.6,236 Q371.4,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0"/><path d="M450.9,236 Q360.5,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0.1"/><path d="M422.4,236 Q344.8,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0.1"/><path d="M386.4,236 Q325,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0.1"/><path d="M344.4,236 Q301.9,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0.1"/><path d="M298.2,236 Q276.5,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0.1"/><path d="M250,236 Q250,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0.1"/><path d="M201.8,236 Q223.5,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0.1"/><path d="M155.6,236 Q198.1,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0.1"/><path d="M113.6,236 Q175,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0.1"/><path d="M77.6,236 Q155.2,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0.1"/><path d="M49.1,236 Q139.5,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0.1"/><path d="M29.4,236 Q128.6,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0"/><path d="M19.3,236 Q123.1,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0"/>
<path d="M28.7,171.8 Q250,136.4 471.3,171.8 Q250,207.2 28.7,171.8 Z" fill="none" stroke="#8a9ab0" stroke-width="0.7" opacity="0.05"/><path d="M56.2,118.3 Q250,87.3 443.8,118.3 Q250,149.3 56.2,118.3 Z" fill="none" stroke="#8a9ab0" stroke-width="0.7" opacity="0.05"/><path d="M94,77.6 Q250,52.7 406,77.6 Q250,102.6 94,77.6 Z" fill="none" stroke="#8a9ab0" stroke-width="0.7" opacity="0.05"/><path d="M139.8,47.7 Q250,30 360.2,47.7 Q250,65.3 139.8,47.7 Z" fill="none" stroke="#8a9ab0" stroke-width="0.7" opacity="0.05"/>
<!-- the crown ring the ribs land on -->
<path d="M232,26 Q250,20 268,26 Q250,32 232,26 Z" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0.1"/>
<!-- ====================
     THE SHUTTER. The draft had none, so the sky was simply everywhere and
     the dome was a decal over it. The slot is the reason a player is looking
     at sky at all: two leaves, DARKER than the sky, standing either side of
     an open band that runs over the crown, with the leaf edges catching what
     comes through it.
     ==================== -->
<path d="M0,236 Q0,58 90,18 L216,18 Q170,56 170,236 Z" fill="#070d1c" opacity="0.55"/>
<path d="M500,236 Q500,58 410,18 L284,18 Q330,56 330,236 Z" fill="#070d1c" opacity="0.55"/>
<path d="M216,18 Q170,56 170,236 L174,236 Q174,58 220,20 Z" fill="#8a9ab0" opacity="0.06"/>
<path d="M284,18 Q330,56 330,236 L326,236 Q326,58 280,20 Z" fill="#8a9ab0" opacity="0.045"/>
<!-- the rails the leaves run on, and the ribs stiffening them -->
<path d="M172,108 Q128,84 82,72" fill="none" stroke="#5a6a86" stroke-width="1" opacity="0.14"/>
<path d="M328,108 Q372,84 418,72" fill="none" stroke="#5a6a86" stroke-width="1" opacity="0.11"/>
<path d="M172,168 Q112,150 46,144" fill="none" stroke="#5a6a86" stroke-width="1" opacity="0.12"/>
<path d="M328,168 Q388,150 454,144" fill="none" stroke="#5a6a86" stroke-width="1" opacity="0.1"/>
<!-- the band of open sky between them, very slightly clearer than the rest -->
<path d="M216,18 Q170,56 170,236 L330,236 Q330,56 284,18 Z" fill="#2a3a6a" opacity="0.055"/>
${o.sky || ''}
<circle cx="250" cy="236" r="230" fill="url(#domeEdge)"/>
<!-- ====================
     THE FLOOR. A flat band across the frame is a horizon, not a floor. An
     observatory floor is a ROUND deck: its edge curves away from the camera,
     it is boarded in segments running to the pier at its centre, and the
     dome wall meets it at a kerb.
     ==================== -->
<path d="M0,222 Q250,206 500,222 L500,260 L0,260 Z" fill="url(#obs2Floor)"/>
<path d="M0,222 Q250,206 500,222 L500,225 Q250,209 0,225 Z" fill="#8a9ab0" opacity="0.13"/>
<!-- the boards, converging on the pier -->
<path d="M40,260 Q140,236 208,220" fill="none" stroke="#050a18" stroke-width="1" opacity="0.4"/>
<path d="M120,260 Q180,238 226,218" fill="none" stroke="#050a18" stroke-width="1" opacity="0.4"/>
<path d="M204,260 L240,217" fill="none" stroke="#050a18" stroke-width="1" opacity="0.4"/>
<path d="M296,260 L260,217" fill="none" stroke="#050a18" stroke-width="1" opacity="0.4"/>
<path d="M380,260 Q320,238 274,218" fill="none" stroke="#050a18" stroke-width="1" opacity="0.4"/>
<path d="M460,260 Q360,236 292,220" fill="none" stroke="#050a18" stroke-width="1" opacity="0.4"/>
<!-- the kerb where the dome wall lands on the deck -->
<path d="M0,226 Q250,210 500,226 L500,231 Q250,215 0,231 Z" fill="#050a18" opacity="0.45"/>
${o.floor || ''}
<!-- ====================
     THE TELESCOPE. It was a stick, a puck and a line: a lamp post. A
     telescope reads as an instrument because it is MOUNTED. A pier bolted to
     the deck, a fork the tube swings in, a counterweight balancing it about
     that axis, tube rings clamping the barrel, a finder scope alongside and
     an eyepiece at the bottom end. The tube is drawn before the fork arms so
     the near arm closes over it, which is what makes it read as held.
     ==================== -->
<!-- contact shadow, so the pier stands on the deck -->
<path d="M212,225 Q244,219 276,225 Q278,231 244,234 Q210,231 212,225 Z" fill="#050a18" opacity="0.5"/>
<!-- pier base: two steps, widest at the deck -->
<path d="M218,219 L270,219 L276,226 L212,226 Z" fill="#2a3348"/>
<path d="M218,219 L270,219 L269,221 L219,221 Z" fill="#6a7a9a" opacity="0.35"/>
<path d="M226,211 L262,211 L266,219 L222,219 Z" fill="#2b3448"/>
<path d="M226,211 L262,211 L261,213 L227,213 Z" fill="#6a7a9a" opacity="0.3"/>
<!-- THE PIER: a tall tapered column. The draft's mount was a stub the same
     height as its own head, which is a lamp post; a real pier stands the
     instrument at eye height, so it is most of the way to the observer's
     shoulder. -->
<path d="M235,146 L253,146 L262,211 L226,211 Z" fill="url(#obs2Pier)"/>
<path d="M237,146 L242,146 L235,211 L228,211 Z" fill="#8a9ab0" opacity="0.15"/>
<path d="M249,146 L253,146 L262,211 L257,211 Z" fill="#0e1730" opacity="0.35"/>
<!-- the flange bolting the head to the column -->
<path d="M230,141 L258,141 L260,146 L228,146 Z" fill="#343e55"/>
<path d="M230,141 L258,141 L258,142.8 L230,142.8 Z" fill="#8a9ab0" opacity="0.3"/>
<circle cx="235" cy="143.6" r="1" fill="#8a9ab0" opacity="0.45"/>
<circle cx="253" cy="143.6" r="1" fill="#8a9ab0" opacity="0.45"/>
<!-- the equatorial head, tilted to the pole, which is what an equatorial
     mount IS and the one detail that says this is an observatory instrument
     rather than a spotting scope -->
<g transform="rotate(-18 244 132)">
  <path d="M232,120 L256,120 Q259,120 259,124 L259,140 Q259,144 256,144 L232,144 Q229,144 229,140 L229,124 Q229,120 232,120 Z" fill="#343e55"/>
  <path d="M232,121 L256,121 L256,125 L232,125 Z" fill="#8a9ab0" opacity="0.25"/>
  <!-- the setting circle on the polar axis -->
  <path d="M229,132 Q225,126 229,120 L229,144 Q225,138 229,132 Z" fill="#2e3850"/>
  <circle cx="230" cy="132" r="5.5" fill="none" stroke="#8a9ab0" stroke-width="0.7" opacity="0.35"/>
  <path d="M226,130 L228,130 M226,133 L228,133" stroke="#8a9ab0" stroke-width="0.5" opacity="0.3"/>
</g>
<!-- the far fork arm, behind the tube -->
<path d="M252,126 Q260,110 256,92 L250,92 Q254,110 246,126 Z" fill="#2e3850"/>
<!-- THE TUBE. Laid down before the near fork arm and before the eyepiece
     fittings, so the arm closes over it and the barrel reads as CLAMPED
     rather than as leaning against the mount. Its length is 7.5 times its
     diameter: a barrel drawn as wide as it is long is a camera body. -->
<g transform="rotate(-34 244 110)">
  <path d="M188,102 Q188,97 194,97 L292,97 Q298,97 298,102 L298,118 Q298,123 292,123 L194,123 Q188,123 188,118 Z" fill="#3e4a62"/>
  <path d="M190,101 Q190,99 194,99 L292,99 Q296,99 296,101 L296,106 L190,106 Z" fill="#8a9ab0" opacity="0.3"/>
  <path d="M190,116 L296,116 L296,119 Q296,121 292,121 L194,121 Q190,121 190,119 Z" fill="#2a3348" opacity="0.55"/>
  <!-- the dew shield, a collar proud of the barrel at the sky end -->
  <path d="M292,94 L302,94 Q306,94 306,99 L306,121 Q306,126 302,126 L292,126 Z" fill="#3c4760"/>
  <path d="M293,95.5 L302,95.5 L302,102 L293,102 Z" fill="#8a9ab0" opacity="0.28"/>
  <path d="M292,94 L302,94 L302,96 L292,96 Z" fill="#8a9ab0" opacity="0.35"/>
  <!-- the objective, set back inside the shield -->
  <path d="M301,99 Q304,110 301,121 Q299,110 301,99 Z" fill="#0e1730"/>
  <path d="M301.4,101 Q303,105 302.4,109" fill="none" stroke="#8a9ab0" stroke-width="0.7" opacity="0.3"/>
  <!-- tube rings, which is what clamps a barrel into a cradle -->
  <path d="M222,95 L228,95 L228,125 L222,125 Z" fill="#2a3348"/>
  <path d="M222,95 L228,95 L228,97.4 L222,97.4 Z" fill="#8a9ab0" opacity="0.35"/>
  <path d="M224,124 L226,124 L226,128 L224,128 Z" fill="#2a3348"/>
  <path d="M262,95 L268,95 L268,125 L262,125 Z" fill="#2a3348"/>
  <path d="M262,95 L268,95 L268,97.4 L262,97.4 Z" fill="#8a9ab0" opacity="0.35"/>
  <path d="M264,124 L266,124 L266,128 L264,128 Z" fill="#2a3348"/>
  <!-- the finder scope, riding on the rings, its own little tube -->
  <path d="M232,86 L276,86 Q280,86 280,89 L280,93 L232,93 Q228,93 228,89.5 Q228,86 232,86 Z" fill="#3c4760"/>
  <path d="M232,87 L279,87" stroke="#8a9ab0" stroke-width="0.8" opacity="0.35"/>
  <path d="M276,85 L282,85 L282,94 L276,94 Z" fill="#343e55"/>
  <path d="M226,88 Q222,89.5 226,91 Q228,89.5 226,88 Z" fill="#0e1730"/>
  <path d="M236,93 L240,93 L240,96 L236,96 Z" fill="#2a3348"/>
  <path d="M266,93 L270,93 L270,96 L266,96 Z" fill="#2a3348"/>
  <!-- the focuser drawtube and the eyepiece, where an eye would go -->
  <path d="M182,104 L188,104 L188,116 L182,116 Z" fill="#2b3448"/>
  <path d="M182,104 L188,104 L188,106 L182,106 Z" fill="#8a9ab0" opacity="0.3"/>
  <path d="M172,106 Q169,106 169,108.5 L169,111.5 Q169,114 172,114 L182,114 L182,106 Z" fill="#2e3850"/>
  <path d="M170,107.4 L182,107.4" stroke="#8a9ab0" stroke-width="0.6" opacity="0.3"/>
  <path d="M169,108 Q166,110 169,112 Q171,110 169,108 Z" fill="#0e1730"/>
  <!-- the focus knob, on the side of the drawtube -->
  <circle cx="185" cy="118.5" r="2.2" fill="#343e55"/>
  <circle cx="185" cy="118.5" r="0.9" fill="#8a9ab0" opacity="0.4"/>
</g>
<!-- the near fork arm, closing over the tube -->
<path d="M236,126 Q228,110 232,92 L238,92 Q234,110 242,126 Z" fill="#3b4560"/>
<path d="M236,126 Q228,110 232,92 L234,92 Q230,110 238,126 Z" fill="#8a9ab0" opacity="0.2"/>
<!-- the declination axis the tube swings about -->
<circle cx="240" cy="110" r="3.2" fill="#343e55"/>
<circle cx="240" cy="110" r="1.3" fill="#8a9ab0" opacity="0.4"/>
<!-- the counterweight shaft and its weight, balancing the tube about that
     axis. A telescope without one topples, so its presence is what says the
     instrument is real. -->
<path d="M250,116 L272,133" stroke="#3f4a63" stroke-width="2"/>
<path d="M251,116 L271,131" stroke="#8a9ab0" stroke-width="0.6" opacity="0.25"/>
<path d="M270,128 Q277,128 278,134 Q277,140 270,140 Q264,140 263,134 Q264,128 270,128 Z" fill="#2e3850"/>
<path d="M269,129.5 Q274,129.5 275,133" fill="none" stroke="#8a9ab0" stroke-width="0.9" opacity="0.3"/>
<path d="M274,138 L277,141" stroke="#4a5772" stroke-width="1.4"/>
<!-- the slow-motion cable hanging from the head. Anything that hangs, hangs
     PLUMB, whatever the mount it hangs off is tilted to. -->
<path d="M258,146 Q259,158 258,172" fill="none" stroke="#3f4a63" stroke-width="1" opacity="0.75"/>
<path d="M256.6,172 Q258,170 259.4,172 L259.4,179 Q258,181 256.6,179 Z" fill="#3c4760" opacity="0.8"/>
<!-- ====================
     THE STAR WATCHER, from the shared cast rather than hand built: the draft
     drew its own head, its own cloak and its own eyes, which is exactly the
     opt out of consistency the cast exists to prevent. Canon, in a brimmed
     hat, standing at the eyepiece. obsWatcher picks the beat's pose.
     ==================== -->
${o.instr || ''}
<!-- her notebook, on a stand beside her, because a watcher is RECORDING -->
<path d="M352,224 Q362,220 372,224 Q373,228 362,230 Q351,228 352,224 Z" fill="#050a18" opacity="0.45"/>
<path d="M360,196 L364,196 L363,224 L361,224 Z" fill="#2a3348"/>
<path d="M354,224 L370,224 L371,226 L353,226 Z" fill="#2a3348"/>
<path d="M350,190 Q362,186 374,190 L374,197 Q362,193 350,197 Z" fill="#343e55"/>
<path d="M352,191 Q362,188 372,191 L372,193 Q362,190 352,193 Z" fill="#c8a878" opacity="0.4"/>
<path d="M355,192.4 L369,192.4" stroke="#0e1730" stroke-width="0.5" opacity="0.4"/>
<path d="M355,194.2 L365,194.2" stroke="#0e1730" stroke-width="0.5" opacity="0.3"/>
${obsWatcher(o)}
<!-- ====================
     Dust in the beam from the slot, drifting up, each fading out at the top
     of its run so the loop has no seam.
     ==================== -->
<circle cx="228" cy="200" r="0.7" fill="#c8d4e8" opacity="0.16"><animate attributeName="cy" values="200;172;146" dur="15s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 1 1;0 0 0.58 1"/><animate attributeName="opacity" values="0;0.2;0" dur="15s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="272" cy="208" r="0.8" fill="#c8d4e8" opacity="0.13"><animate attributeName="cy" values="208;180;154" dur="17.5s" repeatCount="indefinite" begin="4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 1 1;0 0 0.58 1"/><animate attributeName="opacity" values="0;0.17;0" dur="17.5s" repeatCount="indefinite" begin="4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="250" cy="212" r="0.6" fill="#c8d4e8" opacity="0.14"><animate attributeName="cy" values="212;186;160" dur="13.5s" repeatCount="indefinite" begin="7.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 1 1;0 0 0.58 1"/><animate attributeName="opacity" values="0;0.18;0" dur="13.5s" repeatCount="indefinite" begin="7.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
</svg>`;
  return obsSuffix(svg, o.sfx);
}

// Step 1: she sits cross-legged on the floor, eyes closed, under a CLOSED dome.
// The shutter leaves are shut and the glass is not glass yet: an opaque shell,
// ribbed, with the slot a closed seam over the crown.
var OBS_CLOSED_DOME = '<path d="M0,0 H500 V236 H0 Z" fill="#0c1222"/>' +
  '<path d="M0,236 Q0,40 250,20 Q500,40 500,236 Z" fill="#111a2e"/>' +
  '<path d="M40,236 Q46,70 250,22 M120,236 Q124,64 250,22 M380,236 Q376,64 250,22 M460,236 Q454,70 250,22" fill="none" stroke="#1c2740" stroke-width="2"/>' +
  '<path d="M14,170 Q250,120 486,170 M44,106 Q250,64 456,106 M110,58 Q250,30 390,58" fill="none" stroke="#1a243c" stroke-width="1.6"/>' +
  // the two shutter leaves, shut, meeting in a seam over the crown
  '<path d="M170,236 Q170,56 216,18 L250,18 L250,236 Z" fill="#141e34"/>' +
  '<path d="M330,236 Q330,56 284,18 L250,18 L250,236 Z" fill="#101829"/>' +
  '<path d="M250,18 V236" stroke="#060a14" stroke-width="1.6"/>' +
  '<path d="M174,236 Q174,58 218,20" fill="none" stroke="#2a3654" stroke-width="1.2"/>' +
  '<path d="M246,30 V236" stroke="#24304c" stroke-width="0.8" opacity="0.7"/>' +
  // a faint sheen where the shell catches the room, upper left
  '<path d="M60,180 Q70,80 200,36 Q110,90 86,190 Z" fill="#8a9ab0" opacity="0.04"/>';

// Step 6 (after NOVA): one bright flare that blooms and fades, low on the
// glass, clear of the constellations; she has picked up her chalk.
var OBS_NOVA = '<defs><radialGradient id="obsNovaGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff6d8" stop-opacity="0.9"/><stop offset="35%" stop-color="#ffe9a8" stop-opacity="0.45"/><stop offset="100%" stop-color="#ffd27a" stop-opacity="0"/></radialGradient></defs>' +
  // Even at rest it is the brightest, warmest point on the glass, and the
  // loop starts just past the peak (begin -0.7s) with a long plateau, so the
  // still frame and the thumbnail both show a light that has just flared.
  '<g transform="translate(426 122)"><circle r="9" fill="url(#obsNovaGlow)" opacity="0.55"/><g opacity="0.92">' +
  '<animate attributeName="opacity" values="0.52;1;0.82;0.52" keyTimes="0;0.07;0.35;1" dur="6.5s" begin="-0.7s" repeatCount="indefinite" calcMode="spline" keySplines="0.2 0 0.4 1;0.42 0 0.58 1;0.42 0 0.58 1"/>' +
  '<circle r="22" fill="url(#obsNovaGlow)"><animate attributeName="r" values="11;26;20;11" keyTimes="0;0.07;0.35;1" dur="6.5s" begin="-0.7s" repeatCount="indefinite" calcMode="spline" keySplines="0.2 0 0.4 1;0.42 0 0.58 1;0.42 0 0.58 1"/></circle>' +
  '<path d="M-16,0 Q-2,-1.2 0,-16 Q2,-1.2 16,0 Q2,1.2 0,16 Q-2,1.2 -16,0 Z" fill="#ffe9a8"/>' +
  '<path d="M-8,0 Q-1,-0.8 0,-8 Q1,-0.8 8,0 Q1,0.8 0,8 Q-1,0.8 -8,0 Z" fill="#fff6d8"/>' +
  '</g><circle r="2.6" fill="#fff6d8"/></g>';

// Step 7 (COMET puzzle): her chalk marks on the dark floor. Abstract strokes
// only: the clue itself is in the story text, never in the art.
var OBS_CHALK_FLOOR = '<ellipse cx="172" cy="245" rx="58" ry="8" fill="#c8d4e8" opacity="0.05"/>' +
  '<g fill="none" stroke="#dfe4ec" stroke-linecap="round" stroke-linejoin="round" opacity="0.6">' +
  '<path d="M118,248 q14,-5 30,-2 q12,2 22,-1" stroke-width="1.5"/>' +
  '<path d="M176,244 q12,-3 24,-1" stroke-width="1.3"/>' +
  '<path d="M132,242 q8,-1.5 16,-0.5" stroke-width="1.1" opacity="0.7"/>' +
  '<path d="M184,250 q14,-4 30,-2" stroke-width="1.4"/>' +
  '<path d="M150,252.5 q12,-2 24,-0.5" stroke-width="1.1" opacity="0.7"/>' +
  '<path d="M126,254 q34,-4 70,-1" stroke-width="0.9" opacity="0.45"/>' +
  '</g>' +
  '<g fill="#e4e8ef" opacity="0.35"><circle cx="214" cy="251" r="0.7"/><circle cx="166" cy="251" r="0.6"/><circle cx="141" cy="243" r="0.5"/></g>';

// Step 8 (after COMET): a comet streaks across the dome glass; the chalk is
// set down by her marks and she looks up to follow it.
var OBS_COMET = '<defs><linearGradient id="obsCometTail" x1="1" y1="0" x2="0" y2="0"><stop offset="0%" stop-color="#f4f8ff" stop-opacity="0.85"/><stop offset="100%" stop-color="#9fb6e8" stop-opacity="0"/></linearGradient></defs>' +
  '<path d="M40,132 Q220,-6 468,70" fill="none" stroke="#9fb6e8" stroke-width="0.8" opacity="0.06"/>' +
  '<g opacity="0">' +
  '<animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.1;0.55;0.72;1" dur="7s" begin="-2.4s" repeatCount="indefinite" calcMode="spline" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/>' +
  '<g><animateMotion path="M40,132 Q220,-6 468,70" rotate="auto" dur="7s" begin="-2.4s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;0.72;1" calcMode="spline" keySplines="0.3 0 0.7 1;0 0 1 1"/>' +
  '<path d="M0,-2.4 L-74,-0.4 L-74,0.4 L0,2.4 Z" fill="url(#obsCometTail)"/>' +
  '<circle r="6" fill="#dfe8ff" opacity="0.25"/><circle r="2.4" fill="#f4f8ff"/>' +
  '</g></g>';
// Step 5 (NOVA puzzle): she adjusts the lens and an inscription appears etched
// into the brass eyepiece. The barrel turns brass and catches the light; the
// engraving is abstract hatching only, the clue lives in the story text.
var OBS_EYEPIECE = '<g transform="rotate(-34 244 110)">' +
  '<circle cx="175" cy="110" r="9" fill="#ffd27a" opacity="0.1"><animate attributeName="opacity" values="0.06;0.16;0.06" dur="3.6s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>' +
  '<path d="M172,106 Q169,106 169,108.5 L169,111.5 Q169,114 172,114 L182,114 L182,106 Z" fill="#a8823f"/>' +
  '<path d="M172,106 Q169.6,106 169.4,108 L182,108 L182,106 Z" fill="#e2c27e"/>' +
  '<path d="M170,112.4 L182,112.4 L182,114 L172,114 Q170.4,114 170,112.4 Z" fill="#6e5226"/>' +
  // the focus collar behind it, brass too and knurled: the ring her hand turns
  '<path d="M182,103.6 L188,103.6 L188,116.4 L182,116.4 Z" fill="#9a7638"/>' +
  '<path d="M182,103.6 L188,103.6 L188,105.8 L182,105.8 Z" fill="#d8b46e"/>' +
  '<path d="M183.5,106 v10 M185,106 v10 M186.5,106 v10" stroke="#6e5226" stroke-width="0.5" opacity="0.7"/>' +
  '<path d="M173,109.2 v2.2 M174.6,109 v2.6 M176.2,109.3 v2 M177.8,109 v2.6 M179.4,109.2 v2.2" stroke="#5a4020" stroke-width="0.5" stroke-linecap="round" opacity="0.85"/>' +
  '<g transform="translate(172.6 107)"><path d="M-3.4,0 Q-0.4,-0.3 0,-3.4 Q0.4,-0.3 3.4,0 Q0.4,0.3 0,3.4 Q-0.4,0.3 -3.4,0 Z" fill="#fff2c4" opacity="0.8"><animate attributeName="opacity" values="0.35;0.95;0.35" dur="2.7s" repeatCount="indefinite" begin="0.4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g>' +
  '</g>';
var OBS_CHALK_DOWN ='<path d="M224,251.5 l8,-1.6 l0.5,1.9 l-8,1.6 Z" fill="#e4e8ef"/><path d="M224,253.4 l8,-1.6" stroke="#b9c1cf" stroke-width="0.6"/>';

STORY_SCENES['observatory_1'] = obsInterior({ closed: true, watcher: 'seated', sfx: '-o1' });
STORY_SCENES['observatory_2'] = obsInterior({ lit: 0 });

// Scene 3 (puzzle, STAR): two constellations ignite
STORY_SCENES['observatory_3'] = obsInterior({ lit: 2, sfx: '-o3' });

// Scene 4: Observatory flooded with projected starlight, golden projections
STORY_SCENES['observatory_4'] = `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="obsInteriorBg4" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#080e26"/><stop offset="50%" stop-color="#101a3e"/><stop offset="100%" stop-color="#1a2452"/>
  </linearGradient>
  <radialGradient id="domeEdge4" cx="50%" cy="100%" r="60%">
    <stop offset="74%" stop-color="#101a3e" stop-opacity="0"/><stop offset="100%" stop-color="#ffd070" stop-opacity="0.11"/>
  </radialGradient>
  <radialGradient id="constGlow4" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#ffd700" stop-opacity="0.35"/><stop offset="100%" stop-color="#ffd700" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="obs4Pier4" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#1e2536"/><stop offset="38%" stop-color="#3e485e"/><stop offset="100%" stop-color="#181e2d"/>
  </linearGradient>
  <linearGradient id="obs4Floor4" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#1c2650"/><stop offset="100%" stop-color="#101838"/>
  </linearGradient>
  <filter id="starSoft4"><feGaussianBlur stdDeviation="1.5" result="blur"/><feComposite in="SourceGraphic" in2="blur" operator="over"/></filter>
  <filter id="constFilter4"><feGaussianBlur stdDeviation="0.8" result="blur"/><feComposite in="SourceGraphic" in2="blur" operator="over"/></filter>
  <radialGradient id="nebulaA4" cx="30%" cy="25%" r="25%">
    <stop offset="0%" stop-color="#8040c0" stop-opacity="0.12"/><stop offset="100%" stop-color="#8040c0" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="nebulaB4" cx="75%" cy="35%" r="20%">
    <stop offset="0%" stop-color="#4060d0" stop-opacity="0.1"/><stop offset="100%" stop-color="#4060d0" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="floodCenter" cx="50%" cy="34%" r="54%">
    <stop offset="0%" stop-color="#ffd070" stop-opacity="0.16"/><stop offset="42%" stop-color="#e09858" stop-opacity="0.06"/><stop offset="100%" stop-color="#a06090" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="projGlow" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#ffd700" stop-opacity="0.5"/><stop offset="100%" stop-color="#ffd700" stop-opacity="0"/>
  </radialGradient>
  <filter id="projFilter"><feGaussianBlur stdDeviation="3" result="blur"/><feComposite in="SourceGraphic" in2="blur" operator="over"/></filter>
  <filter id="goldSoft"><feGaussianBlur stdDeviation="1.5" result="blur"/><feComposite in="SourceGraphic" in2="blur" operator="over"/></filter>
</defs>
<rect width="500" height="260" fill="url(#obsInteriorBg4)"/>
<!-- ====================
     THE FLOOD. The scene before this one is this same room, dark. This is it
     with the projection running, so everything that scene draws is here too
     and lit differently: the flood IS the difference between them.

     It runs amber into rose rather than lemon. Flat lemon gold over a blue
     ground makes olive, and olive is what greyed the first pass out.
     ==================== -->
<circle cx="250" cy="90" r="182" fill="url(#floodCenter)"/>
<!-- Nebula washes -->
<circle cx="150" cy="65" r="80" fill="url(#nebulaA4)"/>
<circle cx="375" cy="90" r="70" fill="url(#nebulaB4)"/>
<!-- ====================
     THE MILKY WAY, a band of unresolved light running across the opening.
     It is what makes the gap in the shutter read as a view of the real sky
     rather than as a dark panel with dots on it.
     ==================== -->
<path d="M0,44 Q120,84 250,66 Q380,48 500,90 L500,126 Q380,86 250,104 Q120,122 0,82 Z" fill="#3a4a80" opacity="0.055"/>
<path d="M0,58 Q120,92 250,76 Q380,60 500,98 L500,114 Q380,78 250,94 Q120,110 0,76 Z" fill="#6a7ab0" opacity="0.04"/>
<!-- ====================
     THE STARFIELD. The draft laid 23 identical white circles in a grid of
     rows. A sky is not uniform: stars vary in SIZE, in COLOUR temperature
     from cold blue to warm amber, and the brightest few throw a diffraction
     cross. They also clear the three constellations, so the puzzle shapes
     stay legible against them.
     ==================== -->
<path d="M252.9,32.7 Q253.2,32.2 253.7,31.8 Q254.2,32.2 254.6,32.7 Q254.2,33.1 253.7,33.5 Q253.2,33.1 252.9,32.7 Z" fill="#f4f8ff" opacity="0.5"/><path d="M444.7,143.9 Q444.8,143.6 445.1,143.5 Q445.5,143.6 445.6,143.9 Q445.5,144.2 445.1,144.3 Q444.8,144.2 444.7,143.9 Z" fill="#f4f8ff" opacity="0.4"/><path d="M237,138.6 Q237.1,138.2 237.4,138.1 Q237.7,138.2 237.9,138.6 Q237.7,138.9 237.4,139 Q237.1,138.9 237,138.6 Z" fill="#f4f8ff" opacity="0.3"/><path d="M313.4,38.8 Q314.6,38.2 315.2,37.1 Q315.8,38.2 316.9,38.8 Q315.8,39.4 315.2,40.6 Q314.6,39.4 313.4,38.8 Z" fill="#f4f8ff" opacity="0.7"/><path d="M93.8,40.2 Q95,39.6 95.6,38.3 Q96.3,39.6 97.5,40.2 Q96.3,40.8 95.6,42.1 Q95,40.8 93.8,40.2 Z" fill="#ffd8c8" opacity="0.3"/><path d="M111.6,11.4 Q114.8,10.6 115.6,7.4 Q116.3,10.6 119.5,11.4 Q116.3,12.1 115.6,15.3 Q114.8,12.1 111.6,11.4 Z" fill="#fff0d8" opacity="0.7"/><path d="M109.1,11.4 L115.6,10.7 L122,11.4 L115.6,12 Z" fill="#fff0d8" opacity="0.2"/><path d="M115.6,4.9 L116.2,11.4 L115.6,17.8 L114.9,11.4 Z" fill="#fff0d8" opacity="0.2"/><path d="M293.7,40.7 Q293.8,40.4 294.1,40.2 Q294.4,40.4 294.5,40.7 Q294.4,41 294.1,41.1 Q293.8,41 293.7,40.7 Z" fill="#fff0d8" opacity="0.5"/><path d="M219.1,125.4 Q219.2,125 219.6,124.9 Q220,125 220.1,125.4 Q220,125.8 219.6,125.9 Q219.2,125.8 219.1,125.4 Z" fill="#fff0d8" opacity="0.2"/><path d="M432.9,68.3 Q433.1,68 433.4,67.8 Q433.8,68 434,68.3 Q433.8,68.7 433.4,68.9 Q433.1,68.7 432.9,68.3 Z" fill="#f4f8ff" opacity="0.4"/><path d="M137.2,140.4 Q137.4,140.1 137.7,140 Q138,140.1 138.2,140.4 Q138,140.7 137.7,140.9 Q137.4,140.7 137.2,140.4 Z" fill="#ffd8c8" opacity="0.3"/><path d="M285.9,142.9 Q287.2,142.3 287.9,140.9 Q288.5,142.3 289.9,142.9 Q288.5,143.6 287.9,144.9 Q287.2,143.6 285.9,142.9 Z" fill="#ffd8c8" opacity="0.2"/><path d="M430.4,105.9 Q430.5,105.6 430.8,105.5 Q431.1,105.6 431.3,105.9 Q431.1,106.2 430.8,106.3 Q430.5,106.2 430.4,105.9 Z" fill="#d8e4ff" opacity="0.6"><animate attributeName="opacity" values="0.2;0.9;0.2" dur="4.2s" repeatCount="indefinite" begin="1.0s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M223.1,28.2 Q223.2,27.9 223.6,27.8 Q223.9,27.9 224,28.2 Q223.9,28.5 223.6,28.6 Q223.2,28.5 223.1,28.2 Z" fill="#ffd8c8" opacity="0.6"/><path d="M365.8,33.6 Q365.9,33.2 366.4,33 Q366.8,33.2 367,33.6 Q366.8,34.1 366.4,34.2 Q365.9,34.1 365.8,33.6 Z" fill="#dfe8ff" opacity="0.4"><animate attributeName="opacity" values="0.1;0.5;0.1" dur="4.6s" repeatCount="indefinite" begin="0.4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M134.6,34.7 Q134.8,34.3 135.2,34.1 Q135.6,34.3 135.8,34.7 Q135.6,35.1 135.2,35.3 Q134.8,35.1 134.6,34.7 Z" fill="#dfe8ff" opacity="0.3"/><path d="M412.6,30.4 Q414.4,29.7 415.1,27.9 Q415.8,29.7 417.6,30.4 Q415.8,31 415.1,32.9 Q414.4,31 412.6,30.4 Z" fill="#fff0d8" opacity="0.3"><animate attributeName="opacity" values="0.1;0.4;0.1" dur="4.2s" repeatCount="indefinite" begin="0.8s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M256.5,114.1 Q256.8,113.6 257.3,113.2 Q257.8,113.6 258.2,114.1 Q257.8,114.6 257.3,114.9 Q256.8,114.6 256.5,114.1 Z" fill="#f4f8ff" opacity="0.4"/><path d="M70.4,64.6 Q71.2,64.1 71.8,63.3 Q72.3,64.1 73.1,64.6 Q72.3,65.2 71.8,66 Q71.2,65.2 70.4,64.6 Z" fill="#d8e4ff" opacity="0.3"><animate attributeName="opacity" values="0.1;0.5;0.1" dur="4.9s" repeatCount="indefinite" begin="3.9s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M442,63 Q443.4,62.4 444.1,61 Q444.7,62.4 446.1,63 Q444.7,63.7 444.1,65.1 Q443.4,63.7 442,63 Z" fill="#d8e4ff" opacity="0.4"/><path d="M481.7,40.7 Q481.9,40.3 482.2,40.2 Q482.6,40.3 482.7,40.7 Q482.6,41 482.2,41.1 Q481.9,41 481.7,40.7 Z" fill="#f4f8ff" opacity="0.3"><animate attributeName="opacity" values="0.1;0.5;0.1" dur="4.7s" repeatCount="indefinite" begin="2.1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M53.2,124.7 Q53.5,124.3 54,123.9 Q54.4,124.3 54.8,124.7 Q54.4,125.2 54,125.5 Q53.5,125.2 53.2,124.7 Z" fill="#ffd8c8" opacity="0.6"><animate attributeName="opacity" values="0.3;1;0.3" dur="4.3s" repeatCount="indefinite" begin="1.3s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M293.2,47 Q293.5,46.5 294,46.2 Q294.5,46.5 294.7,47 Q294.5,47.4 294,47.7 Q293.5,47.4 293.2,47 Z" fill="#f4f8ff" opacity="0.4"/><path d="M458.5,80.5 Q459,79.9 459.5,79.4 Q460.1,79.9 460.6,80.5 Q460.1,81 459.5,81.5 Q459,81 458.5,80.5 Z" fill="#f4f8ff" opacity="0.3"><animate attributeName="opacity" values="0.1;0.5;0.1" dur="5.3s" repeatCount="indefinite" begin="3.3s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M203.8,116.1 Q203.9,115.7 204.2,115.6 Q204.5,115.7 204.6,116.1 Q204.5,116.4 204.2,116.5 Q203.9,116.4 203.8,116.1 Z" fill="#fff0d8" opacity="0.5"/><path d="M429.4,22.6 Q431.8,21.9 432.5,19.6 Q433.2,21.9 435.5,22.6 Q433.2,23.3 432.5,25.7 Q431.8,23.3 429.4,22.6 Z" fill="#f4f8ff" opacity="0.6"/><path d="M32.2,116.5 Q33.5,115.8 34.2,114.6 Q34.8,115.8 36.1,116.5 Q34.8,117.1 34.2,118.4 Q33.5,117.1 32.2,116.5 Z" fill="#ffd8c8" opacity="0.4"/><path d="M435.9,9.8 Q436.2,9.3 436.6,9.1 Q437.1,9.3 437.3,9.8 Q437.1,10.2 436.6,10.5 Q436.2,10.2 435.9,9.8 Z" fill="#ffd8c8" opacity="0.6"/><path d="M63.8,45.8 Q63.9,45.5 64.3,45.3 Q64.7,45.5 64.8,45.8 Q64.7,46.2 64.3,46.3 Q63.9,46.2 63.8,45.8 Z" fill="#f4f8ff" opacity="0.4"/><path d="M119.6,38.7 Q121.8,38 122.5,35.8 Q123.2,38 125.4,38.7 Q123.2,39.4 122.5,41.6 Q121.8,39.4 119.6,38.7 Z" fill="#d8e4ff" opacity="0.6"/><path d="M376.8,34.5 Q377,34 377.4,33.9 Q377.9,34 378,34.5 Q377.9,34.9 377.4,35.1 Q377,34.9 376.8,34.5 Z" fill="#f4f8ff" opacity="0.5"/><path d="M322.9,59.7 Q323,59.3 323.5,59.1 Q323.9,59.3 324.1,59.7 Q323.9,60.1 323.5,60.3 Q323,60.1 322.9,59.7 Z" fill="#d8e4ff" opacity="0.2"><animate attributeName="opacity" values="0.1;0.3;0.1" dur="5.1s" repeatCount="indefinite" begin="3.6s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M40.9,20.3 Q41.2,19.9 41.7,19.5 Q42.2,19.9 42.6,20.3 Q42.2,20.8 41.7,21.2 Q41.2,20.8 40.9,20.3 Z" fill="#f4f8ff" opacity="0.5"/><path d="M210.6,86.8 Q210.8,86.4 211.2,86.2 Q211.6,86.4 211.7,86.8 Q211.6,87.2 211.2,87.3 Q210.8,87.2 210.6,86.8 Z" fill="#dfe8ff" opacity="0.7"/><path d="M91.4,131.5 Q91.6,131 92,130.8 Q92.5,131 92.7,131.5 Q92.5,131.9 92,132.1 Q91.6,131.9 91.4,131.5 Z" fill="#dfe8ff" opacity="0.3"/><path d="M420.1,52.9 Q420.2,52.6 420.5,52.5 Q420.9,52.6 421,52.9 Q420.9,53.2 420.5,53.3 Q420.2,53.2 420.1,52.9 Z" fill="#ffd8c8" opacity="0.2"><animate attributeName="opacity" values="0.1;0.4;0.1" dur="4.7s" repeatCount="indefinite" begin="1.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M58.2,77.7 Q60.4,77 61.1,74.9 Q61.8,77 63.9,77.7 Q61.8,78.4 61.1,80.6 Q60.4,78.4 58.2,77.7 Z" fill="#dfe8ff" opacity="0.4"/><path d="M323.8,50.1 Q324,49.6 324.4,49.5 Q324.9,49.6 325.1,50.1 Q324.9,50.5 324.4,50.7 Q324,50.5 323.8,50.1 Z" fill="#fff0d8" opacity="0.6"/><path d="M15.4,107.8 Q15.6,107.3 16,107.1 Q16.5,107.3 16.6,107.8 Q16.5,108.2 16,108.4 Q15.6,108.2 15.4,107.8 Z" fill="#dfe8ff" opacity="0.2"/><path d="M337.5,32 Q338.9,31.3 339.6,30 Q340.2,31.3 341.6,32 Q340.2,32.6 339.6,34 Q338.9,32.6 337.5,32 Z" fill="#dfe8ff" opacity="0.6"/><path d="M42.3,85.1 Q42.9,84.5 43.5,83.9 Q44,84.5 44.6,85.1 Q44,85.6 43.5,86.2 Q42.9,85.6 42.3,85.1 Z" fill="#ffd8c8" opacity="0.6"/><path d="M42,85.6 Q42.1,85.2 42.4,85.1 Q42.7,85.2 42.8,85.6 Q42.7,85.9 42.4,86 Q42.1,85.9 42,85.6 Z" fill="#ffd8c8" opacity="0.5"/><path d="M79.9,52.8 Q80,52.5 80.3,52.4 Q80.6,52.5 80.7,52.8 Q80.6,53.1 80.3,53.2 Q80,53.1 79.9,52.8 Z" fill="#d8e4ff" opacity="0.2"/><path d="M309.9,13 Q313.3,12.2 314,8.8 Q314.8,12.2 318.2,13 Q314.8,13.7 314,17.1 Q313.3,13.7 309.9,13 Z" fill="#f4f8ff" opacity="0.3"/><path d="M307.4,13 L314,12.3 L320.6,13 L314,13.6 Z" fill="#f4f8ff" opacity="0.1"/><path d="M314,6.4 L314.7,13 L314,19.6 L313.4,13 Z" fill="#f4f8ff" opacity="0.1"/><path d="M74.9,82 Q75.4,81.5 75.9,81 Q76.4,81.5 76.9,82 Q76.4,82.5 75.9,83 Q75.4,82.5 74.9,82 Z" fill="#ffd8c8" opacity="0.4"/><path d="M22.7,116 Q22.8,115.6 23.2,115.5 Q23.5,115.6 23.6,116 Q23.5,116.3 23.2,116.4 Q22.8,116.3 22.7,116 Z" fill="#ffd8c8" opacity="0.6"/><path d="M34.4,124.2 Q34.6,123.9 34.9,123.7 Q35.3,123.9 35.4,124.2 Q35.3,124.6 34.9,124.7 Q34.6,124.6 34.4,124.2 Z" fill="#ffd8c8" opacity="0.7"/><path d="M160.8,102.4 Q160.9,102 161.3,101.9 Q161.7,102 161.8,102.4 Q161.7,102.8 161.3,102.9 Q160.9,102.8 160.8,102.4 Z" fill="#f4f8ff" opacity="0.7"/><path d="M128.6,6.1 Q128.7,5.8 129.1,5.7 Q129.4,5.8 129.5,6.1 Q129.4,6.4 129.1,6.5 Q128.7,6.4 128.6,6.1 Z" fill="#f4f8ff" opacity="0.4"/><path d="M449.2,107.8 Q450.4,107.2 451,106 Q451.7,107.2 452.9,107.8 Q451.7,108.4 451,109.6 Q450.4,108.4 449.2,107.8 Z" fill="#fff0d8" opacity="0.6"/><path d="M438.4,77.7 Q438.6,77.3 439,77.1 Q439.5,77.3 439.7,77.7 Q439.5,78.1 439,78.3 Q438.6,78.1 438.4,77.7 Z" fill="#d8e4ff" opacity="0.4"><animate attributeName="opacity" values="0.2;0.6;0.2" dur="5.8s" repeatCount="indefinite" begin="2.2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M457.5,27.5 Q457.6,27.2 458,27 Q458.4,27.2 458.5,27.5 Q458.4,27.9 458,28.1 Q457.6,27.9 457.5,27.5 Z" fill="#dfe8ff" opacity="0.5"><animate attributeName="opacity" values="0.2;0.7;0.2" dur="4.7s" repeatCount="indefinite" begin="1.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M478.1,58.9 Q478.2,58.5 478.6,58.4 Q478.9,58.5 479.1,58.9 Q478.9,59.2 478.6,59.4 Q478.2,59.2 478.1,58.9 Z" fill="#fff0d8" opacity="0.6"><animate attributeName="opacity" values="0.2;0.9;0.2" dur="2.8s" repeatCount="indefinite" begin="2.7s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M435.9,27.8 Q436,27.5 436.3,27.4 Q436.6,27.5 436.7,27.8 Q436.6,28.1 436.3,28.2 Q436,28.1 435.9,27.8 Z" fill="#ffd8c8" opacity="0.2"/><path d="M107,37.3 Q107.5,36.8 108,36.2 Q108.5,36.8 109.1,37.3 Q108.5,37.8 108,38.3 Q107.5,37.8 107,37.3 Z" fill="#dfe8ff" opacity="0.4"/><path d="M398.1,9.1 Q399.7,8.4 400.3,6.9 Q401,8.4 402.6,9.1 Q401,9.8 400.3,11.3 Q399.7,9.8 398.1,9.1 Z" fill="#f4f8ff" opacity="0.4"/><path d="M53.6,99.9 Q53.8,99.5 54.2,99.3 Q54.6,99.5 54.8,99.9 Q54.6,100.3 54.2,100.5 Q53.8,100.3 53.6,99.9 Z" fill="#f4f8ff" opacity="0.6"/><path d="M175.2,145.6 Q175.9,145.1 176.4,144.4 Q177,145.1 177.6,145.6 Q177,146.2 176.4,146.8 Q175.9,146.2 175.2,145.6 Z" fill="#dfe8ff" opacity="0.4"/><path d="M476.5,31.5 Q476.7,31.1 477.1,30.9 Q477.5,31.1 477.7,31.5 Q477.5,31.9 477.1,32.1 Q476.7,31.9 476.5,31.5 Z" fill="#ffd8c8" opacity="0.7"/><path d="M62.6,19.9 Q63,19.4 63.5,19 Q64,19.4 64.4,19.9 Q64,20.4 63.5,20.8 Q63,20.4 62.6,19.9 Z" fill="#f4f8ff" opacity="0.5"/><path d="M339.2,13.1 Q341.1,12.4 341.8,10.5 Q342.5,12.4 344.4,13.1 Q342.5,13.8 341.8,15.7 Q341.1,13.8 339.2,13.1 Z" fill="#f4f8ff" opacity="0.3"/><path d="M94.1,145.2 Q94.6,144.7 95.1,144.2 Q95.6,144.7 96.1,145.2 Q95.6,145.8 95.1,146.3 Q94.6,145.8 94.1,145.2 Z" fill="#d8e4ff" opacity="0.3"/><path d="M266.8,145.9 Q266.9,145.6 267.2,145.5 Q267.6,145.6 267.7,145.9 Q267.6,146.3 267.2,146.4 Q266.9,146.3 266.8,145.9 Z" fill="#dfe8ff" opacity="0.2"/><path d="M46.7,148.7 Q47.3,148.1 47.8,147.5 Q48.4,148.1 49,148.7 Q48.4,149.2 47.8,149.8 Q47.3,149.2 46.7,148.7 Z" fill="#f4f8ff" opacity="0.4"/><path d="M282.5,92.7 Q285.2,91.9 285.9,89.2 Q286.6,91.9 289.3,92.7 Q286.6,93.4 285.9,96.1 Q285.2,93.4 282.5,92.7 Z" fill="#ffd8c8" opacity="0.5"/><path d="M279.9,92.7 L285.9,92.1 L291.9,92.7 L285.9,93.3 Z" fill="#ffd8c8" opacity="0.1"/><path d="M285.9,86.6 L286.5,92.7 L285.9,98.7 L285.3,92.7 Z" fill="#ffd8c8" opacity="0.1"/><path d="M447.6,65.2 Q448,64.7 448.5,64.3 Q449,64.7 449.3,65.2 Q449,65.7 448.5,66 Q448,65.7 447.6,65.2 Z" fill="#dfe8ff" opacity="0.6"/><path d="M453.7,48 Q454,47.6 454.4,47.4 Q454.9,47.6 455.1,48 Q454.9,48.5 454.4,48.7 Q454,48.5 453.7,48 Z" fill="#dfe8ff" opacity="0.4"/><path d="M474.3,124.1 Q474.4,123.8 474.7,123.7 Q475.1,123.8 475.2,124.1 Q475.1,124.4 474.7,124.5 Q474.4,124.4 474.3,124.1 Z" fill="#f4f8ff" opacity="0.5"/><path d="M174.8,129.4 Q175.9,128.8 176.5,127.7 Q177.1,128.8 178.2,129.4 Q177.1,130 176.5,131.1 Q175.9,130 174.8,129.4 Z" fill="#fff0d8" opacity="0.5"/><path d="M170.6,80.3 Q170.7,80 171,79.9 Q171.3,80 171.5,80.3 Q171.3,80.7 171,80.8 Q170.7,80.7 170.6,80.3 Z" fill="#f4f8ff" opacity="0.5"/><path d="M426.2,141.7 Q426.3,141.3 426.7,141.1 Q427.1,141.3 427.3,141.7 Q427.1,142.1 426.7,142.2 Q426.3,142.1 426.2,141.7 Z" fill="#dfe8ff" opacity="0.6"/><path d="M283.5,63 Q283.7,62.5 284.1,62.4 Q284.5,62.5 284.7,63 Q284.5,63.4 284.1,63.5 Q283.7,63.4 283.5,63 Z" fill="#f4f8ff" opacity="0.4"/><path d="M12.7,49.8 Q12.8,49.5 13.1,49.4 Q13.4,49.5 13.5,49.8 Q13.4,50.2 13.1,50.3 Q12.8,50.2 12.7,49.8 Z" fill="#ffd8c8" opacity="0.4"/><path d="M437.1,54.5 Q437.8,53.9 438.3,53.2 Q438.9,53.9 439.6,54.5 Q438.9,55 438.3,55.7 Q437.8,55 437.1,54.5 Z" fill="#ffd8c8" opacity="0.5"><animate attributeName="opacity" values="0.2;0.8;0.2" dur="4.7s" repeatCount="indefinite" begin="0.6s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M203.4,39.7 Q207.6,38.9 208.4,34.7 Q209.2,38.9 213.4,39.7 Q209.2,40.5 208.4,44.7 Q207.6,40.5 203.4,39.7 Z" fill="#f4f8ff" opacity="0.6"/><path d="M201.2,39.7 L208.4,39 L215.6,39.7 L208.4,40.4 Z" fill="#f4f8ff" opacity="0.1"/><path d="M208.4,32.5 L209.1,39.7 L208.4,46.9 L207.7,39.7 Z" fill="#f4f8ff" opacity="0.1"/><path d="M169.6,13.5 Q169.7,13.1 170.1,13 Q170.5,13.1 170.7,13.5 Q170.5,13.9 170.1,14.1 Q169.7,13.9 169.6,13.5 Z" fill="#ffd8c8" opacity="0.7"/><path d="M213.6,59.8 Q213.7,59.4 214.1,59.2 Q214.6,59.4 214.7,59.8 Q214.6,60.2 214.1,60.4 Q213.7,60.2 213.6,59.8 Z" fill="#d8e4ff" opacity="0.3"><animate attributeName="opacity" values="0.1;0.4;0.1" dur="4.9s" repeatCount="indefinite" begin="1.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M263.2,127.7 Q265.3,127 266,124.9 Q266.7,127 268.8,127.7 Q266.7,128.4 266,130.5 Q265.3,128.4 263.2,127.7 Z" fill="#fff0d8" opacity="0.2"/><path d="M450.9,21.1 Q451.1,20.8 451.4,20.6 Q451.8,20.8 451.9,21.1 Q451.8,21.5 451.4,21.6 Q451.1,21.5 450.9,21.1 Z" fill="#dfe8ff" opacity="0.7"/><path d="M344.3,10.2 Q345.8,9.6 346.5,8.1 Q347.1,9.6 348.6,10.2 Q347.1,10.9 346.5,12.4 Q345.8,10.9 344.3,10.2 Z" fill="#fff0d8" opacity="0.4"/><path d="M152.3,69.2 Q153.3,68.6 153.9,67.5 Q154.5,68.6 155.5,69.2 Q154.5,69.8 153.9,70.8 Q153.3,69.8 152.3,69.2 Z" fill="#dfe8ff" opacity="0.7"/><path d="M427.8,114.1 Q428,113.7 428.3,113.6 Q428.7,113.7 428.9,114.1 Q428.7,114.5 428.3,114.6 Q428,114.5 427.8,114.1 Z" fill="#f4f8ff" opacity="0.7"><animate attributeName="opacity" values="0.3;1;0.3" dur="2.8s" repeatCount="indefinite" begin="2.1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M198.3,128.2 Q198.4,127.8 198.7,127.7 Q199.1,127.8 199.2,128.2 Q199.1,128.5 198.7,128.6 Q198.4,128.5 198.3,128.2 Z" fill="#dfe8ff" opacity="0.3"><animate attributeName="opacity" values="0.1;0.5;0.1" dur="5.7s" repeatCount="indefinite" begin="1.8s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M285.5,133.1 Q285.7,132.8 286.1,132.6 Q286.4,132.8 286.6,133.1 Q286.4,133.5 286.1,133.6 Q285.7,133.5 285.5,133.1 Z" fill="#dfe8ff" opacity="0.5"/><path d="M313.8,23.9 Q316.6,23.2 317.3,20.4 Q318,23.2 320.8,23.9 Q318,24.7 317.3,27.5 Q316.6,24.7 313.8,23.9 Z" fill="#dfe8ff" opacity="0.4"/><path d="M311.2,23.9 L317.3,23.3 L323.4,23.9 L317.3,24.5 Z" fill="#dfe8ff" opacity="0.1"/><path d="M317.3,17.8 L317.9,23.9 L317.3,30 L316.7,23.9 Z" fill="#dfe8ff" opacity="0.1"/><path d="M30.1,129.4 Q32.2,128.7 32.9,126.5 Q33.6,128.7 35.8,129.4 Q33.6,130.1 32.9,132.3 Q32.2,130.1 30.1,129.4 Z" fill="#ffd8c8" opacity="0.4"/><path d="M401,120.1 Q401.2,119.8 401.5,119.6 Q401.9,119.8 402,120.1 Q401.9,120.5 401.5,120.6 Q401.2,120.5 401,120.1 Z" fill="#ffd8c8" opacity="0.4"/><path d="M221.4,52.4 Q221.6,52.1 221.9,51.9 Q222.3,52.1 222.4,52.4 Q222.3,52.8 221.9,52.9 Q221.6,52.8 221.4,52.4 Z" fill="#dfe8ff" opacity="0.6"/><path d="M277.8,11 Q280,10.3 280.7,8.1 Q281.4,10.3 283.6,11 Q281.4,11.7 280.7,13.8 Q280,11.7 277.8,11 Z" fill="#d8e4ff" opacity="0.7"/><path d="M363,110.5 Q363.7,110 364.3,109.3 Q364.8,110 365.5,110.5 Q364.8,111.1 364.3,111.8 Q363.7,111.1 363,110.5 Z" fill="#dfe8ff" opacity="0.2"/><path d="M51.5,79 Q51.6,78.7 51.9,78.6 Q52.2,78.7 52.3,79 Q52.2,79.3 51.9,79.4 Q51.6,79.3 51.5,79 Z" fill="#f4f8ff" opacity="0.6"/><path d="M394,30.7 Q394.8,30.1 395.3,29.3 Q395.9,30.1 396.7,30.7 Q395.9,31.3 395.3,32.1 Q394.8,31.3 394,30.7 Z" fill="#f4f8ff" opacity="0.5"/><path d="M72.5,131.6 Q73.2,131 73.8,130.3 Q74.3,131 75.1,131.6 Q74.3,132.2 73.8,132.9 Q73.2,132.2 72.5,131.6 Z" fill="#fff0d8" opacity="0.6"><animate attributeName="opacity" values="0.2;0.8;0.2" dur="5.7s" repeatCount="indefinite" begin="2.1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M420.4,72.9 Q420.7,72.5 421.1,72.2 Q421.6,72.5 421.8,72.9 Q421.6,73.4 421.1,73.6 Q420.7,73.4 420.4,72.9 Z" fill="#f4f8ff" opacity="0.3"/><path d="M178.4,106 Q178.5,105.7 178.9,105.5 Q179.3,105.7 179.4,106 Q179.3,106.4 178.9,106.5 Q178.5,106.4 178.4,106 Z" fill="#f4f8ff" opacity="0.3"/><path d="M371.4,143 Q371.9,142.5 372.4,141.9 Q372.9,142.5 373.5,143 Q372.9,143.5 372.4,144 Q371.9,143.5 371.4,143 Z" fill="#dfe8ff" opacity="0.6"><animate attributeName="opacity" values="0.2;0.8;0.2" dur="3.1s" repeatCount="indefinite" begin="1.8s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M92.6,32.1 Q95.4,31.4 96.2,28.6 Q96.9,31.4 99.7,32.1 Q96.9,32.9 96.2,35.7 Q95.4,32.9 92.6,32.1 Z" fill="#f4f8ff" opacity="0.5"/><path d="M90,32.1 L96.2,31.5 L102.3,32.1 L96.2,32.8 Z" fill="#f4f8ff" opacity="0.1"/><path d="M96.2,26 L96.8,32.1 L96.2,38.3 L95.6,32.1 Z" fill="#f4f8ff" opacity="0.1"/><path d="M223.7,22.3 Q223.8,21.9 224.2,21.8 Q224.6,21.9 224.7,22.3 Q224.6,22.7 224.2,22.8 Q223.8,22.7 223.7,22.3 Z" fill="#fff0d8" opacity="0.4"/><path d="M424.1,124.4 Q425.9,123.7 426.6,121.9 Q427.3,123.7 429.1,124.4 Q427.3,125.1 426.6,126.9 Q425.9,125.1 424.1,124.4 Z" fill="#dfe8ff" opacity="0.5"/><path d="M167.6,29.2 Q167.7,28.8 168,28.7 Q168.3,28.8 168.4,29.2 Q168.3,29.5 168,29.6 Q167.7,29.5 167.6,29.2 Z" fill="#ffd8c8" opacity="0.3"/><path d="M176,79 Q176.1,78.6 176.5,78.5 Q176.8,78.6 176.9,79 Q176.8,79.3 176.5,79.4 Q176.1,79.3 176,79 Z" fill="#ffd8c8" opacity="0.6"/><path d="M47.8,27.9 Q50,27.2 50.7,25 Q51.4,27.2 53.5,27.9 Q51.4,28.6 50.7,30.8 Q50,28.6 47.8,27.9 Z" fill="#f4f8ff" opacity="0.3"/><path d="M275.4,63.4 Q275.5,63.1 275.8,63 Q276.1,63.1 276.2,63.4 Q276.1,63.7 275.8,63.8 Q275.5,63.7 275.4,63.4 Z" fill="#f4f8ff" opacity="0.6"/><path d="M144.9,6.7 Q145.5,6.2 146.1,5.6 Q146.6,6.2 147.2,6.7 Q146.6,7.2 146.1,7.8 Q145.5,7.2 144.9,6.7 Z" fill="#f4f8ff" opacity="0.6"/><path d="M329.2,113.2 Q329.3,112.9 329.7,112.7 Q330,112.9 330.1,113.2 Q330,113.5 329.7,113.6 Q329.3,113.5 329.2,113.2 Z" fill="#d8e4ff" opacity="0.5"/><path d="M359,21.9 Q359.1,21.6 359.5,21.5 Q359.8,21.6 359.9,21.9 Q359.8,22.3 359.5,22.4 Q359.1,22.3 359,21.9 Z" fill="#d8e4ff" opacity="0.5"/><path d="M236.6,130 Q236.9,129.5 237.4,129.2 Q237.9,129.5 238.2,130 Q237.9,130.5 237.4,130.8 Q236.9,130.5 236.6,130 Z" fill="#f4f8ff" opacity="0.3"/><path d="M485.3,17.4 Q485.5,17 485.9,16.8 Q486.3,17 486.5,17.4 Q486.3,17.8 485.9,18 Q485.5,17.8 485.3,17.4 Z" fill="#f4f8ff" opacity="0.6"><animate attributeName="opacity" values="0.2;0.9;0.2" dur="5.7s" repeatCount="indefinite" begin="1.9s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M84.2,72.2 Q84.4,71.8 84.8,71.6 Q85.2,71.8 85.3,72.2 Q85.2,72.6 84.8,72.8 Q84.4,72.6 84.2,72.2 Z" fill="#d8e4ff" opacity="0.6"/><path d="M444.4,17.6 Q444.6,17.1 445.1,17 Q445.5,17.1 445.7,17.6 Q445.5,18 445.1,18.2 Q444.6,18 444.4,17.6 Z" fill="#fff0d8" opacity="0.7"><animate attributeName="opacity" values="0.3;1;0.3" dur="3.6s" repeatCount="indefinite" begin="0.1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M487.6,16.9 Q487.8,16.5 488.1,16.4 Q488.5,16.5 488.6,16.9 Q488.5,17.2 488.1,17.4 Q487.8,17.2 487.6,16.9 Z" fill="#dfe8ff" opacity="0.7"/><path d="M152.4,118.1 Q154.1,117.4 154.8,115.7 Q155.5,117.4 157.2,118.1 Q155.5,118.8 154.8,120.5 Q154.1,118.8 152.4,118.1 Z" fill="#f4f8ff" opacity="0.7"><animate attributeName="opacity" values="0.3;1;0.3" dur="3.3s" repeatCount="indefinite" begin="2.1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M74.7,124 Q75.2,123.5 75.7,123 Q76.2,123.5 76.7,124 Q76.2,124.5 75.7,125 Q75.2,124.5 74.7,124 Z" fill="#fff0d8" opacity="0.5"/><path d="M428.4,113.6 Q428.7,113.1 429.2,112.8 Q429.7,113.1 430.1,113.6 Q429.7,114.1 429.2,114.5 Q428.7,114.1 428.4,113.6 Z" fill="#f4f8ff" opacity="0.5"/><path d="M427.9,64.7 Q428,64.4 428.4,64.2 Q428.7,64.4 428.8,64.7 Q428.7,65 428.4,65.1 Q428,65 427.9,64.7 Z" fill="#fff0d8" opacity="0.3"><animate attributeName="opacity" values="0.1;0.4;0.1" dur="5.9s" repeatCount="indefinite" begin="2.7s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M53.3,141.1 Q56,140.4 56.7,137.7 Q57.4,140.4 60.2,141.1 Q57.4,141.8 56.7,144.6 Q56,141.8 53.3,141.1 Z" fill="#ffd8c8" opacity="0.2"/><path d="M50.7,141.1 L56.7,140.5 L62.8,141.1 L56.7,141.7 Z" fill="#ffd8c8" opacity="0.1"/><path d="M56.7,135.1 L57.3,141.1 L56.7,147.2 L56.1,141.1 Z" fill="#ffd8c8" opacity="0.1"/><path d="M58.5,65.3 Q58.6,65 59,64.9 Q59.3,65 59.4,65.3 Q59.3,65.7 59,65.8 Q58.6,65.7 58.5,65.3 Z" fill="#ffd8c8" opacity="0.6"/><path d="M42.9,8.6 Q43.5,8 44.1,7.4 Q44.6,8 45.3,8.6 Q44.6,9.1 44.1,9.7 Q43.5,9.1 42.9,8.6 Z" fill="#dfe8ff" opacity="0.4"/><path d="M287.4,72 Q287.6,71.6 288,71.4 Q288.4,71.6 288.6,72 Q288.4,72.4 288,72.6 Q287.6,72.4 287.4,72 Z" fill="#d8e4ff" opacity="0.3"><animate attributeName="opacity" values="0.1;0.5;0.1" dur="3.5s" repeatCount="indefinite" begin="0.7s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M276.8,136.3 Q277.4,135.7 277.9,135.1 Q278.4,135.7 279,136.3 Q278.4,136.8 277.9,137.4 Q277.4,136.8 276.8,136.3 Z" fill="#ffd8c8" opacity="0.4"/><path d="M170.5,60.2 Q172.9,59.5 173.6,57.2 Q174.3,59.5 176.7,60.2 Q174.3,61 173.6,63.3 Q172.9,61 170.5,60.2 Z" fill="#dfe8ff" opacity="0.4"/><path d="M29.6,79.7 Q32.2,79 32.9,76.5 Q33.6,79 36.2,79.7 Q33.6,80.4 32.9,83 Q32.2,80.4 29.6,79.7 Z" fill="#fff0d8" opacity="0.2"><animate attributeName="opacity" values="0.1;0.3;0.1" dur="3.2s" repeatCount="indefinite" begin="3.6s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M27,79.7 L32.9,79.1 L38.8,79.7 L32.9,80.3 Z" fill="#fff0d8" opacity="0.1"/><path d="M32.9,73.8 L33.5,79.7 L32.9,85.6 L32.3,79.7 Z" fill="#fff0d8" opacity="0.1"/><path d="M69.4,65.4 Q69.6,65 69.9,64.9 Q70.3,65 70.5,65.4 Q70.3,65.8 69.9,65.9 Q69.6,65.8 69.4,65.4 Z" fill="#d8e4ff" opacity="0.6"><animate attributeName="opacity" values="0.2;0.9;0.2" dur="5.4s" repeatCount="indefinite" begin="4.0s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M278.2,206.4 Q278.9,205.8 279.4,205.2 Q280,205.8 280.7,206.4 Q280,206.9 279.4,207.6 Q278.9,206.9 278.2,206.4 Z" fill="#f4f8ff" opacity="0.7"/><path d="M90.6,180.8 Q91.9,180.1 92.6,178.7 Q93.2,180.1 94.6,180.8 Q93.2,181.4 92.6,182.8 Q91.9,181.4 90.6,180.8 Z" fill="#dfe8ff" opacity="0.7"><animate attributeName="opacity" values="0.3;1;0.3" dur="4.4s" repeatCount="indefinite" begin="3.7s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M433.6,195.3 Q433.7,194.9 434.1,194.8 Q434.5,194.9 434.6,195.3 Q434.5,195.7 434.1,195.8 Q433.7,195.7 433.6,195.3 Z" fill="#f4f8ff" opacity="0.3"/><path d="M66.1,181.9 Q66.5,181.4 67,181 Q67.5,181.4 67.9,181.9 Q67.5,182.4 67,182.8 Q66.5,182.4 66.1,181.9 Z" fill="#f4f8ff" opacity="0.5"><animate attributeName="opacity" values="0.2;0.7;0.2" dur="4.4s" repeatCount="indefinite" begin="3.6s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M439.6,174.7 Q439.9,174.2 440.3,174 Q440.8,174.2 441.1,174.7 Q440.8,175.2 440.3,175.4 Q439.9,175.2 439.6,174.7 Z" fill="#d8e4ff" opacity="0.5"/><path d="M81.7,195.1 Q81.9,194.7 82.2,194.6 Q82.6,194.7 82.7,195.1 Q82.6,195.4 82.2,195.6 Q81.9,195.4 81.7,195.1 Z" fill="#ffd8c8" opacity="0.2"/><path d="M313.8,192.6 Q315.4,191.9 316.1,190.3 Q316.8,191.9 318.3,192.6 Q316.8,193.2 316.1,194.8 Q315.4,193.2 313.8,192.6 Z" fill="#f4f8ff" opacity="0.5"/><path d="M151.4,187.1 Q151.5,186.8 151.8,186.7 Q152.1,186.8 152.3,187.1 Q152.1,187.4 151.8,187.5 Q151.5,187.4 151.4,187.1 Z" fill="#dfe8ff" opacity="0.2"><animate attributeName="opacity" values="0.1;0.4;0.1" dur="4.7s" repeatCount="indefinite" begin="2.4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M436.4,182.4 Q436.6,182.1 436.9,181.9 Q437.3,182.1 437.4,182.4 Q437.3,182.8 436.9,182.9 Q436.6,182.8 436.4,182.4 Z" fill="#dfe8ff" opacity="0.6"/><path d="M476.7,186.6 Q477,186.1 477.5,185.9 Q477.9,186.1 478.2,186.6 Q477.9,187.1 477.5,187.3 Q477,187.1 476.7,186.6 Z" fill="#fff0d8" opacity="0.7"/><path d="M109,206.2 Q109.8,205.6 110.4,204.8 Q111,205.6 111.8,206.2 Q111,206.8 110.4,207.6 Q109.8,206.8 109,206.2 Z" fill="#d8e4ff" opacity="0.3"/><path d="M50,162.7 Q50.1,162.4 50.4,162.3 Q50.7,162.4 50.8,162.7 Q50.7,163 50.4,163.2 Q50.1,163 50,162.7 Z" fill="#f4f8ff" opacity="0.7"/><path d="M385.2,157.3 Q385.3,156.9 385.7,156.8 Q386.1,156.9 386.2,157.3 Q386.1,157.7 385.7,157.8 Q385.3,157.7 385.2,157.3 Z" fill="#f4f8ff" opacity="0.4"/><path d="M288.4,163.8 Q288.6,163.4 289,163.2 Q289.4,163.4 289.6,163.8 Q289.4,164.2 289,164.4 Q288.6,164.2 288.4,163.8 Z" fill="#dfe8ff" opacity="0.7"/><path d="M45.5,190.4 Q46.1,189.8 46.7,189.2 Q47.2,189.8 47.8,190.4 Q47.2,190.9 46.7,191.6 Q46.1,190.9 45.5,190.4 Z" fill="#f4f8ff" opacity="0.5"/><path d="M20.1,183.9 Q20.5,183.4 21,182.9 Q21.5,183.4 22,183.9 Q21.5,184.4 21,184.8 Q20.5,184.4 20.1,183.9 Z" fill="#ffd8c8" opacity="0.6"><animate attributeName="opacity" values="0.2;0.9;0.2" dur="5.0s" repeatCount="indefinite" begin="2.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M223.5,152.6 Q224.2,152 224.8,151.3 Q225.4,152 226,152.6 Q225.4,153.1 224.8,153.8 Q224.2,153.1 223.5,152.6 Z" fill="#dfe8ff" opacity="0.4"/><path d="M23.9,166.8 Q24.5,166.2 25,165.7 Q25.5,166.2 26.1,166.8 Q25.5,167.3 25,167.8 Q24.5,167.3 23.9,166.8 Z" fill="#d8e4ff" opacity="0.3"/><path d="M437,164.4 Q437.1,164 437.6,163.8 Q438,164 438.2,164.4 Q438,164.9 437.6,165 Q437.1,164.9 437,164.4 Z" fill="#d8e4ff" opacity="0.6"/><path d="M346.7,159.8 Q347,159.3 347.4,159.1 Q347.9,159.3 348.1,159.8 Q347.9,160.2 347.4,160.5 Q347,160.2 346.7,159.8 Z" fill="#ffd8c8" opacity="0.5"/><path d="M87.4,192.4 Q87.6,192.1 87.9,191.9 Q88.3,192.1 88.4,192.4 Q88.3,192.8 87.9,192.9 Q87.6,192.8 87.4,192.4 Z" fill="#f4f8ff" opacity="0.6"/><path d="M300.5,166.2 Q301.8,165.6 302.4,164.3 Q303,165.6 304.2,166.2 Q303,166.8 302.4,168 Q301.8,166.8 300.5,166.2 Z" fill="#f4f8ff" opacity="0.2"/><path d="M114.5,155.1 Q114.6,154.7 115,154.5 Q115.5,154.7 115.6,155.1 Q115.5,155.5 115,155.7 Q114.6,155.5 114.5,155.1 Z" fill="#d8e4ff" opacity="0.4"/><path d="M154.1,152 Q154.3,151.6 154.7,151.4 Q155.2,151.6 155.4,152 Q155.2,152.5 154.7,152.7 Q154.3,152.5 154.1,152 Z" fill="#f4f8ff" opacity="0.2"><animate attributeName="opacity" values="0.1;0.4;0.1" dur="4.0s" repeatCount="indefinite" begin="1.0s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M30.7,153.8 Q33.7,153 34.4,150.1 Q35.2,153 38.1,153.8 Q35.2,154.5 34.4,157.4 Q33.7,154.5 30.7,153.8 Z" fill="#f4f8ff" opacity="0.5"/><path d="M28.2,153.8 L34.4,153.1 L40.7,153.8 L34.4,154.4 Z" fill="#f4f8ff" opacity="0.1"/><path d="M34.4,147.5 L35.1,153.8 L34.4,160 L33.8,153.8 Z" fill="#f4f8ff" opacity="0.1"/><path d="M389.7,210.5 Q389.9,210.2 390.3,210 Q390.7,210.2 390.8,210.5 Q390.7,210.9 390.3,211.1 Q389.9,210.9 389.7,210.5 Z" fill="#ffd8c8" opacity="0.7"/><path d="M396.5,190.7 Q396.7,190.3 397.1,190.1 Q397.6,190.3 397.8,190.7 Q397.6,191.1 397.1,191.3 Q396.7,191.1 396.5,190.7 Z" fill="#f4f8ff" opacity="0.3"/><path d="M347.6,198.1 Q347.7,197.7 348.1,197.5 Q348.5,197.7 348.7,198.1 Q348.5,198.5 348.1,198.6 Q347.7,198.5 347.6,198.1 Z" fill="#ffd8c8" opacity="0.3"/><path d="M75.2,180.9 Q75.4,180.5 75.7,180.4 Q76.1,180.5 76.3,180.9 Q76.1,181.3 75.7,181.4 Q75.4,181.3 75.2,180.9 Z" fill="#fff0d8" opacity="0.6"/><path d="M223.2,154.8 Q223.5,154.3 223.9,154 Q224.4,154.3 224.7,154.8 Q224.4,155.3 223.9,155.6 Q223.5,155.3 223.2,154.8 Z" fill="#d8e4ff" opacity="0.6"/><path d="M189,176.9 Q189.1,176.6 189.4,176.5 Q189.7,176.6 189.9,176.9 Q189.7,177.2 189.4,177.4 Q189.1,177.2 189,176.9 Z" fill="#f4f8ff" opacity="0.5"/><path d="M88.9,184.6 Q90,183.9 90.6,182.8 Q91.3,183.9 92.4,184.6 Q91.3,185.2 90.6,186.3 Q90,185.2 88.9,184.6 Z" fill="#f4f8ff" opacity="0.3"><animate attributeName="opacity" values="0.1;0.4;0.1" dur="4.3s" repeatCount="indefinite" begin="1.2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M11,191.5 Q11.1,191.2 11.4,191.1 Q11.7,191.2 11.8,191.5 Q11.7,191.8 11.4,191.9 Q11.1,191.8 11,191.5 Z" fill="#fff0d8" opacity="0.5"/><path d="M167.5,161.7 Q170.8,160.9 171.6,157.6 Q172.3,160.9 175.6,161.7 Q172.3,162.4 171.6,165.7 Q170.8,162.4 167.5,161.7 Z" fill="#f4f8ff" opacity="0.3"/><path d="M165,161.7 L171.6,161 L178.1,161.7 L171.6,162.3 Z" fill="#f4f8ff" opacity="0.1"/><path d="M171.6,155.1 L172.2,161.7 L171.6,168.2 L170.9,161.7 Z" fill="#f4f8ff" opacity="0.1"/><path d="M195.4,197.3 Q197,196.7 197.7,195 Q198.3,196.7 200,197.3 Q198.3,198 197.7,199.7 Q197,198 195.4,197.3 Z" fill="#ffd8c8" opacity="0.7"/><path d="M365,162.7 Q365.8,162.1 366.4,161.2 Q367,162.1 367.8,162.7 Q367,163.2 366.4,164.1 Q365.8,163.2 365,162.7 Z" fill="#fff0d8" opacity="0.3"/><path d="M117.1,205.5 Q117.7,205 118.2,204.4 Q118.7,205 119.4,205.5 Q118.7,206.1 118.2,206.7 Q117.7,206.1 117.1,205.5 Z" fill="#fff0d8" opacity="0.2"/><path d="M83.9,195.7 Q85.6,195.1 86.3,193.4 Q86.9,195.1 88.6,195.7 Q86.9,196.4 86.3,198.1 Q85.6,196.4 83.9,195.7 Z" fill="#dfe8ff" opacity="0.7"/><path d="M401.4,187.6 Q401.6,187.3 401.9,187.1 Q402.3,187.3 402.4,187.6 Q402.3,188 401.9,188.2 Q401.6,188 401.4,187.6 Z" fill="#f4f8ff" opacity="0.6"/><path d="M103,189.8 Q103.1,189.5 103.5,189.3 Q103.9,189.5 104,189.8 Q103.9,190.2 103.5,190.3 Q103.1,190.2 103,189.8 Z" fill="#ffd8c8" opacity="0.3"><animate attributeName="opacity" values="0.1;0.4;0.1" dur="5.8s" repeatCount="indefinite" begin="3.8s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M36.5,160.5 Q36.6,160.2 36.9,160.1 Q37.2,160.2 37.3,160.5 Q37.2,160.8 36.9,160.9 Q36.6,160.8 36.5,160.5 Z" fill="#d8e4ff" opacity="0.7"/><path d="M353.9,209.7 Q354.4,209.2 355,208.6 Q355.5,209.2 356,209.7 Q355.5,210.2 355,210.7 Q354.4,210.2 353.9,209.7 Z" fill="#f4f8ff" opacity="0.4"/><path d="M124,188.4 Q125.7,187.8 126.4,186 Q127.1,187.8 128.9,188.4 Q127.1,189.1 126.4,190.9 Q125.7,189.1 124,188.4 Z" fill="#ffd8c8" opacity="0.4"/><path d="M394.1,209.7 Q395,209.1 395.5,208.3 Q396.1,209.1 396.9,209.7 Q396.1,210.3 395.5,211.1 Q395,210.3 394.1,209.7 Z" fill="#d8e4ff" opacity="0.5"><animate attributeName="opacity" values="0.2;0.7;0.2" dur="3.6s" repeatCount="indefinite" begin="0.6s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M30.1,157.9 Q30.3,157.5 30.8,157.3 Q31.2,157.5 31.4,157.9 Q31.2,158.4 30.8,158.6 Q30.3,158.4 30.1,157.9 Z" fill="#f4f8ff" opacity="0.5"/><path d="M99.9,163 Q100,162.6 100.5,162.4 Q100.9,162.6 101,163 Q100.9,163.4 100.5,163.6 Q100,163.4 99.9,163 Z" fill="#fff0d8" opacity="0.3"/>
<!-- ====================
     THE THREE CONSTELLATIONS. Still eight, six and five stars in the S, K
     and Y the puzzle needs, and still with NO connecting lines: the player
     joins them. What changed is that each star is now a star, with a cross
     of light on it, rather than a flat gold button.
     ==================== -->
${obs4Calm(`<g filter="url(#constFilter4)">
<g opacity="0.9"><path d="M122,55 Q128.9,53.9 130,47 Q131.1,53.9 138,55 Q131.1,56.1 130,63 Q128.9,56.1 122,55 Z" fill="#ffd700" opacity="0.45"><animate attributeName="opacity" values="0.26;0.62;0.26" dur="2.9s" repeatCount="indefinite" begin="0.00s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M130,53.1 Q131.2,53.8 131.9,55 Q131.2,56.2 130,56.9 Q128.8,56.2 128.1,55 Q128.8,53.8 130,53.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.00s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M110,52 Q116.9,50.9 118,44 Q119.1,50.9 126,52 Q119.1,53.1 118,60 Q116.9,53.1 110,52 Z" fill="#ffd700" opacity="0.45"><animate attributeName="opacity" values="0.26;0.62;0.26" dur="2.9s" repeatCount="indefinite" begin="0.15s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M118,50.1 Q119.2,50.8 119.9,52 Q119.2,53.2 118,53.9 Q116.8,53.2 116.1,52 Q116.8,50.8 118,50.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.15s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M100,57 Q106.9,55.9 108,49 Q109.1,55.9 116,57 Q109.1,58.1 108,65 Q106.9,58.1 100,57 Z" fill="#ffd700" opacity="0.45"><animate attributeName="opacity" values="0.26;0.62;0.26" dur="2.9s" repeatCount="indefinite" begin="0.30s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M108,55.1 Q109.2,55.8 109.9,57 Q109.2,58.2 108,58.9 Q106.8,58.2 106.1,57 Q106.8,55.8 108,55.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.30s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M104,70 Q110.9,68.9 112,62 Q113.1,68.9 120,70 Q113.1,71.1 112,78 Q110.9,71.1 104,70 Z" fill="#ffd700" opacity="0.45"><animate attributeName="opacity" values="0.26;0.62;0.26" dur="2.9s" repeatCount="indefinite" begin="0.45s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M112,68.1 Q113.2,68.8 113.9,70 Q113.2,71.2 112,71.9 Q110.8,71.2 110.1,70 Q110.8,68.8 112,68.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.45s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M114,78 Q120.9,76.9 122,70 Q123.1,76.9 130,78 Q123.1,79.1 122,86 Q120.9,79.1 114,78 Z" fill="#ffd700" opacity="0.45"><animate attributeName="opacity" values="0.26;0.62;0.26" dur="2.9s" repeatCount="indefinite" begin="0.60s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M122,76.1 Q123.2,76.8 123.9,78 Q123.2,79.2 122,79.9 Q120.8,79.2 120.1,78 Q120.8,76.8 122,76.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.60s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M124,85 Q130.9,83.9 132,77 Q133.1,83.9 140,85 Q133.1,86.1 132,93 Q130.9,86.1 124,85 Z" fill="#ffd700" opacity="0.45"><animate attributeName="opacity" values="0.26;0.62;0.26" dur="2.9s" repeatCount="indefinite" begin="0.75s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M132,83.1 Q133.2,83.8 133.9,85 Q133.2,86.2 132,86.9 Q130.8,86.2 130.1,85 Q130.8,83.8 132,83.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.75s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M117,95 Q123.9,93.9 125,87 Q126.1,93.9 133,95 Q126.1,96.1 125,103 Q123.9,96.1 117,95 Z" fill="#ffd700" opacity="0.45"><animate attributeName="opacity" values="0.26;0.62;0.26" dur="2.9s" repeatCount="indefinite" begin="0.90s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M125,93.1 Q126.2,93.8 126.9,95 Q126.2,96.2 125,96.9 Q123.8,96.2 123.1,95 Q123.8,93.8 125,93.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.90s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M104,98 Q110.9,96.9 112,90 Q113.1,96.9 120,98 Q113.1,99.1 112,106 Q110.9,99.1 104,98 Z" fill="#ffd700" opacity="0.45"><animate attributeName="opacity" values="0.26;0.62;0.26" dur="2.9s" repeatCount="indefinite" begin="1.05s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M112,96.1 Q113.2,96.8 113.9,98 Q113.2,99.2 112,99.9 Q110.8,99.2 110.1,98 Q110.8,96.8 112,96.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="1.05s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g>
<circle cx="120" cy="75" r="24" fill="url(#constGlow4)"><animate attributeName="opacity" values="0.4;0.72;0.4" dur="4.4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
</g>`)}
<!-- the one that BLAZES: the middle figure, right over the telescope -->
<g filter="url(#constFilter4)">
<g opacity="0.9"><path d="M232,55 Q238.9,53.9 240,47 Q241.1,53.9 248,55 Q241.1,56.1 240,63 Q238.9,56.1 232,55 Z" fill="#ffd700" opacity="0.45"><animate attributeName="opacity" values="0.26;0.62;0.26" dur="2.9s" repeatCount="indefinite" begin="0.10s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M240,53.1 Q241.2,53.8 241.9,55 Q241.2,56.2 240,56.9 Q238.8,56.2 238.1,55 Q238.8,53.8 240,53.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.10s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M232,70 Q238.9,68.9 240,62 Q241.1,68.9 248,70 Q241.1,71.1 240,78 Q238.9,71.1 232,70 Z" fill="#ffd700" opacity="0.45"><animate attributeName="opacity" values="0.26;0.62;0.26" dur="2.9s" repeatCount="indefinite" begin="0.25s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M240,68.1 Q241.2,68.8 241.9,70 Q241.2,71.2 240,71.9 Q238.8,71.2 238.1,70 Q238.8,68.8 240,68.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.25s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M232,85 Q238.9,83.9 240,77 Q241.1,83.9 248,85 Q241.1,86.1 240,93 Q238.9,86.1 232,85 Z" fill="#ffd700" opacity="0.45"><animate attributeName="opacity" values="0.26;0.62;0.26" dur="2.9s" repeatCount="indefinite" begin="0.40s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M240,83.1 Q241.2,83.8 241.9,85 Q241.2,86.2 240,86.9 Q238.8,86.2 238.1,85 Q238.8,83.8 240,83.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.40s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M232,100 Q238.9,98.9 240,92 Q241.1,98.9 248,100 Q241.1,101.1 240,108 Q238.9,101.1 232,100 Z" fill="#ffd700" opacity="0.45"><animate attributeName="opacity" values="0.26;0.62;0.26" dur="2.9s" repeatCount="indefinite" begin="0.55s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M240,98.1 Q241.2,98.8 241.9,100 Q241.2,101.2 240,101.9 Q238.8,101.2 238.1,100 Q238.8,98.8 240,98.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.55s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M247,60 Q253.9,58.9 255,52 Q256.1,58.9 263,60 Q256.1,61.1 255,68 Q253.9,61.1 247,60 Z" fill="#ffd700" opacity="0.45"><animate attributeName="opacity" values="0.26;0.62;0.26" dur="2.9s" repeatCount="indefinite" begin="0.70s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M255,58.1 Q256.2,58.8 256.9,60 Q256.2,61.2 255,61.9 Q253.8,61.2 253.1,60 Q253.8,58.8 255,58.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.70s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M247,95 Q253.9,93.9 255,87 Q256.1,93.9 263,95 Q256.1,96.1 255,103 Q253.9,96.1 247,95 Z" fill="#ffd700" opacity="0.45"><animate attributeName="opacity" values="0.26;0.62;0.26" dur="2.9s" repeatCount="indefinite" begin="0.85s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M255,93.1 Q256.2,93.8 256.9,95 Q256.2,96.2 255,96.9 Q253.8,96.2 253.1,95 Q253.8,93.8 255,93.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.85s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g>
<circle cx="245" cy="78" r="24" fill="url(#constGlow4)"><animate attributeName="opacity" values="0.4;0.72;0.4" dur="5.1s" repeatCount="indefinite" begin="1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
</g>
${obs4Unlit(`<g filter="url(#constFilter4)">
<g opacity="0.9"><path d="M362,55 Q368.9,53.9 370,47 Q371.1,53.9 378,55 Q371.1,56.1 370,63 Q368.9,56.1 362,55 Z" fill="#ffd700" opacity="0.45"><animate attributeName="opacity" values="0.26;0.62;0.26" dur="2.9s" repeatCount="indefinite" begin="0.20s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M370,53.1 Q371.2,53.8 371.9,55 Q371.2,56.2 370,56.9 Q368.8,56.2 368.1,55 Q368.8,53.8 370,53.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.20s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M382,55 Q388.9,53.9 390,47 Q391.1,53.9 398,55 Q391.1,56.1 390,63 Q388.9,56.1 382,55 Z" fill="#ffd700" opacity="0.45"><animate attributeName="opacity" values="0.26;0.62;0.26" dur="2.9s" repeatCount="indefinite" begin="0.35s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M390,53.1 Q391.2,53.8 391.9,55 Q391.2,56.2 390,56.9 Q388.8,56.2 388.1,55 Q388.8,53.8 390,53.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.35s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M372,70 Q378.9,68.9 380,62 Q381.1,68.9 388,70 Q381.1,71.1 380,78 Q378.9,71.1 372,70 Z" fill="#ffd700" opacity="0.45"><animate attributeName="opacity" values="0.26;0.62;0.26" dur="2.9s" repeatCount="indefinite" begin="0.50s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M380,68.1 Q381.2,68.8 381.9,70 Q381.2,71.2 380,71.9 Q378.8,71.2 378.1,70 Q378.8,68.8 380,68.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.50s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M372,85 Q378.9,83.9 380,77 Q381.1,83.9 388,85 Q381.1,86.1 380,93 Q378.9,86.1 372,85 Z" fill="#ffd700" opacity="0.45"><animate attributeName="opacity" values="0.26;0.62;0.26" dur="2.9s" repeatCount="indefinite" begin="0.65s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M380,83.1 Q381.2,83.8 381.9,85 Q381.2,86.2 380,86.9 Q378.8,86.2 378.1,85 Q378.8,83.8 380,83.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.65s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g><g opacity="0.9"><path d="M372,100 Q378.9,98.9 380,92 Q381.1,98.9 388,100 Q381.1,101.1 380,108 Q378.9,101.1 372,100 Z" fill="#ffd700" opacity="0.45"><animate attributeName="opacity" values="0.26;0.62;0.26" dur="2.9s" repeatCount="indefinite" begin="0.80s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path><path d="M380,98.1 Q381.2,98.8 381.9,100 Q381.2,101.2 380,101.9 Q378.8,101.2 378.1,100 Q378.8,98.8 380,98.1 Z" fill="#ffeaa7"><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" begin="0.80s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path></g>
<circle cx="380" cy="78" r="24" fill="url(#constGlow4)"><animate attributeName="opacity" values="0.4;0.72;0.4" dur="4.7s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
</g>`)}
<!-- ====================
     THE DOME, seen from inside. Two nested outline arcs is a rainbow. A dome
     reads as a dome because its RIBS converge on the crown and its latitude
     rings crowd together as they climb, and because the shutter is a real
     opening with two leaves standing either side of it.
     ==================== -->
<path d="M480.7,236 Q376.9,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0"/><path d="M470.6,236 Q371.4,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0"/><path d="M450.9,236 Q360.5,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0.1"/><path d="M422.4,236 Q344.8,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0.1"/><path d="M386.4,236 Q325,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0.1"/><path d="M344.4,236 Q301.9,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0.1"/><path d="M298.2,236 Q276.5,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0.1"/><path d="M250,236 Q250,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0.1"/><path d="M201.8,236 Q223.5,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0.1"/><path d="M155.6,236 Q198.1,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0.1"/><path d="M113.6,236 Q175,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0.1"/><path d="M77.6,236 Q155.2,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0.1"/><path d="M49.1,236 Q139.5,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0.1"/><path d="M29.4,236 Q128.6,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0"/><path d="M19.3,236 Q123.1,39.1 250,22" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0"/>
<path d="M28.7,171.8 Q250,136.4 471.3,171.8 Q250,207.2 28.7,171.8 Z" fill="none" stroke="#8a9ab0" stroke-width="0.7" opacity="0.05"/><path d="M56.2,118.3 Q250,87.3 443.8,118.3 Q250,149.3 56.2,118.3 Z" fill="none" stroke="#8a9ab0" stroke-width="0.7" opacity="0.05"/><path d="M94,77.6 Q250,52.7 406,77.6 Q250,102.6 94,77.6 Z" fill="none" stroke="#8a9ab0" stroke-width="0.7" opacity="0.05"/><path d="M139.8,47.7 Q250,30 360.2,47.7 Q250,65.3 139.8,47.7 Z" fill="none" stroke="#8a9ab0" stroke-width="0.7" opacity="0.05"/>
<!-- the crown ring the ribs land on -->
<path d="M232,26 Q250,20 268,26 Q250,32 232,26 Z" fill="none" stroke="#8a9ab0" stroke-width="0.8" opacity="0.1"/>
<!-- ====================
     THE SHUTTER. The draft had none, so the sky was simply everywhere and
     the dome was a decal over it. The slot is the reason a player is looking
     at sky at all: two leaves, DARKER than the sky, standing either side of
     an open band that runs over the crown, with the leaf edges catching what
     comes through it.
     ==================== -->
<path d="M0,236 Q0,58 90,18 L216,18 Q170,56 170,236 Z" fill="#0c1332" opacity="0.5"/>
<path d="M500,236 Q500,58 410,18 L284,18 Q330,56 330,236 Z" fill="#0c1332" opacity="0.5"/>
<path d="M216,18 Q170,56 170,236 L174,236 Q174,58 220,20 Z" fill="#ffd070" opacity="0.055"/>
<path d="M284,18 Q330,56 330,236 L326,236 Q326,58 280,20 Z" fill="#ffd070" opacity="0.04"/>
<!-- the rails the leaves run on, and the ribs stiffening them -->
<path d="M172,108 Q128,84 82,72" fill="none" stroke="#5a6a86" stroke-width="1" opacity="0.14"/>
<path d="M328,108 Q372,84 418,72" fill="none" stroke="#5a6a86" stroke-width="1" opacity="0.11"/>
<path d="M172,168 Q112,150 46,144" fill="none" stroke="#5a6a86" stroke-width="1" opacity="0.12"/>
<path d="M328,168 Q388,150 454,144" fill="none" stroke="#5a6a86" stroke-width="1" opacity="0.1"/>
<!-- the band of open sky between them, very slightly clearer than the rest -->
<path d="M216,18 Q170,56 170,236 L330,236 Q330,56 284,18 Z" fill="#2e4278" opacity="0.07"/>
<circle cx="250" cy="236" r="230" fill="url(#domeEdge4)"/>
<!-- ====================
     THE FLOOR. A flat band across the frame is a horizon, not a floor. An
     observatory floor is a ROUND deck: its edge curves away from the camera,
     it is boarded in segments running to the pier at its centre, and the
     dome wall meets it at a kerb.
     ==================== -->
<path d="M0,222 Q250,206 500,222 L500,260 L0,260 Z" fill="url(#obs4Floor4)"/>
<path d="M0,222 Q250,206 500,222 L500,225 Q250,209 0,225 Z" fill="#ffd070" opacity="0.12"/>
<!-- the pool the projection puts back down on the deck -->
<path d="M144,230 Q250,216 356,230 Q358,246 250,252 Q142,246 144,230 Z" fill="#ffd070" opacity="0.06"/>
<!-- the boards, converging on the pier -->
<path d="M40,260 Q140,236 208,220" fill="none" stroke="#050a18" stroke-width="1" opacity="0.4"/>
<path d="M120,260 Q180,238 226,218" fill="none" stroke="#050a18" stroke-width="1" opacity="0.4"/>
<path d="M204,260 L240,217" fill="none" stroke="#050a18" stroke-width="1" opacity="0.4"/>
<path d="M296,260 L260,217" fill="none" stroke="#050a18" stroke-width="1" opacity="0.4"/>
<path d="M380,260 Q320,238 274,218" fill="none" stroke="#050a18" stroke-width="1" opacity="0.4"/>
<path d="M460,260 Q360,236 292,220" fill="none" stroke="#050a18" stroke-width="1" opacity="0.4"/>
<!-- the kerb where the dome wall lands on the deck -->
<path d="M0,226 Q250,210 500,226 L500,231 Q250,215 0,231 Z" fill="#050a18" opacity="0.45"/>
<!-- ====================
     THE TELESCOPE. It was a stick, a puck and a line: a lamp post. A
     telescope reads as an instrument because it is MOUNTED. A pier bolted to
     the deck, a fork the tube swings in, a counterweight balancing it about
     that axis, tube rings clamping the barrel, a finder scope alongside and
     an eyepiece at the bottom end. The tube is drawn before the fork arms so
     the near arm closes over it, which is what makes it read as held.
     ==================== -->
<!-- ====================
     THE PROJECTION. The draft fanned seven hairline <line>s out of a point
     below the mount, so its light came from nowhere on the instrument. A beam
     leaves the SKY END of the tube, and it DIVERGES, so each ray is a wedge,
     narrow at the objective and wide where it lands on the dome. It goes down
     BEFORE the instrument so the barrel occludes it, which is what makes the
     light read as leaving the glass rather than as painted over the tube.
     ==================== -->
<g filter="url(#projFilter)">
<path d="M293.4,75.5 L70.9,-0.4 L67.9,9.1 Z" fill="#ffd700" opacity="0.042"><animate attributeName="opacity" values="0.025;0.063;0.025" dur="5.4s" repeatCount="indefinite" begin="0.0s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M293.8,75.7 L137.4,-40.7 L132.9,-34.5 Z" fill="#ffd700" opacity="0.055"><animate attributeName="opacity" values="0.033;0.083;0.033" dur="6.7s" repeatCount="indefinite" begin="0.6s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M294.2,76.1 L196.6,-60.7 L191.7,-57.2 Z" fill="#ffd700" opacity="0.068"><animate attributeName="opacity" values="0.041;0.102;0.041" dur="8.0s" repeatCount="indefinite" begin="1.2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M294.4,76.5 L249.7,-68.8 L242.1,-66.3 Z" fill="#ffd700" opacity="0.042"><animate attributeName="opacity" values="0.025;0.063;0.025" dur="9.3s" repeatCount="indefinite" begin="1.8s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M294.5,77.1 L300.9,-72.8 L295.3,-73.0 Z" fill="#ffd700" opacity="0.055"><animate attributeName="opacity" values="0.033;0.083;0.033" dur="5.4s" repeatCount="indefinite" begin="2.4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M294.4,77.6 L358.2,-73.5 L350.4,-76.6 Z" fill="#ffd700" opacity="0.068"><animate attributeName="opacity" values="0.041;0.102;0.041" dur="6.7s" repeatCount="indefinite" begin="3.0s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M294.1,78.1 L431.4,-61.8 L426.8,-66.2 Z" fill="#ffd700" opacity="0.042"><animate attributeName="opacity" values="0.025;0.063;0.025" dur="8.0s" repeatCount="indefinite" begin="3.6s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M293.6,78.4 L508.8,-23.2 L504.8,-31.5 Z" fill="#ffd700" opacity="0.055"><animate attributeName="opacity" values="0.033;0.083;0.033" dur="9.3s" repeatCount="indefinite" begin="4.2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
</g>
<!-- contact shadow, so the pier stands on the deck -->
<path d="M212,225 Q244,219 276,225 Q278,231 244,234 Q210,231 212,225 Z" fill="#050a18" opacity="0.5"/>
<!-- pier base: two steps, widest at the deck -->
<path d="M218,219 L270,219 L276,226 L212,226 Z" fill="#2a3348"/>
<path d="M218,219 L270,219 L269,221 L219,221 Z" fill="#6a7a9a" opacity="0.35"/>
<path d="M226,211 L262,211 L266,219 L222,219 Z" fill="#2b3448"/>
<path d="M226,211 L262,211 L261,213 L227,213 Z" fill="#6a7a9a" opacity="0.3"/>
<!-- THE PIER: a tall tapered column. The draft's mount was a stub the same
     height as its own head, which is a lamp post; a real pier stands the
     instrument at eye height, so it is most of the way to the observer's
     shoulder. -->
<path d="M235,146 L253,146 L262,211 L226,211 Z" fill="url(#obs4Pier4)"/>
<path d="M237,146 L242,146 L235,211 L228,211 Z" fill="#8a9ab0" opacity="0.15"/>
<path d="M249,146 L253,146 L262,211 L257,211 Z" fill="#0e1730" opacity="0.35"/>
<!-- the flange bolting the head to the column -->
<path d="M230,141 L258,141 L260,146 L228,146 Z" fill="#343e55"/>
<path d="M230,141 L258,141 L258,142.8 L230,142.8 Z" fill="#8a9ab0" opacity="0.3"/>
<circle cx="235" cy="143.6" r="1" fill="#8a9ab0" opacity="0.45"/>
<circle cx="253" cy="143.6" r="1" fill="#8a9ab0" opacity="0.45"/>
<!-- the equatorial head, tilted to the pole, which is what an equatorial
     mount IS and the one detail that says this is an observatory instrument
     rather than a spotting scope -->
<g transform="rotate(-18 244 132)">
  <path d="M232,120 L256,120 Q259,120 259,124 L259,140 Q259,144 256,144 L232,144 Q229,144 229,140 L229,124 Q229,120 232,120 Z" fill="#343e55"/>
  <path d="M232,121 L256,121 L256,125 L232,125 Z" fill="#8a9ab0" opacity="0.25"/>
  <!-- the setting circle on the polar axis -->
  <path d="M229,132 Q225,126 229,120 L229,144 Q225,138 229,132 Z" fill="#2e3850"/>
  <circle cx="230" cy="132" r="5.5" fill="none" stroke="#8a9ab0" stroke-width="0.7" opacity="0.35"/>
  <path d="M226,130 L228,130 M226,133 L228,133" stroke="#8a9ab0" stroke-width="0.5" opacity="0.3"/>
</g>
<!-- the far fork arm, behind the tube -->
<path d="M252,126 Q260,110 256,92 L250,92 Q254,110 246,126 Z" fill="#2e3850"/>
<!-- THE TUBE. Laid down before the near fork arm and before the eyepiece
     fittings, so the arm closes over it and the barrel reads as CLAMPED
     rather than as leaning against the mount. Its length is 7.5 times its
     diameter: a barrel drawn as wide as it is long is a camera body. -->
<g transform="rotate(-34 244 110)">
  <path d="M188,102 Q188,97 194,97 L292,97 Q298,97 298,102 L298,118 Q298,123 292,123 L194,123 Q188,123 188,118 Z" fill="#3e4a62"/>
  <path d="M190,101 Q190,99 194,99 L292,99 Q296,99 296,101 L296,106 L190,106 Z" fill="#8a9ab0" opacity="0.3"/>
  <path d="M190,116 L296,116 L296,119 Q296,121 292,121 L194,121 Q190,121 190,119 Z" fill="#2a3348" opacity="0.55"/>
  <!-- the dew shield, a collar proud of the barrel at the sky end -->
  <path d="M292,94 L302,94 Q306,94 306,99 L306,121 Q306,126 302,126 L292,126 Z" fill="#3c4760"/>
  <path d="M293,95.5 L302,95.5 L302,102 L293,102 Z" fill="#8a9ab0" opacity="0.28"/>
  <path d="M292,94 L302,94 L302,96 L292,96 Z" fill="#8a9ab0" opacity="0.35"/>
  <!-- the objective, set back inside the shield -->
  <path d="M301,99 Q304,110 301,121 Q299,110 301,99 Z" fill="#0e1730"/>
  <path d="M301.4,101 Q303,105 302.4,109" fill="none" stroke="#8a9ab0" stroke-width="0.7" opacity="0.3"/>
  <!-- tube rings, which is what clamps a barrel into a cradle -->
  <path d="M222,95 L228,95 L228,125 L222,125 Z" fill="#2a3348"/>
  <path d="M222,95 L228,95 L228,97.4 L222,97.4 Z" fill="#8a9ab0" opacity="0.35"/>
  <path d="M224,124 L226,124 L226,128 L224,128 Z" fill="#2a3348"/>
  <path d="M262,95 L268,95 L268,125 L262,125 Z" fill="#2a3348"/>
  <path d="M262,95 L268,95 L268,97.4 L262,97.4 Z" fill="#8a9ab0" opacity="0.35"/>
  <path d="M264,124 L266,124 L266,128 L264,128 Z" fill="#2a3348"/>
  <!-- the finder scope, riding on the rings, its own little tube -->
  <path d="M232,86 L276,86 Q280,86 280,89 L280,93 L232,93 Q228,93 228,89.5 Q228,86 232,86 Z" fill="#3c4760"/>
  <path d="M232,87 L279,87" stroke="#8a9ab0" stroke-width="0.8" opacity="0.35"/>
  <path d="M276,85 L282,85 L282,94 L276,94 Z" fill="#343e55"/>
  <path d="M226,88 Q222,89.5 226,91 Q228,89.5 226,88 Z" fill="#0e1730"/>
  <path d="M236,93 L240,93 L240,96 L236,96 Z" fill="#2a3348"/>
  <path d="M266,93 L270,93 L270,96 L266,96 Z" fill="#2a3348"/>
  <!-- the focuser drawtube and the eyepiece, where an eye would go -->
  <path d="M182,104 L188,104 L188,116 L182,116 Z" fill="#2b3448"/>
  <path d="M182,104 L188,104 L188,106 L182,106 Z" fill="#8a9ab0" opacity="0.3"/>
  <path d="M172,106 Q169,106 169,108.5 L169,111.5 Q169,114 172,114 L182,114 L182,106 Z" fill="#2e3850"/>
  <path d="M170,107.4 L182,107.4" stroke="#8a9ab0" stroke-width="0.6" opacity="0.3"/>
  <path d="M169,108 Q166,110 169,112 Q171,110 169,108 Z" fill="#0e1730"/>
  <!-- the focus knob, on the side of the drawtube -->
  <circle cx="185" cy="118.5" r="2.2" fill="#343e55"/>
  <circle cx="185" cy="118.5" r="0.9" fill="#8a9ab0" opacity="0.4"/>
</g>
<!-- the near fork arm, closing over the tube -->
<path d="M236,126 Q228,110 232,92 L238,92 Q234,110 242,126 Z" fill="#3b4560"/>
<path d="M236,126 Q228,110 232,92 L234,92 Q230,110 238,126 Z" fill="#8a9ab0" opacity="0.2"/>
<!-- the declination axis the tube swings about -->
<circle cx="240" cy="110" r="3.2" fill="#343e55"/>
<circle cx="240" cy="110" r="1.3" fill="#8a9ab0" opacity="0.4"/>
<!-- the counterweight shaft and its weight, balancing the tube about that
     axis. A telescope without one topples, so its presence is what says the
     instrument is real. -->
<path d="M250,116 L272,133" stroke="#3f4a63" stroke-width="2"/>
<path d="M251,116 L271,131" stroke="#8a9ab0" stroke-width="0.6" opacity="0.25"/>
<path d="M270,128 Q277,128 278,134 Q277,140 270,140 Q264,140 263,134 Q264,128 270,128 Z" fill="#2e3850"/>
<path d="M269,129.5 Q274,129.5 275,133" fill="none" stroke="#8a9ab0" stroke-width="0.9" opacity="0.3"/>
<path d="M274,138 L277,141" stroke="#4a5772" stroke-width="1.4"/>
<!-- the slow-motion cable hanging from the head. Anything that hangs, hangs
     PLUMB, whatever the mount it hangs off is tilted to. -->
<path d="M258,146 Q259,158 258,172" fill="none" stroke="#3f4a63" stroke-width="1" opacity="0.75"/>
<path d="M256.6,172 Q258,170 259.4,172 L259.4,179 Q258,181 256.6,179 Z" fill="#3c4760" opacity="0.8"/>
<!-- the cone at the objective, which is what makes the fan read as coming
     out of the glass rather than as starting in mid air -->
<path d="M289,80 Q293,72 297,80 Q296,86 293,86 Q290,86 289,80 Z" fill="#ffeaa7" opacity="0.4">
  <animate attributeName="opacity" values="0.26;0.5;0.26" dur="2.4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</path>
<circle cx="293" cy="79" r="9" fill="url(#projGlow)" opacity="0.55"><animate attributeName="opacity" values="0.34;0.68;0.34" dur="2.4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<!-- and a smaller one at the eyepiece, because light leaks both ways -->
<circle cx="181" cy="152" r="6" fill="url(#projGlow)" opacity="0.4"><animate attributeName="opacity" values="0.22;0.5;0.22" dur="3.1s" repeatCount="indefinite" begin="0.7s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<!-- ====================
     THE PROJECTION NODES, the bright points the fan resolves into where it
     lands on the dome. Each is a disc with a cross of light on it, matching
     how the constellations are drawn, because it is the same light.
     ==================== -->
<g filter="url(#goldSoft)">
<path d="M68,100 Q78,98 88,100 Q78,102 68,100 Z" fill="#ffd700" opacity="0.3"/><circle cx="78" cy="100" r="2.4" fill="#ffeaa7" opacity="0.55"><animate attributeName="opacity" values="0.34;0.72;0.34" dur="3.4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<path d="M158,120 Q170,118 182,120 Q170,122 158,120 Z" fill="#ffd700" opacity="0.32"/><circle cx="170" cy="120" r="2.8" fill="#ffeaa7" opacity="0.6"><animate attributeName="opacity" values="0.38;0.78;0.38" dur="2.7s" repeatCount="indefinite" begin="0.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<path d="M332,116 Q344,114 356,116 Q344,118 332,116 Z" fill="#ffd700" opacity="0.32"/><circle cx="344" cy="116" r="2.8" fill="#ffeaa7" opacity="0.6"><animate attributeName="opacity" values="0.38;0.76;0.38" dur="3s" repeatCount="indefinite" begin="0.3s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<path d="M412,96 Q422,94 432,96 Q422,98 412,96 Z" fill="#ffd700" opacity="0.3"/><circle cx="422" cy="96" r="2.4" fill="#ffeaa7" opacity="0.55"><animate attributeName="opacity" values="0.32;0.7;0.32" dur="3.7s" repeatCount="indefinite" begin="1.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
</g>
<!-- motes drifting through the beam. Each closes its own loop rather than
     snapping back, so there is no pop at the seam. -->
<circle cx="120" cy="142" r="1.4" fill="#ffd700" opacity="0.4" filter="url(#goldSoft)"><animate attributeName="cy" values="142;128;142" dur="6.4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.18;0.56;0.18" dur="4.2s" repeatCount="indefinite" begin="0.8s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="204" cy="152" r="1.3" fill="#ffd700" opacity="0.35" filter="url(#goldSoft)"><animate attributeName="cy" values="152;140;152" dur="5.3s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.16;0.48;0.16" dur="3.6s" repeatCount="indefinite" begin="1.2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="356" cy="146" r="1.5" fill="#ffd700" opacity="0.4" filter="url(#goldSoft)"><animate attributeName="cy" values="146;132;146" dur="7.2s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.2;0.54;0.2" dur="4.7s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="424" cy="156" r="1.2" fill="#ffd700" opacity="0.32" filter="url(#goldSoft)"><animate attributeName="cy" values="156;144;156" dur="5.8s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.14;0.44;0.14" dur="3.9s" repeatCount="indefinite" begin="0.6s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<!-- ====================
     THE STAR WATCHER, from the shared cast rather than hand built: the draft
     drew its own head, its own cloak and its own eyes, which is exactly the
     opt out of consistency the cast exists to prevent. Canon, in a brimmed
     hat, standing at the eyepiece.
     ==================== -->
${obsWorkArm(bcMissionPlace('star-watcher','work',322,224,145))}
<!-- the projection landing on him, warm on the side facing the beam -->
<path d="M310,150 Q302,182 304,224 L312,224 Q309,182 316,150 Z" fill="#ffd070" opacity="0.09"/>
<!-- his notebook, on a stand beside him, because a watcher is RECORDING -->
<path d="M352,224 Q362,220 372,224 Q373,228 362,230 Q351,228 352,224 Z" fill="#0c142c" opacity="0.45"/>
<path d="M360,196 L364,196 L363,224 L361,224 Z" fill="#2a3348"/>
<path d="M354,224 L370,224 L371,226 L353,226 Z" fill="#2a3348"/>
<path d="M350,190 Q362,186 374,190 L374,197 Q362,193 350,197 Z" fill="#343e55"/>
<path d="M352,191 Q362,188 372,191 L372,193 Q362,190 352,193 Z" fill="#ffeaa7" opacity="0.45"/>
<path d="M355,192.4 L369,192.4" stroke="#0e1730" stroke-width="0.5" opacity="0.4"/>
<path d="M355,194.2 L365,194.2" stroke="#0e1730" stroke-width="0.5" opacity="0.3"/>
<!-- ====================
     Dust in the beam from the slot, drifting up, each fading out at the top
     of its run so the loop has no seam.
     ==================== -->
<circle cx="228" cy="200" r="0.7" fill="#ffeaa7" opacity="0.22"><animate attributeName="cy" values="200;172;146" dur="15s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 1 1;0 0 0.58 1"/><animate attributeName="opacity" values="0;0.2;0" dur="15s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="272" cy="208" r="0.8" fill="#ffeaa7" opacity="0.19"><animate attributeName="cy" values="208;180;154" dur="17.5s" repeatCount="indefinite" begin="4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 1 1;0 0 0.58 1"/><animate attributeName="opacity" values="0;0.17;0" dur="17.5s" repeatCount="indefinite" begin="4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="250" cy="212" r="0.6" fill="#ffeaa7" opacity="0.2"><animate attributeName="cy" values="212;186;160" dur="13.5s" repeatCount="indefinite" begin="7.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 1 1;0 0 0.58 1"/><animate attributeName="opacity" values="0;0.18;0" dur="13.5s" repeatCount="indefinite" begin="7.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
</svg>`;

// Scene 5 (NOVA puzzle): the interior, two constellations lit
STORY_SCENES['observatory_5'] = obsInterior({ lit: 2, instr: OBS_EYEPIECE, watcher: 'lens', sfx: '-o5' });

// Scene 6 (after NOVA): a flare blooms and fades; she picks up the chalk
STORY_SCENES['observatory_6'] = obsInterior({ lit: 2, sky: OBS_NOVA, watcher: 'chalk', sfx: '-o6' });

// Scene 7 (COMET puzzle): her chalk marks on the floor, chalk still in hand
STORY_SCENES['observatory_7'] = obsInterior({ lit: 2, floor: OBS_CHALK_FLOOR, watcher: 'chalk', sfx: '-o7' });

// Scene 8 (after COMET): a comet crosses the dome glass; the chalk is set down
STORY_SCENES['observatory_8'] = obsInterior({ lit: 2, sky: OBS_COMET, floor: OBS_CHALK_FLOOR + OBS_CHALK_DOWN, watcher: 'discover', sfx: '-o8' });

// Scene 9 (complete): all three constellations burn; she settles back onto the
// floor, eyes closed, listening to the sky
STORY_SCENES['observatory_9'] = obsInterior({ lit: 3, watcher: 'seated', sfx: '-o9' });
