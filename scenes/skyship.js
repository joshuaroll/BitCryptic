// Skyship story scenes for "The Sky Captain's Collection"
// Keys: airship_0 through airship_8 (9-step story; some steps share art)

// ==== SKYSHIP DRESSING HELPERS (begin) ====
// Round ten (2026-11-17): the shared dressing that brings every airship scene
// to one finish. Nothing here redraws a scene: each helper returns extra
// material, small grounded props or eased ambient motion, and the scene's own
// markup calls it at the right depth. One sky, one envelope cloth, one deck
// timber, one cabin. Every colour is one the file already used.

function skyN(v) { return Math.round(v * 100) / 100; }
function skyRng(seed) {
  var s = (seed || 1) * 9301 + 49297;
  return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}
// Every loop goes through here: eased on each interval, and seamless as long
// as the first value is repeated last.
function skyTiming(values, dur, begin) {
  var k = values.split(';').length, kt = [], ks = [], i;
  for (i = 0; i < k; i++) kt.push(skyN(i / (k - 1)));
  for (i = 0; i < k - 1; i++) ks.push('0.42 0 0.58 1');
  return ' values="' + values + '" keyTimes="' + kt.join(';') + '" calcMode="spline" keySplines="' + ks.join(';') +
    '" dur="' + dur + 's"' + (begin ? ' begin="' + begin + 's"' : '') + ' repeatCount="indefinite"/>';
}
function skyAn(attr, values, dur, begin) { return '<animate attributeName="' + attr + '"' + skyTiming(values, dur, begin); }
function skyMv(type, values, dur, begin) {
  return '<animateTransform attributeName="transform" type="' + type + '" additive="sum"' + skyTiming(values, dur, begin);
}
function skyQ(a, b, c, t) { return skyN((1 - t) * (1 - t) * a + 2 * t * (1 - t) * b + t * t * c); }

// ---- THE SKY ---------------------------------------------------------------
// First stars, deep blue only. Every third one twinkles, each on its own tempo.
function skyStars(pts) {
  var s = '<g fill="#e8effa">';
  pts.forEach(function (p, i) {
    s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" opacity="' + p[3] + '"' +
      (i % 3 === 0 ? '>' + skyAn('opacity', p[3] + ';' + skyN(p[3] * 0.3) + ';' + p[3], skyN(3.7 + (i % 5) * 0.6), skyN(i * 0.4)) + '</circle>' : '/>');
  });
  return s + '</g>';
}
// A horizon cloud lens: far plane, no edge, veiled into the glow.
function skyLens(x, y, w, h, fill, op) {
  return '<path d="M' + skyN(x - w) + ',' + y + ' Q' + x + ',' + skyN(y - h) + ' ' + skyN(x + w) + ',' + y + ' Q' + x + ',' + skyN(y + h) + ' ' + skyN(x - w) + ',' + y + ' Z" fill="' + fill + '" opacity="' + op + '"/>';
}
// A small far cloud in the airship_0 recipe: one body, a cool band under it,
// one warm rim on the lit upper-left. Further clouds are smaller and paler.
function skyCloudlet(x, y, k, op, body, shade, rim) {
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" opacity="' + op + '">' +
    '<path d="M-34,6 Q-36,-4 -20,-6 Q-14,-16 2,-14 Q14,-20 24,-10 Q38,-8 34,4 Q38,10 28,10 L-28,10 Q-38,10 -34,6 Z" fill="' + (body || '#b08aa2') + '"/>' +
    '<path d="M-33,5 Q0,2 35,4 Q38,10 28,10 L-28,10 Q-38,10 -33,5 Z" fill="' + (shade || '#8e769a') + '"/>' +
    '<path d="M-20,-6 Q-14,-16 2,-14 Q14,-20 24,-10 Q10,-13 2,-8 Q-10,-10 -16,-3 Z" fill="' + (rim || '#f2c6a0') + '" opacity="0.6"/></g>';
}
function skyDrift(inner, dx, dur, begin) {
  return '<g>' + skyMv('translate', '0,0;' + dx + ',0;0,0', dur, begin) + inner + '</g>';
}
// Far birds in a loose skein: a ragged V trailing back from the lead bird.
// Half of them beat slowly, the rest glide, and the whole skein eases along.
function skyBirds(x, y, k, n, seed, dur, ink, op) {
  var r = skyRng(seed), s = '<g transform="translate(' + x + ' ' + y + ')"><g>' +
    skyMv('translate', '0,0;' + skyN(-8 * k) + ',' + skyN(-2 * k) + ';0,0', dur) +
    '<g fill="none" stroke="' + (ink || '#501c27') + '" stroke-width="' + skyN(0.9 * k) + '" stroke-linecap="round" stroke-linejoin="round" opacity="' + (op || 0.6) + '">';
  for (var i = 0; i < n; i++) {
    var side = i % 2 ? 1 : -1, back = Math.ceil(i / 2);
    var bx = skyN((back * 8.5 + r() * 3) * k), by = skyN((side * back * 3.2 + (r() - 0.5) * 2.4) * k), w = skyN((3.2 - back * 0.25) * k);
    var wing = function (tip, mid) {
      return 'M' + skyN(bx - w) + ',' + skyN(by + tip * w) + ' Q' + skyN(bx - w * 0.45) + ',' + skyN(by + mid * w) + ' ' + bx + ',' + by +
        ' Q' + skyN(bx + w * 0.45) + ',' + skyN(by + mid * w) + ' ' + skyN(bx + w) + ',' + skyN(by + tip * w);
    };
    var up = wing(-0.5, -0.6), dn = wing(0.28, -0.3);
    s += '<path d="' + up + '"' + (i % 2 === 0 ? '>' + skyAn('d', up + ';' + dn + ';' + up, skyN(3.1 + i * 0.35), skyN(i * 0.3)) + '</path>' : '/>');
  }
  return s + '</g></g></g>';
}
// A second airship a long way off. It is the airship_0 silhouette (the same
// envelope, fins and hull paths), with no ink line and veiled toward the dusk.
function skyFarShip(x, y, k, dur, begin, op, body, lit, dark) {
  body = body || '#7c6a94'; lit = lit || '#c69a9a'; dark = dark || '#5a4e7c';
  return '<g transform="translate(' + x + ' ' + y + ')"><g opacity="' + (op || 0.75) + '">' + skyMv('translate', '0,0;0,-1.2;0,0', dur, begin) +
    '<g transform="scale(' + k + ') translate(-250 -120)">' +
    '<path d="M370,74 Q400,44 414,40 Q408,62 384,86 Z M372,98 Q402,128 416,132 Q410,110 386,88 Z" fill="' + dark + '"/>' +
    '<path d="M126,88 Q132,52 200,38 Q252,30 306,38 Q360,48 374,74 Q380,86 374,98 Q360,124 306,134 Q252,142 200,134 Q132,120 126,88 Z" fill="' + body + '"/>' +
    '<path d="M126,88 Q132,52 200,38 Q252,30 306,38 Q360,48 374,74 Q330,58 250,54 Q170,54 126,88 Z" fill="' + lit + '" opacity="0.7"/>' +
    '<path d="M232,37 Q234,86 232,138" fill="none" stroke="#f2b878" stroke-width="6" opacity="0.55"/>' +
    '<path d="M196,128 L202,164 M250,138 L250,164 M306,130 L300,164" fill="none" stroke="' + dark + '" stroke-width="5"/>' +
    '<path d="M176,164 L326,164 Q332,164 330,172 Q322,202 306,210 Q250,218 196,210 Q180,202 172,172 Q170,164 176,164 Z" fill="' + dark + '"/>' +
    '</g></g></g>';
}
// A round balloon, further off still: one body, one lit side, a basket.
function skyFarBalloon(x, y, k, dur, begin) {
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><g opacity="0.75">' + skyMv('translate', '0,0;0,-1.4;0,0', dur, begin) +
    '<path d="M0,-9 Q7,-9 7,-2 Q7,3 2,7 L-2,7 Q-7,3 -7,-2 Q-7,-9 0,-9 Z" fill="#8e769a"/>' +
    '<path d="M0,-9 Q-7,-9 -7,-2 Q-7,2 -4,5 Q-5,-3 0,-9 Z" fill="#f2c6a0" opacity="0.6"/>' +
    '<path d="M0,-9 Q2.4,-2 2,7" fill="none" stroke="#5a4e7c" stroke-width="0.5" opacity="0.6"/>' +
    '<path d="M-2,7 L-1.4,10 M2,7 L1.4,10" stroke="#5a4e7c" stroke-width="0.5"/>' +
    '<path d="M-1.8,10 L1.8,10 L1.4,12.6 L-1.4,12.6 Z" fill="#5a4e7c"/></g></g>';
}

// ---- THE ENVELOPE, SEEN FROM THE DECK --------------------------------------
// The belly over airship_1 and airship_7 is the same red cloth: gore seams
// with a lit lap beside each, rivets down the gold hoops, a laced hem just
// inside the ink line, brass grommets where the rigging leaves it, and one
// stitched patch. o.ey(x) is the hem; seams and hoops are [xTop, xHem].
function skyBelly(o) {
  var s = '<g fill="none">', i, x, d = '';
  o.seams.forEach(function (m) {
    var yb = skyN(o.ey(m[1]) - 1.2);
    s += '<path d="M' + m[0] + ',' + o.top + ' L' + m[1] + ',' + yb + '" stroke="#8a1e1e" stroke-width="1" opacity="0.5"/>' +
      '<path d="M' + skyN(m[0] - 1.8) + ',' + o.top + ' L' + skyN(m[1] - 1.8) + ',' + yb + '" stroke="#d84a42" stroke-width="0.8" opacity="0.5"/>';
  });
  for (i = 0; i <= 26; i++) { x = -6 + i * 19.7; d += (i ? ' L' : 'M') + skyN(x) + ',' + skyN(o.ey(x) - 3.4); }
  s += '<path d="' + d + '" stroke="#e8a820" stroke-width="0.9" stroke-dasharray="1.4 3.4" opacity="0.75"/></g>';
  s += '<g fill="#f4c850" opacity="0.85">';
  o.hoops.forEach(function (h) {
    var yb = o.ey(h[1]);
    [0.34, 0.62, 0.88].forEach(function (t) {
      s += '<circle cx="' + skyN(h[0] + (h[1] - h[0]) * t) + '" cy="' + skyN(o.top + (yb - o.top) * t) + '" r="' + (h[2] || 0.9) + '"/>';
    });
  });
  s += '</g>';
  o.grom.forEach(function (gx) {
    var gy = skyN(o.ey(gx) - 2.2);
    s += '<circle cx="' + gx + '" cy="' + gy + '" r="2" fill="#b89030"/><circle cx="' + gx + '" cy="' + gy + '" r="0.9" fill="#501c27"/>';
  });
  var p = o.patch;
  s += '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ')">' +
    '<path d="M-9,-5 Q0,-6 9,-5 L10,5 Q0,6 -10,5 Z" fill="#b02828"/>' +
    '<path d="M-9,-5 Q0,-6 9,-5 L9.3,-2.4 Q0,-3.4 -9.3,-2.4 Z" fill="#d84a42" opacity="0.5"/>' +
    '<path d="M-7.6,-3.6 Q0,-4.6 7.6,-3.6 L8.4,3.6 Q0,4.6 -8.4,3.6 Z" fill="none" stroke="#f4c850" stroke-width="0.6" stroke-dasharray="1.4 1.6" opacity="0.75"/></g>';
  return s;
}

// ---- THE DECK ---------------------------------------------------------------
// Plank grain and treenails. Every stroke runs along its plank, which is the
// ray from that deck's vanishing point, and gets longer toward the camera.
function skyDeckWood(vx, vy, inDeck, n, seed, len) {
  var r = skyRng(seed), g = '', pegs = '', made = 0, guard = 0;
  while (made < n && guard++ < 900) {
    var x = skyN(r() * 500), y = skyN(160 + r() * 100);
    if (!inDeck(x, y)) continue;
    var dx = x - vx, dy = y - vy, d = Math.sqrt(dx * dx + dy * dy), near = (y - 150) / 110;
    var L = len * (0.5 + near) * (0.7 + r() * 0.6), lit = made % 3 === 2;
    g += '<path d="M' + x + ',' + y + ' L' + skyN(x + dx / d * L) + ',' + skyN(y + dy / d * L) + '" stroke="' + (lit ? '#c49a4a' : '#33200e') +
      '" stroke-width="' + (lit ? 0.9 : 0.7) + '" opacity="' + (lit ? 0.2 : 0.3) + '"/>';
    if (made % 2 === 0) {
      var o = 2.4 + near * 2;
      pegs += '<circle cx="' + skyN(x - dy / d * o) + '" cy="' + skyN(y + dx / d * o) + '" r="' + skyN(0.6 + near * 0.5) + '"/>';
    }
    made++;
  }
  return '<g fill="none" stroke-linecap="round">' + g + '</g><g fill="#33200e" opacity="0.45">' + pegs + '</g>';
}
// The pool a deck lantern throws on the planks: soft edged, warm, breathing.
function skyPool(id, cx, cy, rx, ry, dur) {
  return '<defs><radialGradient id="' + id + '" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffe0a0" stop-opacity="0.3"/><stop offset="60%" stop-color="#ffe0a0" stop-opacity="0.1"/><stop offset="100%" stop-color="#ffe0a0" stop-opacity="0"/></radialGradient></defs>' +
    '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="url(#' + id + ')" opacity="0.8">' + skyAn('opacity', '0.55;0.95;0.68;0.88;0.55', dur) + '</ellipse>';
}
// The ship's binnacle: the compass in its brass hood on a timber pedestal,
// lamp lit inside. Origin is where it stands on the deck.
function skyBinnacle(x, y, k, dur) {
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' +
    '<ellipse cx="1.5" cy="0.5" rx="13" ry="2.6" fill="#1e1206" opacity="0.4"/>' +
    '<path d="M-8.5,0 L-8.5,-3 L8.5,-3 L8.5,0 Z" fill="#4a3018"/>' +
    '<path d="M-6.6,-3 L-5,-25 L5,-25 L6.6,-3 Z" fill="#6a4a24"/>' +
    '<path d="M-6.6,-3 L-5,-25 L-2.6,-25 L-3.6,-3 Z" fill="#8a6a38" opacity="0.6"/>' +
    '<path d="M3.4,-3 L2.8,-25 L5,-25 L6.6,-3 Z" fill="#4a3018" opacity="0.7"/>' +
    '<path d="M-5.9,-13 L5.9,-13 L5.7,-15.4 L-5.7,-15.4 Z" fill="#3a3028" opacity="0.85"/>' +
    '<path d="M-7.6,-25 L7.6,-25 L7.6,-27.4 L-7.6,-27.4 Z" fill="#8a6a1a"/>' +
    '<path d="M-7,-27.4 Q-7.4,-39 0,-40.4 Q7.4,-39 7,-27.4 Z" fill="#a8802c"/>' +
    '<path d="M-7,-27.4 Q-7.4,-39 0,-40.4 Q-4.6,-37 -4.2,-27.4 Z" fill="#e0b45a" opacity="0.75"/>' +
    '<path d="M7,-27.4 Q7.4,-39 0,-40.4 Q4.8,-36 4.4,-27.4 Z" fill="#5a3c12" opacity="0.6"/>' +
    '<circle cx="0" cy="-32.4" r="9" fill="#ffcc44" opacity="0.1">' + skyAn('opacity', '0.06;0.16;0.09;0.14;0.06', dur) + '</circle>' +
    '<ellipse cx="0" cy="-32.4" rx="3.3" ry="2.9" fill="#ffcc44" opacity="0.85">' + skyAn('opacity', '0.6;0.92;0.7;0.86;0.6', dur) + '</ellipse>' +
    '<ellipse cx="0" cy="-32.4" rx="3.3" ry="2.9" fill="none" stroke="#5a3c12" stroke-width="0.7"/>' +
    '<path d="M-1.6,-33.6 Q-0.6,-34.6 0.8,-34.2" fill="none" stroke="#fff0b8" stroke-width="0.6" opacity="0.8"/>' +
    '<path d="M-7,-30 L-10.4,-30 M7,-30 L10.4,-30" stroke="#8a6a1a" stroke-width="1.2"/>' +
    '<circle cx="-11.6" cy="-30" r="2.5" fill="#3a3028"/><circle cx="11.6" cy="-30" r="2.5" fill="#3a3028"/>' +
    '<circle cx="-12.3" cy="-30.8" r="0.8" fill="#8a6a38" opacity="0.8"/>' +
    '<circle cx="0" cy="-41.4" r="1.3" fill="#c9a441"/>' +
    '<path d="M-8.5,0 L-8.5,-3 L-6.6,-3 L-5,-25 L-7.6,-25 L-7.6,-27.4 L-7,-27.4 Q-7.4,-39 0,-40.4 Q7.4,-39 7,-27.4 L7.6,-27.4 L7.6,-25 L5,-25 L6.6,-3 L8.5,-3 L8.5,0 Z" fill="none" stroke="#2f2622" stroke-width="' + skyN(1 / k) + '" stroke-linejoin="round"/>' +
    '</g>';
}
// A lantern on an iron hook. The hook is fixed at (x,y) on a post that is
// already in the scene; side -1 hangs it to the left. It is the cabin lantern
// (cap, waisted glass, cage bars, base) at deck size, and it breathes.
function skyHookLamp(x, y, k, side, dur, begin) {
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + skyN(k * (side || 1)) + ' ' + k + ')">' +
    '<path d="M0,0 L6,-2.5 Q9,-3 9,0" fill="none" stroke="#3a3028" stroke-width="1.4" stroke-linecap="round"/>' +
    '<circle cx="9" cy="10" r="13" fill="#ffcc44" opacity="0.1">' + skyAn('opacity', '0.06;0.15;0.09;0.13;0.06', dur, begin) + '</circle>' +
    '<g>' + skyMv('rotate', '-2 9 0;2 9 0;-2 9 0', skyN(dur + 2.3), begin) +
    '<path d="M9,0 L9,2.4" stroke="#b89030" stroke-width="1"/>' +
    '<path d="M4,5 Q9,0.6 14,5 Q9,6.8 4,5 Z" fill="#c9a441"/>' +
    '<path d="M4.8,5.4 Q3,11 4.8,16.4 Q9,18 13.2,16.4 Q15,11 13.2,5.4 Q9,4.2 4.8,5.4 Z" fill="#ffcc44" opacity="0.3"/>' +
    '<ellipse cx="9" cy="11" rx="2.6" ry="3.8" fill="#ffcc44" opacity="0.8">' + skyAn('opacity', '0.6;0.92;0.68;0.84;0.6', skyN(dur - 0.9), begin) + '</ellipse>' +
    '<path d="M9,8 Q7.8,11 9,13.6 Q10.2,11 9,8 Z" fill="#fff0b8" opacity="0.85"/>' +
    '<path d="M4.8,5.4 Q3,11 4.8,16.4 M13.2,5.4 Q15,11 13.2,16.4" fill="none" stroke="#a8802c" stroke-width="0.9"/>' +
    '<path d="M4.4,16.2 Q9,19 13.6,16.2 Q12.8,19.6 9,20 Q5.2,19.6 4.4,16.2 Z" fill="#a8802c"/>' +
    '</g></g>';
}
// Ballast: two canvas sandbags slumped on the deck, tied at the neck.
function skySandbags(x, y, k) {
  var bag = function (dx, rot) {
    return '<g transform="translate(' + dx + ' 0) rotate(' + rot + ')">' +
      '<path d="M-7,0 Q-9.4,-6 -5.4,-10 L-2,-11.6 L2,-11.6 L5.4,-10 Q9.4,-6 7,0 Q0,1.4 -7,0 Z" fill="#c2ab7c"/>' +
      '<path d="M1.6,-11.4 L5.4,-10 Q9.4,-6 7,0 Q4.4,0.9 2,1 Q5,-5 1.6,-11.4 Z" fill="#8a6a40" opacity="0.55"/>' +
      '<path d="M-2.4,-11.2 Q0,-10 2.4,-11.2 L3,-14 Q0,-12.6 -3,-14 Z" fill="#b8a880"/>' +
      '<path d="M-2.6,-11.4 L2.6,-11.4" stroke="#6a5020" stroke-width="1" stroke-linecap="round"/></g>';
  };
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><ellipse cx="4" cy="0.6" rx="16" ry="2.4" fill="#1e1206" opacity="0.38"/>' + bag(-4, -6) + bag(9, 9) + '</g>';
}
// A flaked coil of line on the deck, the same coil as airship_1 and airship_7.
function skyCoil(x, y, k) {
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><ellipse cx="0" cy="1.6" rx="18" ry="4" fill="#1e1206" opacity="0.35"/>' +
    '<g fill="none" stroke="#8a7040" stroke-width="2.2"><ellipse cx="0" cy="0" rx="15" ry="4"/><ellipse cx="0" cy="-0.5" rx="10.5" ry="2.8"/><ellipse cx="0" cy="-0.9" rx="6" ry="1.7"/></g>' +
    '<path d="M-14,-1.4 Q0,-5.4 14,-1.4 M-10,-1.6 Q0,-4 10,-1.6" fill="none" stroke="#c4a860" stroke-width="0.6" opacity="0.4"/>' +
    '<path d="M15,0 Q22,3 30,2" fill="none" stroke="#8a7040" stroke-width="2.2" stroke-linecap="round"/></g>';
}
// The one small living thing: a moth working round a lamp.
function skyMoth(x, y, dur, begin) {
  return '<g transform="translate(' + x + ' ' + y + ')"><g>' + skyMv('translate', '0,0;7,-4;11,3;3,7;-6,4;-8,-4;0,0', dur, begin) +
    '<g>' + skyMv('rotate', '-14 0 0;12 0 0;-8 0 0;16 0 0;-14 0 0', skyN(dur * 0.47), begin) +
    '<path d="M0,0 Q-3,-3.4 -4.4,-0.6 Q-2.6,1 0,0 Z" fill="#e8dcc0" opacity="0.85"/><path d="M0,0 Q3,-3.4 4.4,-0.6 Q2.6,1 0,0 Z" fill="#ddd0b0" opacity="0.85"/>' +
    '<path d="M0,-1 L0,1.4" stroke="#4a3a2a" stroke-width="0.9" stroke-linecap="round"/></g></g></g>';
}
// The cabin's mug, steaming. Origin is the middle of its foot.
function skyMug(x, y, k, d1, d2) {
  var steam = function (a, b, w, lo, hi, da, db, bg) {
    return '<path d="' + a + '" fill="none" stroke="#fff4e0" stroke-width="' + w + '" opacity="' + hi + '">' +
      skyAn('opacity', lo + ';' + hi + ';' + lo, da, bg) + skyAn('d', a + ';' + b + ';' + a, db, bg) + '</path>';
  };
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' +
    '<ellipse cx="0" cy="0.6" rx="9" ry="3.4" fill="#241608" opacity="0.35"/>' +
    '<path d="M-7,-9.4 Q-7,-0.4 0,0.2 Q7,-0.4 7,-9.4 Q0,-11.4 -7,-9.4 Z" fill="#e8dcc0"/>' +
    '<path d="M3,-10 Q7,-9.6 7,-9.4 Q7,-0.4 0,0.2 Q4.4,-3 3,-10 Z" fill="#c2ab7c" opacity="0.6"/>' +
    '<path d="M7,-7.4 Q13,-6.4 12,-3.4 Q11,-0.4 6,-1" fill="none" stroke="#e8dcc0" stroke-width="1.5"/>' +
    '<ellipse cx="0" cy="-9.4" rx="7" ry="2.2" fill="#4a2c14" opacity="0.8"/>' +
    steam('M-3,-11.4 Q-6,-19.4 -2,-27.4', 'M-3,-11.4 Q1,-19.4 -4,-27.4', 1.1, 0.08, 0.24, d1, d2, 0) +
    steam('M3,-12.4 Q6,-20.4 2,-28.4', 'M3,-12.4 Q0,-20.4 4,-28.4', 1, 0.06, 0.19, skyN(d1 + 0.9), skyN(d2 + 1.1), 0.7) +
    '</g>';
}

// ---- airship_0: the ship at her mooring, seen from the ground --------------
// The whole ship rides on her tether by a unit and a half. Every group that
// is part of the ship carries this same loop, so they move as one.
function sky0Bob() { return skyMv('translate', '0,0;0,-1.6;0,0', 7.6); }
function sky0Tether(d0, d1) { return skyAn('d', d0 + ';' + d1 + ';' + d0, 7.6); }
function sky0Far() {
  var s = skyStars([[88, 22, 0.8, 0.45], [128, 6, 0.7, 0.35], [262, 8, 0.8, 0.4], [392, 24, 0.9, 0.45], [470, 34, 0.7, 0.3],
    [488, 8, 0.9, 0.4], [16, 40, 0.7, 0.3], [372, 6, 0.7, 0.35], [226, 22, 0.6, 0.3], [60, 8, 0.7, 0.35], [430, 10, 0.6, 0.3], [308, 4, 0.6, 0.3]]);
  // the land under her, two ridges deep in the horizon haze, and a few lit windows
  s += '<path d="M0,252 Q40,246 86,250 Q140,243 200,249 Q262,244 320,250 Q384,245 440,249 Q474,246 500,250 L500,260 L0,260 Z" fill="#a87a74" opacity="0.42"/>' +
    '<path d="M0,257 Q70,252 150,256 Q250,250 340,256 Q430,252 500,256 L500,260 L0,260 Z" fill="#6e5f86" opacity="0.5"/>' +
    '<circle cx="304" cy="254.6" r="0.9" fill="#ffcc44" opacity="0.7">' + skyAn('opacity', '0.4;0.8;0.5;0.75;0.4', 5.3) + '</circle>' +
    '<circle cx="311" cy="255.6" r="0.8" fill="#ffcc44" opacity="0.6"/>' +
    '<circle cx="418" cy="253.2" r="0.8" fill="#ffcc44" opacity="0.6">' + skyAn('opacity', '0.35;0.7;0.45;0.35', 6.7, 1.1) + '</circle>';
  // far cloud lenses, paler and thinner the nearer they sit to the horizon
  s += skyLens(52, 198, 44, 3, '#f6c88a', 0.26) + skyLens(430, 200, 36, 2.4, '#f6c88a', 0.24) + skyLens(352, 243, 50, 2.6, '#f6c88a', 0.22) +
    skyLens(96, 241, 40, 2.2, '#f2c08a', 0.24) + skyLens(250, 222, 30, 1.8, '#f2b878', 0.2) + skyLens(470, 238, 28, 1.6, '#f2b878', 0.2);
  // small far clouds in three stepped values: high and cool, middle rose, low and warm
  s += skyDrift(skyCloudlet(462, 44, 0.38, 0.6, '#7c6a94', '#5a4e7c', '#c69a9a') + skyCloudlet(412, 152, 0.5, 0.7), -6, 8.6) +
    skyDrift(skyCloudlet(108, 184, 0.46, 0.6, '#e6a87e', '#cf9078', '#f2c08a') + skyCloudlet(336, 204, 0.34, 0.5, '#e6a87e', '#cf9078', '#f2c08a'), 7, 9, 1.4);
  s += skyDrift(skyCloudlet(22, 150, 0.4, 0.55) + skyCloudlet(484, 128, 0.34, 0.5, '#7c6a94', '#5a4e7c', '#c69a9a'), 5, 7.4, 2.2);
  s += skyFarShip(452, 184, 0.09, 6.8, 0.6, 0.8) + skyFarBalloon(146, 208, 0.9, 5.9, 1.5);
  s += skyBirds(18, 96, 1, 6, 7, 8.2, '#501c27', 0.55);
  // more of the wind, sliding
  s += '<g stroke="#f6dcc0" stroke-width="1" opacity="0.18">' + skyMv('translate', '0,0;12,0;0,0', 5.8) +
    '<line x1="212" y1="228" x2="298" y2="226"/><line x1="388" y1="216" x2="462" y2="214"/><line x1="8" y1="170" x2="64" y2="169"/></g>';
  return s;
}
function sky0Envelope() {
  var s = '<g clip-path="url(#a0EnvClip)">';
  // gore seams from nose to tail, each with a lit lap above it
  [4, 100, 152].forEach(function (K) {
    s += '<path d="M126,88 Q250,' + K + ' 378,86" fill="none" stroke="#8a1e1e" stroke-width="1" opacity="0.45"/>' +
      '<path d="M126,86.6 Q250,' + (K - 1.6) + ' 378,84.6" fill="none" stroke="#d84a42" stroke-width="0.8" opacity="0.5"/>';
  });
  // panel seams between the gold bands
  s += '<path d="M150,62 Q153,90 152,116 M203,40 Q206,88 203,134 M262,34 Q265,86 262,140 M322,42 Q325,86 322,130 M350,52 Q352,86 350,118" fill="none" stroke="#8a1e1e" stroke-width="0.8" opacity="0.35"/>';
  // the dusk catching the upper-left shoulder
  s += '<path d="M148,68 Q196,44 262,39 Q204,50 160,74 Z" fill="#f2c6a0" opacity="0.14"/>';
  // load patches where the suspension cables are sewn in
  [[196, 128], [232, 136], [272, 136], [306, 130]].forEach(function (p) {
    s += '<path d="M' + (p[0] - 5) + ',' + (p[1] - 8) + ' L' + (p[0] + 5) + ',' + (p[1] - 8) + ' L' + p[0] + ',' + (p[1] + 1) + ' Z" fill="#9a2222"/>';
  });
  // the rope girdle the cables hang from, scalloped between them
  s += '<path d="M176,124 Q186,132 196,128 Q214,138 232,136 Q252,141 272,136 Q290,138 306,130 Q316,130 323,121" fill="none" stroke="#6a5020" stroke-width="0.9" opacity="0.6"/>';
  // two stitched canvas patches
  [[210, 106, -6, 1], [336, 110, 8, 0.8]].forEach(function (p) {
    s += '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ') scale(' + p[3] + ')">' +
      '<path d="M-8,-5 Q0,-6 8,-5 L9,5 Q0,6 -9,5 Z" fill="#b02828"/>' +
      '<path d="M-6.6,-3.6 Q0,-4.6 6.6,-3.6 L7.4,3.6 Q0,4.6 -7.4,3.6 Z" fill="none" stroke="#f4c850" stroke-width="0.6" stroke-dasharray="1.4 1.6" opacity="0.75"/></g>';
  });
  // the laced nose cone
  s += '<path d="M146,60 Q139,88 146,116" fill="none" stroke="#8a1e1e" stroke-width="1.2" opacity="0.45"/>' +
    '<path d="M141,64 Q134,88 141,112" fill="none" stroke="#e8a820" stroke-width="1" stroke-dasharray="1.5 2.6" opacity="0.7"/>';
  // rivets down each gold band
  s += '<g fill="#f4c850" opacity="0.85">';
  [[172, 176, 176, 48, 124], [232, 234, 232, 37, 138], [292, 294, 292, 38, 136]].forEach(function (b) {
    [0.16, 0.39, 0.62, 0.85].forEach(function (t) {
      s += '<circle cx="' + skyQ(b[0], b[1], b[2], t) + '" cy="' + skyN(b[3] + (b[4] - b[3]) * t) + '" r="0.9"/>';
    });
  });
  return s + '</g></g>';
}
function sky0Fins() {
  return '<g fill="none" stroke="#8a1e1e" stroke-width="0.9" opacity="0.55">' +
    '<path d="M376,78 Q396,56 410,44"/><path d="M380,82 Q398,66 408,56"/>' +
    '<path d="M378,94 Q398,116 412,128"/><path d="M382,90 Q400,106 410,118"/></g>' +
    '<g fill="#f4c850" opacity="0.8"><circle cx="386" cy="86.6" r="0.8"/><circle cx="398" cy="86.8" r="0.8"/><circle cx="410" cy="87" r="0.8"/></g>' +
    '<path d="M372,74 Q378,86 372,98" fill="none" stroke="#e8a820" stroke-width="1" stroke-dasharray="1.5 2.4" opacity="0.6"/>';
}
function sky0Hull() {
  var s = '';
  // butt joints in the planking, and the iron straps at bow and stern
  s += '<path d="M204,180 L205,191 M222,192 L223,203 M288,193 L288,204 M316,179 L315,190 M258,199 L258,210 M190,170 L191,179" fill="none" stroke="#6a5020" stroke-width="0.9" opacity="0.6"/>' +
    '<path d="M179,168 Q185,196 199,208" fill="none" stroke="#3b3227" stroke-width="1.3" opacity="0.45"/>' +
    '<path d="M323,168 Q317,196 303,208" fill="none" stroke="#3b3227" stroke-width="1.3" opacity="0.45"/>' +
    '<path d="M186,171 Q250,178 316,171" fill="none" stroke="#c4a860" stroke-width="0.8" opacity="0.3"/>' +
    '<path d="M202,207 Q250,213.4 300,207" fill="none" stroke="#c4a860" stroke-width="0.8" opacity="0.3"/>';
  // grain along the strakes
  s += '<g fill="none" stroke="#624a25" stroke-width="0.7" opacity="0.4">' +
    '<path d="M192,184 Q204,186.4 216,187"/><path d="M308,186.6 Q314,186 320,184.6"/><path d="M206,196.4 Q216,198 226,198.6"/>' +
    '<path d="M286,208.4 Q296,207 304,205"/><path d="M212,172.6 Q222,173.6 232,174"/><path d="M222,207.6 Q232,209.4 244,210"/></g>';
  // a second row of fastenings low on the hull
  s += '<g fill="#d0b16a" opacity="0.55"><circle cx="204" cy="203.6" r="0.9"/><circle cx="238" cy="207.6" r="0.9"/><circle cx="268" cy="207.8" r="0.9"/><circle cx="298" cy="203.8" r="0.9"/>' +
    '<circle cx="190" cy="186" r="0.9"/><circle cx="312" cy="189" r="0.9"/></g>';
  // ballast: two sandbags slung on the side, each on its own short cord
  [[219, 170, 1], [321, 168, 0.9]].forEach(function (b) {
    s += '<g transform="translate(' + b[0] + ' ' + b[1] + ') scale(' + b[2] + ')">' +
      '<path d="M0,-4 L0,3" stroke="#8a7040" stroke-width="1.1"/>' +
      '<path d="M-2,3 Q-6.4,8 -5,13 Q0,15.6 5,13 Q6.4,8 2,3 Z" fill="#c2ab7c"/>' +
      '<path d="M1,3.4 Q5.6,8 5,13 Q3,14.4 1.4,14.6 Q3.6,9 1,3.4 Z" fill="#8a6a40" opacity="0.55"/>' +
      '<path d="M-2.2,3.4 L2.2,3.4" stroke="#6a5020" stroke-width="1" stroke-linecap="round"/></g>';
  });
  return s;
}
function sky0Rig() {
  var s = '<g fill="none" stroke="#c4a860" stroke-width="0.8" opacity="0.8">';
  [176, 211, 249, 288, 323].forEach(function (x) {
    s += '<path d="M' + (x - 2.2) + ',151 L' + (x + 2.2) + ',151 M' + (x - 2.2) + ',153.2 L' + (x + 2.2) + ',153.2"/>';
  });
  s += '</g><g fill="#b89030">';
  [[176, 116], [211, 119], [249, 121], [288, 119], [323, 116], [196, 129], [232, 137], [272, 137], [306, 131]].forEach(function (p) {
    s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.5"/>';
  });
  // a lantern on the bow rail post, hung outboard
  return s + '</g>' + skyHookLamp(175, 157, 0.56, -1, 4.9, 0.8);
}
function sky0Ladder() {
  var s = '<g fill="#8a7040">';
  [[198.7, 180], [197.7, 194], [197.3, 208], [197.9, 222], [199.4, 236], [201, 250]].forEach(function (r) {
    s += '<circle cx="' + r[0] + '" cy="' + r[1] + '" r="1.3"/><circle cx="' + skyN(r[0] + 16) + '" cy="' + r[1] + '" r="1.3"/>';
  });
  return s + '</g>';
}
function sky0Post() {
  return '<g fill="none" stroke="#4a3018" stroke-width="0.8" opacity="0.6">' +
    '<path d="M63.4,138 Q62.4,180 64,226"/><path d="M69,160 Q70,204 69.4,252"/><path d="M66.4,168 L67,188"/><path d="M61.6,228 L62,250"/></g>' +
    '<g fill="#8a6a38" opacity="0.8"><circle cx="62.4" cy="152" r="0.9"/><circle cx="71.6" cy="152" r="0.9"/><circle cx="62" cy="214" r="0.9"/><circle cx="72" cy="214" r="0.9"/></g>' +
    '<path d="M59.4,125.4 Q67,119.6 74.6,125.4" fill="none" stroke="#8a6a38" stroke-width="0.9" opacity="0.6"/>' +
    // the mooring lantern, on a hook driven into the upper iron band
    skyHookLamp(75, 153, 1, 1, 4.6);
}
function sky0Ports() {
  var s = '';
  [[242, 185.4, 4.4, 0], [272, 185.4, 5.2, 0.9], [301, 183.4, 3.9, 1.7]].forEach(function (p) {
    s += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="4.4" ry="3.6" fill="#ffcc44" opacity="0.3">' + skyAn('opacity', '0.18;0.42;0.26;0.38;0.18', p[2], p[3]) + '</ellipse>';
  });
  return s;
}

// ---- airship_1: on deck at the mooring -------------------------------------
function sky1Hem(x) { var t = (x + 10) / 520; return 18 + 76 * t * (1 - t); }
function sky1Sky() {
  return skyStars([[22, 34, 0.9, 0.5], [70, 46, 0.7, 0.35], [142, 52, 0.7, 0.3], [440, 42, 0.9, 0.45], [478, 30, 0.8, 0.4], [396, 50, 0.6, 0.3], [112, 40, 0.6, 0.3]]);
}
function sky1Land() {
  var s = '';
  // the country under the mooring: a second ridge, field strips, a river
  // catching the last light, and the windows of the village the post stands in
  s += '<path d="M0,114 Q70,107 150,112 Q240,105 330,112 Q420,107 500,113 L500,118 L0,118 Z" fill="#6e5f86" opacity="0.5"/>' +
    '<path d="M40,146 Q100,141 160,145 L172,160 Q104,157 34,162 Z" fill="#6e5f86" opacity="0.22"/>' +
    '<path d="M224,140 Q270,136 320,139 L330,150 Q276,148 220,152 Z" fill="#6e5f86" opacity="0.2"/>' +
    '<path d="M372,150 Q430,146 496,150 L500,166 Q436,162 366,166 Z" fill="#6e5f86" opacity="0.2"/>' +
    '<path d="M0,134 Q120,128 250,133 Q380,128 500,134 M90,144 L78,160 M132,144 L126,159 M270,138 L266,150 M430,148 L436,164" fill="none" stroke="#5a4e7c" stroke-width="0.7" opacity="0.4"/>' +
    '<path d="M298,118 Q326,126 308,138 Q292,148 322,162 Q346,170 338,180" fill="none" stroke="#f2b878" stroke-width="1.6" opacity="0.35"/>' +
    '<path d="M300,119 Q322,126 309,136" fill="none" stroke="#ffe0a0" stroke-width="0.7" opacity="0.4">' + skyAn('opacity', '0.2;0.5;0.3;0.2', 6.1) + '</path>';
  s += '<circle cx="180" cy="142.4" r="0.9" fill="#ffcc44" opacity="0.7">' + skyAn('opacity', '0.4;0.85;0.5;0.75;0.4', 5.3) + '</circle>' +
    '<circle cx="190.6" cy="144.4" r="0.8" fill="#ffcc44" opacity="0.6"/>' +
    '<circle cx="404" cy="129.4" r="0.8" fill="#ffcc44" opacity="0.6">' + skyAn('opacity', '0.35;0.7;0.45;0.35', 6.7, 1.1) + '</circle>';
  // far cloud lenses and two small far clouds, stepped paler toward the horizon
  s += skyLens(180, 100, 34, 2, '#f6c88a', 0.24) + skyLens(262, 92, 26, 1.6, '#f2b878', 0.22) + skyLens(446, 116, 30, 1.8, '#f6c88a', 0.22) +
    skyDrift(skyCloudlet(150, 86, 0.36, 0.6, '#e6a87e', '#cf9078', '#f2c08a') + skyCloudlet(250, 72, 0.3, 0.5, '#7c6a94', '#5a4e7c', '#c69a9a'), -5, 8.6, 0.5);
  s += skyFarShip(126, 68, 0.075, 6.8, 0.6, 0.8);
  s += skyBirds(238, 64, 0.9, 5, 11, 8.2, '#501c27', 0.5);
  return s;
}
function sky1Post() {
  return '<g fill="none" stroke="#4a3018" stroke-width="0.8" opacity="0.6"><path d="M34.4,76 Q33.6,110 34.6,160"/><path d="M40,98 Q41,130 40.4,172"/><path d="M37.4,104 L37.8,120"/></g>' +
    '<path d="M43.2,68 L45,180 L46,180 L45,66 Z" fill="#4a3018" opacity="0.7"/>' +
    '<g fill="#8a6a38" opacity="0.8"><circle cx="33" cy="93.4" r="0.8"/><circle cx="43" cy="93.4" r="0.8"/></g>' +
    // the same mooring lantern as airship_0, seen from the ship's side of the post
    skyHookLamp(31, 94, 0.9, -1, 4.6);
}
function sky1Belly() {
  return skyBelly({ ey: sky1Hem, top: -2,
    seams: [[14, 14], [50, 50], [130, 130], [170, 170], [210, 210], [290, 290], [330, 330], [370, 370], [450, 450], [486, 486]],
    hoops: [[90, 90, 1], [250, 250, 1.1], [410, 410, 1]], grom: [60, 200, 368, 440], patch: [306, 20, -5] });
}
function sky1Rig() {
  var s = '<g fill="none" stroke="#c4a860" stroke-width="0.9" opacity="0.8">';
  [[82, 127], [218, 126.4], [354, 126.4], [422, 127]].forEach(function (p) {
    s += '<path d="M' + (p[0] - 3) + ',' + skyN(p[1] - 3.2) + ' L' + (p[0] + 2.4) + ',' + skyN(p[1] - 2.6) + ' M' + (p[0] - 2.6) + ',' + skyN(p[1] - 0.8) + ' L' + (p[0] + 2.8) + ',' + skyN(p[1] - 0.2) + '"/>';
  });
  return s + '</g>';
}
function sky1Rail() {
  var s = '', ys = [132, 131, 130, 130, 130, 130, 131, 132];
  [11, 79, 147, 215, 283, 351, 419, 487].forEach(function (x, i) {
    var y = ys[i];
    // each post: a shade down its far side, a lit edge toward the glow, a turned collar
    s += '<path d="M' + (x + 4.2) + ',' + (y + 5) + ' L' + (x + 6) + ',' + (y + 5) + ' L' + (x + 6) + ',' + (y + 44) + ' L' + (x + 4.2) + ',' + (y + 44) + ' Z" fill="#5f3f18" opacity="0.55"/>' +
      '<path d="M' + (x + 0.7) + ',' + (y + 6) + ' L' + (x + 0.7) + ',' + (y + 43) + '" stroke="#c49a4a" stroke-width="0.9" opacity="0.35"/>' +
      '<path d="M' + (x - 1) + ',' + (y + 28) + ' L' + (x + 7) + ',' + (y + 28) + ' L' + (x + 7) + ',' + (y + 30.4) + ' L' + (x - 1) + ',' + (y + 30.4) + ' Z" fill="#7a5424"/>';
  });
  // scarf joints and bolts in the top rail, a brass band where it is spliced
  s += '<path d="M178,126.6 L181,131.6 M316,126.4 L319,131.4 M452,127.6 L455,132.6" fill="none" stroke="#5f3f18" stroke-width="0.9" opacity="0.7"/>' +
    '<g fill="#c49a4a" opacity="0.7"><circle cx="14" cy="132" r="0.9"/><circle cx="150" cy="130" r="0.9"/><circle cx="218" cy="129.6" r="0.9"/><circle cx="354" cy="130" r="0.9"/><circle cx="422" cy="131" r="0.9"/><circle cx="490" cy="132" r="0.9"/></g>' +
    '<path d="M244,125 L250,125 L250,131 L244,131 Z" fill="#a8802c"/><path d="M244,125 L250,125 L250,126.6 L244,126.6 Z" fill="#e0b45a" opacity="0.7"/>';
  return s;
}
function sky1Deck() {
  var s = skyDeckWood(250, 105, function (x, y) { return y > 183 && y < 256; }, 20, 5, 9);
  // treenails at the butt joints that were already there
  s += '<g fill="#33200e" opacity="0.5">';
  [[156, 198], [178, 198], [264, 188.4], [282, 188.4], [333, 212], [359, 212], [63, 233.6], [101, 233.6], [397, 231.6], [433, 231.6], [225, 243.6], [259, 243.6]].forEach(function (p) {
    s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="0.9"/>';
  });
  s += '</g>';
  // wear where feet cross from the ladder to the cabin door
  s += skyLens(214, 204, 46, 4, '#c49a4a', 0.1) + skyLens(360, 238, 54, 5, '#c49a4a', 0.08) + skyLens(96, 222, 36, 3.4, '#c49a4a', 0.08);
  // the lantern's pool on the planks by the stores
  s += skyPool('asx1Pool', 446, 218, 46, 11, 4.4);
  // the binnacle by the rail, and ballast set down beside the stores
  s += skyBinnacle(62, 211, 1.22, 5.2) + skySandbags(392, 186, 0.8);
  return s;
}
function sky1Fore() {
  // FOREGROUND: a stores crate in the near corner, cropped by the frame, with
  // a coil of line dropped on it. It stands on the deck in front of everything.
  var crate = { x: 16, y: 281, size: 52, biome: 'skyship' };
  var top = bcArt.anchors('crate', crate).top;
  return bcArt.prop('crate', crate) + skyCoil(skyN(top.cx - 2), skyN(top.cy + 0.6), 0.74) + skyMoth(452, 168, 6.6, 0.4);
}

// ---- airship_7: at the rail, under way --------------------------------------
function sky7Hem(x) { var t = (x + 5) / 510; return (1 - t) * (1 - t) * 40 + 2 * t * (1 - t) * 62 + t * t * 79; }
function sky7Lean(x) { return skyN(x - 6 + 4 * x / 446); }
function sky7Sky() {
  return skyStars([[28, 54, 0.9, 0.5], [92, 60, 0.7, 0.35], [118, 78, 0.6, 0.3], [226, 72, 0.8, 0.4], [250, 86, 0.6, 0.3], [60, 82, 0.6, 0.3]]);
}
function sky7Far() {
  var s = '';
  // the far island gets a lit face, a shade face and one lamp
  s += '<path d="M362,104 Q372,107 380,98 Q376,106 370,112 L356,112 Z" fill="#f2c08a" opacity="0.3"/>' +
    '<path d="M390,104 Q400,103 408,112 L392,112 Z" fill="#5a4e7c" opacity="0.4"/>' +
    '<circle cx="384" cy="109.6" r="0.8" fill="#ffcc44" opacity="0.7">' + skyAn('opacity', '0.4;0.85;0.5;0.75;0.4', 5.3) + '</circle>';
  // the cloud sea in stepped values: thin pale lenses at the horizon
  s += skyLens(120, 114, 60, 2, '#f6c88a', 0.3) + skyLens(250, 118, 44, 2.2, '#f6c88a', 0.26) + skyLens(462, 118, 40, 2, '#f6c88a', 0.3) +
    skyLens(40, 122, 36, 2.4, '#f2c08a', 0.26);
  // the sun's road across the cloud tops, shimmering
  s += '<path d="M330,116 Q372,119 414,124 Q372,128 330,126 Q288,128 246,124 Q288,119 330,116 Z" fill="#ffd070" opacity="0.22">' + skyAn('opacity', '0.14;0.28;0.18;0.14', 6.4) + '</path>' +
    '<path d="M330,128 Q380,132 432,138 Q380,142 330,140 Q280,142 228,138 Q280,132 330,128 Z" fill="#ffbc50" opacity="0.14">' + skyAn('opacity', '0.08;0.18;0.1;0.08', 7.3, 0.9) + '</path>';
  s += skyFarShip(82, 94, 0.08, 6.8, 0.6, 0.8);
  s += skyBirds(424, 96, 0.85, 6, 13, 8.2, '#501c27', 0.5);
  return s;
}
function sky7Mid() {
  // nearer cloud tops below the rail line: bigger, cooler underneath, each
  // layer drifting at its own tempo
  return skyDrift(skyCloudlet(60, 152, 0.9, 0.7, '#e6a87e', '#b08aa2', '#f2c08a') + skyCloudlet(252, 142, 0.6, 0.6, '#e6a87e', '#b08aa2', '#f2c08a'), -8, 7.8) +
    skyDrift(skyCloudlet(110, 176, 1.1, 0.6, '#b08aa2', '#8e769a', '#e6a87e') + skyCloudlet(304, 158, 0.5, 0.5, '#b08aa2', '#8e769a', '#e6a87e') +
      skyCloudlet(442, 134, 0.42, 0.55, '#e6a87e', '#b08aa2', '#f2c08a'), 9, 9, 1.2);
}
function sky7Belly() {
  var seam = function (x) { return [x, sky7Lean(x)]; };
  return skyBelly({ ey: sky7Hem, top: -5,
    seams: [seam(20), seam(120), seam(170), seam(272), seam(358), seam(420), seam(474)],
    hoops: [[70, 64, 1.1], [220, 214, 1], [320, 316, 0.9], [392, 389, 0.8], [446, 444, 0.7]], grom: [13, 263, 337, 392, 435], patch: [140, 26, 5] });
}
function sky7Rail() {
  var s = '', posts = [[33.3, 44.7, 193, 234], [181.4, 190.6, 178.5, 210.5], [285.2, 292.8, 168.3, 194.2], [359.7, 366.3, 161, 182.5],
    [415, 421, 155.5, 173.7], [458.4, 463.6, 151.3, 166.9], [494.6, 499.4, 147.7, 161.2]];
  posts.forEach(function (p) {
    var w = p[1] - p[0], x2 = p[1];
    s += '<path d="M' + skyN(x2 - w * 0.3) + ',' + skyN(p[2] + w) + ' L' + x2 + ',' + skyN(p[2] + w) + ' L' + x2 + ',' + p[3] + ' L' + skyN(x2 - w * 0.3) + ',' + p[3] + ' Z" fill="#5f3f18" opacity="0.55"/>' +
      '<ellipse cx="' + skyN((p[0] + p[1]) / 2 + w * 0.3) + '" cy="' + skyN(p[3] + 0.4) + '" rx="' + skyN(w * 0.9) + '" ry="' + skyN(Math.max(1, w * 0.17)) + '" fill="#1e1206" opacity="0.35"/>';
  });
  // lashings where each rigging line is made fast at a post top
  s += '<g fill="none" stroke="#c4a860" stroke-width="0.9" opacity="0.8">';
  [[39, 191], [289, 166.4], [363, 159.4], [418, 154], [461, 150]].forEach(function (p) {
    s += '<path d="M' + (p[0] - 3) + ',' + skyN(p[1] - 3) + ' L' + (p[0] + 2.6) + ',' + skyN(p[1] - 3.6) + ' M' + (p[0] - 2.6) + ',' + skyN(p[1] - 0.8) + ' L' + (p[0] + 3) + ',' + skyN(p[1] - 1.4) + '"/>';
  });
  s += '</g>';
  // scarf joints in the top rail and a brass band at the splice
  var yt = function (x) { return 195 - 0.0992 * x; }, th = function (x) { return 8 - 0.0096 * x; };
  s += '<g fill="none" stroke="#5f3f18" stroke-width="0.9" opacity="0.7">';
  [112, 240, 330, 440].forEach(function (x) {
    s += '<path d="M' + x + ',' + skyN(yt(x) + 1) + ' L' + (x + 2.6) + ',' + skyN(yt(x) + th(x) - 0.6) + '"/>';
  });
  s += '</g>';
  s += '<path d="M70,' + skyN(yt(70)) + ' L76,' + skyN(yt(76)) + ' L76,' + skyN(yt(76) + th(76)) + ' L70,' + skyN(yt(70) + th(70) + 0.3) + ' Z" fill="#a8802c"/>' +
    '<path d="M70,' + skyN(yt(70)) + ' L76,' + skyN(yt(76)) + ' L76,' + skyN(yt(76) + 1.8) + ' L70,' + skyN(yt(70) + 1.8) + ' Z" fill="#e0b45a" opacity="0.7"/>';
  return s;
}
function sky7Deck() {
  var s = skyDeckWood(820, 110, function (x, y) { return y > 246 - 0.1586 * x && y < 256; }, 20, 9, 11);
  s += '<g fill="#33200e" opacity="0.5"><circle cx="94.6" cy="237" r="1"/><circle cx="99.6" cy="241.4" r="1"/><circle cx="261" cy="213" r="0.9"/><circle cx="265.4" cy="216.4" r="0.9"/>' +
    '<circle cx="401" cy="200.6" r="0.8"/><circle cx="404.6" cy="203.4" r="0.8"/><circle cx="329" cy="226" r="0.9"/><circle cx="333.4" cy="230" r="0.9"/></g>';
  s += '<path d="M120,236 Q200,222 290,214 Q200,232 120,244 Z" fill="#c49a4a" opacity="0.09"/>' +
    '<path d="M250,246 Q340,228 440,214 Q350,238 262,256 Z" fill="#c49a4a" opacity="0.08"/>';
  // the lantern's pool on the planks round the barrel
  s += skyPool('asx7Pool', 330, 204, 40, 9, 4.4);
  // ballast against the foot of the rail, far along the deck
  s += skySandbags(432, 180, 0.6);
  return s;
}
function sky7Fore() {
  // FOREGROUND: a stores crate in the near corner, cropped by the frame, with
  // somebody's mug left on it. It stands on the deck in front of everything.
  var crate = { x: 468, y: 284, size: 54, biome: 'skyship' };
  var top = bcArt.anchors('crate', crate).top;
  return bcArt.prop('crate', crate) + skyMug(skyN(top.cx - 6), skyN(top.cy + 1), 0.95, 3.4, 5.1) + skyMoth(336, 160, 6.6, 0.4);
}

// ---- airship_8: the farewell deck at sunset ---------------------------------
function sky8Sky() {
  var s = '<g fill="#e8effa">';
  [[98, 8, 0.7, 0.35], [152, 44, 0.6, 0.25], [262, 18, 0.7, 0.3], [318, 8, 0.8, 0.35], [356, 30, 0.6, 0.25], [412, 14, 0.8, 0.35], [456, 36, 0.6, 0.25], [484, 12, 0.9, 0.4], [14, 48, 0.6, 0.25]].forEach(function (p) {
    s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" opacity="' + p[3] + '"/>';
  });
  s += '</g>';
  // a second ship heading home across the afterglow, and birds going with it
  s += skyFarShip(462, 104, 0.085, 6.8, 0.6, 0.8, '#8a6290', '#d88a52', '#5a4e7c');
  s += skyBirds(246, 84, 0.95, 6, 17, 8.2, '#5a3c14', 0.5);
  return s;
}
function sky8Far() {
  var s = '';
  // the sun's halo, breathing
  s += '<ellipse cx="375" cy="135" rx="78" ry="44" fill="url(#sunGlow5)" opacity="0.3">' + skyAn('opacity', '0.16;0.4;0.24;0.16', 7.4) + '</ellipse>';
  // far cloud lenses in stepped values, drifting at two tempos
  s += skyDrift(skyLens(60, 148, 40, 2.2, '#ffe0a4', 0.24) + skyLens(196, 160, 46, 2, '#f4c878', 0.22) + skyLens(470, 142, 34, 2, '#ffe0a4', 0.24), -7, 8.6) +
    skyDrift(skyLens(30, 110, 30, 2, '#e0a870', 0.2) + skyLens(444, 120, 36, 2.4, '#e0a870', 0.22) + skyLens(300, 116, 24, 1.6, '#f4c878', 0.2), 6, 9, 1.3);
  // glints on the sea under the sun's road
  s += '<g fill="none" stroke="#ffd070" stroke-width="0.9" stroke-linecap="round" opacity="0.4">' + skyAn('opacity', '0.2;0.5;0.3;0.45;0.2', 4.7) +
    '<path d="M344,172 L356,172"/><path d="M372,176 L388,176"/><path d="M398,170 L408,170"/><path d="M360,182 L370,182"/></g>' +
    '<g fill="none" stroke="#ffbc50" stroke-width="0.8" stroke-linecap="round" opacity="0.3">' + skyAn('opacity', '0.14;0.36;0.2;0.14', 5.6, 0.8) +
    '<path d="M324,178 L334,178"/><path d="M412,180 L424,180"/><path d="M384,186 L396,186"/><path d="M300,186 L312,186"/></g>';
  return s;
}
function sky8Island() {
  // surf on the near shore, an islet off the spit, and the harbour lights
  return '<path d="M132,193.4 Q160,197.6 190,198 Q222,197.4 244,192.6" fill="none" stroke="#fff4c4" stroke-width="0.8" opacity="0.32">' + skyAn('opacity', '0.18;0.4;0.24;0.18', 6.3) + '</path>' +
    '<path d="M262,188 Q268,185.6 276,187.6 Q270,190.4 262,188 Z" fill="#5c8046" opacity="0.3"/>' +
    '<path d="M258,189.6 Q268,192.4 280,189.4" fill="none" stroke="#fff4c4" stroke-width="0.6" opacity="0.25"/>' +
    '<path d="M150,184.6 Q160,182.6 170,183.6 M196,182.4 Q206,183 214,185" fill="none" stroke="#3f6234" stroke-width="0.8" opacity="0.3"/>' +
    '<circle cx="186" cy="190.6" r="0.8" fill="#ffd888" opacity="0.7">' + skyAn('opacity', '0.4;0.85;0.5;0.75;0.4', 5.3) + '</circle>' +
    '<circle cx="192" cy="191.2" r="0.7" fill="#ffd888" opacity="0.6"/>' +
    '<circle cx="232" cy="184.4" r="0.7" fill="#ffd888" opacity="0.55">' + skyAn('opacity', '0.3;0.65;0.4;0.3', 6.7, 1.1) + '</circle>';
}
function sky8Deck() {
  var s = skyDeckWood(250, -60, function (x, y) { return y > 229 && y < 256; }, 20, 3, 8);
  // butt joints, staggered, with their treenails
  s += '<path d="M62,236 L84,235.4 M176,246 L206,245.4 M292,238 L318,238 M404,247 L432,247.6 M214,228 L232,227.8" fill="none" stroke="#33200e" stroke-width="0.8" opacity="0.35"/>' +
    '<g fill="#33200e" opacity="0.5"><circle cx="64" cy="233.8" r="0.9"/><circle cx="82" cy="233.2" r="0.9"/><circle cx="178" cy="243.6" r="1"/><circle cx="204" cy="243" r="1"/>' +
    '<circle cx="294" cy="235.8" r="0.9"/><circle cx="316" cy="235.8" r="0.9"/><circle cx="406" cy="244.6" r="1"/><circle cx="430" cy="245.2" r="1"/></g>';
  // the low sun laid along the planks, and wear in the walkway
  s += skyLens(380, 232, 70, 4, '#ffd888', 0.1) + skyLens(210, 250, 60, 4, '#c49a4a', 0.08);
  return s;
}
function sky8Rail() {
  var s = '', feet = [[27.5, 224], [99.5, 222], [185.5, 221], [277.5, 221], [363.5, 222], [441.5, 224]];
  var yr = function (x) { var u = (x - 250) / 250; return 196 - 9 * (1 - u * u); };
  feet.forEach(function (f) {
    // a shadow thrown away from the sun at each post foot, a collar, a bolt in the rail above
    var away = f[0] < 375 ? -4 : 4;
    s += '<ellipse cx="' + (f[0] + away) + '" cy="' + (f[1] + 0.8) + '" rx="7" ry="1.5" fill="#1e1206" opacity="0.35"/>' +
      '<path d="M' + (f[0] - 5) + ',' + (f[1] - 4.6) + ' Q' + f[0] + ',' + (f[1] - 3.4) + ' ' + (f[0] + 5) + ',' + (f[1] - 4.6) + '" fill="none" stroke="#5f3f18" stroke-width="1" opacity="0.6"/>' +
      '<circle cx="' + f[0] + '" cy="' + skyN(yr(f[0]) + 3) + '" r="0.9" fill="#c49a4a" opacity="0.75"/>';
  });
  // scarf joints in the top rail and a brass band at the splice
  s += '<g fill="none" stroke="#5f3f18" stroke-width="0.9" opacity="0.7">';
  [142, 232, 322, 404].forEach(function (x) { s += '<path d="M' + x + ',' + skyN(yr(x) + 1) + ' L' + (x + 2.6) + ',' + skyN(yr(x) + 5.4) + '"/>'; });
  s += '</g>';
  s += '<path d="M56,' + skyN(yr(56)) + ' L62,' + skyN(yr(62)) + ' L62,' + skyN(yr(62) + 6) + ' L56,' + skyN(yr(56) + 6) + ' Z" fill="#a8802c"/>' +
    '<path d="M56,' + skyN(yr(56)) + ' L62,' + skyN(yr(62)) + ' L62,' + skyN(yr(62) + 1.8) + ' L56,' + skyN(yr(56) + 1.8) + ' Z" fill="#e0b45a" opacity="0.7"/>';
  return s;
}
function sky8Props() {
  // the same deck furniture as the mooring deck: binnacle, ballast, a coil
  return skySandbags(34, 230, 0.85) + skyBinnacle(292, 249, 1.42, 5.2) + skyCoil(392, 247, 0.95);
}
function sky8Fore() {
  // FOREGROUND: the stores crate in the near corner with the deck lantern on it
  var crate = { x: 474, y: 286, size: 54, biome: 'skyship' };
  var top = bcArt.anchors('crate', crate).top;
  return bcArt.prop('crate', crate) + bcArt.on(top, 'lantern', { u: -0.3, biome: 'skyship', idp: 'asx8Lamp' }) + skyMoth(456, 208, 6.6, 0.4);
}

// ---- THE CABIN (airship_2, 4, 6 and the logbook shots 3 and 5) --------------
// One room. The wall dressing sits at the same coordinates in every shot:
// deckhead and knees, plank butts with their nails, grain and knots, the book
// shelf with its fiddle rail, and the lantern's glow on the wall.
function skyCabinWall(p) {
  var s = '<defs><radialGradient id="' + p + 'Glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffcc44" stop-opacity="0.26"/><stop offset="55%" stop-color="#ffcc44" stop-opacity="0.08"/><stop offset="100%" stop-color="#ffcc44" stop-opacity="0"/></radialGradient></defs>';
  // the deckhead, a step darker, with a hanging knee under the beam at every other frame
  s += '<path d="M0,0 L500,0 L500,26 Q250,20 0,26 Z" fill="#241608" opacity="0.35"/>';
  [[76, 31.2], [204, 28.6], [332, 28.8], [460, 31.6]].forEach(function (k) {
    s += '<path d="M' + (k[0] - 7) + ',' + k[1] + ' L' + (k[0] + 7) + ',' + k[1] + ' L' + (k[0] + 3) + ',' + (k[1] + 9) + ' L' + (k[0] - 3) + ',' + (k[1] + 9) + ' Z" fill="#4e3014"/>' +
      '<path d="M' + (k[0] - 7) + ',' + k[1] + ' L' + (k[0] - 3) + ',' + (k[1] + 9) + '" stroke="#8a6030" stroke-width="0.9" opacity="0.4"/>';
  });
  s += '<g fill="#a8802c" opacity="0.6">';
  [44, 108, 172, 236, 300, 364, 428].forEach(function (x) {
    var u = (x - 250) / 250;
    s += '<circle cx="' + x + '" cy="' + skyN(23.6 + 6 * u * u + 2.6) + '" r="1.2"/>';
  });
  s += '</g>';
  // plank butts, staggered bay to bay, each with a lit lower lip and four nails
  var bays = [[2, 42, 150], [46, 106, 118], [110, 170, 204], [174, 234, 126], [238, 298, 212], [302, 362, 112], [366, 426, 226], [432, 498, 104]];
  bays.forEach(function (b) {
    var m = (b[0] + b[1]) / 2, y = b[2];
    s += '<path d="M' + b[0] + ',' + y + ' Q' + m + ',' + (y - 1) + ' ' + b[1] + ',' + y + '" fill="none" stroke="#42260e" stroke-width="1.2" opacity="0.45"/>' +
      '<path d="M' + b[0] + ',' + (y + 1.4) + ' Q' + m + ',' + (y + 0.4) + ' ' + b[1] + ',' + (y + 1.4) + '" fill="none" stroke="#7a5024" stroke-width="0.8" opacity="0.3"/>' +
      '<g fill="#241608" opacity="0.5"><circle cx="' + (b[0] + 8) + '" cy="' + (y - 5) + '" r="1"/><circle cx="' + (b[1] - 8) + '" cy="' + (y - 5) + '" r="1"/>' +
      '<circle cx="' + (b[0] + 8) + '" cy="' + (y + 6) + '" r="1"/><circle cx="' + (b[1] - 8) + '" cy="' + (y + 6) + '" r="1"/></g>';
  });
  // grain, bowed with the planks, and a few knots
  s += '<g fill="none" stroke="#42260e" stroke-width="0.8" opacity="0.25" stroke-linecap="round">' +
    '<path d="M20,50 Q23,84 20,116"/><path d="M68,140 Q64,174 67,206"/><path d="M90,44 Q87,70 89,96"/><path d="M136,108 Q133,146 135,184"/>' +
    '<path d="M196,150 Q194,180 195,214"/><path d="M218,40 Q216,58 217,76"/><path d="M262,112 Q262,150 262,190"/><path d="M330,132 Q332,170 330,214"/>' +
    '<path d="M346,44 Q348,70 346,98"/><path d="M392,36 Q395,74 392,110"/><path d="M470,120 Q474,170 471,222"/><path d="M448,206 Q451,226 449,244"/></g>' +
    '<g fill="#42260e" opacity="0.3"><ellipse cx="78" cy="176" rx="2.2" ry="3.4"/><ellipse cx="280" cy="128" rx="2" ry="3"/><ellipse cx="344" cy="186" rx="2.4" ry="3.6"/><ellipse cx="482" cy="64" rx="2" ry="3.2"/></g>' +
    '<g fill="none" stroke="#7a5024" stroke-width="0.7" opacity="0.3"><path d="M75,172 Q78,170 81,173"/><path d="M341,182 Q344,180 347,183"/></g>';
  // the lantern's glow on the wall behind it, breathing
  s += '<ellipse cx="414" cy="68" rx="78" ry="64" fill="url(#' + p + 'Glow)" opacity="0.8">' + skyAn('opacity', '0.5;0.9;0.62;0.82;0.5', 5.3) + '</ellipse>' +
    '<path d="M408,22.6 L420,22.6 L419,27 L409,27 Z" fill="#a8802c"/><path d="M408,22.6 L420,22.6 L419.6,24 L408.4,24 Z" fill="#e0b45a" opacity="0.7"/>';
  // THE BOOK SHELF, with a brass fiddle rail to keep the books in when she rolls
  s += '<path d="M194,94 L292,94 L288,100 L198,100 Z" fill="#241608" opacity="0.3"/>' +
    '<path d="M204,94 L204,106 Q211,101 214,94 Z" fill="#4e3014"/><path d="M272,94 Q275,101 282,106 L282,94 Z" fill="#4e3014"/>';
  var x = 198, books = [[6, 20, '#5a2a14'], [5, 17, '#3b626c'], [7, 22, '#8a6a1a'], [5, 18, '#b03a2a'], [6, 21, '#4e6a80'], [5, 16, '#7a5024'], [7, 19, '#5a2a14']];
  books.forEach(function (b, i) {
    s += '<path d="M' + x + ',90 L' + x + ',' + (90 - b[1]) + ' L' + (x + b[0]) + ',' + (90 - b[1]) + ' L' + (x + b[0]) + ',90 Z" fill="' + b[2] + '"/>' +
      (i % 2 === 0 ? '<path d="M' + x + ',' + (90 - b[1] + 4) + ' L' + (x + b[0]) + ',' + (90 - b[1] + 4) + '" stroke="#c9a441" stroke-width="0.9" opacity="0.7"/>' : '') +
      '<path d="M' + skyN(x + 0.6) + ',' + (90 - b[1] + 1) + ' L' + skyN(x + 0.6) + ',89" stroke="#f4ecd8" stroke-width="0.6" opacity="0.2"/>';
    x += b[0] + 0.6;
  });
  // one book leaning on the row, a stoppered bottle, two rolled charts lying flat
  s += '<path d="M243,90 L249.6,71 L254.4,72.6 L249,90 Z" fill="#3b626c"/>' +
    '<path d="M262,90 L262,80 Q262,77.6 263.6,77 L263.6,73.6 L267.4,73.6 L267.4,77 Q269,77.6 269,80 L269,90 Z" fill="#4e6a80" opacity="0.85"/>' +
    '<path d="M263.2,81 L263.2,88" stroke="#b8d8d7" stroke-width="0.7" opacity="0.6"/><path d="M263.2,72 L267.8,72 L267.8,74 L263.2,74 Z" fill="#8a6a40"/>' +
    '<path d="M272,90 L272,85.6 L290,85.6 L290,90 Z" fill="#e8dcc0"/><ellipse cx="290" cy="87.8" rx="1.3" ry="2.2" fill="#b8a880"/>' +
    '<path d="M274,85.6 L274,81.8 L288,81.8 L288,85.6 Z" fill="#ddd0b0"/><ellipse cx="288" cy="83.7" rx="1.1" ry="1.9" fill="#b8a880"/>' +
    '<path d="M192,90 L294,90 L294,94 L192,94 Z" fill="#6a4420"/><path d="M192,90 L294,90 L294,91.2 L192,91.2 Z" fill="#8a6030" opacity="0.6"/>' +
    '<path d="M194,84.4 L292,84.4" stroke="#a8802c" stroke-width="1"/><path d="M194,84 L194,90 M292,84 L292,90" stroke="#a8802c" stroke-width="1.2"/>' +
    '<path d="M200,83.9 L240,83.9" stroke="#e0b45a" stroke-width="0.5" opacity="0.6"/>';
  return s;
}
// Through the port: far cloud a long way down and two birds, behind the glass.
function skyPortSky(p) {
  return '<clipPath id="' + p + 'Port"><circle cx="418" cy="166" r="28.4"/></clipPath><g clip-path="url(#' + p + 'Port)">' +
    skyDrift(skyLens(410, 188, 20, 2.4, '#f4f8ff', 0.5) + skyLens(432, 181, 13, 1.7, '#e8f0fc', 0.45) + skyLens(402, 172, 9, 1.2, '#f4f8ff', 0.3), 5, 8.2) +
    '<g fill="none" stroke="#2a6ab8" stroke-width="0.8" stroke-linecap="round" opacity="0.6">' + skyMv('translate', '0,0;-5,1.4;0,0', 7.1, 0.6) +
    '<path d="M424,156 Q426,154.4 428,156 Q430,154.4 432,156"/><path d="M433,160 Q434.6,158.8 436,160 Q437.6,158.8 439,160"/></g></g>';
}
// What holds the port shut: a hinge on one side and a brass dog on the other.
function skyPortFit() {
  return '<path d="M380,162 L385,162.6 L385,169.4 L380,170 Z" fill="#a8802c"/><path d="M380,162 L385,162.6 L385,164 L380,163.4 Z" fill="#e0b45a" opacity="0.7"/>' +
    '<circle cx="382.4" cy="166" r="0.9" fill="#5a3c12"/>' +
    '<path d="M450.6,163.2 L455.4,162 Q456.6,166 455.4,170 L450.6,168.8 Z" fill="#a8802c"/><path d="M450.6,163.2 L455.4,162 L455.8,163.4 L450.8,164.6 Z" fill="#e0b45a" opacity="0.7"/>' +
    '<circle cx="453.2" cy="166" r="1" fill="#d4b040"/>';
}
// The air in the lamplight: dust in three slow drifts, and a moth at the lamp.
function skyCabinAir() {
  var s = '', sets = [
    [[386, 96, 0.8], [402, 118, 0.6], [372, 132, 0.7]], [[440, 104, 0.7], [452, 128, 0.6], [428, 142, 0.8]], [[356, 74, 0.6], [394, 62, 0.7], [462, 80, 0.6]]];
  sets.forEach(function (set, i) {
    s += '<g fill="#fff0b8" opacity="0.3">' + skyMv('translate', '0,0;' + (i % 2 ? -5 : 6) + ',' + (4 + i * 2) + ';0,0', skyN(6.8 + i * 1.1), skyN(i * 0.9)) +
      skyAn('opacity', '0.1;0.38;0.2;0.1', skyN(5.6 + i * 1.3), skyN(i * 0.7));
    set.forEach(function (m) { s += '<circle cx="' + m[0] + '" cy="' + m[1] + '" r="' + m[2] + '"/>'; });
    s += '</g>';
  });
  return s + skyMoth(424, 58, 6.6, 0.4);
}
// airship_2, 4, 6: the cabin floor, and what stands on it.
function sky2Floor() {
  var s = '<g fill="none" stroke="#241608" stroke-width="0.7" opacity="0.4" stroke-linecap="round">' +
    '<path d="M96,242 Q93,249 90,256"/><path d="M200,240 Q199,246 198,252"/><path d="M300,241 Q301,248 302,256"/><path d="M402,242 Q405,249 408,256"/>' +
    '<path d="M20,246 Q14,252 8,258"/><path d="M484,246 Q489,252 494,258"/></g>' +
    '<path d="M88,247.6 L196,246.6 M252,251 L356,251.6 M404,246.4 L452,247" fill="none" stroke="#241608" stroke-width="0.8" opacity="0.4"/>' +
    '<g fill="#6a4420" opacity="0.55"><circle cx="92" cy="245.4" r="0.9"/><circle cx="192" cy="244.4" r="0.9"/><circle cx="256" cy="248.8" r="0.9"/><circle cx="352" cy="249.4" r="0.9"/>' +
    '<circle cx="408" cy="244.2" r="0.9"/><circle cx="448" cy="244.8" r="0.9"/></g>';
  // THE CHART BIN under the port: a staved tub with rolled charts standing in it
  s += '<g transform="translate(474 249)"><ellipse cx="1" cy="0.6" rx="14" ry="2.6" fill="#1e1206" opacity="0.4"/>' +
    '<path d="M-3,-22 L-7,-45 L-2.6,-46 L1,-22 Z" fill="#e8dcc0"/><path d="M-7,-45 L-2.6,-46 L-2.2,-44 L-6.6,-43 Z" fill="#b8a880"/>' +
    '<path d="M0,-22 L1.4,-50 L6,-50 L5,-22 Z" fill="#efe6cc"/><ellipse cx="3.7" cy="-50" rx="2.3" ry="0.9" fill="#b8a880"/>' +
    '<path d="M4,-22 L9,-41 L13,-39.6 L8.6,-22 Z" fill="#ddd0b0"/><path d="M9,-41 L13,-39.6 L12.5,-37.8 L8.5,-39.2 Z" fill="#b8a880"/>' +
    '<path d="M-9.4,0 L-11,-23 L11,-23 L9.4,0 Z" fill="#5f3a1a"/>' +
    '<path d="M-9.4,0 L-11,-23 L-7,-23 L-6,0 Z" fill="#8a5a28" opacity="0.45"/><path d="M6,0 L7,-23 L11,-23 L9.4,0 Z" fill="#241608" opacity="0.4"/>' +
    '<path d="M-3,-23 L-2.6,0 M3,-23 L2.6,0" stroke="#42260e" stroke-width="0.7" opacity="0.6"/>' +
    '<path d="M-10.7,-19 L10.7,-19 L10.5,-16.6 L-10.5,-16.6 Z" fill="#a8802c"/><path d="M-9.8,-6 L9.8,-6 L9.6,-3.6 L-9.6,-3.6 Z" fill="#a8802c"/>' +
    '<path d="M-10.7,-19 L-4,-19 L-4,-18 L-10.6,-18 Z" fill="#e0b45a" opacity="0.7"/>' +
    '<path d="M-9.4,0 L-11,-23 L11,-23 L9.4,0 Z" fill="none" stroke="#241608" stroke-width="1" stroke-linejoin="round"/></g>';
  return s;
}
// airship_2, 4, 6: the chart table's own timber.
function sky2Table() {
  return '<g fill="none" stroke="#6a4420" stroke-width="0.7" opacity="0.4" stroke-linecap="round">' +
    '<path d="M108,156 Q104,166 100,176"/><path d="M296,170 Q299,175 302,180"/><path d="M276,154 Q279,160 283,166"/><path d="M206,150.6 Q206,153 206,156"/></g>' +
    '<g fill="#3c2410" opacity="0.6"><circle cx="80" cy="186" r="1"/><circle cx="296" cy="186" r="1"/><circle cx="108" cy="188.6" r="0.9"/><circle cx="266" cy="188.6" r="0.9"/></g>' +
    '<path d="M76,225.4 Q186,219.6 308,225.4" fill="none" stroke="#8a5a28" stroke-width="0.9" opacity="0.4"/>' +
    '<path d="M107,182 Q105,202 106.4,214" fill="none" stroke="#8a5a28" stroke-width="1" opacity="0.3"/>' +
    '<path d="M275,182 Q273,202 274.4,214" fill="none" stroke="#8a5a28" stroke-width="1" opacity="0.3"/>' +
    '<path d="M70,183.4 Q186,191.4 316,183.4" fill="none" stroke="#b07a3a" stroke-width="0.8" opacity="0.5"/>';
}
// airship_2, 4, 6 FOREGROUND: Simon's sea chest in the near corner, cropped by
// the frame, its lid catching the lamp. It stands on the cabin floor.
function sky2Fore() {
  return '<g transform="translate(30 266) scale(1.34)">' +
    '<ellipse cx="2" cy="0" rx="30" ry="3" fill="#1e1206" opacity="0.4"/>' +
    '<path d="M-24,0 L-24,-17 L24,-17 L24,0 Z" fill="#5f3a1a"/>' +
    '<path d="M-25,-17 Q-25,-26 0,-27 Q25,-26 25,-17 Z" fill="#66401c"/>' +
    '<path d="M-25,-17 Q-25,-26 0,-27 Q25,-26 25,-17 Q25,-23.4 0,-24.4 Q-25,-23.4 -25,-17 Z" fill="#8a5a28" opacity="0.5"/>' +
    '<path d="M14,-17 L24,-17 L24,0 L14,0 Z" fill="#241608" opacity="0.35"/>' +
    '<path d="M-25,-17 L25,-17" stroke="#241608" stroke-width="0.9" opacity="0.7"/>' +
    '<path d="M-16,-26.4 L-11,-26.8 L-11,0 L-16,0 Z" fill="#a8802c"/><path d="M11,-26.8 L16,-26.4 L16,0 L11,0 Z" fill="#a8802c"/>' +
    '<path d="M-16,-26.4 L-14.6,-26.5 L-14.6,0 L-16,0 Z" fill="#e0b45a" opacity="0.6"/><path d="M11,-26.8 L12.4,-26.7 L12.4,0 L11,0 Z" fill="#e0b45a" opacity="0.6"/>' +
    '<path d="M-3.4,-19 L3.4,-19 L3.4,-11.6 Q0,-9.6 -3.4,-11.6 Z" fill="#c9a441"/><circle cx="0" cy="-15" r="1" fill="#241608"/>' +
    '<g fill="#d4b040" opacity="0.85"><circle cx="-13.5" cy="-21" r="0.8"/><circle cx="-13.5" cy="-8" r="0.8"/><circle cx="13.5" cy="-21" r="0.8"/><circle cx="13.5" cy="-8" r="0.8"/></g>' +
    '<path d="M-24,0 L-24,-17 L-25,-17 Q-25,-26 0,-27 Q25,-26 25,-17 L24,-17 L24,0 Z" fill="none" stroke="#241608" stroke-width="1.2" stroke-linejoin="round"/></g>';
}
// airship_3 and 5: the near table's timber.
function sky3Table() {
  return '<g fill="none" stroke="#6a4420" stroke-width="0.8" opacity="0.35" stroke-linecap="round">' +
    '<path d="M30,198 Q26,214 20,232"/><path d="M56,196 Q53,205 50,214"/><path d="M118,193 Q116,198 114.6,203"/><path d="M440,196 Q445,210 452,228"/>' +
    '<path d="M470,198 Q476,212 484,230"/><path d="M388,190 Q389,192 390,194"/><path d="M344,187.4 Q345,189.6 346,192"/><path d="M8,206 Q6,212 3,220"/></g>' +
    '<g fill="none" stroke="#b07a3a" stroke-width="0.8" opacity="0.3" stroke-linecap="round"><path d="M42,202 Q39,214 34,228"/><path d="M458,202 Q463,214 469,228"/><path d="M0,196.4 Q250,186.4 500,196.4"/></g>' +
    '<ellipse cx="12" cy="200" rx="2.4" ry="1.4" fill="#6a4420" opacity="0.5"/><ellipse cx="492" cy="222" rx="2.6" ry="1.5" fill="#6a4420" opacity="0.5"/>' +
    '<g fill="#5f3a1a" opacity="0.6"><circle cx="82" cy="233.6" r="1"/><circle cx="182" cy="237.6" r="1"/><circle cx="306" cy="237.6" r="1"/><circle cx="424" cy="234.4" r="1"/>' +
    '<circle cx="88" cy="195.4" r="0.8"/><circle cx="412" cy="193.4" r="0.8"/></g>' +
    // the ring a mug left
    '<ellipse cx="444" cy="230" rx="7" ry="2.4" fill="none" stroke="#6a4420" stroke-width="0.8" opacity="0.35"/>';
}
// airship_3 and 5: the front face of the table: the drawer and its brass pulls.
function sky3Edge() {
  var pull = function (x, y) {
    return '<path d="M' + (x - 9) + ',' + y + ' Q' + x + ',' + (y - 3.4) + ' ' + (x + 9) + ',' + y + ' Q' + x + ',' + (y + 3.4) + ' ' + (x - 9) + ',' + y + ' Z" fill="#c9a441" opacity="0.85"/>' +
      '<path d="M' + (x - 7) + ',' + (y - 0.6) + ' Q' + x + ',' + (y - 2.8) + ' ' + (x + 7) + ',' + (y - 0.6) + '" fill="none" stroke="#e0b45a" stroke-width="0.7" opacity="0.7"/>';
  };
  return '<path d="M0,242.6 Q250,249.6 500,242.6" fill="none" stroke="#8a5a28" stroke-width="0.8" opacity="0.45"/>' +
    '<path d="M104,243 L104,254.6 M396,243 L396,254.6" stroke="#42260e" stroke-width="1" opacity="0.7"/>' +
    pull(176, 249.6) + pull(326, 249.6) +
    '<g fill="#42260e" opacity="0.6"><circle cx="40" cy="246.6" r="0.9"/><circle cx="460" cy="246.6" r="0.9"/></g>' +
    '<path d="M60,240.6 L66,241 M230,246.4 L236,246.6 M430,240.4 L437,240" stroke="#f0d68a" stroke-width="0.7" opacity="0.35"/>';
}
// airship_3 and 5: what else lies on the chart table. At the left edge a
// stack of two books runs off the frame (the foreground), a reading glass
// beside it; on the right the ink, the dividers and the mug from the cabin.
function sky3Desk() {
  var s = '';
  // the book stack: shadow, lower book (cover, page block, board), upper book
  s += '<path d="M-6,238 Q34,240 72,232 Q40,244 -6,243 Z" fill="#1e1206" opacity="0.35"/>' +
    '<path d="M-6,214 L58,210 L68,228 L-6,233.6 Z" fill="#3b626c"/>' +
    '<path d="M-6,233.6 L68,228 L68,232 L-6,237.6 Z" fill="#d8caa8"/><path d="M-6,237.6 L68,232 L68,233.4 L-6,239 Z" fill="#3b3227"/>' +
    '<path d="M-6,235.4 L68,229.8" stroke="#b8a880" stroke-width="0.5" opacity="0.8"/>' +
    '<path d="M-6,216.4 L57,212.4" stroke="#b8d8d7" stroke-width="0.7" opacity="0.4"/>' +
    '<path d="M2,206 L46,203.4 L54,216.4 L4,219.6 Z" fill="#8a6a1a"/>' +
    '<path d="M4,219.6 L54,216.4 L54,219.6 L4,222.8 Z" fill="#efe4c8"/><path d="M4,222.8 L54,219.6 L54,220.8 L4,224 Z" fill="#5a3c12"/>' +
    '<path d="M2,206 L46,203.4 L46.8,204.8 L2.4,207.4 Z" fill="#e0b45a" opacity="0.6"/>' +
    '<path d="M16,209 L38,207.6 L41,212.6 L18,214 Z" fill="none" stroke="#c9a441" stroke-width="0.7" opacity="0.7"/>';
  // the reading glass
  s += '<ellipse cx="98" cy="228.6" rx="9.6" ry="3" fill="#1e1206" opacity="0.3"/>' +
    '<ellipse cx="96" cy="226" rx="8.4" ry="3.8" fill="#a0d4f8" opacity="0.22"/>' +
    '<ellipse cx="96" cy="226" rx="8.4" ry="3.8" fill="none" stroke="#c9a441" stroke-width="1.6"/>' +
    '<path d="M91,224.4 Q94,222.8 98,223.2" fill="none" stroke="#f8fcff" stroke-width="0.7" opacity="0.6"/>' +
    '<path d="M103.6,228.4 L116,233" stroke="#5f3a1a" stroke-width="2.8" stroke-linecap="round"/><path d="M104,227.8 L115,231.8" stroke="#8a5a28" stroke-width="0.8" opacity="0.6" stroke-linecap="round"/>';
  // the ink bottle, its brass collar and a glint
  s += '<g transform="translate(422 205)"><ellipse cx="1" cy="0.6" rx="8" ry="2.2" fill="#1e1206" opacity="0.35"/>' +
    '<path d="M-5.4,0 L-6,-6.4 Q-6,-8.4 -3,-8.4 L3,-8.4 Q6,-8.4 6,-6.4 L5.4,0 Q0,1.2 -5.4,0 Z" fill="#3b3227"/>' +
    '<path d="M-2.6,-8.4 L-2.6,-11 L2.6,-11 L2.6,-8.4 Z" fill="#a8802c"/><path d="M-2.6,-11 L2.6,-11 L2.6,-10 L-2.6,-10 Z" fill="#e0b45a" opacity="0.7"/>' +
    '<path d="M-4.4,-6.4 Q-4.6,-3.4 -4,-1.4" fill="none" stroke="#b8d8d7" stroke-width="0.7" opacity="0.5"/></g>';
  // the brass dividers from the cabin table, set down open
  s += '<g transform="translate(232 12)"><path d="M228,193 Q222,199 217,203 Q223,201 229,196 Q235,201 240,204 Q235,199 229,193 Z" fill="#1e1206" opacity="0.3"/>' +
    '<path d="M228,190 Q223,196 218,201" fill="none" stroke="#c9a441" stroke-width="1.5" stroke-linecap="round"/>' +
    '<path d="M228,190 Q234,196 239,202" fill="none" stroke="#c9a441" stroke-width="1.5" stroke-linecap="round"/>' +
    '<path d="M228,186 Q225,188 226,190 Q228,191 230,190 Q231,188 228,186 Z" fill="#e0b45a"/></g>';
  // the mug, nearer now and still steaming
  s += skyMug(478, 212, 1.15, 3.4, 5.1);
  return s;
}
// ==== SKYSHIP DRESSING HELPERS (end) ====

// Scene 0: Boarding the Skyship. Dusk sky, lit clouds, airship from below
STORY_SCENES['airship_0'] = `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg">
<defs>
  <!-- The same dusk as the deck (airship_8 sunsetBg), caught a little
       earlier: deep blue overhead, mauve through the middle, amber at the
       horizon. Was a flat noon blue that belonged to no other airship scene. -->
  <linearGradient id="skyBg0" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#14244e"/><stop offset="34%" stop-color="#2e4a86"/><stop offset="62%" stop-color="#8a6290"/><stop offset="82%" stop-color="#d88a52"/><stop offset="100%" stop-color="#f0bc68"/>
  </linearGradient>
  <radialGradient id="a0Glow" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#ffe0a0" stop-opacity="0.45"/><stop offset="45%" stop-color="#f0a050" stop-opacity="0.18"/><stop offset="100%" stop-color="#e88020" stop-opacity="0"/>
  </radialGradient>
  <!-- mid-plane cloud body: rose base easing into one cool shade band
       underneath, a soft ramp rather than a hard cut -->
  <linearGradient id="a0ClBody" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#b48aa0"/><stop offset="52%" stop-color="#b08aa2"/><stop offset="80%" stop-color="#8e769a"/><stop offset="100%" stop-color="#7e6890"/>
  </linearGradient>
  <!-- the one warm highlight: a rim on the upper-left (lit) edge only,
       fading out before it reaches the shade band -->
  <linearGradient id="a0ClRim" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#f2c6a0" stop-opacity="0.85"/><stop offset="30%" stop-color="#f2c6a0" stop-opacity="0.5"/><stop offset="46%" stop-color="#f2c6a0" stop-opacity="0"/>
  </linearGradient>
  <!-- the low drifting cloud sits in the amber horizon haze: veiled toward it -->
  <linearGradient id="a0ClDrift" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#f2c08a"/><stop offset="55%" stop-color="#e6a87e"/><stop offset="100%" stop-color="#cf9078"/>
  </linearGradient>
  <clipPath id="a0ClClipL"><path d="M24,72 Q22,58 40,56 Q46,40 66,42 Q78,30 98,38 Q116,32 126,46 Q144,48 140,64 Q148,74 132,78 L36,78 Q22,78 24,72 Z"/></clipPath>
  <clipPath id="a0ClClipR"><path d="M340,100 Q336,86 356,84 Q362,68 386,70 Q400,58 422,66 Q442,60 452,74 Q472,76 468,92 Q476,102 458,106 L352,106 Q338,106 340,100 Z"/></clipPath>
  <clipPath id="a0EnvClip"><path d="M126,88 Q132,52 200,38 Q252,30 306,38 Q360,48 374,74 Q380,86 374,98 Q360,124 306,134 Q252,142 200,134 Q132,120 126,88 Z"/></clipPath>
</defs>
<rect width="500" height="260" fill="url(#skyBg0)"/>
<!-- the sun is below the frame, low and to the left: the key light -->
<ellipse cx="120" cy="262" rx="230" ry="110" fill="url(#a0Glow)"/>
<!-- first stars, only in the deep blue at the top -->
<g fill="#e8effa">
  <circle cx="34" cy="14" r="1.1" opacity="0.55"/><circle cx="168" cy="9" r="0.9" opacity="0.4"/>
  <circle cx="330" cy="16" r="1.2" opacity="0.5"/><circle cx="452" cy="11" r="0.9" opacity="0.4"/>
  <circle cx="288" cy="30" r="0.8" opacity="0.3"/>
</g>
<!-- round ten: deeper sky, the land below, far clouds, a far ship, birds -->
${sky0Far()}
<!-- FAR PLANE: horizon cloud lenses, no outline, veiled into the glow -->
<path d="M8,214 Q96,204 204,212 Q100,220 8,214 Z" fill="#f2b878" opacity="0.38"/>
<path d="M296,228 Q400,218 496,224 Q402,232 296,228 Z" fill="#f2b878" opacity="0.3"/>
<path d="M150,236 Q220,230 290,235 Q220,240 150,236 Z" fill="#f6c88a" opacity="0.25"/>
<!-- BG PLANE: a small high cloud, veiled toward the sky -->
<path d="M200,48 Q204,38 220,38 Q230,28 248,32 Q266,30 272,42 Q284,46 276,50 L206,50 Q198,50 200,48 Z" fill="#7c6a94" opacity="0.75"/>
<path d="M204,48 Q240,45 278,47 Q280,50 276,50 L206,50 Q201,50 204,48 Z" fill="#5a4e7c" opacity="0.6"/>
<path d="M220,38 Q230,28 248,32 Q236,33 230,39 Z" fill="#c69a9a" opacity="0.6"/>
<!-- MID PLANE: two cloud banks. One body each, shaded by a soft vertical
     ramp into the cool band underneath, and ONE warm rim on the upper-left
     lit edge. The rim is the body's own outline stroked and clipped to the
     body, so it can never show as a second silhouette outside it. -->
<path d="M24,72 Q22,58 40,56 Q46,40 66,42 Q78,30 98,38 Q116,32 126,46 Q144,48 140,64 Q148,74 132,78 L36,78 Q22,78 24,72 Z" fill="url(#a0ClBody)"/>
<path clip-path="url(#a0ClClipL)" d="M24,72 Q22,58 40,56 Q46,40 66,42 Q78,30 98,38 Q116,32 126,46 Q144,48 140,64 Q148,74 132,78 L36,78 Q22,78 24,72 Z" fill="none" stroke="url(#a0ClRim)" stroke-width="5"/>
<path d="M340,100 Q336,86 356,84 Q362,68 386,70 Q400,58 422,66 Q442,60 452,74 Q472,76 468,92 Q476,102 458,106 L352,106 Q338,106 340,100 Z" fill="url(#a0ClBody)"/>
<path clip-path="url(#a0ClClipR)" d="M340,100 Q336,86 356,84 Q362,68 386,70 Q400,58 422,66 Q442,60 452,74 Q472,76 468,92 Q476,102 458,106 L352,106 Q338,106 340,100 Z" fill="none" stroke="url(#a0ClRim)" stroke-width="5"/>
<!-- Wind streaks, warm in the low light -->
<g stroke="#f6dcc0" stroke-width="1" opacity="0.2">
  <line x1="30" y1="110" x2="120" y2="108"/>
  <line x1="350" y1="130" x2="470" y2="127"/>
  <line x1="150" y1="150" x2="260" y2="148"/>
</g>
<!-- ====================================================================
     THE AIRSHIP, rebuilt. It was an ellipse with three gold bands and a
     rectangle slung under it. skyship.js was one of the two worst files in
     the project at 2% paths: 135 elements, 3 of them curves.

     An airship reads as an airship because of its SILHOUETTE: a nose that
     comes to a point, a tail that tapers to fins, and a gondola shaped like a
     boat hull rather than a crate. An ellipse has none of those, which is why
     the old one read as a balloon.
     ==================================================================== -->

<!-- round ten: the ship rides on her tether. Everything from here to the foot
     of the ladder is the ship, so it sits in one group that rises and settles. -->
<g>${sky0Bob()}
<!-- the envelope: pointed nose, long taper aft, fins at the tail -->
<path d="M126,88 Q132,52 200,38 Q252,30 306,38 Q360,48 374,74 Q380,86 374,98
         Q360,124 306,134 Q252,142 200,134 Q132,120 126,88 Z" fill="#c03030"/>
<path d="M126,88 Q132,52 200,38 Q252,30 306,38 Q360,48 374,74 Q378,80 376,86
         Q330,58 250,54 Q170,54 126,88 Z" fill="#d84a42" opacity="0.7"/>
<path clip-path="url(#a0EnvClip)" d="M150,120 Q220,140 300,132 Q350,124 372,100 Q356,126 302,135
         Q250,143 198,134 Q166,128 150,120 Z" fill="#8a1e1e" opacity="0.55"/>
<!-- gold bands, following the curve of the hull rather than lying flat on it -->
<path d="M172,48 Q176,86 176,124" fill="none" stroke="#e8a820" stroke-width="3.4" opacity="0.85"/>
<path d="M232,37 Q234,86 232,138" fill="none" stroke="#e8a820" stroke-width="3.4" opacity="0.85"/>
<path d="M292,38 Q294,86 292,136" fill="none" stroke="#e8a820" stroke-width="3.4" opacity="0.8"/>
<path d="M140,74 Q250,58 368,76" fill="none" stroke="#e8a820" stroke-width="2" opacity="0.5"/>
<!-- the nose cone and its cap -->
<path d="M126,88 Q120,80 122,72 Q126,78 130,74 Q128,82 132,88 Q128,94 126,88 Z" fill="#e8a820" opacity="0.9"/>
${sky0Envelope()}
<!-- ink line, mid plane (1.0): the envelope's own red pushed toward ink -->
<path d="M126,88 Q132,52 200,38 Q252,30 306,38 Q360,48 374,74 Q380,86 374,98
         Q360,124 306,134 Q252,142 200,134 Q132,120 126,88 Z" fill="none" stroke="#501c27" stroke-width="1"/>
<!-- tail fins: the one detail that separates an airship from a balloon -->
<path d="M370,74 Q400,44 414,40 Q408,62 384,86 Z" fill="#b02828"/>
<path d="M370,74 Q400,46 413,42 Q404,58 384,84 Z" fill="#d84a42" opacity="0.5"/>
<path d="M372,98 Q402,128 416,132 Q410,110 386,88 Z" fill="#9a2222"/>
<path d="M374,86 Q408,86 422,86 Q408,92 374,92 Z" fill="#b02828" opacity="0.85"/>
<path d="M374,86 Q408,86 422,86 Q408,88.5 374,88.5 Z" fill="#e8a820" opacity="0.5"/>
<g fill="none" stroke="#501c27" stroke-width="1" stroke-linejoin="round">
  <path d="M370,74 Q400,44 414,40 Q408,62 384,86"/><path d="M372,98 Q402,128 416,132 Q410,110 386,88"/>
  <path d="M376,86 L422,86 Q408,92 376,92"/>
</g>
${sky0Fins()}

<!-- suspension rigging: cables that hang in a catenary, not straight lines -->
<path d="M196,128 Q198,146 202,164" fill="none" stroke="#6a5020" stroke-width="1.6" opacity="0.85"/>
<path d="M232,136 Q233,150 234,164" fill="none" stroke="#6a5020" stroke-width="1.6" opacity="0.85"/>
<path d="M272,136 Q271,150 270,164" fill="none" stroke="#6a5020" stroke-width="1.6" opacity="0.85"/>
<path d="M306,130 Q304,147 300,164" fill="none" stroke="#6a5020" stroke-width="1.6" opacity="0.85"/>

<!-- ====================================================================
     THE GONDOLA, shaped like a hull. It was a rounded rectangle, which is a
     crate. A hull has a keel line, a raked bow and a transom, and its planking
     follows the curve of the sides.
     ==================================================================== -->
<path d="M176,164 L326,164 Q332,164 330,172 Q322,202 306,210 Q250,218 196,210
         Q180,202 172,172 Q170,164 176,164 Z" fill="#8a6a30"/>
<path d="M180,168 L322,168 Q326,168 324,175 Q317,199 303,206 Q250,213 199,206
         Q185,199 178,175 Q176,168 180,168 Z" fill="#a07840"/>
<path d="M182,178 Q250,186 320,178" fill="none" stroke="#8a6a30" stroke-width="1.2" opacity="0.6"/>
<path d="M186,190 Q250,198 316,190" fill="none" stroke="#8a6a30" stroke-width="1.2" opacity="0.5"/>
<path d="M196,210 Q250,218 306,210 Q250,214 196,210 Z" fill="#6a5020" opacity="0.8"/>
<!-- a gunwale rail along the top edge, so the deck has a lip -->
<path d="M172,164 L330,164 L330,168 L172,168 Z" fill="#b89030" opacity="0.7"/>
<path d="M176,164 L326,164 Q332,164 330,172 Q322,202 306,210 Q250,218 196,210
         Q180,202 172,172 Q170,164 176,164 Z" fill="none" stroke="#3b3227" stroke-width="1"/>

${sky0Hull()}
<!-- Railing posts -->
<rect x="175" y="155" width="3" height="15" rx="1" fill="#6a5020"/>
<rect x="210" y="155" width="3" height="15" rx="1" fill="#6a5020"/>
<rect x="248" y="155" width="3" height="15" rx="1" fill="#6a5020"/>
<rect x="286" y="155" width="3" height="15" rx="1" fill="#6a5020"/>
<rect x="322" y="155" width="3" height="15" rx="1" fill="#6a5020"/>
<line x1="175" y1="158" x2="325" y2="158" stroke="#6a5020" stroke-width="2"/>
<!-- Ropes into balloon -->
<line x1="176" y1="115" x2="176" y2="155" stroke="#8a6a30" stroke-width="2.5"/>
<line x1="211" y1="118" x2="211" y2="155" stroke="#8a6a30" stroke-width="2.5"/>
<line x1="249" y1="120" x2="249" y2="155" stroke="#8a6a30" stroke-width="2.5"/>
<line x1="288" y1="118" x2="288" y2="155" stroke="#8a6a30" stroke-width="2.5"/>
<line x1="323" y1="115" x2="323" y2="155" stroke="#8a6a30" stroke-width="2.5"/>
${sky0Rig()}
<!-- ====================================================================
     THE ROPE LADDER. Two faults, both now fixed.

     It first started INSIDE the hull, so it grew out of the gondola's middle.
     Then, correcting that, I let the rails splay: measured, the rungs ran 18.8
     wide at the top and 30.8 at the bottom. That is backwards. A rope ladder
     hangs PLUMB: the rungs are what hold the rails apart, so every rung is
     the same length and the rails stay parallel.

     What a hanging ladder does do is SWAY: the whole thing drifts off vertical
     as it falls. That is a shift, not a taper.
     ==================================================================== -->
<!-- lashings where it is made fast to the gunwale -->
<path d="M196,163 q4,-3 8,0 q-4,3 -8,0 Z" fill="#6a5020"/>
<path d="M212,163 q4,-3 8,0 q-4,3 -8,0 Z" fill="#6a5020"/>
<!-- the rails: parallel, drifting together as the ladder sways -->
<path d="M200,166 Q197,200 199,232 Q201,250 202,258" fill="none" stroke="#8a7040" stroke-width="2"/>
<path d="M216,166 Q213,200 215,232 Q217,250 218,258" fill="none" stroke="#8a7040" stroke-width="2"/>
<path d="M200,166 Q197,200 199,232" fill="none" stroke="#c4a860" stroke-width="0.8" opacity="0.4"/>
<!-- rungs, every one the same length, tracking the sway -->
<path d="M198.7,180 L214.7,180" stroke="#6a5020" stroke-width="2.2" stroke-linecap="round"/>
<path d="M197.7,194 L213.7,194" stroke="#6a5020" stroke-width="2.2" stroke-linecap="round"/>
<path d="M197.3,208 L213.3,208" stroke="#6a5020" stroke-width="2.2" stroke-linecap="round"/>
<path d="M197.9,222 L213.9,222" stroke="#6a5020" stroke-width="2.2" stroke-linecap="round"/>
<path d="M199.4,236 L215.4,236" stroke="#6a5020" stroke-width="2.2" stroke-linecap="round"/>
<path d="M201,250 L217,250" stroke="#6a5020" stroke-width="2.2" stroke-linecap="round"/>
${sky0Ladder()}
</g>

<!-- THE MOORING POST, rising out of frame from the ground below, with the
     tether made fast to the nose. The rope sags because the ship rides a
     little toward the post, and it is drawn after the hull so it sits on the
     nose cap rather than vanishing behind it. -->
<path d="M58,260 L60,126 Q67,121 74,126 L76,260 Z" fill="#6a4a24"/>
<path d="M60,260 L61.5,128 Q63,126 64.5,126 L64,260 Z" fill="#8a6a38" opacity="0.6"/>
<path d="M72,128 L74,260 L76,260 L74,126 Z" fill="#4a3018" opacity="0.7"/>
<path d="M57,124 Q67,116 77,124 L77,128 Q67,124 57,128 Z" fill="#4a3018"/>
<path d="M58,260 L60,126 Q67,121 74,126 L76,260" fill="none" stroke="#2f2622" stroke-width="1"/>
<g fill="#3a3028" opacity="0.85">
  <path d="M59.6,150 L74.4,150 L74.5,154 L59.5,154 Z"/>
  <path d="M59,212 L75,212 L75.2,216 L58.8,216 Z"/>
</g>
<ellipse cx="74" cy="134" rx="3" ry="3.4" fill="none" stroke="#b89030" stroke-width="1.4"/>
${sky0Post()}
<path d="M76,134 Q101,121 128,90" fill="none" stroke="#8a7040" stroke-width="1.8" stroke-linecap="round">${sky0Tether('M76,134 Q101,121 128,90', 'M76,134 Q101,120.2 128,88.4')}</path>
<path d="M76,134 Q101,121 128,90" fill="none" stroke="#c4a860" stroke-width="0.6" opacity="0.45">${sky0Tether('M76,134 Q101,121 128,90', 'M76,134 Q101,120.2 128,88.4')}</path>
<!-- the lashing where the line is made fast round the cap -->
<g>${sky0Bob()}<path d="M125.2,88.6 Q127.8,87 130.2,89.2 Q127.6,91 125.2,88.6 Z" fill="#6a5020"/></g>

<!-- THE PENNANT, flying aft from a short staff on the top fin. Blank, and it
     ripples rather than swinging stiffly. -->
<g>${sky0Bob()}
<path d="M412,42 L414,20" stroke="#6a5020" stroke-width="1.4" stroke-linecap="round"/>
<path d="M414,21 Q426,22 440,26 Q426,28 413.4,30 Z" fill="#e8a820">
  <animate attributeName="d" dur="2.6s" repeatCount="indefinite" calcMode="spline"
           keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"
           values="M414,21 Q426,22 440,26 Q426,28 413.4,30 Z;M414,21 Q426,19 440,25 Q426,25 413.4,30 Z;M414,21 Q426,22 440,26 Q426,28 413.4,30 Z"/>
</path>
<path d="M414,21 Q426,22 440,26 Q426,24 414,24 Z" fill="#f4c850" opacity="0.6"/>
</g>

<!-- Drifting cloud wisp: placement on the outer group, motion on the inner.
     The drift eases and fades in/out at the frame edges so the loop has no seam. -->
<g transform="translate(536,234)">
  <g opacity="0">
    <animateTransform attributeName="transform" type="translate" additive="sum" values="0,0;-576,0"
                      dur="25s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 0.58 1"/>
    <animate attributeName="opacity" values="0;0.45;0.45;0" keyTimes="0;0.12;0.88;1" dur="25s" repeatCount="indefinite"
             calcMode="spline" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/>
    <path d="M-34,6 Q-36,-4 -20,-6 Q-14,-16 2,-14 Q14,-20 24,-10 Q38,-8 34,4 Q38,10 28,10 L-28,10 Q-38,10 -34,6 Z" fill="url(#a0ClDrift)"/>
  </g>
</g>
<!-- Brass-rimmed cabin ports follow the gondola's side. -->
<g>${sky0Bob()}
<g fill="#3b626c" stroke="#d0b16a" stroke-width="2">
<ellipse cx="242" cy="185" rx="7" ry="6"/><ellipse cx="272" cy="185" rx="7" ry="6"/><ellipse cx="301" cy="183" rx="7" ry="6"/>
</g>
${sky0Ports()}
<path d="M239 182L244 180 M269 182L274 180 M298 180L303 178" stroke="#b8d8d7" stroke-width="1.2" opacity=".65"/>
<path d="M231 199L250 199 M263 200L283 199 M294 197L310 195" stroke="#624a25" stroke-width=".8" opacity=".45"/>
<g fill="#d0b16a" opacity=".7"><circle cx="226" cy="174" r="1"/><circle cx="250" cy="175" r="1"/><circle cx="275" cy="175" r="1"/><circle cx="300" cy="174" r="1"/><circle cx="319" cy="173" r="1"/></g>
</g>
</svg>`;

// Scene 1: ON DECK, the moment after boarding. Simon has just made the
// mooring line fast to a brass cleat and turns to offer a gloved hand
// (welcome pose). Same dusk as airship_0 (its skyBg0 stops), same deck woods
// as the airship_8 rail. One perspective: eye level (the horizon) is y 105,
// about Simon's eye height, and every plank seam runs to (250,105), so the
// far rail is half his scale. The mooring post rises from the ground beyond
// the rail and its line comes in over a fairlead on the top rail, down to
// the cleat beside him. The envelope's belly closes the top of the frame
// with the rigging dropping from it to the rail posts.
STORY_SCENES['airship_1'] = `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="a1dSky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#14244e"/><stop offset="34%" stop-color="#2e4a86"/><stop offset="62%" stop-color="#8a6290"/><stop offset="82%" stop-color="#d88a52"/><stop offset="100%" stop-color="#f0bc68"/>
  </linearGradient>
  <radialGradient id="a1dGlow" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#ffe0a0" stop-opacity="0.45"/><stop offset="45%" stop-color="#f0a050" stop-opacity="0.18"/><stop offset="100%" stop-color="#e88020" stop-opacity="0"/>
  </radialGradient>
  <!-- the land far below, violet at the horizon warming toward the glow -->
  <linearGradient id="a1dLand" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#6e5f86"/><stop offset="100%" stop-color="#a87a74"/>
  </linearGradient>
  <linearGradient id="a1dEnv" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#d84a42"/><stop offset="55%" stop-color="#c03030"/><stop offset="100%" stop-color="#8a1e1e"/>
  </linearGradient>
  <linearGradient id="a1dDeck" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#5f3f18"/><stop offset="45%" stop-color="#7a5024"/><stop offset="100%" stop-color="#452a10"/>
  </linearGradient>
  <linearGradient id="a1dRail" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#a87a34"/><stop offset="45%" stop-color="#8a6028"/><stop offset="100%" stop-color="#5f3f18"/>
  </linearGradient>
</defs>
<rect width="500" height="260" fill="url(#a1dSky)"/>
${sky1Sky()}
<!-- FAR PLANE: the land below the rail, the horizon hills, and the low glow
     of a sun already under the horizon to the left -->
<path d="M0,106 L500,106 L500,180 L0,180 Z" fill="url(#a1dLand)"/>
<path d="M0,108 Q50,98 112,105 Q170,96 236,104 Q320,94 392,103 Q450,98 500,104 L500,112 L0,112 Z" fill="#5a4e7c" opacity="0.8"/>
<ellipse cx="96" cy="150" rx="250" ry="90" fill="url(#a1dGlow)"/>
<path d="M14,124 Q110,116 210,122 Q110,128 14,124 Z" fill="#f2b878" opacity="0.32"/>
<path d="M300,140 Q400,132 496,138 Q400,145 300,140 Z" fill="#f2b878" opacity="0.26"/>
<!-- round ten: the country below, far clouds, a far ship, birds -->
${sky1Land()}
<!-- BG PLANE: one cloud bank, the airship_0 cloud: rose body, a cool band
     underneath, a warm rim on the lit upper-left edge. It drifts. -->
<g transform="translate(-14 -6)">
  <g>
    <path d="M340,100 Q336,86 356,84 Q362,68 386,70 Q400,58 422,66 Q442,60 452,74 Q472,76 468,92 Q476,102 458,106 L352,106 Q338,106 340,100 Z" fill="#b08aa2" opacity="0.9"/>
    <path d="M342,98 Q400,94 470,96 Q474,104 458,106 L352,106 Q340,106 342,98 Z" fill="#8e769a" opacity="0.85"/>
    <path d="M356,84 Q362,68 386,70 Q400,58 422,66 Q404,64 392,74 Q372,72 364,86 Z" fill="#f2c6a0" opacity="0.55"/>
    <animateTransform attributeName="transform" type="translate" values="0,0;-12,0;0,0" dur="26s"
                      repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
  </g>
</g>
<!-- THE MOORING POST, beyond the rail, rising from the ground below; the rail
     and the deck are drawn after it, so they cover its foot -->
<path d="M30,180 L31,66 Q38,61 45,66 L46,180 Z" fill="#6a4a24"/>
<path d="M31.5,180 L32.5,68 Q34,66 35.5,66 L35,180 Z" fill="#8a6a38" opacity="0.6"/>
<path d="M29,64 Q38,57 47,64 L47,68 Q38,64 29,68 Z" fill="#4a3018"/>
<path d="M30.6,92 L45.4,92 L45.5,95 L30.5,95 Z" fill="#3a3028" opacity="0.85"/>
<ellipse cx="46" cy="74" rx="2.6" ry="3" fill="none" stroke="#b89030" stroke-width="1.2"/>
${sky1Post()}
<!-- the line from the post to the fairlead: it sags and lifts as the ship
     rides on its tether -->
<path d="M47,74 Q80,114 116,128" fill="none" stroke="#8a7040" stroke-width="1.8" stroke-linecap="round">
  <animate attributeName="d" values="M47,74 Q80,114 116,128;M47,74 Q82,120 116,128;M47,74 Q80,114 116,128" dur="6.4s"
           repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</path>
<!-- THE ENVELOPE'S BELLY, overhead: the red of airship_0, gold bands that
     follow its curve, a shade band and the mid-plane ink line on its edge -->
<path d="M-10,-2 L510,-2 L510,18 Q250,56 -10,18 Z" fill="url(#a1dEnv)"/>
<path d="M-10,13 Q250,51 510,13 L510,18 Q250,56 -10,18 Z" fill="#8a1e1e" opacity="0.6"/>
<g fill="none" stroke="#e8a820" opacity="0.8">
  <path d="M-10,6 Q250,42 510,6" stroke-width="1.6" opacity="0.6"/>
  <path d="M90,-2 L90,29" stroke-width="3"/><path d="M250,-2 L250,36" stroke-width="3.4"/><path d="M410,-2 L410,29" stroke-width="3"/>
</g>
${sky1Belly()}
<path d="M-10,18 Q250,56 510,18" fill="none" stroke="#501c27" stroke-width="1"/>
<!-- rigging: from the belly down to the rail posts, each with a slight sag -->
<g fill="none" stroke="#6a5020" stroke-width="1.4" opacity="0.85">
  <path d="M60,26 Q66,80 82,130"/>
  <path d="M200,35 Q210,84 218,130"/>
  <path d="M368,33 Q362,84 354,130"/>
  <path d="M440,27 Q434,80 422,130"/>
</g>
${sky1Rig()}
<!-- THE RAIL at the far edge of the deck: turned posts, then the rails over
     them, curving very slightly with the deck -->
<g fill="url(#a1dRail)">
  <path d="M11,176 L11,132 L17,132 L17,176 Z"/><path d="M79,175 L79,131 L85,131 L85,175 Z"/>
  <path d="M147,174 L147,130 L153,130 L153,174 Z"/><path d="M215,174 L215,130 L221,130 L221,174 Z"/>
  <path d="M283,174 L283,130 L289,130 L289,174 Z"/><path d="M351,174 L351,130 L357,130 L357,174 Z"/>
  <path d="M419,175 L419,131 L425,131 L425,175 Z"/><path d="M487,176 L487,132 L493,132 L493,176 Z"/>
</g>
<path d="M0,129 Q250,124 500,129 L500,135 Q250,130 0,135 Z" fill="#8a6028"/>
<path d="M0,129 Q250,124 500,129 Q250,126.5 0,131.5 Z" fill="#c49a4a" opacity="0.55"/>
<path d="M0,151 Q250,147 500,151 L500,154 Q250,150 0,154 Z" fill="#7a5424" opacity="0.9"/>
<!-- the fairlead: a brass ring on the top rail the line runs through -->
<ellipse cx="118" cy="129" rx="3.4" ry="2.4" fill="none" stroke="#c9a441" stroke-width="1.4"/>
${sky1Rail()}
<!-- THE DECK. A dark waterway along the far edge, then planks whose seams
     all run to the one vanishing point, and staggered butt joints. -->
<path d="M0,176 Q250,172 500,176 L500,260 L0,260 Z" fill="url(#a1dDeck)"/>
<path d="M0,174 Q250,170 500,174 L500,178 Q250,174 0,178 Z" fill="#33200e" opacity="0.8"/>
<g fill="none" stroke="#33200e" stroke-width="0.9" opacity="0.4">
  <path d="M16,177 L-261,260"/><path d="M42,176 L-204,260"/><path d="M68,175 L-147,260"/><path d="M94,175 L-91,260"/>
  <path d="M120,174 L-34,260"/><path d="M146,174 L23,260"/><path d="M172,174 L80,260"/><path d="M198,174 L136,260"/>
  <path d="M224,174 L193,260"/><path d="M250,174 L250,260"/><path d="M276,174 L307,260"/><path d="M302,174 L364,260"/>
  <path d="M328,174 L420,260"/><path d="M354,174 L477,260"/><path d="M380,174 L534,260"/><path d="M406,174 L591,260"/>
  <path d="M432,175 L647,260"/><path d="M458,175 L704,260"/><path d="M484,176 L761,260"/>
</g>
<g fill="none" stroke="#33200e" stroke-width="0.8" opacity="0.35">
  <path d="M154,200 L180,200"/><path d="M262,190 L284,190"/><path d="M330,214 L362,214"/>
  <path d="M60,236 L104,236"/><path d="M394,234 L436,234"/><path d="M222,246 L262,246"/>
</g>
<!-- the lit plank edge nearest the glow, so the deck catches the light -->
<path d="M0,180 Q120,177 240,178 Q120,181 0,184 Z" fill="#c49a4a" opacity="0.18"/>
${sky1Deck()}
<!-- THE LINE comes over the fairlead, down the inside of the rail and across
     the deck to a brass cleat, made fast with figure-eight turns; the spare
     end is flaked into a coil beside it. This is the knot he just finished. -->
<path d="M118,131 Q121,152 122,176 Q138,206 166,223" fill="none" stroke="#8a7040" stroke-width="3" stroke-linecap="round"/>
<path d="M118,131 Q121,152 122,176 Q138,206 166,223" fill="none" stroke="#c4a860" stroke-width="1" opacity="0.45"/>
<g transform="translate(182 226) scale(1.45) translate(-182 -226)">
<ellipse cx="182" cy="228" rx="18" ry="3" fill="#1e1206" opacity="0.4"/>
<path d="M166,227 Q166,222 172,223 L192,223 Q198,222 198,227 Q190,225 182,225.5 Q174,225 166,227 Z" fill="#a8802c"/>
<path d="M176,226 L176,229 L188,229 L188,226 Z" fill="#8a6a1a"/>
<path d="M168,224 Q182,221 196,224" fill="none" stroke="#e0b45a" stroke-width="0.8" opacity="0.7"/>
<g fill="none" stroke="#8a7040" stroke-width="2.2" stroke-linecap="round">
  <path d="M170,224 Q182,228 192,222"/><path d="M172,227 Q182,220 194,226"/><path d="M174,223 Q184,229 196,224"/>
  <path d="M194,226 Q204,234 214,236"/>
</g>
</g>
<g fill="none" stroke="#8a7040" stroke-width="2" opacity="0.95">
  <ellipse cx="226" cy="238" rx="15" ry="4"/><ellipse cx="226" cy="237.6" rx="10.5" ry="2.8"/><ellipse cx="226" cy="237.3" rx="6" ry="1.7"/>
</g>
<g fill="none" stroke="#c4a860" stroke-width="0.6" opacity="0.4">
  <path d="M212,236 Q226,232 240,236"/><path d="M216,236 Q226,233.5 236,236"/>
</g>
<!-- deck stores on the right: a crate with the lantern on it, and a barrel -->
${(function () {
  var crate = { x: 446, y: 214, size: 34, biome: 'skyship' };
  return bcArt.prop('barrel', { x: 486, y: 236, scale: 1.15, biome: 'skyship' }) +
    bcArt.prop('crate', crate) +
    bcArt.on(bcArt.anchors('crate', crate).top, 'lantern', { biome: 'skyship', idp: 'a1dLamp' });
})()}
<!-- SIMON, on the deck in front of the cleat, turned to greet you -->
${bcMissionPlace('simon', 'welcome', 300, 246, 180)}
${sky1Fore()}
</svg>`;

// The cabin interior. Warm wood, chart table with crosswords, lantern, porthole.
// It was airship_1; step 1 now happens out on deck (Simon knotting the
// mooring line), so the cabin is kept here as the base the logbook steps
// (airship_2, 4, 6) are built from, and is not itself a scene key.
var SKY_CABIN = `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="cabinBg" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#5a3a18"/><stop offset="100%" stop-color="#3a2210"/>
  </linearGradient>
  <radialGradient id="skyLanternGlow" cx="85%" cy="30%" r="40%">
    <stop offset="0%" stop-color="#ffcc44" stop-opacity="0.25"/><stop offset="100%" stop-color="#ffcc44" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="a1PortSky" cx="38%" cy="30%" r="72%">
    <stop offset="0%" stop-color="#a0d4f8"/><stop offset="60%" stop-color="#5aafe8"/><stop offset="100%" stop-color="#2a6ab8"/>
  </radialGradient>
</defs>
<rect width="500" height="260" fill="url(#cabinBg)"/>
<rect x="0" y="0" width="500" height="260" fill="url(#skyLanternGlow)"/>

<!-- ====================================================================
     THE HULL WALL. It was ten dead-straight vertical lines, which reads as
     ruled paper, not as the inside of anything. A cabin in an airship sits
     inside a HULL: the frames bow outward and the planking between them
     follows that bow, so the wall is a set of shallow arcs that get flatter
     toward the middle of the room and lean harder at the corners.
     ==================================================================== -->
<path d="M0,0 Q10,130 0,260 L44,260 Q34,130 44,0 Z" fill="#4e3014" opacity="0.5"/>
<path d="M456,0 Q466,130 456,260 L500,260 Q490,130 500,0 Z" fill="#4e3014" opacity="0.5"/>
<g fill="none" stroke="#42260e" stroke-width="1.6" opacity="0.5">
  <path d="M44,0 Q34,130 44,260"/>
  <path d="M108,0 Q102,130 108,260"/>
  <path d="M172,0 Q169,130 172,260"/>
  <path d="M236,0 Q235,130 236,260"/>
  <path d="M300,0 Q301,130 300,260"/>
  <path d="M364,0 Q367,130 364,260"/>
  <path d="M428,0 Q434,130 428,260"/>
</g>
<!-- highlight down the lit side of each frame, so the planks have a round -->
<g fill="none" stroke="#7a5024" stroke-width="1" opacity="0.28">
  <path d="M47,0 Q37,130 47,260"/>
  <path d="M111,0 Q105,130 111,260"/>
  <path d="M175,0 Q172,130 175,260"/>
  <path d="M239,0 Q238,130 239,260"/>
  <path d="M303,0 Q304,130 303,260"/>
  <path d="M367,0 Q370,130 367,260"/>
  <path d="M431,0 Q437,130 431,260"/>
</g>
<!-- the deckhead beam and the rail where the panelling stops -->
<path d="M0,26 Q250,20 500,26 L500,33 Q250,27 0,33 Z" fill="#6a4420" opacity="0.55"/>
<path d="M0,33 Q250,27 500,33 Q250,30 0,36 Z" fill="#8a6030" opacity="0.3"/>
${skyCabinWall('asxC')}

<!-- ====================================================================
     THE PORTHOLE, given a rim you can believe is bolted through the hull.
     It was two flat discs and a crosshair. What makes brass read as brass is
     that it is BRIGHT ON TOP AND DARK UNDERNEATH, and what makes a porthole
     read as a hole is that the sky inside it is lighter at the top.
     ==================================================================== -->
<circle cx="419" cy="167" r="34.5" fill="#3c2410" opacity="0.3"/>
<circle cx="418" cy="166" r="31" fill="url(#a1PortSky)"/>
${skyPortSky('asxC')}
<g clip-path="url(#asxCPort)">
<!-- cloud drifting past outside, because the ship is moving -->
<path d="M392,152 Q398,145 406,148 Q413,142 421,148 Q429,147 430,154 Q410,159 392,152 Z" fill="#f4f8ff" opacity="0.7">
  <animate attributeName="opacity" values="0;0.7;0.7;0" dur="18s" repeatCount="indefinite"
           calcMode="spline" keyTimes="0;0.15;0.8;1" keySplines="0.42 0 0.58 1;0 0 1 1;0.42 0 0.58 1"/>
  <animateTransform attributeName="transform" type="translate" values="46,0;-46,6" dur="18s" repeatCount="indefinite"
                    calcMode="spline" keyTimes="0;1" keySplines="0.3 0.05 0.7 0.95"/>
</path>
<path d="M396,178 Q404,174 412,177 Q422,174 426,180 Q410,185 396,178 Z" fill="#e8f0fc" opacity="0.4">
  <animate attributeName="opacity" values="0;0.4;0.4;0" dur="25s" begin="4s" repeatCount="indefinite"
           calcMode="spline" keyTimes="0;0.15;0.8;1" keySplines="0.42 0 0.58 1;0 0 1 1;0.42 0 0.58 1"/>
  <animateTransform attributeName="transform" type="translate" values="42,0;-42,-4" dur="25s" begin="4s" repeatCount="indefinite"
                    calcMode="spline" keyTimes="0;1" keySplines="0.3 0.05 0.7 0.95"/>
</path>
</g>
<!-- the glass: a curved sheen high-left, not a symmetric blob -->
<path d="M398,150 Q404,142 414,143 Q404,152 400,162 Q394,158 398,150 Z" fill="#f8fcff" opacity="0.45"/>
<!-- the brass ring, lit above and shadowed below -->
<path d="M418,132 A34,34 0 0,1 452,166 A34,34 0 0,1 418,200 A34,34 0 0,1 384,166 A34,34 0 0,1 418,132 Z
         M418,138 A28,28 0 0,0 390,166 A28,28 0 0,0 418,194 A28,28 0 0,0 446,166 A28,28 0 0,0 418,138 Z"
      fill="#a8802c" fill-rule="evenodd"/>
<path d="M418,132 A34,34 0 0,0 384,166 Q384,158 388,150 Q398,134 418,132 Z" fill="#e0b45a" opacity="0.75"/>
<path d="M452,166 A34,34 0 0,1 418,200 Q436,198 446,184 Q452,175 452,166 Z" fill="#5a3c12" opacity="0.85"/>
<!-- the cross bars, curved to sit ON the glass rather than across the frame -->
<path d="M389,166 Q418,163 447,166" fill="none" stroke="#b89030" stroke-width="2.4" opacity="0.85"/>
<path d="M418,137 Q415,166 418,195" fill="none" stroke="#b89030" stroke-width="2.4" opacity="0.85"/>
<!-- bolt heads round the rim -->
<g fill="#d4b040" opacity="0.85">
  <circle cx="418" cy="135" r="1.9"/><circle cx="442" cy="145" r="1.9"/>
  <circle cx="449" cy="166" r="1.9"/><circle cx="442" cy="188" r="1.8"/>
  <circle cx="418" cy="197" r="1.8"/><circle cx="394" cy="188" r="1.8"/>
  <circle cx="387" cy="166" r="1.9"/><circle cx="394" cy="145" r="1.9"/>
</g>
${skyPortFit()}
<!-- No light spill is painted on the wall under the port. It was tried twice
     (sky blue, then a warm wash) and both DARKENED this wood at low opacity,
     reading as a bib hanging off the rim rather than as light. The rim shadow
     alone is what puts the porthole on the wall. -->
<!-- ====================================================================
     THE LANTERN. It hung as a rect with a rect on top. A ship's lantern is
     a glass barrel in a brass cage, hung from a hook so it can swing, and
     the thing that makes it read is the CAGE BARS crossing the flame.
     ==================================================================== -->
<path d="M414,24 Q416,32 414,40" fill="none" stroke="#5a3a18" stroke-width="1.6" opacity="0.8"/>
<path d="M406,42 Q414,36 422,42" fill="none" stroke="#b89030" stroke-width="1.8" opacity="0.85"/>
<g>
  <animateTransform attributeName="transform" type="rotate" values="-1.6 414 42;1.6 414 42;-1.6 414 42"
                    dur="6.4s" repeatCount="indefinite" calcMode="spline"
                    keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
  <!-- the cap, domed -->
  <path d="M403,50 Q414,40 425,50 Q414,54 403,50 Z" fill="#c9a441"/>
  <path d="M405,49 Q414,42 423,49 Q414,51 405,49 Z" fill="#e8c868" opacity="0.5"/>
  <!-- the glass barrel: waisted, not a box -->
  <path d="M405,51 Q401,66 405,80 Q414,84 423,80 Q427,66 423,51 Q414,48 405,51 Z" fill="#ffcc44" opacity="0.22"/>
  <ellipse cx="414" cy="67" rx="6" ry="9" fill="#ffcc44" opacity="0.7">
    <animate attributeName="opacity" values="0.55;0.78;0.6;0.72;0.55" dur="3.8s" repeatCount="indefinite"
             calcMode="spline" keyTimes="0;0.28;0.55;0.78;1"
             keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/>
  </ellipse>
  <path d="M414,60 Q411,66 414,72 Q417,66 414,60 Z" fill="#fff0b8" opacity="0.8">
    <animate attributeName="opacity" values="0.6;0.9;0.65;0.85;0.6" dur="2.9s" repeatCount="indefinite"
             calcMode="spline" keyTimes="0;0.3;0.55;0.8;1"
             keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/>
  </path>
  <!-- cage bars, which is what says lantern rather than jar -->
  <path d="M405,51 Q401,66 405,80" fill="none" stroke="#a8802c" stroke-width="1.6"/>
  <path d="M423,51 Q427,66 423,80" fill="none" stroke="#a8802c" stroke-width="1.6"/>
  <path d="M414,49 Q413,66 414,82" fill="none" stroke="#a8802c" stroke-width="1.2" opacity="0.7"/>
  <!-- the base -->
  <path d="M404,80 Q414,86 424,80 Q422,88 414,89 Q406,88 404,80 Z" fill="#a8802c"/>
</g>
${skyCabinAir()}

<!-- ====================================================================
     THE FLOOR, laid before the furniture so the table can stand ON it.
     Boards run away from the viewer, so they converge; the joins between
     them are not parallel lines.
     ==================================================================== -->
<path d="M0,238 Q250,232 500,238 L500,260 L0,260 Z" fill="#33200e"/>
<path d="M0,238 Q250,232 500,238 Q250,235 0,241 Z" fill="#6a4420" opacity="0.35"/>
<g fill="none" stroke="#241608" stroke-width="0.9" opacity="0.45">
  <path d="M52,240 Q46,250 38,260"/>
  <path d="M148,238 Q145,249 141,260"/>
  <path d="M250,236 L250,260"/>
  <path d="M352,238 Q355,249 359,260"/>
  <path d="M448,240 Q454,250 462,260"/>
</g>
${sky2Floor()}

<!-- ====================================================================
     THE CHART TABLE. It was a 280x90 rounded rect with two stubs under it,
     i.e. a crate. What a table needs is a TOP YOU SEE ACROSS: the far edge
     is higher and shorter than the near edge, and the top is a quadrilateral
     rather than a rectangle. Legs go down before the top goes down, so the
     top overlaps them and the near legs are hidden behind the apron.
     ==================================================================== -->
<!-- contact shadow, so it is standing on the deck rather than in front of it -->
<path d="M62,244 Q186,236 318,244 Q186,254 62,244 Z" fill="#1e1206" opacity="0.45"/>
<!-- far legs, turned, seen between the near ones -->
<path d="M104,178 Q101,200 103,214 Q100,224 104,240 L112,240 Q116,224 113,214 Q115,200 112,178 Z" fill="#4e3014"/>
<path d="M272,178 Q269,200 271,214 Q268,224 272,240 L280,240 Q284,224 281,214 Q283,200 280,178 Z" fill="#4e3014"/>
<!-- the apron under the top, following the top's own curve -->
<path d="M74,180 Q186,172 310,180 L310,196 Q186,190 74,198 Z" fill="#563518"/>
<!-- a shallow drawer with a brass pull, because a chart table has one -->
<path d="M112,183 Q186,178 262,183 L262,194 Q186,189 112,194 Z" fill="#66401c" opacity="0.9"/>
<path d="M112,183 Q186,178 262,183 Q186,180.5 112,185.5 Z" fill="#8a5a28" opacity="0.45"/>
<path d="M178,189 Q186,186 194,189 Q186,192 178,189 Z" fill="#c9a441" opacity="0.85"/>
<!-- near legs, splayed a little the way a sea-going table's are -->
<path d="M76,180 Q72,206 68,222 Q64,232 66,244 L76,244 Q78,232 78,222 Q82,206 84,180 Z" fill="#5f3a1a"/>
<path d="M78,184 Q74,208 71,226" fill="none" stroke="#8a5a28" stroke-width="1.6" opacity="0.35"/>
<path d="M300,180 Q304,206 308,222 Q312,232 310,244 L300,244 Q298,232 298,222 Q294,206 292,180 Z" fill="#5f3a1a"/>
<path d="M302,184 Q306,208 309,226" fill="none" stroke="#8a5a28" stroke-width="1.6" opacity="0.35"/>
<!-- a stretcher between them, low down -->
<path d="M74,224 Q186,218 310,224 Q186,228 74,230 Z" fill="#4e3014" opacity="0.85"/>
<!-- THE TOP. Far edge short and high, near edge long and low. -->
<path d="M96,150 Q186,144 290,150 L318,182 Q186,190 68,182 Z" fill="#7a5024"/>
<path d="M100,153 Q186,148 286,153 L308,178 Q186,185 78,178 Z" fill="#96652e"/>
<!-- planking on the top, converging toward the far edge -->
<g fill="none" stroke="#6a4420" stroke-width="0.9" opacity="0.4">
  <path d="M142,150 Q136,166 128,183"/>
  <path d="M186,148 Q186,166 186,186"/>
  <path d="M232,150 Q238,166 246,183"/>
</g>
<!-- the near edge lip, which is what gives the top thickness -->
<path d="M68,182 Q186,190 318,182 L318,187 Q186,195 68,187 Z" fill="#5f3a1a"/>
${sky2Table()}

<!-- ====================================================================
     WHAT IS ON THE TABLE. It was three blank cards standing on their edge.
     Paper lying on a table shares the table's perspective, so a sheet is a
     QUADRILATERAL, not a rectangle, and its corners lift.
     ==================================================================== -->
<!-- a rolled chart, half unrolled, hanging over the far edge -->
<path d="M96,158 Q142,152 190,157 L196,176 Q142,182 90,176 Z" fill="#e8dcc0"/>
<path d="M96,158 Q142,152 190,157 Q142,161 96,163 Z" fill="#f4ecd8" opacity="0.6"/>
<!-- the chart's content. Two wavy strokes read as a crease in the paper; a
     chart reads because there is LAND on it, a filled mass with a bay bitten
     out of one side, and the sea round it carrying depth marks. -->
<path d="M112,171 Q120,164 132,165 Q142,160 152,165 Q158,171 152,174 Q144,171 138,175
         Q130,179 120,176 Q112,176 112,171 Z" fill="#c2ab7c" opacity="0.85"/>
<path d="M112,171 Q120,164 132,165 Q142,160 152,165 Q158,171 152,174 Q144,171 138,175
         Q130,179 120,176 Q112,176 112,171 Z" fill="none" stroke="#8a6a40" stroke-width="0.7" opacity="0.8"/>
<path d="M162,166 Q172,163 182,167 Q186,171 180,173 Q170,172 162,169 Z" fill="#c2ab7c" opacity="0.7"/>
<path d="M162,166 Q172,163 182,167 Q186,171 180,173 Q170,172 162,169 Z" fill="none" stroke="#8a6a40" stroke-width="0.6" opacity="0.65"/>
<!-- a rhumb line ruled across the sea between the two, which is the thing a
     navigator actually leaves on a chart -->
<path d="M100,178 Q140,170 190,163" fill="none" stroke="#a06a3a" stroke-width="0.6" opacity="0.55"/>
<path d="M126,169 q3,-2.5 5,1 q-2,3.5 -5,-1 Z" fill="#8a6a40" opacity="0.7"/>
<path d="M170,179 q2.5,-2 4,0.8 q-1.6,2.8 -4,-0.8 Z" fill="#8a6a40" opacity="0.45"/>
<!-- the roll it came off, with the paper curling back into it -->
<path d="M188,155 Q198,152 202,158 Q204,166 200,174 Q192,180 186,176 Q192,166 188,155 Z" fill="#ddd0b0"/>
<path d="M190,157 Q198,156 199,162 Q200,169 196,175" fill="none" stroke="#b8a880" stroke-width="0.8" opacity="0.6"/>

<g transform="translate(-8 -10)"><!-- A CROSSWORD SHEET, drawn as a GRID. Same lesson as the cafe: a framed
     or laid-out crossword reads at any size as black and white cells, and
     not at all as ruled lines with nothing in them. -->
<path d="M204,160 Q238,156 272,161 L276,182 Q238,187 200,181 Z" fill="#efe6cc"/>
<path d="M204,160 Q238,156 272,161 Q238,164 204,164 Z" fill="#f8f2e0" opacity="0.7"/>
<g stroke="#9a8a66" stroke-width="0.45" opacity="0.65" fill="none">
  <path d="M216.7,162.2 Q215.3,171.2 214,180.1"/>
  <path d="M227.3,162.7 Q226.7,171.7 226,180.6"/>
  <path d="M238,163 Q238,172 238,180.9"/>
  <path d="M248.7,163 Q249.3,172 250,180.9"/>
  <path d="M259.3,162.9 Q260.7,171.8 262,180.8"/>
  <path d="M205,166.1 Q238,167.5 271,167.1"/>
  <path d="M204,170.6 Q238,172 272,171.6"/>
  <path d="M203,175 Q238,176.4 273,176"/>
</g>
<path d="M216.7,162.2 Q222,162.5 227.3,162.7 L227,167.2 Q221.5,167 216,166.7 Z" fill="#3f2c14" opacity="0.72"/>
<path d="M248.7,163 Q254,163 259.3,162.9 L260,167.4 Q254.5,167.5 249,167.5 Z" fill="#3f2c14" opacity="0.72"/>
<path d="M227,167.2 Q232.5,167.4 238,167.5 L238,172 Q232.3,171.8 226.7,171.7 Z" fill="#3f2c14" opacity="0.72"/>
<path d="M238,172 Q243.7,172 249.3,172 L249.7,176.5 Q243.8,176.5 238,176.4 Z" fill="#3f2c14" opacity="0.72"/>
<path d="M204,170.6 Q209.7,170.9 215.3,171.2 L214.7,175.6 Q208.8,175.3 203,175 Z" fill="#3f2c14" opacity="0.72"/>
<path d="M261.3,176.3 Q267.2,176.2 273,176 L274,180.5 Q268,180.6 262,180.8 Z" fill="#3f2c14" opacity="0.72"/>
<path d="M214.7,175.6 Q220.5,175.9 226.3,176.1 L226,180.6 Q220,180.4 214,180.1 Z" fill="#3f2c14" opacity="0.72"/>
<!-- a pencil left lying across it, at the angle a hand puts it down -->
<path d="M258,186 L292,172" fill="none" stroke="#c9a441" stroke-width="2.2" stroke-linecap="round"/>
<path d="M290,173 L296,170 L295,174 Z" fill="#e8dcc0"/>
<path d="M295,171 L296.6,170.3 L296.4,172 Z" fill="#4a3a2a"/>

</g><g transform="translate(-6 -24)"><!-- ====================================================================
     THE COMPASS, now a compass ROSE rather than three concentric circles
     and a bullseye. A rose reads by its POINTS: long cardinals, short
     intercardinals, each split light-and-dark down its axis. It also sits
     in the table's perspective, so its dial is an ellipse.
     ==================================================================== -->
<ellipse cx="272" cy="196" rx="20" ry="9" fill="#241608" opacity="0.4"/>
<path d="M252,192 Q272,184 292,192 Q292,197 272,201 Q252,197 252,192 Z" fill="#8a6a1a"/>
<path d="M253,191 Q272,184 291,191 Q272,196 253,191 Z" fill="#c9a441"/>
<ellipse cx="272" cy="190" rx="16" ry="6.4" fill="#f0e8d0"/>
<ellipse cx="272" cy="190" rx="16" ry="6.4" fill="none" stroke="#a8802c" stroke-width="1"/>
<!-- the rose: cardinals long, intercardinals short, split down the middle -->
<path d="M272,184 L274,190 L272,196 Z" fill="#8a7a5a" opacity="0.8"/>
<path d="M272,184 L270,190 L272,196 Z" fill="#4a4030" opacity="0.75"/>
<path d="M256,190 L272,188 L288,190 Z" fill="#8a7a5a" opacity="0.55"/>
<path d="M256,190 L272,192 L288,190 Z" fill="#4a4030" opacity="0.5"/>
<path d="M261,186.5 L272,190 L266,193.5 Z" fill="#6a5a44" opacity="0.4"/>
<path d="M283,186.5 L272,190 L278,193.5 Z" fill="#6a5a44" opacity="0.4"/>
<!-- the needle, north in red, swinging the way a needle settles -->
<g>
  <animateTransform attributeName="transform" type="rotate" values="-5 272 190;4 272 190;-5 272 190"
                    dur="7.2s" repeatCount="indefinite" calcMode="spline"
                    keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
  <path d="M272,185 L275,190 L272,191 L269,190 Z" fill="#cc2222"/>
  <path d="M272,195 L269,190 L272,189 L275,190 Z" fill="#54443a"/>
</g>
<circle cx="272" cy="190" r="1.3" fill="#a8802c"/>

</g><g transform="translate(-12 -24)"><!-- brass dividers, left open where a navigator set them down. Their
     points TOUCH the table, and the shadow under them is what puts them on
     the wood rather than in the air in front of it. -->
<path d="M228,193 Q222,199 217,203 Q223,201 229,196 Q235,201 240,204 Q235,199 229,193 Z" fill="#1e1206" opacity="0.3"/>
<path d="M228,190 Q223,196 218,201" fill="none" stroke="#c9a441" stroke-width="1.5" stroke-linecap="round"/>
<path d="M228,190 Q234,196 239,202" fill="none" stroke="#c9a441" stroke-width="1.5" stroke-linecap="round"/>
<path d="M228,186 Q225,188 226,190 Q228,191 230,190 Q231,188 228,186 Z" fill="#e0b45a"/>

</g><g transform="translate(0 -12)"><!-- a mug of something, steaming, because someone is working here -->
<ellipse cx="128" cy="187" rx="9" ry="3.4" fill="#241608" opacity="0.35"/>
<path d="M121,177 Q121,186 128,186.6 Q135,186 135,177 Q128,175 121,177 Z" fill="#e8dcc0"/>
<path d="M135,179 Q141,180 140,183 Q139,186 134,185.4" fill="none" stroke="#e8dcc0" stroke-width="1.5"/>
<ellipse cx="128" cy="177" rx="7" ry="2.2" fill="#4a2c14" opacity="0.8"/>
<path d="M125,175 Q122,167 126,159" fill="none" stroke="#fff4e0" stroke-width="1.1" opacity="0.2">
  <animate attributeName="opacity" values="0.08;0.24;0.08" dur="3.4s" repeatCount="indefinite"
           calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
  <animate attributeName="d" values="M125,175 Q122,167 126,159;M125,175 Q129,167 124,159;M125,175 Q122,167 126,159"
           dur="5.1s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</path>
<path d="M131,174 Q134,166 130,158" fill="none" stroke="#fff4e0" stroke-width="1" opacity="0.15">
  <animate attributeName="opacity" values="0.06;0.19;0.06" dur="4.3s" begin="0.7s" repeatCount="indefinite"
           calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
  <animate attributeName="d" values="M131,174 Q134,166 130,158;M131,174 Q128,166 132,158;M131,174 Q134,166 130,158"
           dur="6.2s" begin="0.7s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</path>

</g><!-- The left wall carries the barometer alone. A hanging rope coil was drawn
     here three ways (nested rings, filled bundle, concentric loops) and read
     as an onion, a pinecone and a leaf; a speaking tube after that read as a
     question mark. At 20px none of those forms survives, so the wall is left
     plain rather than shipped with an ornament nobody can identify. -->
<!-- barometer: a brass dial on a board, and the board stops ABOVE the rail
     rather than running behind it, so it reads as hung and not as let in -->
<path d="M148,52 Q160,48 172,52 L172,92 Q160,96 148,92 Z" fill="#4e3014" opacity="0.85"/>
<path d="M150,54 Q160,51 170,54 L170,90 Q160,93 150,90 Z" fill="#66401c" opacity="0.5"/>
<path d="M155,50 Q160,46 165,50 Q160,52 155,50 Z" fill="#8a6a30" opacity="0.7"/>
<circle cx="160" cy="70" r="11" fill="#a8802c"/>
<path d="M160,59 A11,11 0 0,0 149,70 Q151,61 160,59 Z" fill="#e0b45a" opacity="0.7"/>
<circle cx="160" cy="70" r="8.4" fill="#f0e8d0" opacity="0.9"/>
<!-- the tick marks, which are what make a dial read as a dial -->
<g stroke="#8a6a1a" stroke-width="0.7" opacity="0.7" fill="none">
  <path d="M154,64.5 L155.4,65.9"/><path d="M160,62.6 L160,64.6"/>
  <path d="M166,64.5 L164.6,65.9"/><path d="M168,70 L166,70"/>
  <path d="M152,70 L154,70"/>
</g>
<path d="M153,68 Q160,63.5 167,68" fill="none" stroke="#a8802c" stroke-width="0.7" opacity="0.55"/>
<path d="M160,70 L165,65" fill="none" stroke="#4a3a2a" stroke-width="1.1" stroke-linecap="round">
  <animateTransform attributeName="transform" type="rotate" values="-6 160 70;5 160 70;-6 160 70"
                    dur="11s" repeatCount="indefinite" calcMode="spline"
                    keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</path>
<circle cx="160" cy="70" r="1.1" fill="#8a6a1a"/>
${sky2Fore()}
</svg>`;

// Scenes 2, 4, 6 turn the pages of Simon's logbook: he flips to a marked page,
// then on to the next. Built from the cabin with every gradient id suffixed, so
// it can never collide with a cabin id in the shared document. Simon stands at
// the right-hand end of the chart table in his WORK pose, the logbook in his
// glove: the one doing the flipping is him. The book used to lie open on the
// table with Simon across the room waving at it, which acted nothing out, and
// the table is too tall for any of his poses to put a hand on its top, so the
// book lives in his hand and nowhere else (never two copies in one room).
STORY_SCENES['airship_2'] = SKY_CABIN
  .replace(/id="([A-Za-z0-9]+)"/g, 'id="$1Log"')
  .replace(/url\(#([A-Za-z0-9]+)\)/g, 'url(#$1Log)')
  .replace('</svg>', bcMissionPlace('simon', 'work', 322, 251, 150) + '\n</svg>');

// Simon's front hand. His model has no left-hand/right-hand ids for
// bcApprovedHold to cut, so this lifts one hand group (data-hand="left" or
// "right"), and with sleeve=true the 19-wide sleeve stroke that ends at it, out
// of the pose and redraws them with the same placement and body transform.
// Emit it AFTER whatever he is touching, so the glove closes over the object.
function skySimonHand(pose, hand, x, floor, height, flip, sleeve) {
  var art = BC_MISSION_CAST.simon.poses[pose];
  var body = art.match(/<g data-body-performance="[^"]*" transform="([^"]*)">/);
  var i = art.indexOf('<g data-hand="' + hand + '"'), depth = 0, re = /<g\b|<\/g>/g, t, end = i;
  re.lastIndex = i;
  while ((t = re.exec(art))) { depth += t[0] === '</g>' ? -1 : 1; if (!depth) { end = t.index + 4; break; } }
  var glove = art.slice(i, end), at = glove.match(/translate\(([-\d.]+) ([-\d.]+)\)/);
  var arm = !sleeve ? '' : (art.match(/<path d="[^"]*" fill="none" stroke="[^"]*" stroke-width="19"[^>]*>/g) || [])
    .filter(function (p) { return p.indexOf(' ' + at[1] + ' ' + at[2] + '"') > 0; }).join('');
  return bcApprovedOpen('simon', pose, x, floor, height, flip, true).replace('data-approved-character', 'data-approved-hands') +
    '<g transform="' + (body ? body[1] : '') + '">' + arm + glove + '</g></g>';
}

// Scene 3 (VOYAGE puzzle): Simon's logbook open on the chart table, cabin behind
STORY_SCENES['airship_3'] = `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="a3Cabin" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#5a3a18"/><stop offset="100%" stop-color="#3a2210"/>
  </linearGradient>
  <radialGradient id="a3Lamp" cx="85%" cy="30%" r="40%">
    <stop offset="0%" stop-color="#ffcc44" stop-opacity="0.25"/><stop offset="100%" stop-color="#ffcc44" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="a3PortSky" cx="38%" cy="30%" r="72%">
    <stop offset="0%" stop-color="#a0d4f8"/><stop offset="60%" stop-color="#5aafe8"/><stop offset="100%" stop-color="#2a6ab8"/>
  </radialGradient>
  <radialGradient id="a3Read" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#ffe0a0" stop-opacity="0.14"/><stop offset="100%" stop-color="#ffe0a0" stop-opacity="0"/>
  </radialGradient>
</defs>
<!-- ====================================================================
     The SAME CABIN as airship_1: its wall gradient, its hull frames, its
     porthole and its lantern, all at the airship_1 positions. Only the table
     comes nearer, with Simon's logbook lying open on it.
     ==================================================================== -->
<rect width="500" height="260" fill="url(#a3Cabin)"/>
<rect x="0" y="0" width="500" height="260" fill="url(#a3Lamp)"/>
<path d="M0,0 Q10,130 0,260 L44,260 Q34,130 44,0 Z" fill="#4e3014" opacity="0.5"/>
<path d="M456,0 Q466,130 456,260 L500,260 Q490,130 500,0 Z" fill="#4e3014" opacity="0.5"/>
<g fill="none" stroke="#42260e" stroke-width="1.6" opacity="0.5">
  <path d="M44,0 Q34,130 44,260"/>
  <path d="M108,0 Q102,130 108,260"/>
  <path d="M172,0 Q169,130 172,260"/>
  <path d="M236,0 Q235,130 236,260"/>
  <path d="M300,0 Q301,130 300,260"/>
  <path d="M364,0 Q367,130 364,260"/>
  <path d="M428,0 Q434,130 428,260"/>
</g>
<g fill="none" stroke="#7a5024" stroke-width="1" opacity="0.28">
  <path d="M47,0 Q37,130 47,260"/>
  <path d="M111,0 Q105,130 111,260"/>
  <path d="M175,0 Q172,130 175,260"/>
  <path d="M239,0 Q238,130 239,260"/>
  <path d="M303,0 Q304,130 303,260"/>
  <path d="M367,0 Q370,130 367,260"/>
  <path d="M431,0 Q437,130 431,260"/>
</g>
<path d="M0,26 Q250,20 500,26 L500,33 Q250,27 0,33 Z" fill="#6a4420" opacity="0.55"/>
<path d="M0,33 Q250,27 500,33 Q250,30 0,36 Z" fill="#8a6030" opacity="0.3"/>
${skyCabinWall('asx3')}

<!-- THE PORTHOLE, the airship_1 fitting, set 18 higher than in airship_1
     because the nearer table's far edge would otherwise cut its lower rim -->
<g transform="translate(0 -18)">
<circle cx="419" cy="167" r="34.5" fill="#3c2410" opacity="0.3"/>
<circle cx="418" cy="166" r="31" fill="url(#a3PortSky)"/>
${skyPortSky('asx3')}
<g clip-path="url(#asx3Port)">
<path d="M392,152 Q398,145 406,148 Q413,142 421,148 Q429,147 430,154 Q410,159 392,152 Z" fill="#f4f8ff" opacity="0.7">
  <animate attributeName="opacity" values="0;0.7;0.7;0" dur="21s" repeatCount="indefinite"
           calcMode="spline" keyTimes="0;0.15;0.8;1" keySplines="0.42 0 0.58 1;0 0 1 1;0.42 0 0.58 1"/>
  <animateTransform attributeName="transform" type="translate" values="46,0;-46,6" dur="21s" repeatCount="indefinite"
                    calcMode="spline" keyTimes="0;1" keySplines="0.3 0.05 0.7 0.95"/>
</path>
<path d="M396,178 Q404,174 412,177 Q422,174 426,180 Q410,185 396,178 Z" fill="#e8f0fc" opacity="0.4">
  <animate attributeName="opacity" values="0;0.4;0.4;0" dur="29s" begin="5s" repeatCount="indefinite"
           calcMode="spline" keyTimes="0;0.15;0.8;1" keySplines="0.42 0 0.58 1;0 0 1 1;0.42 0 0.58 1"/>
  <animateTransform attributeName="transform" type="translate" values="42,0;-42,-4" dur="29s" begin="5s" repeatCount="indefinite"
                    calcMode="spline" keyTimes="0;1" keySplines="0.3 0.05 0.7 0.95"/>
</path>
</g>
<path d="M398,150 Q404,142 414,143 Q404,152 400,162 Q394,158 398,150 Z" fill="#f8fcff" opacity="0.45"/>
<path d="M418,132 A34,34 0 0,1 452,166 A34,34 0 0,1 418,200 A34,34 0 0,1 384,166 A34,34 0 0,1 418,132 Z
         M418,138 A28,28 0 0,0 390,166 A28,28 0 0,0 418,194 A28,28 0 0,0 446,166 A28,28 0 0,0 418,138 Z"
      fill="#a8802c" fill-rule="evenodd"/>
<path d="M418,132 A34,34 0 0,0 384,166 Q384,158 388,150 Q398,134 418,132 Z" fill="#e0b45a" opacity="0.75"/>
<path d="M452,166 A34,34 0 0,1 418,200 Q436,198 446,184 Q452,175 452,166 Z" fill="#5a3c12" opacity="0.85"/>
<path d="M389,166 Q418,163 447,166" fill="none" stroke="#b89030" stroke-width="2.4" opacity="0.85"/>
<path d="M418,137 Q415,166 418,195" fill="none" stroke="#b89030" stroke-width="2.4" opacity="0.85"/>
<g fill="#d4b040" opacity="0.85">
  <circle cx="418" cy="135" r="1.9"/><circle cx="442" cy="145" r="1.9"/>
  <circle cx="449" cy="166" r="1.9"/><circle cx="442" cy="188" r="1.8"/>
  <circle cx="418" cy="197" r="1.8"/><circle cx="394" cy="188" r="1.8"/>
  <circle cx="387" cy="166" r="1.9"/><circle cx="394" cy="145" r="1.9"/>
</g>
${skyPortFit()}
</g>

<!-- THE LANTERN, the airship_1 lantern on the same hook -->
<path d="M414,24 Q416,32 414,40" fill="none" stroke="#5a3a18" stroke-width="1.6" opacity="0.8"/>
<path d="M406,42 Q414,36 422,42" fill="none" stroke="#b89030" stroke-width="1.8" opacity="0.85"/>
<g>
  <animateTransform attributeName="transform" type="rotate" values="-1.6 414 42;1.6 414 42;-1.6 414 42"
                    dur="6.9s" repeatCount="indefinite" calcMode="spline"
                    keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
  <path d="M403,50 Q414,40 425,50 Q414,54 403,50 Z" fill="#c9a441"/>
  <path d="M405,49 Q414,42 423,49 Q414,51 405,49 Z" fill="#e8c868" opacity="0.5"/>
  <path d="M405,51 Q401,66 405,80 Q414,84 423,80 Q427,66 423,51 Q414,48 405,51 Z" fill="#ffcc44" opacity="0.22"/>
  <ellipse cx="414" cy="67" rx="6" ry="9" fill="#ffcc44" opacity="0.7">
    <animate attributeName="opacity" values="0.55;0.78;0.6;0.72;0.55" dur="4.1s" repeatCount="indefinite"
             calcMode="spline" keyTimes="0;0.28;0.55;0.78;1"
             keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/>
  </ellipse>
  <path d="M414,60 Q411,66 414,72 Q417,66 414,60 Z" fill="#fff0b8" opacity="0.8">
    <animate attributeName="opacity" values="0.6;0.9;0.65;0.85;0.6" dur="3.1s" repeatCount="indefinite"
             calcMode="spline" keyTimes="0;0.3;0.55;0.8;1"
             keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/>
  </path>
  <path d="M405,51 Q401,66 405,80" fill="none" stroke="#a8802c" stroke-width="1.6"/>
  <path d="M423,51 Q427,66 423,80" fill="none" stroke="#a8802c" stroke-width="1.6"/>
  <path d="M414,49 Q413,66 414,82" fill="none" stroke="#a8802c" stroke-width="1.2" opacity="0.7"/>
  <path d="M404,80 Q414,86 424,80 Q422,88 414,89 Q406,88 404,80 Z" fill="#a8802c"/>
</g>
${skyCabinAir()}

<!-- SIMON, standing behind the table on the left, drawn BEFORE the table so
     its top crosses him at the chest (the table runs off both sides of the
     frame, which is the visible cause). Explain pose, flipped, so his arm
     reaches across the table and the glove lies on the left page, holding the
     book open for you: the sleeve and glove are drawn again over the book
     (below). His tail sits behind the table top, inside his silhouette.
     His floor is hidden under the table, so no contact shadow is drawn. -->
${bcMissionPlace('simon', 'explain', 110, 298, 250, true, { shadow: false })}

<!-- ====================================================================
     THE CHART TABLE, nearer than in airship_1, so it runs off both sides of
     the frame. The top is seen across (far edge high, near edge low) and the
     NEAR EDGE is in frame: a lit lip, then the dark front face that gives the
     top its thickness, then the shadow under it. Without that edge the top
     read as floor.
     ==================================================================== -->
<path d="M0,190 Q250,180 500,190 L500,238 Q250,246 0,238 Z" fill="#7a5024"/>
<path d="M0,194 Q250,184 500,194 L500,236 Q250,243 0,236 Z" fill="#96652e"/>
<g fill="none" stroke="#6a4420" stroke-width="1" opacity="0.35">
  <path d="M90,192 Q84,214 76,238"/>
  <path d="M186,186 Q184,214 180,242"/>
  <path d="M300,186 Q303,214 308,242"/>
  <path d="M410,190 Q418,214 428,240"/>
</g>
${sky3Table()}
<!-- the near edge: a lit lip, then the front face (the band that used to
     streak across the middle of the top), then the shadow beneath -->
<path d="M0,236 Q250,243 500,236 L500,239 Q250,246 0,239 Z" fill="#b07a3a" opacity="0.7"/>
<path d="M0,239 Q250,246 500,239 L500,251 Q250,258 0,251 Z" fill="#5f3a1a"/>
<path d="M0,249 Q250,256 500,249 L500,251 Q250,258 0,251 Z" fill="#42260e" opacity="0.8"/>
<path d="M0,251 Q250,258 500,251 L500,260 L0,260 Z" fill="#241608"/>
${sky3Edge()}

<!-- ====================================================================
     THE LOGBOOK, open flat. Leather cover proud of the pages all round, a
     page block you can see the thickness of at the near edge, and a gutter
     that dips at the spine. Same perspective as the table top: the near edge
     is lower and wider than the far edge.
     ==================================================================== -->
<path d="M96,236 Q250,244 404,236 Q250,250 96,236 Z" fill="#1e1206" opacity="0.4"/>
<path d="M132,196 Q250,190 368,196 L400,234 Q250,242 100,234 Z" fill="#5a2a14"/>
<path d="M100,234 Q250,242 400,234 L400,237 Q250,245 100,237 Z" fill="#3a1a0c"/>
<!-- page block edges at the near side -->
<path d="M108,231 Q180,228 250,235 Q320,228 392,231 L392,233.5 Q320,230.5 250,237.5 Q180,230.5 108,233.5 Z" fill="#d8caa8"/>
<!-- the pages -->
<path d="M140,199 Q196,194 250,200 L250,235 Q180,228 108,231 Z" fill="#efe4c8"/>
<path d="M250,200 Q304,194 360,199 L392,231 Q320,228 250,235 Z" fill="#f4ead0"/>
<!-- gutter shade either side of the spine -->
<path d="M240,199 Q246,199 250,200 L250,235 Q244,234 236,233 Z" fill="#c8b890" opacity="0.6"/>
<path d="M250,200 Q254,199 260,199 L264,233 Q256,234 250,235 Z" fill="#d4c49c" opacity="0.5"/>
<path d="M250,200 L250,235" stroke="#8a6a40" stroke-width="0.8" opacity="0.7"/>
<!-- left page: an ink sketch of the floating market and a few lines of hand -->
<g fill="none" stroke="#5a4a36" stroke-width="0.7" opacity="0.7" stroke-linecap="round">
  <path d="M152,212 Q170,208 190,212 Q210,208 228,212"/>
  <path d="M160,212 L160,204 L170,204 L170,212 M174,212 L174,202 L182,198 L190,202 L190,212 M198,212 L198,205 L212,205 L212,212"/>
  <path d="M144,218 Q160,216 176,218 Q196,216 212,218 Q224,217 236,218"/>
  <path d="M140,223 Q156,221 172,223 Q190,221 208,223 Q222,222 236,223"/>
  <path d="M134,228 Q150,226 166,228 Q182,226 198,228"/>
</g>
<!-- right page: two lines of Simon's hand above the entry -->
<g fill="none" stroke="#5a4a36" stroke-width="0.7" opacity="0.6" stroke-linecap="round">
  <path d="M262,206 Q280,204 298,206 Q318,204 338,206 Q346,205 354,206"/>
  <path d="M262,212 Q278,210 294,212 Q312,210 330,212"/>
</g>
<!-- the clue, written into the logbook. The text is frozen and is carried
     across exactly as it was. -->
<text x="262" y="223" fill="#3a2c1c" font-size="6.6" font-family="Georgia,serif" font-style="italic" font-weight="bold" textLength="112" lengthAdjust="spacingAndGlyphs">1. Savoy agent conceals a journey (6)</text>
<!-- a red ribbon marker trailing out over the near edge -->
<path d="M252,234 Q256,242 252,252 L256,251 Q260,242 255,234 Z" fill="#b03a2a"/>
<!-- Simon's reaching sleeve and glove, over the table top and the left page.
     Clipped to the table so above its far edge the arm stays the one drawn
     with him, and the two copies meet without a seam. -->
<clipPath id="a3SimonReach"><path d="M0,190 Q250,180 500,190 L500,260 L0,260 Z"/></clipPath>
<g clip-path="url(#a3SimonReach)">${skySimonHand('explain', 'left', 110, 298, 250, true, true)}</g>

<!-- a pencil put down on the table beside the book, its shadow under it -->
<g transform="translate(76 26)">
<path d="M330,200 L364,192" fill="none" stroke="#1e1206" stroke-width="3" opacity="0.28" stroke-linecap="round"/>
<path d="M328,197 L360,189" fill="none" stroke="#c9a441" stroke-width="3.2" stroke-linecap="round"/>
<path d="M330,196.4 L358,189.6" fill="none" stroke="#e0b45a" stroke-width="1.1" opacity="0.5"/>
<path d="M360,189.6 L370,187 L367,192 Z" fill="#efe7d2"/>
<path d="M368,187.7 L370,187 L369.2,189.7 Z" fill="#3a3028"/>
</g>
${sky3Desk()}
<!-- the warm pool the lantern puts on the page -->
<ellipse cx="250" cy="216" rx="170" ry="60" fill="url(#a3Read)"/>
</svg>`;

// Scene 5 (COAST puzzle): the same logbook close-up, turned to the Windswept
// Atoll page. The left leaf carries an atoll sketch instead of the market, and
// the entry he points to is SUN-BLEACHED: the ink faded to a ghost, a pale
// bleached patch over it and a salt tide-mark across the page. The clue itself
// is not lettered into the art; it is read in the story panel. Built from
// airship_3 with every id renamed a3 to a5 so the two never collide.
STORY_SCENES['airship_5'] = STORY_SCENES['airship_3']
  .replace(/id="a3/g, 'id="a5')
  .replace(/url\(#a3/g, 'url(#a5')
  .replace(/asx3/g, 'asx5')
  .replace(/<path d="M160,212 L160,204[^"]*"\/>/,
    '<path d="M172,212 Q190,205 208,212 M189,207.5 Q188,205 190,202.5 M190,202.5 Q185,201 181.5,204 M190,202.5 Q195,200.5 199,203.5 M190,202.5 Q187,200 183.5,200.6 M190,202.5 Q193,199.8 196.5,200.4"/>')
  .replace(/<!-- the clue, written into the logbook[\s\S]*?<\/text>/, [
    '<!-- the sun-bleached entry: a pale patch where the sun got at the page,',
    '     the ink inside it faded to a ghost, and a salt tide-mark across it -->',
    '<path d="M258,214 Q296,210 336,213 Q368,214 378,221 Q360,230 318,229 Q280,230 262,225 Q254,220 258,214 Z" fill="#fffdf2" opacity="0.9" stroke="#d2bc8e" stroke-width="0.9" stroke-opacity="0.75"/>',
    '<g fill="none" stroke="#8a7a62" stroke-width="1.1" stroke-linecap="round" opacity="0.5">',
    '  <path d="M264,219 Q276,217.6 290,219 M294,219 Q306,217.8 318,219 M322,219 Q334,218 346,219.4 M350,219.4 Q358,219 364,219.8"/>',
    '  <path d="M266,225 Q282,223.8 298,225 M302,225 Q314,224 326,225.2"/>',
    '</g>',
    '<path d="M256,229 Q270,226 286,229 Q302,232 318,228 Q336,224 352,228 Q366,231 380,227" fill="none" stroke="#e8dcc0" stroke-width="1.6" opacity="0.8"/>',
    '<path d="M256,230.4 Q270,227.4 286,230.4 Q302,233.4 318,229.4 Q336,225.4 352,229.4 Q366,232.4 380,228.4" fill="none" stroke="#b8a888" stroke-width="0.5" opacity="0.7"/>',
    '<g fill="#fffaf0" opacity="0.7"><circle cx="292" cy="227" r="0.7"/><circle cx="311" cy="223" r="0.6"/><circle cx="340" cy="226" r="0.7"/><circle cx="362" cy="222" r="0.5"/></g>'
  ].join('\n'));

// Scenes 4 and 6 (he flips on to the next page): the cabin with the logbook
STORY_SCENES['airship_4'] = STORY_SCENES['airship_2'];
STORY_SCENES['airship_6'] = STORY_SCENES['airship_2'];

// Scene 7 (MAST puzzle): AT THE RAIL, under way. "He leans back against the
// rail": Simon stands with his back to it, the top rail at his waist, in his
// think pose, mulling the Cloud Harbour entry. The rail runs away from the
// camera to the right, so posts, rails and plank seams all run to one
// vanishing point on the horizon, (820,110), which is his eye height. Beyond
// the rail the ship is aloft now: a sea of cloud, a far island, the low sun.
// The envelope overhead and its rigging come down to the post tops.
STORY_SCENES['airship_7'] = `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="a7dSky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#14244e"/><stop offset="30%" stop-color="#2e4a86"/><stop offset="58%" stop-color="#8a6290"/><stop offset="80%" stop-color="#d88a52"/><stop offset="100%" stop-color="#f0bc68"/>
  </linearGradient>
  <radialGradient id="a7dGlow" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#ffe0a0" stop-opacity="0.55"/><stop offset="45%" stop-color="#f0a050" stop-opacity="0.2"/><stop offset="100%" stop-color="#e88020" stop-opacity="0"/>
  </radialGradient>
  <!-- the sea of cloud below the horizon: lit amber at the top, cooling down -->
  <linearGradient id="a7dCloudSea" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#e6a87e"/><stop offset="45%" stop-color="#b08aa2"/><stop offset="100%" stop-color="#7e6890"/>
  </linearGradient>
  <linearGradient id="a7dEnv" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#d84a42"/><stop offset="60%" stop-color="#c03030"/><stop offset="100%" stop-color="#8a1e1e"/>
  </linearGradient>
  <linearGradient id="a7dDeck" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#7a5024"/><stop offset="100%" stop-color="#452a10"/>
  </linearGradient>
  <linearGradient id="a7dRail" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#a87a34"/><stop offset="45%" stop-color="#8a6028"/><stop offset="100%" stop-color="#5f3f18"/>
  </linearGradient>
</defs>
<rect width="500" height="260" fill="url(#a7dSky)"/>
${sky7Sky()}
<!-- FAR PLANE: the cloud sea from the horizon down, a far island on it, and
     the glow of a sun just above the horizon -->
<path d="M0,110 L500,110 L500,260 L0,260 Z" fill="url(#a7dCloudSea)"/>
<ellipse cx="330" cy="112" rx="230" ry="80" fill="url(#a7dGlow)"/>
<path d="M352,112 Q362,104 372,107 Q380,98 390,104 Q400,103 408,112 Z" fill="#6a6a64" opacity="0.7"/>
<path d="M340,112 Q380,109 420,112 Q380,114 340,112 Z" fill="#5a4e7c" opacity="0.4"/>
<!-- round ten: the cloud sea in stepped layers, the sun's road, a far ship, birds -->
${sky7Far()}
<g>
  <path d="M60,128 Q170,118 290,126 Q170,134 60,128 Z" fill="#f2c08a" opacity="0.45"/>
  <path d="M250,150 Q370,140 500,148 Q370,157 250,150 Z" fill="#f2c08a" opacity="0.35"/>
  <path d="M0,176 Q120,166 250,174 Q120,182 0,176 Z" fill="#cf9078" opacity="0.4"/>
  <animateTransform attributeName="transform" type="translate" values="0,0;-14,0;0,0" dur="29s"
                    repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</g>
${sky7Mid()}
<!-- BG PLANE: a cloud bank high on the right, the airship_0 cloud -->
<g transform="translate(20 -14)">
  <g>
    <path d="M340,100 Q336,86 356,84 Q362,68 386,70 Q400,58 422,66 Q442,60 452,74 Q472,76 468,92 Q476,102 458,106 L352,106 Q338,106 340,100 Z" fill="#b08aa2" opacity="0.9"/>
    <path d="M342,98 Q400,94 470,96 Q474,104 458,106 L352,106 Q340,106 342,98 Z" fill="#8e769a" opacity="0.85"/>
    <path d="M356,84 Q362,68 386,70 Q400,58 422,66 Q404,64 392,74 Q372,72 364,86 Z" fill="#f2c6a0" opacity="0.55"/>
    <animateTransform attributeName="transform" type="translate" values="0,0;-10,0;0,0" dur="23s"
                      repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
  </g>
</g>
<!-- THE ENVELOPE overhead, its belly running away toward the vanishing point;
     the gold hoops crowd together as they recede -->
<path d="M-5,-5 L505,-5 L505,79 Q250,62 -5,40 Z" fill="url(#a7dEnv)"/>
<path d="M-5,34 Q250,56 505,74 L505,79 Q250,62 -5,40 Z" fill="#8a1e1e" opacity="0.6"/>
<g fill="none" stroke="#e8a820" opacity="0.8">
  <path d="M70,-5 L64,45" stroke-width="3.4"/><path d="M220,-5 L214,56" stroke-width="2.8"/>
  <path d="M320,-5 L316,63" stroke-width="2.3"/><path d="M392,-5 L389,69" stroke-width="1.9"/><path d="M446,-5 L444,74" stroke-width="1.6"/>
  <path d="M-5,22 Q250,44 505,64" stroke-width="1.4" opacity="0.6"/>
</g>
${sky7Belly()}
<path d="M-5,40 Q250,62 505,79" fill="none" stroke="#501c27" stroke-width="1"/>
<!-- rigging from the belly down to the post tops. None comes down to the
     post behind Simon (x 186): a line ending there landed on his cap and
     hung him from a string. -->
<g fill="none" stroke="#6a5020" stroke-width="1.3" opacity="0.85">
  <path d="M13,41 Q24,110 39,193"/><path d="M263,60 Q274,112 289,168"/>
  <path d="M337,66 Q348,110 363,161"/><path d="M392,70 Q403,108 418,155"/><path d="M435,74 Q446,108 461,151"/>
</g>
<!-- THE RAIL. Posts first, shrinking and crowding as they recede, then the
     rails over them along lines that meet at the vanishing point. Waist
     high on Simon: the top rail meets his belt, so he can lean on it. -->
<g fill="url(#a7dRail)">
  <path d="M33.3,193 L44.7,193 L44.7,234 L33.3,234 Z"/><path d="M181.4,178.5 L190.6,178.5 L190.6,210.5 L181.4,210.5 Z"/>
  <path d="M285.2,168.3 L292.8,168.3 L292.8,194.2 L285.2,194.2 Z"/><path d="M359.7,161 L366.3,161 L366.3,182.5 L359.7,182.5 Z"/>
  <path d="M415,155.5 L421,155.5 L421,173.7 L415,173.7 Z"/><path d="M458.4,151.3 L463.6,151.3 L463.6,166.9 L458.4,166.9 Z"/>
  <path d="M494.6,147.7 L499.4,147.7 L499.4,161.2 L494.6,161.2 Z"/>
</g>
<g fill="none" stroke="#c49a4a" stroke-width="1" opacity="0.3">
  <path d="M36,196 L36,230"/><path d="M183.5,181 L183.5,207"/><path d="M287,171 L287,191"/>
</g>
<path d="M0,215 L500,152 L500,154.4 L0,219 Z" fill="#7a5424" opacity="0.9"/>
<path d="M0,195 L500,145.4 L500,148.6 L0,203 Z" fill="#8a6028"/>
<path d="M0,195 L500,145.4 L500,146.7 L0,198.5 Z" fill="#c49a4a" opacity="0.55"/>
${sky7Rail()}
<!-- THE DECK: a dark toe-rail at the edge, planks running along the ship,
     every seam aimed at the vanishing point -->
<path d="M0,240 L500,160.7 L500,260 L0,260 Z" fill="url(#a7dDeck)"/>
<path d="M0,235 L500,158.7 L500,161.7 L0,241 Z" fill="#33200e" opacity="0.85"/>
<g fill="none" stroke="#33200e" stroke-width="0.9" opacity="0.4">
  <path d="M0,252 L500,165.4"/><path d="M0,268 L500,171.6"/><path d="M0,290 L500,180.2"/>
  <path d="M0,318 L500,191.2"/><path d="M0,355 L500,205.6"/><path d="M0,405 L500,225.1"/><path d="M0,470 L500,250.5"/>
</g>
<g fill="none" stroke="#33200e" stroke-width="0.8" opacity="0.35">
  <path d="M96,236 L98,242"/><path d="M262,212 L264,217"/><path d="M402,200 L403.5,204"/><path d="M330,225 L332,231"/>
</g>
<path d="M0,242 L500,162.5 L500,164 L0,245 Z" fill="#c49a4a" opacity="0.2"/>
${sky7Deck()}
<!-- a barrel lashed by the rail further along, with the lantern on it -->
${(function () {
  var barrel = { x: 330, y: 202, scale: 1.1, biome: 'skyship' };
  return bcArt.prop('barrel', barrel) +
    bcArt.on(bcArt.anchors('barrel', barrel).top, 'lantern', { biome: 'skyship', idp: 'a7dLamp' });
})()}
<!-- a flaked coil of line in the near corner -->
<g fill="none" stroke="#8a7040" stroke-width="2.2">
  <ellipse cx="58" cy="250" rx="24" ry="6"/><ellipse cx="58" cy="249.4" rx="17" ry="4.2"/><ellipse cx="58" cy="248.9" rx="10" ry="2.5"/>
</g>
<path d="M34,250 Q22,254 8,252" fill="none" stroke="#8a7040" stroke-width="2.2" stroke-linecap="round"/>
<!-- SIMON, his back to the rail with the top rail at his belt, thinking it
     over. The small tilt about his feet is the lean back onto it. -->
<g transform="rotate(-3 168 219)">${bcMissionPlace('simon', 'think', 168, 219, 160)}</g>
${sky7Fore()}
</svg>`;

// Scene 8 (complete): Sunset farewell. Deck railing, sunset, island far below
STORY_SCENES['airship_8'] = `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="sunsetBg" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#0a1a40"/><stop offset="25%" stop-color="#2a4a88"/><stop offset="50%" stop-color="#c87830"/><stop offset="70%" stop-color="#e8a040"/><stop offset="85%" stop-color="#f0c060"/>
  </linearGradient>
  <radialGradient id="sunGlow5" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#fff8d0" stop-opacity="0.75"/><stop offset="38%" stop-color="#f0b040" stop-opacity="0.34"/><stop offset="100%" stop-color="#e88020" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="a8Rail" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#a87a34"/><stop offset="45%" stop-color="#8a6028"/><stop offset="100%" stop-color="#5f3f18"/>
  </linearGradient>
  <linearGradient id="a8Deck" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#7a5024"/><stop offset="100%" stop-color="#452a10"/>
  </linearGradient>
</defs>
<rect width="500" height="260" fill="url(#sunsetBg)"/>

<!-- ====================================================================
     Everything below was rebuilt from rects and ellipses.

     The sun was a flat disc. A low sun is FLATTENED by the atmosphere and it
     lays a road of light across whatever is under it, and that road is the
     thing that says "low" rather than "midday".

     The railing was four full-width rects: two rails, a deck, and a row of
     posts. That is a fence elevation, not a deck seen from on it. A rail you
     are standing at runs AWAY from you, so it curves, its posts get closer
     together toward the ends, and the deck under it shows its planking.
     ==================================================================== -->

<!-- Stars, thinning out as the sky brightens toward the sun -->
<circle cx="40" cy="15" r="1.5" fill="#f4f8ff" opacity="0.7">
  <animate attributeName="opacity" values="0.35;0.9;0.35" dur="3.4s" repeatCount="indefinite"
           calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
<circle cx="130" cy="25" r="1" fill="#f4f8ff" opacity="0.5">
  <animate attributeName="opacity" values="0.25;0.7;0.25" dur="4.6s" begin="1s" repeatCount="indefinite"
           calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
<circle cx="220" cy="10" r="1.5" fill="#f4f8ff" opacity="0.6">
  <animate attributeName="opacity" values="0.28;0.82;0.28" dur="3.9s" begin="0.5s" repeatCount="indefinite"
           calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
<circle cx="76" cy="38" r="1" fill="#e8effa" opacity="0.4">
  <animate attributeName="opacity" values="0.16;0.55;0.16" dur="5.3s" begin="2.1s" repeatCount="indefinite"
           calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
<circle cx="172" cy="20" r="0.9" fill="#e8effa" opacity="0.35">
  <animate attributeName="opacity" values="0.14;0.5;0.14" dur="6.1s" begin="3.4s" repeatCount="indefinite"
           calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
<circle cx="284" cy="28" r="1" fill="#e8effa" opacity="0.3">
  <animate attributeName="opacity" values="0.12;0.44;0.12" dur="4.9s" begin="1.7s" repeatCount="indefinite"
           calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>

${sky8Sky()}

<!-- THE SUN. Low, so it is wider than it is tall, and it sits behind the
     haze band rather than on top of the sky. -->
<circle cx="375" cy="135" r="52" fill="url(#sunGlow5)"/>
<path d="M351,135 Q351,122 375,122 Q399,122 399,135 Q399,149 375,149 Q351,149 351,135 Z" fill="#fff4c4" opacity="0.9"/>
<path d="M355,131 Q360,125 375,125 Q390,125 395,131 Q375,134 355,131 Z" fill="#fffbe4" opacity="0.6"/>
<!-- the road of light it lays across the haze, which is what says LOW SUN -->
<path d="M375,143 Q404,146 436,150 Q404,154 375,152 Q346,154 314,150 Q346,146 375,143 Z" fill="#ffd070" opacity="0.28"/>
<path d="M375,148 Q408,151 444,156 Q408,160 375,158 Q342,160 306,156 Q342,151 375,148 Z" fill="#ffbc50" opacity="0.16"/>

<!-- CLOUD WISPS. A wisp is not an ellipse: it is a long shape with a torn
     underside and a lit top edge, and at this hour the light comes from the
     sun so the edge facing it is the bright one. -->
<path d="M56,127 Q76,119 104,120 Q134,121 158,125 Q178,128 190,132 Q166,133 142,131 Q116,133 92,132 Q66,132 56,127 Z" fill="#f4c878" opacity="0.34"/>
<path d="M60,126 Q78,120 104,121 Q132,122 154,125 Q126,125 100,124 Q74,125 60,126 Z" fill="#ffe0a4" opacity="0.32"/>
<path d="M242,143 Q262,136 290,137 Q318,138 340,142 Q356,145 364,148 Q340,148 316,147 Q288,149 264,148 Q246,147 242,143 Z" fill="#f4c878" opacity="0.28"/>
<path d="M246,142 Q264,137 290,138 Q314,139 334,142 Q308,142 284,141 Q260,142 246,142 Z" fill="#ffe0a4" opacity="0.26"/>
<path d="M130,101 Q148,96 174,97 Q200,98 220,101 Q234,103 240,106 Q216,106 194,105 Q166,107 146,106 Q132,105 130,101 Z" fill="#e0a870" opacity="0.2"/>
<!-- a low band of haze the sun is sinking into -->
<path d="M0,158 Q124,152 250,155 Q376,158 500,153 L500,166 Q376,170 250,167 Q124,164 0,168 Z" fill="#f0b060" opacity="0.2"/>
${sky8Far()}

<!-- ====================================================================
     THE ISLAND, far below. It was three stacked ellipses. An island read
     from above at this distance is a SHAPE with a shoreline: bays, a spit
     running off one end, hills that are wedges rather than blobs, and a
     paler shelf of shallow water around the whole thing.

     Distance eats contrast before it eats detail, so all of it is pushed
     toward the sky colour rather than merely made smaller.
     ==================================================================== -->
<path d="M118,190 Q140,180 172,178 Q206,175 236,180 Q258,185 250,193 Q228,200 190,201
         Q150,201 124,196 Q112,193 118,190 Z" fill="#c08048" opacity="0.16"/>
<path d="M134,187 Q152,179 178,177 Q206,175 228,180 Q240,185 228,189 Q206,194 176,194
         Q148,193 134,190 Q128,188 134,187 Z" fill="#5c8046" opacity="0.45"/>
<!-- a spit running off the east end, which is what stops it reading as a blob -->
<path d="M228,182 Q240,181 250,184 Q242,187 230,186 Z" fill="#5c8046" opacity="0.34"/>
<!-- The interior. Seen from an airship the land has no SILHOUETTE to catch:
     a hill this far below is a change of TONE, not a shape with an edge, and
     the wedges drawn here first read as triangular chips lying on the green.
     What does read is darker forest inland and a paler dry rim near the shore. -->
<path d="M150,182 Q170,177 196,179 Q216,181 222,185 Q198,190 168,189 Q150,187 150,182 Z" fill="#3f6234" opacity="0.28"/>
<path d="M160,180 Q178,177 198,179 Q186,183 168,183 Q158,182 160,180 Z" fill="#7fa055" opacity="0.3"/>
<path d="M140,188 Q170,185 206,187 Q226,188 222,190 Q188,193 156,192 Q140,190 140,188 Z" fill="#cbb070" opacity="0.3"/>
<!-- a bay bitten out of the near shore -->
<path d="M176,192 Q186,188 196,192 Q186,195 176,192 Z" fill="#c08048" opacity="0.2"/>

<!-- the atmospheric veil. Distance is not smaller shapes, it is LESS
     CONTRAST, applied as a wash of the medium the object is seen through. -->
<path d="M118,190 Q140,180 172,178 Q206,175 236,180 Q258,185 250,193 Q228,200 190,201
         Q150,201 124,196 Q112,193 118,190 Z" fill="#e8a040" opacity="0.22"/>

${sky8Island()}

<!-- ====================================================================
     THE DECK AND ITS RAIL. Order matters: the DECK goes down first, then
     the posts stand ON it, then the rails run in front of the posts, so the
     rails cross the posts rather than the posts crossing the rails.
     ==================================================================== -->
<!-- the deck, curving away because you are standing on it -->
<path d="M0,222 Q250,214 500,222 L500,260 L0,260 Z" fill="url(#a8Deck)"/>
<path d="M0,222 Q250,214 500,222 Q250,218 0,226 Z" fill="#a87a34" opacity="0.4"/>
<!-- planking, converging toward the rail because it runs away from you -->
<g fill="none" stroke="#33200e" stroke-width="1" opacity="0.4">
  <path d="M40,224 Q28,240 10,260"/>
  <path d="M130,220 Q124,240 116,260"/>
  <path d="M250,218 L250,260"/>
  <path d="M370,220 Q376,240 384,260"/>
  <path d="M460,224 Q472,240 490,260"/>
</g>
<path d="M0,240 Q250,233 500,240" fill="none" stroke="#33200e" stroke-width="0.8" opacity="0.28"/>
${sky8Deck()}

<!-- the posts: turned, standing on the deck, closer together toward the ends
     where the rail runs away from the camera -->
<path d="M24,196 Q21,206 23,211 Q20,217 24,224 L31,224 Q35,217 32,211 Q34,206 31,196 Z" fill="url(#a8Rail)"/>
<path d="M96,194 Q93,204 95,209 Q92,215 96,222 L103,222 Q107,215 104,209 Q106,204 103,194 Z" fill="url(#a8Rail)"/>
<path d="M182,192 Q179,203 181,208 Q178,214 182,221 L189,221 Q193,214 190,208 Q192,203 189,192 Z" fill="url(#a8Rail)"/>
<path d="M274,192 Q271,203 273,208 Q270,214 274,221 L281,221 Q285,214 282,208 Q284,203 281,192 Z" fill="url(#a8Rail)"/>
<path d="M360,194 Q357,204 359,209 Q356,215 360,222 L367,222 Q371,215 368,209 Q370,204 367,194 Z" fill="url(#a8Rail)"/>
<path d="M438,196 Q435,206 437,211 Q434,217 438,224 L445,224 Q449,217 446,211 Q448,206 445,196 Z" fill="url(#a8Rail)"/>
<!-- a highlight down the sunward face of each post -->
<g fill="none" stroke="#c49a4a" stroke-width="1" opacity="0.3">
  <path d="M29,198 Q31,208 30,220"/>
  <path d="M101,196 Q103,206 102,218"/>
  <path d="M187,194 Q189,204 188,217"/>
  <path d="M279,194 Q281,204 280,217"/>
  <path d="M365,196 Q367,206 366,218"/>
  <path d="M443,198 Q445,208 444,220"/>
</g>

<!-- the rails, drawn AFTER the posts so they run in front of them, and
     curving with the deck rather than ruled straight -->
<path d="M0,196 Q250,187 500,196 L500,202 Q250,193 0,202 Z" fill="#8a6028"/>
<path d="M0,196 Q250,187 500,196 Q250,190 0,199 Z" fill="#c49a4a" opacity="0.55"/>
<path d="M0,199.5 Q250,190.5 500,199.5 Q250,196 0,205 Z" fill="#5f3f18" opacity="0.4"/>
<path d="M0,210 Q250,202 500,210 L500,214 Q250,206 0,214 Z" fill="#7a5424" opacity="0.9"/>
<path d="M0,210 Q250,202 500,210 Q250,204.5 0,212.5 Z" fill="#b08a3c" opacity="0.4"/>
${sky8Rail()}

<!-- a coil of the ship's line made fast to one post, and a brass cleat: the
     small evidence that the deck is used -->
<path d="M96,198 Q90,200 92,204 Q98,206 104,204 Q108,200 103,198 Q99,197 96,198 Z" fill="#6a5020" opacity="0.75"/>
<path d="M97,200 Q93,201 95,203 Q99,204.5 103,203 Q105,201 101,199.6" fill="none" stroke="#8a7040" stroke-width="1" opacity="0.6"/>
<path d="M100,205 Q102,212 99,218" fill="none" stroke="#8a7040" stroke-width="1.4" stroke-linecap="round" opacity="0.6"/>
<!-- the light the sun throws along the top rail, brightest under itself -->
<path d="M306,192 Q376,187.5 446,192 Q376,195 306,192 Z" fill="#ffd888" opacity="0.22"/>
${sky8Props()}
<!-- SIMON on the deck in front of the rail, holding out the brass spyglass:
     "Keep it." He goes down first, then the spyglass over him, then his
     offering glove again on top, so the glove closes round the barrel. The
     spyglass is held out at the player, tipped up off the rail line: the big
     objective barrel in his glove, the draw tubes running out to the eyepiece
     on your side. It glints with the sun on its lit side. -->
${bcMissionPlace('simon', 'welcome', 120, 252, 150)}
<g transform="translate(157 203) rotate(-30)">
  <!-- objective barrel, the widest, with its glass at the back end -->
  <path d="M-16,-6.6 L22,-6.6 L22,6.6 L-16,6.6 Z" fill="#a8802c"/>
  <path d="M-16,-6.6 L22,-6.6 L22,-3.6 L-16,-3.6 Z" fill="#f0d68a" opacity="0.55"/>
  <path d="M-16,3.4 L22,3.4 L22,6.6 L-16,6.6 Z" fill="#6a5020" opacity="0.5"/>
  <path d="M-18,-7.6 L-14,-7.6 L-14,7.6 L-18,7.6 Z" fill="#8a6a1a"/>
  <ellipse cx="-18" cy="0" rx="1.8" ry="7.2" fill="#4e6a80"/>
  <path d="M20,-7.2 L24,-7.2 L24,7.2 L20,7.2 Z" fill="#6a5020"/>
  <!-- first draw tube -->
  <path d="M24,-5 L44,-5 L44,5 L24,5 Z" fill="#c9a441"/>
  <path d="M24,-5 L44,-5 L44,-2.6 L24,-2.6 Z" fill="#f0d68a" opacity="0.6"/>
  <path d="M42,-5.6 L45.4,-5.6 L45.4,5.6 L42,5.6 Z" fill="#8a6a1a"/>
  <!-- second draw tube, then the eyepiece -->
  <path d="M45.4,-3.8 L58,-3.8 L58,3.8 L45.4,3.8 Z" fill="#a8802c"/>
  <path d="M45.4,-3.8 L58,-3.8 L58,-1.8 L45.4,-1.8 Z" fill="#f0d68a" opacity="0.55"/>
  <path d="M58,-4.6 L62,-4.6 L62,4.6 L58,4.6 Z" fill="#6a5020"/>
  <ellipse cx="62" cy="0" rx="1.3" ry="3.6" fill="#4e6a80"/>
  <ellipse cx="62" cy="-1.2" rx="0.5" ry="1.2" fill="#e8effa" opacity="0.7"/>
  <path d="M-18,-7.6 L-14,-7.6 L-14,-6.6 L24,-7.2 L24,-5 L45.4,-5.6 L45.4,-3.8 L58,-4.6 L62,-4.6 L62,4.6 L58,4.6 L45.4,3.8 L45.4,5.6 L24,5 L24,7.2 L-14,6.6 L-14,7.6 L-18,7.6 Z"
        fill="none" stroke="#5a3c14" stroke-width="0.8" stroke-linejoin="round"/>
  <ellipse cx="34" cy="-3.4" rx="4" ry="1.2" fill="#fff8d0" opacity="0">
    <animate attributeName="opacity" values="0;0.8;0" dur="4.3s" begin="1.2s" repeatCount="indefinite"
             calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
  </ellipse>
</g>
${skySimonHand('welcome', 'right', 120, 252, 150, false, false)}
${sky8Fore()}
</svg>`;
