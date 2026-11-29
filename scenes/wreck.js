// Wreck story scenes — "Why does anyone stay down here?"
// Keys: wreck_0 through wreck_11, wreck_return_0 through wreck_return_5
// Palette: cold undersea greens (#07141a #0d2028 #133440 #1a4a55),
// amber lamps (#F2C14E #ffd700 #ffeaa7) as the only warm colour in frame.

// ---------------------------------------------------------------------------
// THE CHARACTER MODEL
// ---------------------------------------------------------------------------
// There is ONE Fredward. Before this block existed, every scene hand built him
// from scratch and his helmet radius ranged from 18 to 25 with no scale
// transform to explain it, so he changed size and build from frame to frame.
// Everything below is expressed as a multiple of the helmet radius h, so a
// change of scale moves the whole figure together and cannot drift.
//
// Reference scale is wreck_2: h = 21 at "standing on deck, mid shot".
//
// Hardhat diver proportions, locked:
//   helmet radius        h        the head
//   full standing height 8.65 h   4.3 helmet diameters
//   shoulder half width  1.6 h
//   torso length         2.6 h
//   leg length           3.5 h
//   boot                 1.05 h wide, heavy
//   limb thickness       0.52 h   the suit is bulky, so the silhouette is a
//                                 soft rectangle and never an hourglass
//
// He ALWAYS has: helmet, neck ring, torso, two arms with visible hands, two
// legs, two boots, and an air hose running off behind him. If a pose hides a
// part, the pose is wrong.
//
// Every function takes a suffix s and builds its gradient ids from it, so two
// scenes can both call fred() without their url(#id) references colliding.

var WSUIT_A = '#2e4a3c', WSUIT_B = '#40614e', WSUIT_C = '#22382e';
var WSUIT_SEAM = '#1c2f26';
var WBRASS_A = '#c9962e', WBRASS_B = '#8b6914', WBRASS_C = '#5c4409';
// THE GLOVE VALUE. This is the single most load-bearing constant in the file
// and it was wrong for the whole life of the project: WGLOVE was '#40614e',
// which is WSUIT_B exactly. The hand was painted in the same colour as the
// sleeve it came out of, so no amount of redrawing could make it read -- it
// was a value problem wearing a shape problem's clothes.
//
// This is the failure the Mickey glove was invented to solve. Black bodies in
// black-and-white animation meant "their arms disappeared against every inky
// expanse", so the white glove is a guaranteed value break that reads in any
// pose. Fredward gets the same insurance: a pale weathered canvas mitt against
// a dark green suit.
//
// Measured: #a3bfa9 against WSUIT_B is 3.48:1, against WSUIT_A 4.90:1, against
// WSUIT_C 6.32:1. The 3:1 floor is what an icon feature needs to survive at
// render size, and the mid-tone is the worst case, so the glove clears it
// everywhere on the sleeve. It stays inside the island's cold-green family;
// it is a value change, not a hue change.
var WGLOVE = '#a3bfa9', WGLOVE_D = '#7f9a86', WGLOVE_L = '#c2d8c6';
var WHOSE = '#2a3a2c';
var WPLAYER = '#132c30', WPLAYER_L = '#1a4a55', WPLAYER_H = '#1a3a3e';

function wn(v) { return Math.round(v * 100) / 100; }

// The shared defs any scene carrying a figure needs. Call once per scene.
function wDefs(s) {
  return '<linearGradient id="wSuit' + s + '" x1="0" y1="0" x2="1" y2="0">' +
    '<stop offset="0%" stop-color="' + WSUIT_A + '"/><stop offset="52%" stop-color="' + WSUIT_B + '"/><stop offset="100%" stop-color="' + WSUIT_C + '"/>' +
    '</linearGradient>' +
    '<linearGradient id="wBrass' + s + '" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0%" stop-color="' + WBRASS_A + '"/><stop offset="50%" stop-color="' + WBRASS_B + '"/><stop offset="100%" stop-color="' + WBRASS_C + '"/>' +
    '</linearGradient>' +
    '<radialGradient id="wGlass' + s + '" cx="42%" cy="72%" r="82%">' +
    '<stop offset="0%" stop-color="#3a5540" stop-opacity="0.95"/>' +
    '<stop offset="38%" stop-color="#1c3630" stop-opacity="0.95"/>' +
    '<stop offset="100%" stop-color="#0c2028" stop-opacity="0.98"/>' +
    '</radialGradient>';
}

// THE FACEPLATE. Dark recessed glass, a face dimly behind it, heavy brass rim
// with bolts, specular sweep. This treatment was a deliberate fix and it
// works, so it lives in exactly one place and every scene gets the same one.
// r is the glass radius, expr picks the eyes, flip draws him inverted.
function wFace(s, r, expr, dur, flip) {
  var k = r / 15.5;
  var o = '';
  var g = function (v) { return wn(v * k); };
  o += '<circle cx="0" cy="0" r="' + wn(r) + '" fill="url(#wGlass' + s + ')"/>';
  o += '<g' + (flip ? ' transform="rotate(180)"' : '') + '>' + bcCharacter('fredward', r * 0.88, { headOnly: true, expr: expr === 'closed' ? 'tired' : 'happy' }) + '</g>';
  o += '<circle cx="0" cy="0" r="' + wn(r) + '" fill="none" stroke="' + WBRASS_B + '" stroke-width="' + g(3.51) + '"/>';
  o += '<circle cx="0" cy="0" r="' + g(16.95) + '" fill="none" stroke="' + WBRASS_A + '" stroke-width="' + g(1.03) + '" opacity="0.75"/>';
  for (var i = 0; i < 8; i++) {
    var a = (Math.PI / 4) * i + Math.PI / 8;
    o += '<circle cx="' + wn(Math.cos(a) * r * 1.09) + '" cy="' + wn(Math.sin(a) * r * 1.09) +
      '" r="' + g(1.03) + '" fill="' + WBRASS_C + '"/>';
  }
  o += '<path d="M' + g(-9.71) + ',' + g(-3.51) + ' Q' + g(-5.17) + ',' + g(-9.71) + ' ' + g(2.48) + ',' + g(-10.13) +
    '" fill="none" stroke="#dff6ea" stroke-width="' + g(2.48) + '" stroke-linecap="round" opacity="0.34">' +
    '<animate attributeName="opacity" values="0.18;0.46;0.18" dur="' + dur + '" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>';
  o += '<circle cx="' + g(6.41) + '" cy="' + g(-6.61) + '" r="' + g(1.76) + '" fill="#ffeaa7" opacity="0.5">' +
    '<animate attributeName="opacity" values="0.3;0.62;0.3" dur="' + dur + '" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>';
  o += '<path d="M' + g(-7.85) + ',' + g(6.82) + ' Q0,' + g(9.92) + ' ' + g(7.85) + ',' + g(6.82) +
    '" fill="none" stroke="#7fc4b8" stroke-width="' + g(1.45) + '" stroke-linecap="round" opacity="0.2"/>';
  return o;
}

// THE HELMET, front or three quarter. Origin is the centre of the sphere.
function wHelmet(s, h, expr, dur, flip) {
  var o = '';
  o += '<circle cx="0" cy="0" r="' + wn(h) + '" fill="url(#wBrass' + s + ')"/>';
  o += '<circle cx="0" cy="0" r="' + wn(h) + '" fill="none" stroke="' + WBRASS_C + '" stroke-width="' + wn(h * 0.07) + '"/>';
  o += '<circle cx="' + wn(-h * 0.83) + '" cy="' + wn(h * 0.09) + '" r="' + wn(h * 0.235) + '" fill="' + WBRASS_C + '"/>' +
    '<circle cx="' + wn(-h * 0.83) + '" cy="' + wn(h * 0.09) + '" r="' + wn(h * 0.14) + '" fill="#123038" opacity="0.8"/>';
  o += '<circle cx="' + wn(h * 0.83) + '" cy="' + wn(h * 0.09) + '" r="' + wn(h * 0.235) + '" fill="' + WBRASS_C + '"/>' +
    '<circle cx="' + wn(h * 0.83) + '" cy="' + wn(h * 0.09) + '" r="' + wn(h * 0.14) + '" fill="#123038" opacity="0.8"/>';
  o += '<circle cx="' + wn(-h * 0.52) + '" cy="' + wn(-h * 0.74) + '" r="' + wn(h * 0.057) + '" fill="' + WBRASS_A + '"/>' +
    '<circle cx="0" cy="' + wn(-h * 0.91) + '" r="' + wn(h * 0.057) + '" fill="' + WBRASS_A + '"/>' +
    '<circle cx="' + wn(h * 0.52) + '" cy="' + wn(-h * 0.74) + '" r="' + wn(h * 0.057) + '" fill="' + WBRASS_A + '"/>';
  o += '<g transform="translate(0,' + wn(h * 0.043) + ')">' + wFace(s, h * 0.78, expr, dur, flip) + '</g>';
  return o;
}

// THE HELMET from behind: brass sphere, crown seam, bolt ring, rear vent, and
// the far edge of the faceplate rim showing round the side. No face, which is
// the whole point of the shot it is used in.
function wHelmetBack(s, h) {
  var o = '';
  o += '<circle cx="0" cy="0" r="' + wn(h) + '" fill="url(#wBrass' + s + ')"/>';
  o += '<circle cx="0" cy="0" r="' + wn(h) + '" fill="none" stroke="' + WBRASS_C + '" stroke-width="' + wn(h * 0.083) + '"/>';
  o += '<path d="M' + wn(-h) + ',0 Q0,' + wn(-h * 0.44) + ' ' + wn(h) + ',0" fill="none" stroke="' + WBRASS_C +
    '" stroke-width="' + wn(h * 0.067) + '" opacity="0.8"/>';
  var bolts = [[-0.72, -0.33], [-0.37, -0.52], [0, -0.58], [0.37, -0.52], [0.72, -0.33]];
  for (var i = 0; i < bolts.length; i++) {
    o += '<circle cx="' + wn(bolts[i][0] * h) + '" cy="' + wn(bolts[i][1] * h) + '" r="' + wn(h * 0.067) + '" fill="' + WBRASS_C + '"/>';
  }
  o += '<rect x="' + wn(-h * 0.28) + '" y="' + wn(h * 0.11) + '" width="' + wn(h * 0.56) + '" height="' + wn(h * 0.44) +
    '" rx="' + wn(h * 0.09) + '" fill="' + WBRASS_C + '"/>';
  o += '<path d="M' + wn(-h * 0.19) + ',' + wn(h * 0.22) + ' L' + wn(h * 0.19) + ',' + wn(h * 0.22) +
    ' M' + wn(-h * 0.19) + ',' + wn(h * 0.36) + ' L' + wn(h * 0.19) + ',' + wn(h * 0.36) +
    ' M' + wn(-h * 0.19) + ',' + wn(h * 0.49) + ' L' + wn(h * 0.19) + ',' + wn(h * 0.49) +
    '" stroke="#3d2c06" stroke-width="' + wn(h * 0.044) + '"/>';
  o += '<path d="M' + wn(h * 0.81) + ',' + wn(-h * 0.44) + ' Q' + wn(h * 1.08) + ',0 ' + wn(h * 0.81) + ',' + wn(h * 0.5) +
    '" fill="none" stroke="' + WBRASS_A + '" stroke-width="' + wn(h * 0.133) + '" stroke-linecap="round"/>';
  o += '<path d="M' + wn(h * 0.87) + ',' + wn(-h * 0.31) + ' Q' + wn(h * 1.06) + ',0 ' + wn(h * 0.87) + ',' + wn(h * 0.37) +
    '" fill="none" stroke="#123038" stroke-width="' + wn(h * 0.089) + '" opacity="0.55"/>';
  o += '<path d="M' + wn(-h * 0.5) + ',' + wn(-h * 0.5) + ' Q' + wn(-h * 0.22) + ',' + wn(-h * 0.72) + ' ' + wn(h * 0.06) + ',' + wn(-h * 0.61) +
    '" fill="none" stroke="#ffeaa7" stroke-width="' + wn(h * 0.106) + '" stroke-linecap="round" opacity="0.4"/>';
  return o;
}

// ---------------------------------------------------------------------------
// THE TAPERED LIMB. The primitive every arm is built out of.
// ---------------------------------------------------------------------------
// SVG has no variable-width stroke and never will: the W3C variable-width
// stroke proposal was last edited in 2014 and never advanced, and the SVG
// Strokes module has been a First Public Working Draft since 2015 without it.
// So a limb that tapers has to be a FILLED PATH WITH TWO EDGES. There is no
// other way, and every arm in this file that read as a hose was a constant
// width stroke because of it.
//
// The two edges are the Tiller-Hanson offset of a quadratic centreline:
// offset each edge of the control polygon by its own distance and intersect.
// Measured max width error over a limb-like curve is 0.5%, which is 0.07px on
// a 14px limb, sub-pixel at any size drawn here and cheaper than anything
// more exact.
function wLineX(a, b, c, d) {
  var r = { x: b.x - a.x, y: b.y - a.y }, s = { x: d.x - c.x, y: d.y - c.y };
  var den = r.x * s.y - r.y * s.x;
  if (Math.abs(den) < 1e-9) return null;          // parallel: near straight limb
  var t = ((c.x - a.x) * s.y - (c.y - a.y) * s.x) / den;
  return { x: a.x + t * r.x, y: a.y + t * r.y };
}

function wOffCtrl(p0, p1, p2, d0, d1, d2, side) {
  function off(a, b, da, db) {
    var dx = b.x - a.x, dy = b.y - a.y, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = side * (dy / L), ny = side * (-dx / L);
    return [{ x: a.x + nx * da, y: a.y + ny * da },
            { x: b.x + nx * db, y: b.y + ny * db }];
  }
  var A = off(p0, p1, d0, d1), B = off(p1, p2, d1, d2);
  return wLineX(A[0], A[1], B[0], B[1]) ||
    { x: (A[1].x + B[0].x) / 2, y: (A[1].y + B[0].y) / 2 };
}

// One closed filled path: quadratic centreline p0 to p1 to p2, width wS at the
// start ramping to wE at the end, round caps at both ends.
function wLimb(p0, p1, p2, wS, wE) {
  var d0 = wS / 2, d2 = wE / 2, d1 = (d0 + d2) / 2;
  var L = wOffCtrl(p0, p1, p2, d0, d1, d2, 1);
  var R = wOffCtrl(p0, p1, p2, d0, d1, d2, -1);
  function nv(a, b) {
    var dx = b.x - a.x, dy = b.y - a.y, l = Math.sqrt(dx * dx + dy * dy) || 1;
    return { x: dy / l, y: -dx / l };
  }
  var n0 = nv(p0, p1), n2 = nv(p1, p2);
  var A = { x: p0.x + n0.x * d0, y: p0.y + n0.y * d0 };
  var B = { x: p2.x + n2.x * d2, y: p2.y + n2.y * d2 };
  var C = { x: p2.x - n2.x * d2, y: p2.y - n2.y * d2 };
  var D = { x: p0.x - n0.x * d0, y: p0.y - n0.y * d0 };
  return 'M' + wn(A.x) + ',' + wn(A.y) +
    ' Q' + wn(L.x) + ',' + wn(L.y) + ' ' + wn(B.x) + ',' + wn(B.y) +
    ' A' + wn(d2) + ',' + wn(d2) + ' 0 0 1 ' + wn(C.x) + ',' + wn(C.y) +
    ' Q' + wn(R.x) + ',' + wn(R.y) + ' ' + wn(D.x) + ',' + wn(D.y) +
    ' A' + wn(d0) + ',' + wn(d0) + ' 0 0 1 ' + wn(A.x) + ',' + wn(A.y) + ' Z';
}

// ---------------------------------------------------------------------------
// THE DIVER'S MITT. This is the hand, and it is a mitt on purpose.
// ---------------------------------------------------------------------------
// The hand was redrawn three times as four fingers and came out a comb three
// times, because the problem is arithmetic and not draughtsmanship. At the
// canonical scale a hand is about 21 units long. ANSUR II (n=6,068) gives hand
// breadth as 0.457 of hand length, so 9.6 units across. Split four ways that
// is a 2.09 unit finger with a 0.58 unit GAP between.
//
// The icon-design floor is about 2 units for the smallest reliably rendered
// void. A 0.58 unit gap is under a third of that. It cannot render. So the
// four fingers fuse at the tips, the gaps grey out, and what is left on screen
// is a rake. THE COMB IS FOUR FINGERS DEGRADING, and drawing them more
// carefully cannot fix a gap that is below the resolution floor.
//
// This is also why the hand kept growing. At the correct size the four-finger
// construction stops working, so each pass scaled the hand up until it did,
// and the audit found hands at 1.8x to 4.8x life size. Fixing the
// construction is what dissolves the size problem; scaling is the fault.
//
// So at body scale the construction is a MITT: two lobes on one contour, the
// thumb separate. That is not a compromise, it is the correct object. Standard
// diving dress used mittens: the sleeves could be fitted with integral gloves,
// and the modern equivalent still offers a cuff ring that takes latex or
// rubber MITTENS. Three-finger and mitten dive gloves are a standard type.
// This lands on accuracy rather than stylising away from it.
//
// The feature list, in order of read bought per unit of geometry:
//   1. Two lobes on one contour: one large mass (fingers), one small (thumb).
//   2. The thumb lobe attaches to the SIDE at MID-HEIGHT. A lobe on top is a
//      fifth finger; a lobe on the side is a thumb. This single distinction is
//      what converts a blob into a hand.
//   3. The thumb BREAKS THE SILHOUETTE: it protrudes past the mass outline so
//      the two lobes are divided by a concave notch. A contour that is convex
//      everywhere is a blob whatever is drawn inside it.
//   4. A brass cuff. Every glove tutorial ends the hand with a band, and at
//      small sizes the cuff IS the hand-definition device.
//   5. The thumb seam: one interior line from the notch into the mass. It
//      asserts thumb-against-fingers even when a pose closes the notch. The
//      insurance policy.
//   6. Value contrast against the sleeve. See WGLOVE above.
//
// Rubber glove fingers are blunt, tubular and have no knuckles, so the read is
// carried ENTIRELY by silhouette, notch plus cuff, with the seam as backup.
//
// H is the hand LENGTH, wrist crease to fingertip. Origin is the WRIST CENTRE
// and the hand points -y; rotate at the call site. dir is -1 for his left hand
// and +1 for his right.
function wMitt(s, H, dir) {
  var B = 0.457 * H * 1.18;        // ANSUR breadth, puffed: a glove is fuller
  var cuffH = H * 0.17;
  var top = -H * 0.98;
  var o = '';

  // ---- 1. THE CUFF, brass, built FIRST. It is the scale reference and the
  //         thing that stops the hand melting into the sleeve.
  o += '<path d="M' + wn(-B * 0.44 * dir) + ',' + wn(cuffH * 0.34) +
    ' L' + wn(B * 0.44 * dir) + ',' + wn(cuffH * 0.34) +
    ' L' + wn(B * 0.48 * dir) + ',' + wn(-cuffH) +
    ' L' + wn(-B * 0.48 * dir) + ',' + wn(-cuffH) + ' Z" fill="url(#wBrass' + s + ')"/>';
  o += '<path d="M' + wn(-B * 0.46 * dir) + ',' + wn(-cuffH * 0.42) +
    ' L' + wn(B * 0.46 * dir) + ',' + wn(-cuffH * 0.42) +
    '" fill="none" stroke="' + WBRASS_A + '" stroke-width="' + wn(H * 0.045) + '" opacity="0.7"/>';

  // ---- 2. THE BIG LOBE: four fingers massed into one blunt shape. Taller
  //         than wide, convex, no taper. For vulcanised rubber that is
  //         accurate rather than lazy.
  o += '<path d="M' + wn(-B * 0.44 * dir) + ',' + wn(-cuffH) +
    ' L' + wn(-B * 0.50 * dir) + ',' + wn(-H * 0.58) +
    ' Q' + wn(-B * 0.52 * dir) + ',' + wn(top) + ' ' + wn(-B * 0.18 * dir) + ',' + wn(top) +
    ' L' + wn(B * 0.20 * dir) + ',' + wn(top * 0.99) +
    ' Q' + wn(B * 0.54 * dir) + ',' + wn(top * 0.96) + ' ' + wn(B * 0.52 * dir) + ',' + wn(-H * 0.55) +
    ' L' + wn(B * 0.44 * dir) + ',' + wn(-cuffH) + ' Z" fill="' + WGLOVE + '"/>';

  // ---- 3. THE THUMB LOBE. On the SIDE, at MID-HEIGHT, roughly half the mass
  //         length, protruding past the mass outline. This is the feature that
  //         makes the whole thing read, and it is the one every previous pass
  //         put on the TOP edge beside the index, where it becomes a fifth
  //         finger and buys nothing.
  var ax = -B * 0.46 * dir, ay = -H * 0.30;
  var tipx = -B * 0.92 * dir, tipy = -H * 0.60;
  o += '<path d="M' + wn(ax) + ',' + wn(ay + H * 0.10) +
    ' Q' + wn(tipx * 1.02) + ',' + wn(ay - H * 0.02) + ' ' + wn(tipx) + ',' + wn(tipy) +
    ' Q' + wn(tipx * 0.72) + ',' + wn(tipy - H * 0.10) + ' ' + wn(ax * 0.94) + ',' + wn(ay - H * 0.14) +
    ' Z" fill="' + WGLOVE + '"/>';

  // ---- 4. THE THUMB SEAM, in a value that actually steps. A seam drawn one
  //         step off its ground is the exact failure this file's own comments
  //         diagnosed years ago and then shipped anyway.
  o += '<path d="M' + wn(ax * 0.98) + ',' + wn(ay - H * 0.13) +
    ' Q' + wn(ax * 0.62) + ',' + wn(ay - H * 0.06) + ' ' + wn(ax * 0.55) + ',' + wn(ay + H * 0.09) +
    '" fill="none" stroke="' + WSUIT_SEAM + '" stroke-width="' + wn(H * 0.045) +
    '" stroke-linecap="round" opacity="0.85"/>';

  // ---- 5. One fold across the mass. Bulky gloves get two or three fold lines
  //         maximum; one is enough at this size and a second would silt up.
  o += '<path d="M' + wn(-B * 0.42 * dir) + ',' + wn(-H * 0.66) +
    ' Q0,' + wn(-H * 0.72) + ' ' + wn(B * 0.44 * dir) + ',' + wn(-H * 0.64) +
    '" fill="none" stroke="' + WGLOVE_D + '" stroke-width="' + wn(H * 0.04) +
    '" stroke-linecap="round" opacity="0.8"/>';
  return o;
}

// The old name, kept so every existing call site keeps working. h is the
// helmet RADIUS, and the project rule is that a hand is 0.75 head DIAMETERS,
// i.e. 1.5 h. That is the conversion the old wHand() never did: it used
// h * 0.46 as a base unit and built outward from it, which is how the hands
// ended up at inconsistent sizes against the same head.
function wHand(s, h, dir) {
  return wMitt(s, h * 1.5, dir);
}

// ---------------------------------------------------------------------------
// THE GRIPPING HAND. Returns two strings so the object goes BETWEEN them.
// ---------------------------------------------------------------------------
// The shape is not the insight; the SPLIT is. Occlusion is the entire signal:
// a hand beside a rail reads as near it, and a hand whose fingers are cut off
// by the rail reads as gripping it. Twelve scenes shipped with the near arm
// passing OVER the thing it was meant to be holding, and no amount of redrawing
// the hand fixes that, because it is a document-order bug.
//
// THE CALLER MUST DRAW: behind, then the object, then front.
//
// H is hand length; gt is the thickness of the thing being gripped.
function wGrip(s, H, dir, gt) {
  var B = 0.457 * H * 1.18, cuffH = H * 0.17;
  var o = { behind: '', front: '' };

  // ---- BEHIND: the cuff and the palm mass, a sideways D with its flat side
  //      turned to the object.
  o.behind += '<path d="M' + wn(-B * 0.44 * dir) + ',' + wn(cuffH * 0.34) +
    ' L' + wn(B * 0.44 * dir) + ',' + wn(cuffH * 0.34) +
    ' L' + wn(B * 0.48 * dir) + ',' + wn(-cuffH) +
    ' L' + wn(-B * 0.48 * dir) + ',' + wn(-cuffH) + ' Z" fill="url(#wBrass' + s + ')"/>';
  o.behind += '<path d="M' + wn(-B * 0.46 * dir) + ',' + wn(-cuffH) +
    ' L' + wn(B * 0.46 * dir) + ',' + wn(-cuffH) +
    ' L' + wn(B * 0.50 * dir) + ',' + wn(-H * 0.50) +
    ' Q0,' + wn(-H * 0.64) + ' ' + wn(-B * 0.50 * dir) + ',' + wn(-H * 0.48) +
    ' Z" fill="' + WGLOVE_D + '"/>';

  // ---- FRONT: at mitt scale the grip reduces to ONE rounded bar of massed
  //      finger backs crossing the object, plus the thumb opposing on the near
  //      face. Opposition IS the grip: without it the fingers read as resting
  //      on the object rather than holding it.
  var bh = Math.max(H * 0.20, gt * 0.86);
  var bx = dir > 0 ? -B * 0.46 : -B * 0.40;
  o.front += '<rect x="' + wn(bx) + '" y="' + wn(-H * 0.40 - bh / 2) +
    '" width="' + wn(B * 0.86) + '" height="' + wn(bh) +
    '" rx="' + wn(bh * 0.42) + '" fill="' + WGLOVE + '"/>';
  // the knuckle arc across the bar, one dark line. Flat reads as a light
  // grip, arched as a strained one; this is the light one.
  o.front += '<path d="M' + wn(-B * 0.36 * dir) + ',' + wn(-H * 0.40) +
    ' Q0,' + wn(-H * 0.45) + ' ' + wn(B * 0.36 * dir) + ',' + wn(-H * 0.40) +
    '" fill="none" stroke="' + WSUIT_SEAM + '" stroke-width="' + wn(H * 0.04) +
    '" stroke-linecap="round" opacity="0.7"/>';
  // the thumb, opposing, on the near side and BELOW the finger bar
  o.front += '<path d="M' + wn(-B * 0.42 * dir) + ',' + wn(-H * 0.14) +
    ' Q' + wn(-B * 0.86 * dir) + ',' + wn(-H * 0.18) + ' ' + wn(-B * 0.80 * dir) + ',' + wn(-H * 0.38) +
    ' Q' + wn(-B * 0.68 * dir) + ',' + wn(-H * 0.50) + ' ' + wn(-B * 0.38 * dir) + ',' + wn(-H * 0.36) +
    ' Z" fill="' + WGLOVE_L + '"/>';
  return o;
}

// ---------------------------------------------------------------------------
// AN ARM WITH A JOINT IN IT, ending in a hand.
// ---------------------------------------------------------------------------
// The old version drew two constant-width strokes and pasted a circle over the
// bend. A circle at the bend is a patch over a joint that is not there: the
// joint reads when the CENTRELINE CHANGES DIRECTION, which a filled tapered
// path gives for free and a stroke cannot give at all.
//
// TAPER, from ANSUR II circumference data (n=6,068). Width goes with
// circumference for a roughly circular limb, so the circumferences give the
// taper directly:
//
//   shoulder : forearm max : wrist  =  1.00 : 0.87 : 0.49
//
// The shape fact hiding in those numbers is the one every drawing of an arm
// gets wrong: THE FOREARM IS NEARLY AS THICK AS THE BICEPS, only 13% down. The
// dramatic taper is not shoulder-to-elbow, it is FOREARM-TO-WRIST, a 43% drop.
// So this draws a fat forearm ending in a thin wrist, NOT a cone. The build
// uses 1.00 : 0.84 : 0.53 measured at the ELBOW rather than at the forearm
// maximum, because the widest point of the forearm is below the elbow and
// because this is bulky canvas rather than bare skin.
//
// TWO NESTED TAPERS, not one. The upper arm and the forearm each taper
// individually, which sets up an undulating rhythm of swelling and narrowing;
// one monotonic taper from shoulder to wrist is a cone. So the forearm starts
// at 1.08x the elbow width before it narrows.
//
// ASYMMETRY is what kills the hose read. A hose is symmetric about its
// centreline and an arm is not: the bicep curve sits LOW on the upper arm and
// the tricep curve HIGH, while the forearm's mass sits high near the elbow and
// dives back in about midway. In path terms, push each control point off the
// midpoint and off the centreline, in OPPOSITE directions for the two
// segments. That one choice is most of the difference between a limb and a tube.
//
// The three landmark equalities still hold and are still testable:
//   elbow      at waist / navel height
//   wrist      at crotch height
//   fingertips at mid-thigh, never past the knee
//
// s   id suffix     h   helmet radius
// sx, sy   shoulder, in body space (the model's shoulder is h * 1.55 down)
// wx, wy   where the WRIST must end up
// dir  -1 for his left hand, +1 for his right
// opts.bend   push the elbow off the straight line; default is outward
// opts.rot    rotate the hand at the wrist
// opts.noHand omit the hand, for a caller placing a wGrip() split itself
function wArm(s, h, sx, sy, wx, wy, dir, opts) {
  opts = opts || {};
  var o = '';
  var wSh = h * 0.60, wEl = wSh * 0.84, wWr = wSh * 0.53;
  var S = { x: sx, y: sy }, W = { x: wx, y: wy };
  var dx = wx - sx, dy = wy - sy, len = Math.sqrt(dx * dx + dy * dy) || 1;
  var bend = opts.bend === undefined ? h * 0.50 * dir : opts.bend;
  // The elbow at 0.556 along, from ANSUR upper arm / (upper arm + forearm).
  var E = { x: sx + dx * 0.556 - (dy / len) * bend,
            y: sy + dy * 0.556 + (dx / len) * bend };

  // UPPER ARM. Control point PAST the midpoint at 0.60 and displaced off the
  // centreline: bicep low, tricep high.
  var uC = { x: S.x + (E.x - S.x) * 0.60 - (E.y - S.y) * 0.12 * dir,
             y: S.y + (E.y - S.y) * 0.60 + (E.x - S.x) * 0.12 * dir };
  o += '<path d="' + wLimb(S, uC, E, wSh, wEl) + '" fill="url(#wSuit' + s + ')"/>';

  // FOREARM. Control point at 0.35, the standard anthropometric girth site,
  // one third from the elbow toward the wrist, displaced the OTHER way, and
  // starting wider than the elbow before it tapers hard.
  var fC = { x: E.x + (W.x - E.x) * 0.35 + (W.y - E.y) * 0.10 * dir,
             y: E.y + (W.y - E.y) * 0.35 - (W.x - E.x) * 0.10 * dir };
  o += '<path d="' + wLimb(E, fC, W, wEl * 1.08, wWr) + '" fill="url(#wSuit' + s + ')"/>';

  // The suit crease at the inside of the elbow. NOT a circle: the silhouette
  // already carries the joint, so this is a surface mark and nothing more.
  o += '<path d="M' + wn(E.x - h * 0.18 * dir) + ',' + wn(E.y - h * 0.08) +
    ' Q' + wn(E.x) + ',' + wn(E.y + h * 0.09) +
    ' ' + wn(E.x + h * 0.18 * dir) + ',' + wn(E.y - h * 0.07) +
    '" fill="none" stroke="' + WSUIT_SEAM + '" stroke-width="' + wn(h * 0.05) + '" opacity="0.5"/>';

  // ---- THE DELTOID CAP, over the shoulder seam. An arm reads as STUCK ON
  //      when it butts against the torso edge with a round cap and nothing
  //      bridging the join, which is exactly what the shoulder end of a
  //      tapered path looks like on its own.
  //
  //      The number that fixes it: the deltoid tuberosity sits at about 50%
  //      down the humeral shaft, so the cap must reach HALF WAY DOWN THE
  //      UPPER ARM. A small tab at the top does nothing. And since biceps
  //      circumference is 0.304 of shoulder circumference, the cap has to be
  //      visibly WIDER than the arm below it.
  //
  //      It is oriented along the shoulder-to-elbow axis so it works at any
  //      arm angle, and it goes down LAST, over both the torso and the arm.
  if (!opts.noCap) {
    var ux = E.x - S.x, uy = E.y - S.y, uL = Math.sqrt(ux * ux + uy * uy) || 1;
    var ax = ux / uL, ay = uy / uL;             // along the upper arm
    var px = -ay, py = ax;                      // across it
    //      It is a teardrop lying ALONG the upper arm: it starts at the
    //      shoulder no wider than the sleeve, swells slightly on the outer
    //      edge, and closes to a point half way down. It must never reach back
    //      past the shoulder or stand proud of the sleeve, or it stops being a
    //      shoulder and becomes a fin, which is what the first attempt did.
    var capL = uL * 0.52;
    //      Neither edge may exceed the sleeve's own half width, or the cap
    //      stops reading as the top of the arm and starts reading as a
    //      separate dark leaf pinned to his shoulder.
    var capIn = wSh * 0.44, capOut = wSh * 0.50;   // inner edge, outer edge
    function cp(al, ac) { return wn(S.x + ax * al + px * ac) + ',' + wn(S.y + ay * al + py * ac); }
    var out = -dir, ins = dir;                     // outer edge is away from the body
    o += '<path d="M' + cp(0, capOut * out) +
      ' Q' + cp(capL * 0.42, capOut * 0.98 * out) + ' ' + cp(capL, capOut * 0.10 * out) +
      ' Q' + cp(capL * 0.44, capIn * 0.72 * ins) + ' ' + cp(0, capIn * ins) +
      ' Z" fill="url(#wSuit' + s + ')"/>';
    // The cap is the same cloth as the sleeve, so it is the same fill. What
    // separates it is a soft shading pass, not a different colour: a flat
    // swatch of WSUIT_A or WSUIT_C over the sleeve read as a dark leaf pinned
    // to his shoulder rather than as the top of his arm.
    o += '<path d="M' + cp(0, capOut * out) +
      ' Q' + cp(capL * 0.42, capOut * 0.98 * out) + ' ' + cp(capL, capOut * 0.10 * out) +
      ' Q' + cp(capL * 0.44, capIn * 0.72 * ins) + ' ' + cp(0, capIn * ins) +
      ' Z" fill="' + WSUIT_SEAM + '" opacity="0.16"/>';
    // one seam where the cap meets the sleeve, so it reads as a shoulder
    // panel of the suit rather than a patch of a different colour
    o += '<path d="M' + cp(capL * 0.90, capOut * 0.08 * out) +
      ' Q' + cp(capL * 0.42, capIn * 0.62 * ins) + ' ' + cp(0, capIn * 0.88 * ins) +
      '" fill="none" stroke="' + WSUIT_SEAM + '" stroke-width="' + wn(h * 0.045) + '" opacity="0.45"/>';
  }

  if (!opts.noHand) {
    // handDir is which side the THUMB falls on, which is not always the side
    // the arm bends toward. A hand hanging at rest carries its thumb forward,
    // which in a flat side-on panel reads as thumb-toward-the-body; an arm
    // reaching out carries it the other way. Defaults to dir.
    var hd = opts.handDir === undefined ? dir : opts.handDir;
    o += '<g transform="translate(' + wn(wx) + ',' + wn(wy) + ')' +
      (opts.rot ? ' rotate(' + opts.rot + ')' : '') + '">' + wHand(s, h, hd) + '</g>';
  }
  return o;
}

// Where the elbow ended up, for a caller placing a held object or a grip split
// itself. Same arithmetic as wArm(), so the two cannot drift apart.
function wArmJoints(h, sx, sy, wx, wy, dir, opts) {
  opts = opts || {};
  var dx = wx - sx, dy = wy - sy, len = Math.sqrt(dx * dx + dy * dy) || 1;
  var bend = opts.bend === undefined ? h * 0.50 * dir : opts.bend;
  return { x: wx, y: wy,
    ex: sx + dx * 0.556 - (dy / len) * bend,
    ey: sy + dy * 0.556 + (dx / len) * bend };
}

// A HEAVY BOOT, origin at the sole, weighted and brass capped.
// A HEAVY BOOT. Origin is the SOLE, so a caller drops it straight onto the
// deck line and the man stands on the deck instead of floating over it. The
// ankle is at -bh, the toe runs out in the dir the figure faces, and the whole
// thing is deliberately oversized: these are the lead boots that keep him down.
function wBoot(s, h, dir) {
  var bw = h * 1.15, bh = h * 0.52;
  var toe = bw * 0.66 * dir, heel = -bw * 0.38 * dir;
  var o = '';
  // sole plate, flat on the deck, running heel to toe
  o += '<path d="M' + wn(heel) + ',0 L' + wn(toe) + ',0' +
    ' L' + wn(toe) + ',' + wn(-bh * 0.28) +
    ' Q' + wn(toe - bw * 0.1 * dir) + ',' + wn(-bh * 0.55) + ' ' + wn(bw * 0.3 * dir) + ',' + wn(-bh * 0.62) +
    ' L' + wn(heel + bw * 0.06 * dir) + ',' + wn(-bh * 0.62) +
    ' Q' + wn(heel - bw * 0.04 * dir) + ',' + wn(-bh * 0.3) + ' ' + wn(heel) + ',0 Z" fill="' + WBRASS_C + '"/>';
  // the cuff of the boot where the leg goes in, brass and bolted
  o += '<path d="M' + wn(-bw * 0.32 * dir) + ',' + wn(-bh) + ' L' + wn(bw * 0.34 * dir) + ',' + wn(-bh) +
    ' L' + wn(bw * 0.3 * dir) + ',' + wn(-bh * 0.6) + ' L' + wn(-bw * 0.3 * dir) + ',' + wn(-bh * 0.6) +
    ' Z" fill="' + WBRASS_B + '" opacity="0.85"/>';
  // toe cap highlight, so the boot reads as pointing somewhere
  o += '<path d="M' + wn(bw * 0.3 * dir) + ',' + wn(-bh * 0.52) + ' Q' + wn(toe - bw * 0.08 * dir) + ',' + wn(-bh * 0.46) +
    ' ' + wn(toe - bw * 0.02 * dir) + ',' + wn(-bh * 0.22) +
    '" fill="none" stroke="' + WBRASS_A + '" stroke-width="' + wn(h * 0.07) + '" stroke-linecap="round" opacity="0.5"/>';
  return o;
}

// FREDWARD, whole. This is the only place a Fredward is assembled.
//
// opts:
//   s      id suffix, must be unique per scene
//   h      helmet radius, the reference scale. wreck_2 uses 21.
//   x, y   where the CENTRE OF THE HELMET lands in scene coordinates
//   pose   standing | leaning | table | away | inverted | emerging | closeUp
//   face   left | right, which way the body is turned
//   expr   open | closed
//   arms   an override string of arm markup, drawn in body space
//   dur    animation period for the faceplate sweep
//   hose   direction the air hose runs off, left or right
//
// The body is built downward from the helmet centre so that every pose shares
// one skeleton. Nothing here is optional: legs and boots are drawn for every
// pose except inverted, where they are drawn upward instead.
// Distance from the centre of the helmet down to the sole, in scene units.
// A caller who knows where the deck is can put a man ON it:
//   y = deckY - fredFootDrop(h)
function fredFootDrop(h) { return h * 1.55 + h * 2.6 + h * 3.5; }

function fred(opts) {
  var s = opts.s, h = opts.h;
  var dur = opts.dur || '4s';
  var expr = opts.expr || 'open';
  var pose = opts.pose || 'standing';
  var dir = opts.face === 'left' ? -1 : 1;
  var hoseDir = opts.hose === 'left' ? -1 : 1;
  var o = '';

  // Skeleton, all in helmet radii, measured down from the helmet centre.
  var neckY = h * 1.15;          // the brass ring
  var shoulderY = h * 1.55;      // top of the torso
  var hipY = shoulderY + h * 2.6;
  var kneeY = hipY + h * 1.75;
  var footY = hipY + h * 3.5;
  var halfW = h * 1.22;           // shoulder half width
  var hipW = h * 1.08;
  var limb = h * 0.46;           // the suit is bulky

  var lean = pose === 'leaning' ? h * 0.28 : 0;

  o += '<g>';

  // ---- AIR HOSE, behind everything, running off and away ------------------
  var hx = hoseDir * h * 0.7, hy = -h * 0.1;
  o += '<path d="M' + wn(hx) + ',' + wn(hy) +
    ' Q' + wn(hx + hoseDir * h * 1.8) + ',' + wn(hy - h * 0.4) +
    ' ' + wn(hx + hoseDir * h * 3.2) + ',' + wn(hy + h * 1.1) +
    ' Q' + wn(hx + hoseDir * h * 4.4) + ',' + wn(hy + h * 2.9) +
    ' ' + wn(hx + hoseDir * h * 3.6) + ',' + wn(hy + h * 4.6) +
    '" fill="none" stroke="' + WHOSE + '" stroke-width="' + wn(h * 0.14) + '" stroke-linecap="round" opacity="0.62">' +
    '<animate attributeName="d" values="' +
    'M' + wn(hx) + ',' + wn(hy) + ' Q' + wn(hx + hoseDir * h * 1.8) + ',' + wn(hy - h * 0.4) + ' ' + wn(hx + hoseDir * h * 3.2) + ',' + wn(hy + h * 1.1) + ' Q' + wn(hx + hoseDir * h * 4.4) + ',' + wn(hy + h * 2.9) + ' ' + wn(hx + hoseDir * h * 3.6) + ',' + wn(hy + h * 4.6) + ';' +
    'M' + wn(hx) + ',' + wn(hy) + ' Q' + wn(hx + hoseDir * h * 2.1) + ',' + wn(hy - h * 0.7) + ' ' + wn(hx + hoseDir * h * 3.5) + ',' + wn(hy + h * 0.95) + ' Q' + wn(hx + hoseDir * h * 4.7) + ',' + wn(hy + h * 2.8) + ' ' + wn(hx + hoseDir * h * 3.6) + ',' + wn(hy + h * 4.6) + ';' +
    'M' + wn(hx) + ',' + wn(hy) + ' Q' + wn(hx + hoseDir * h * 1.8) + ',' + wn(hy - h * 0.4) + ' ' + wn(hx + hoseDir * h * 3.2) + ',' + wn(hy + h * 1.1) + ' Q' + wn(hx + hoseDir * h * 4.4) + ',' + wn(hy + h * 2.9) + ' ' + wn(hx + hoseDir * h * 3.6) + ',' + wn(hy + h * 4.6) +
    '" dur="7.74s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>';

  // ---- LEGS AND BOOTS, drawn before the torso so the torso overlaps them --
  // closeUp is the ONE pose without them, and only because the camera is so
  // near that his hips are below the bottom edge of the frame. That is a crop,
  // not a missing limb. Any pose whose feet would be inside the viewBox must
  // draw them: a legless figure standing on a deck is the wreck_7 bug.
  if (pose === 'emerging') {
    // EMERGING: coming up out of a hatch, legs still half in it and kicking.
    // wreck_return_1 hand-built this because the model had no case for it,
    // which is exactly the drift the model exists to stop; a pose the model
    // lacks is a reason to ADD the pose, not to build a second Fredward.
    //
    // The legs hang and trail rather than standing, so they are drawn from
    // the hip with a bend and no boot planted on anything. They keep the
    // model's own lengths, thicknesses and joint positions.
    var eSpread = hipW * 0.5;
    var eKnee = hipY + h * 1.15, eFoot = hipY + h * 2.05;
    o += '<path d="M' + wn(-eSpread) + ',' + wn(hipY - h * 0.2) +
      ' Q' + wn(-eSpread - h * 0.7) + ',' + wn(eKnee) + ' ' + wn(-eSpread - h * 0.34) + ',' + wn(eFoot) +
      '" fill="none" stroke="url(#wSuit' + s + ')" stroke-width="' + wn(limb * 1.62) + '" stroke-linecap="round">' +
      '<animate attributeName="d" values="' +
      'M' + wn(-eSpread) + ',' + wn(hipY - h * 0.2) + ' Q' + wn(-eSpread - h * 0.7) + ',' + wn(eKnee) + ' ' + wn(-eSpread - h * 0.34) + ',' + wn(eFoot) + ';' +
      'M' + wn(-eSpread) + ',' + wn(hipY - h * 0.2) + ' Q' + wn(-eSpread - h * 0.95) + ',' + wn(eKnee - h * 0.2) + ' ' + wn(-eSpread - h * 0.66) + ',' + wn(eFoot - h * 0.24) + ';' +
      'M' + wn(-eSpread) + ',' + wn(hipY - h * 0.2) + ' Q' + wn(-eSpread - h * 0.7) + ',' + wn(eKnee) + ' ' + wn(-eSpread - h * 0.34) + ',' + wn(eFoot) +
      '" dur="2.6s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1"' +
      ' keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>';
    o += '<path d="M' + wn(eSpread) + ',' + wn(hipY - h * 0.2) +
      ' Q' + wn(eSpread + h * 0.8) + ',' + wn(eKnee) + ' ' + wn(eSpread + h * 0.4) + ',' + wn(eFoot - h * 0.1) +
      '" fill="none" stroke="url(#wSuit' + s + ')" stroke-width="' + wn(limb * 1.62) + '" stroke-linecap="round">' +
      '<animate attributeName="d" values="' +
      'M' + wn(eSpread) + ',' + wn(hipY - h * 0.2) + ' Q' + wn(eSpread + h * 0.8) + ',' + wn(eKnee) + ' ' + wn(eSpread + h * 0.4) + ',' + wn(eFoot - h * 0.1) + ';' +
      'M' + wn(eSpread) + ',' + wn(hipY - h * 0.2) + ' Q' + wn(eSpread + h * 1.06) + ',' + wn(eKnee - h * 0.18) + ' ' + wn(eSpread + h * 0.72) + ',' + wn(eFoot - h * 0.34) + ';' +
      'M' + wn(eSpread) + ',' + wn(hipY - h * 0.2) + ' Q' + wn(eSpread + h * 0.8) + ',' + wn(eKnee) + ' ' + wn(eSpread + h * 0.4) + ',' + wn(eFoot - h * 0.1) +
      '" dur="2.94s" repeatCount="indefinite" begin="-1.3s" calcMode="spline" keyTimes="0;0.5;1"' +
      ' keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>';
    // the boots, hanging off the ankles rather than planted, toes down
    o += '<g transform="translate(' + wn(-eSpread - h * 0.34) + ',' + wn(eFoot + h * 0.4) + ') rotate(-18)">' + wBoot(s, h, -1) + '</g>';
    o += '<g transform="translate(' + wn(eSpread + h * 0.4) + ',' + wn(eFoot + h * 0.3) + ') rotate(14)">' + wBoot(s, h, 1) + '</g>';
  } else if (pose !== 'inverted' && pose !== 'closeUp') {
    var legSpread = hipW * 0.52;
    var lLeg = -legSpread + lean * 0.4, rLeg = legSpread + lean * 0.4;
    // a leaning man has one leg braced out and one taking the weight
    var lFoot = pose === 'leaning' ? lLeg - h * 0.55 : lLeg;
    var rFoot = pose === 'leaning' ? rLeg + h * 0.75 : rLeg;
    o += '<path d="M' + wn(lLeg) + ',' + wn(hipY - h * 0.2) +
      ' Q' + wn(lLeg - h * 0.12) + ',' + wn(kneeY) + ' ' + wn(lFoot) + ',' + wn(footY - h * 0.42) +
      '" fill="none" stroke="url(#wSuit' + s + ')" stroke-width="' + wn(limb * 1.62) + '" stroke-linecap="round"/>';
    o += '<path d="M' + wn(rLeg) + ',' + wn(hipY - h * 0.2) +
      ' Q' + wn(rLeg + h * 0.12) + ',' + wn(kneeY) + ' ' + wn(rFoot) + ',' + wn(footY - h * 0.42) +
      '" fill="none" stroke="url(#wSuit' + s + ')" stroke-width="' + wn(limb * 1.62) + '" stroke-linecap="round"/>';
    // knee creases, so the leg reads as a limb and not a pipe
    o += '<path d="M' + wn(lLeg - limb * 0.5) + ',' + wn(kneeY) + ' Q' + wn(lLeg) + ',' + wn(kneeY + h * 0.16) + ' ' + wn(lLeg + limb * 0.5) + ',' + wn(kneeY) +
      ' M' + wn(rLeg - limb * 0.5) + ',' + wn(kneeY) + ' Q' + wn(rLeg) + ',' + wn(kneeY + h * 0.16) + ' ' + wn(rLeg + limb * 0.5) + ',' + wn(kneeY) +
      '" fill="none" stroke="' + WSUIT_SEAM + '" stroke-width="' + wn(h * 0.055) + '" opacity="0.5"/>';
    o += '<g transform="translate(' + wn(lFoot) + ',' + wn(footY) + ')">' + wBoot(s, h, -1) + '</g>';
    o += '<g transform="translate(' + wn(rFoot) + ',' + wn(footY) + ')">' + wBoot(s, h, 1) + '</g>';
  } else if (pose === 'inverted') {
    // upside down: the legs go UP out of frame toward the hatch he came from
    o += '<path d="M' + wn(-hipW * 0.52) + ',' + wn(-h * 1.55) + ' Q' + wn(-hipW * 0.62) + ',' + wn(-h * 3.4) + ' ' + wn(-hipW * 0.5) + ',' + wn(-h * 5.1) +
      '" fill="none" stroke="url(#wSuit' + s + ')" stroke-width="' + wn(limb * 1.62) + '" stroke-linecap="round"/>';
    o += '<path d="M' + wn(hipW * 0.52) + ',' + wn(-h * 1.55) + ' Q' + wn(hipW * 0.66) + ',' + wn(-h * 3.4) + ' ' + wn(hipW * 0.54) + ',' + wn(-h * 5.1) +
      '" fill="none" stroke="url(#wSuit' + s + ')" stroke-width="' + wn(limb * 1.62) + '" stroke-linecap="round"/>';
    o += '<g transform="translate(' + wn(-hipW * 0.5) + ',' + wn(-h * 5.3) + ') scale(1,-1)">' + wBoot(s, h, -1) + '</g>';
    o += '<g transform="translate(' + wn(hipW * 0.54) + ',' + wn(-h * 5.3) + ') scale(1,-1)">' + wBoot(s, h, 1) + '</g>';
  }

  // ---- TORSO, a soft rectangle. Bulky suit, no waist. ---------------------
  if (pose === 'closeUp') {
    // the chest, running straight off the bottom edge rather than closing at
    // the hip, because in this shot the hip is outside the frame
    o += '<path d="M' + wn(-halfW) + ',' + wn(shoulderY) + ' Q0,' + wn(shoulderY - h * 0.42) + ' ' + wn(halfW) + ',' + wn(shoulderY) +
      ' L' + wn(hipW) + ',' + wn(hipY + h * 2) + ' L' + wn(-hipW) + ',' + wn(hipY + h * 2) + ' Z" fill="url(#wSuit' + s + ')"/>';
    o += '<path d="M' + wn(-halfW * 0.9) + ',' + wn(shoulderY + h * 0.8) + ' Q0,' + wn(shoulderY + h * 0.46) + ' ' + wn(halfW * 0.9) + ',' + wn(shoulderY + h * 0.8) +
      ' M' + wn(-halfW * 0.88) + ',' + wn(shoulderY + h * 1.7) + ' Q0,' + wn(shoulderY + h * 1.36) + ' ' + wn(halfW * 0.88) + ',' + wn(shoulderY + h * 1.7) +
      '" fill="none" stroke="' + WSUIT_SEAM + '" stroke-width="' + wn(h * 0.05) + '" opacity="0.5"/>';
    o += '<rect x="' + wn(-h * 0.6) + '" y="' + wn(shoulderY + h * 0.12) + '" width="' + wn(h * 1.2) + '" height="' + wn(h * 0.52) +
      '" rx="' + wn(h * 0.1) + '" fill="url(#wBrass' + s + ')"/>';
    o += '<circle cx="' + wn(-h * 0.29) + '" cy="' + wn(shoulderY + h * 0.38) + '" r="' + wn(h * 0.06) + '" fill="' + WBRASS_A + '"/>'
      + '<circle cx="' + wn(h * 0.29) + '" cy="' + wn(shoulderY + h * 0.38) + '" r="' + wn(h * 0.06) + '" fill="' + WBRASS_A + '"/>';
    o += '<ellipse cx="0" cy="' + wn(neckY) + '" rx="' + wn(h * 0.78) + '" ry="' + wn(h * 0.28) + '" fill="url(#wBrass' + s + ')"/>';
  } else if (pose === 'inverted') {
    o += '<path d="M' + wn(-halfW * 0.86) + ',' + wn(-h * 1.5) + ' Q0,' + wn(-h * 1.9) + ' ' + wn(halfW * 0.86) + ',' + wn(-h * 1.5) +
      ' L' + wn(halfW) + ',' + wn(-h * 4.15) + ' Q0,' + wn(-h * 4.55) + ' ' + wn(-halfW) + ',' + wn(-h * 4.15) + ' Z" fill="url(#wSuit' + s + ')"/>';
    o += '<rect x="' + wn(-h * 0.52) + '" y="' + wn(-h * 4.05) + '" width="' + wn(h * 1.04) + '" height="' + wn(h * 0.5) +
      '" rx="' + wn(h * 0.1) + '" fill="url(#wBrass' + s + ')"/>';
    o += '<ellipse cx="0" cy="' + wn(-neckY) + '" rx="' + wn(h * 0.72) + '" ry="' + wn(h * 0.26) + '" fill="url(#wBrass' + s + ')"/>';
  } else {
    o += '<path d="M' + wn(-halfW + lean * 0.5) + ',' + wn(shoulderY) +
      ' Q' + wn(lean * 0.5) + ',' + wn(shoulderY - h * 0.42) + ' ' + wn(halfW + lean * 0.5) + ',' + wn(shoulderY) +
      ' L' + wn(hipW + lean * 0.9) + ',' + wn(hipY) +
      ' Q' + wn(lean * 0.9) + ',' + wn(hipY + h * 0.34) + ' ' + wn(-hipW + lean * 0.9) + ',' + wn(hipY) + ' Z" fill="url(#wSuit' + s + ')"/>';
    // suit creases across the barrel of the chest
    o += '<path d="M' + wn(-halfW * 0.88 + lean * 0.6) + ',' + wn(shoulderY + h * 0.75) + ' Q' + wn(lean * 0.6) + ',' + wn(shoulderY + h * 0.42) + ' ' + wn(halfW * 0.88 + lean * 0.6) + ',' + wn(shoulderY + h * 0.75) +
      ' M' + wn(-halfW * 0.9 + lean * 0.75) + ',' + wn(shoulderY + h * 1.5) + ' Q' + wn(lean * 0.75) + ',' + wn(shoulderY + h * 1.17) + ' ' + wn(halfW * 0.9 + lean * 0.75) + ',' + wn(shoulderY + h * 1.5) +
      '" fill="none" stroke="' + WSUIT_SEAM + '" stroke-width="' + wn(h * 0.055) + '" opacity="0.5"/>';
    // chest weight plate, bolted on
    o += '<rect x="' + wn(-h * 0.6 + lean * 0.55) + '" y="' + wn(shoulderY + h * 0.12) + '" width="' + wn(h * 1.2) + '" height="' + wn(h * 0.56) +
      '" rx="' + wn(h * 0.11) + '" fill="url(#wBrass' + s + ')"/>';
    o += '<circle cx="' + wn(-h * 0.29 + lean * 0.55) + '" cy="' + wn(shoulderY + h * 0.4) + '" r="' + wn(h * 0.068) + '" fill="' + WBRASS_A + '"/>' +
      '<circle cx="' + wn(h * 0.29 + lean * 0.55) + '" cy="' + wn(shoulderY + h * 0.4) + '" r="' + wn(h * 0.068) + '" fill="' + WBRASS_A + '"/>';
    // neck ring, the collar the helmet bolts to
    o += '<ellipse cx="' + wn(lean * 0.4) + '" cy="' + wn(neckY) + '" rx="' + wn(h * 0.78) + '" ry="' + wn(h * 0.28) + '" fill="url(#wBrass' + s + ')"/>';
  }

  // ---- ARMS. A caller may override, but the default is two arms with two
  //      visible hands, because he always has both. -------------------------
  if (opts.arms !== undefined) {
    o += opts.arms;
  } else {
    // These two used to be hand-drawn constant-width strokes with round caps
    // -- the exact hose the model exists to prevent, sitting in the model
    //  itself. They go through wArm() now, so the default figure gets the
    // same tapered two-segment limb every scene gets.
    var aY = shoulderY + h * 0.5;
    var reach = pose === 'inverted' ? -1 : 1;
    var aTop = pose === 'inverted' ? -h * 3.6 : aY;
    var handY = pose === 'inverted' ? aTop - h * 2.1 : aY + h * 1.72;
    var lhx = -halfW - h * 0.16, rhx = halfW + h * 0.16;
    // The shoulder starts INSIDE the torso silhouette, not on its edge: an
    // arm that butts against the edge reads as stuck on. The deltoid cap
    // below covers the seam.
    var lsx = -halfW * 0.72, rsx = halfW * 0.72;
    // wArm() lays its own deltoid cap over the shoulder seam, so the arm does
    // not need bridging here.
    o += wArm(s, h, lsx, aTop, lhx, handY, -1, { bend: -h * 0.30 * reach, handDir: 1 });
    o += wArm(s, h, rsx, aTop, rhx, handY, 1, { bend: h * 0.30 * reach, handDir: -1 });
  }

  // ---- HEAD -------------------------------------------------------------
  var tilt = opts.tilt || 0;
  o += '<g transform="rotate(' + tilt + ',0,0)">';
  o += pose === 'away' ? wHelmetBack(s, h) : wHelmet(s, h, expr, dur, pose === 'inverted');
  o += '</g>';

  o += '</g>';
  // The scale is stamped on the group so a CI check can assert it rather than
  // infer it from circle radii. The model composes helmets from computed
  // values, so without this a scene drawn at the wrong scale is invisible to
  // everything except looking at it.
  return '<g data-fred-h="' + h + '" transform="translate(' + opts.x + ',' + opts.y + ')' +
    (dir < 0 ? ' scale(-1,1)' : '') + (opts.scale ? ' scale(' + opts.scale + ')' : '') + '">' + o + '</g>';
}

// THE PLAYER'S HAND. Bare, not gloved: a smaller, plainer hand than
// Fredward's mitt, and like his it is sized off the HEAD (about 0.75 head
// diameters, so 1.5 p long) rather than off the frame.
function pHand(p, dir) {
  var w = p * 0.42, o = '';
  o += '<path d="M' + wn(-w * 0.8 * dir) + ',' + wn(-w * 0.35) +
    ' Q' + wn(-w * 0.1 * dir) + ',' + wn(-w * 0.72) + ' ' + wn(w * 0.78 * dir) + ',' + wn(-w * 0.42) +
    ' Q' + wn(w * 1.2 * dir) + ',' + wn(w * 0.08) + ' ' + wn(w * 0.86 * dir) + ',' + wn(w * 0.6) +
    ' Q' + wn(w * 0.16 * dir) + ',' + wn(w * 0.98) + ' ' + wn(-w * 0.76 * dir) + ',' + wn(w * 0.58) +
    ' Z" fill="' + WPLAYER_H + '"/>';
  for (var i = 0; i < 3; i++) {
    var fx = (0.06 + i * 0.34) * w * dir;
    o += '<path d="M' + wn(fx) + ',' + wn(-w * 0.46) + ' L' + wn(fx + w * 0.04 * dir) + ',' + wn(w * 0.5) +
      '" stroke="#0f2a2e" stroke-width="' + wn(w * 0.13) + '" stroke-linecap="round" opacity="0.55"/>';
  }
  // the thumb, thrown clear: without it a hand is a mitten
  o += '<path d="M' + wn(-w * 0.66 * dir) + ',' + wn(-w * 0.06) +
    ' Q' + wn(-w * 1.02 * dir) + ',' + wn(w * 0.1) + ' ' + wn(-w * 1.08 * dir) + ',' + wn(w * 0.48) +
    '" fill="none" stroke="' + WPLAYER_H + '" stroke-width="' + wn(w * 0.4) + '" stroke-linecap="round"/>';
  return o;
}

// THE PLAYER. A modern diver: wetsuit, single tank, oval mask, fins. Built the
// same way and to the same scale rule, so the two figures relate. p is the
// head radius, and the player is a shorter, slighter build than Fredward.
function player(opts) {
  var p = opts.h, o = '';
  var dir = opts.face === 'left' ? -1 : 1;
  var shoulderY = p * 1.5, hipY = shoulderY + p * 2.5, footY = hipY + p * 3.2;
  var halfW = p * 1.3, hipW = p * 1.05, limb = p * 0.42;

  o += '<g>';
  // legs and fins first. Straight, standing legs: the old outward-bowed legs
  // with fins flung sideways read as a frog's.
  var ls = hipW * 0.5;
  o += '<path d="M' + wn(-ls) + ',' + wn(hipY - p * 0.2) + ' L' + wn(-ls) + ',' + wn(footY - p * 0.45) +
    '" fill="none" stroke="' + WPLAYER + '" stroke-width="' + wn(limb * 1.75) + '" stroke-linecap="round"/>';
  o += '<path d="M' + wn(ls) + ',' + wn(hipY - p * 0.2) + ' L' + wn(ls) + ',' + wn(footY - p * 0.45) +
    '" fill="none" stroke="' + WPLAYER + '" stroke-width="' + wn(limb * 1.75) + '" stroke-linecap="round"/>';
  // fins planted flat on the deck under each leg, toes a little out
  o += '<path d="M' + wn(-ls) + ',' + wn(footY - p * 0.35) + ' L' + wn(-ls - p * 0.55) + ',' + wn(footY) +
    '" fill="none" stroke="' + WPLAYER + '" stroke-width="' + wn(limb * 1.5) + '" stroke-linecap="round"/>';
  o += '<path d="M' + wn(ls) + ',' + wn(footY - p * 0.35) + ' L' + wn(ls + p * 0.55) + ',' + wn(footY) +
    '" fill="none" stroke="' + WPLAYER + '" stroke-width="' + wn(limb * 1.5) + '" stroke-linecap="round"/>';
  // tank behind the shoulder
  o += '<rect x="' + wn(halfW * 0.62) + '" y="' + wn(shoulderY + p * 0.1) + '" width="' + wn(p * 0.5) + '" height="' + wn(p * 1.9) +
    '" rx="' + wn(p * 0.25) + '" fill="' + WPLAYER_L + '"/>';
  o += '<rect x="' + wn(halfW * 0.72) + '" y="' + wn(shoulderY + p * 0.3) + '" width="' + wn(p * 0.18) + '" height="' + wn(p * 1.3) +
    '" rx="' + wn(p * 0.09) + '" fill="#2a6a75" opacity="0.6"/>';
  // torso
  o += '<path d="M' + wn(-halfW) + ',' + wn(shoulderY) + ' Q0,' + wn(shoulderY - p * 0.4) + ' ' + wn(halfW) + ',' + wn(shoulderY) +
    ' L' + wn(hipW) + ',' + wn(hipY) + ' Q0,' + wn(hipY + p * 0.3) + ' ' + wn(-hipW) + ',' + wn(hipY) + ' Z" fill="' + WPLAYER + '"/>';
  o += '<path d="M' + wn(-halfW * 0.85) + ',' + wn(shoulderY + p * 0.9) + ' Q0,' + wn(shoulderY + p * 0.6) + ' ' + wn(halfW * 0.85) + ',' + wn(shoulderY + p * 0.9) +
    '" fill="none" stroke="#0a1a1e" stroke-width="' + wn(p * 0.07) + '" opacity="0.6"/>';
  // arms, overridable, but always two with two hands
  if (opts.arms !== undefined) {
    o += opts.arms;
  } else {
    var aY = shoulderY + p * 0.5;
    var lhx = -halfW - p * 0.5, rhx = halfW + p * 0.5, handY = aY + p * 2;
    o += '<path d="M' + wn(-halfW * 0.9) + ',' + wn(aY) + ' Q' + wn(lhx) + ',' + wn(aY + p * 1) + ' ' + wn(lhx) + ',' + wn(handY - p * 0.3) +
      '" fill="none" stroke="' + WPLAYER + '" stroke-width="' + wn(limb) + '" stroke-linecap="round"/>';
    o += '<path d="M' + wn(halfW * 0.9) + ',' + wn(aY) + ' Q' + wn(rhx) + ',' + wn(aY + p * 1) + ' ' + wn(rhx) + ',' + wn(handY - p * 0.3) +
      '" fill="none" stroke="' + WPLAYER + '" stroke-width="' + wn(limb) + '" stroke-linecap="round"/>';
    // Hands, not circles. A bare circle on the end of a stroke is a lollipop,
    // and the design doc names it as a bug in both character specs.
    o += '<g transform="translate(' + wn(lhx) + ',' + wn(handY) + ')">' + pHand(p, -1) + '</g>';
    o += '<g transform="translate(' + wn(rhx) + ',' + wn(handY) + ')">' + pHand(p, 1) + '</g>';
  }
  // head and mask
  o += '<circle cx="0" cy="0" r="' + wn(p) + '" fill="' + WPLAYER + '"/>';
  o += '<ellipse cx="0" cy="' + wn(-p * 0.14) + '" rx="' + wn(p * 0.72) + '" ry="' + wn(p * 0.54) + '" fill="' + WPLAYER_L + '" opacity="0.7"/>';
  o += '<ellipse cx="' + wn(-p * 0.16) + '" cy="' + wn(-p * 0.32) + '" rx="' + wn(p * 0.26) + '" ry="' + wn(p * 0.18) + '" fill="#7fc4b8" opacity="0.4"/>';
  o += '<path d="M' + wn(-p * 0.68) + ',' + wn(p * 0.46) + ' Q0,' + wn(p * 0.76) + ' ' + wn(p * 0.68) + ',' + wn(p * 0.46) +
    '" fill="none" stroke="#0a1a1e" stroke-width="' + wn(p * 0.11) + '"/>';
  o += '</g>';
  return '<g data-player-h="' + p + '" transform="translate(' + opts.x + ',' + opts.y + ')' + (dir < 0 ? ' scale(-1,1)' : '') + '">' + o + '</g>';
}

// THE CATALOGUE BOOK, closed block plus open spread. w is the full width of
// the open book. It is an OBJECT ON A TABLE: comfortably smaller than a
// standing man, so w should sit near 4.5 helmet radii, never more.
function book(s, w, opts) {
  opts = opts || {};
  var hw = w / 2, ph = w * 0.42, blk = w * 0.075, o = '';
  o += '<path d="M' + wn(-hw) + ',' + wn(blk) + ' L' + wn(hw) + ',' + wn(blk) + ' L' + wn(hw - w * 0.01) + ',0 L' + wn(-hw + w * 0.01) + ',0 Z" fill="#8a7a4c"/>';
  o += '<path d="M' + wn(-hw + w * 0.01) + ',0 L' + wn(hw - w * 0.01) + ',0 L' + wn(hw - w * 0.02) + ',' + wn(-blk * 0.3) + ' L' + wn(-hw + w * 0.02) + ',' + wn(-blk * 0.3) + ' Z" fill="#a5945f"/>';
  o += '<path d="M' + wn(-hw + w * 0.02) + ',' + wn(blk * 0.3) + ' L' + wn(hw - w * 0.02) + ',' + wn(blk * 0.3) +
    ' M' + wn(-hw + w * 0.02) + ',' + wn(blk * 0.62) + ' L' + wn(hw - w * 0.02) + ',' + wn(blk * 0.62) +
    '" stroke="#6d5f38" stroke-width="' + wn(w * 0.004) + '" opacity="0.55"/>';
  // the two pages of the open spread, sagging toward the gutter
  o += '<path d="M' + wn(-hw + w * 0.03) + ',' + wn(-blk * 0.3) + ' Q' + wn(-hw * 0.45) + ',' + wn(-blk * 0.3 - ph * 0.09) + ' 0,' + wn(-blk * 0.3 - ph * 0.05) +
    ' L0,' + wn(-ph) + ' Q' + wn(-hw * 0.45) + ',' + wn(-ph - ph * 0.06) + ' ' + wn(-hw + w * 0.03) + ',' + wn(-ph + ph * 0.12) + ' Z" fill="#e8dcae"/>';
  o += '<path d="M0,' + wn(-blk * 0.3 - ph * 0.05) + ' Q' + wn(hw * 0.45) + ',' + wn(-blk * 0.3 - ph * 0.09) + ' ' + wn(hw - w * 0.03) + ',' + wn(-blk * 0.3) +
    ' L' + wn(hw - w * 0.03) + ',' + wn(-ph + ph * 0.12) + ' Q' + wn(hw * 0.45) + ',' + wn(-ph - ph * 0.06) + ' 0,' + wn(-ph) + ' Z" fill="#ddd0a0"/>';
  o += '<path d="M0,' + wn(-ph) + ' L0,' + wn(-blk * 0.3 - ph * 0.05) + '" stroke="#8a7a4c" stroke-width="' + wn(w * 0.012) + '" opacity="0.5"/>';
  // ruled notes, and a small drawn creature if the page is not blank
  o += '<g stroke="#3a2e12" stroke-width="' + wn(w * 0.0045) + '" opacity="0.45">';
  for (var i = 0; i < 4; i++) {
    var ly = -ph * 0.28 - i * ph * 0.11;
    o += '<path d="M' + wn(-hw * 0.82) + ',' + wn(ly) + ' L' + wn(-hw * 0.16) + ',' + wn(ly - ph * 0.01) + '"/>';
    o += '<path d="M' + wn(hw * 0.16) + ',' + wn(ly - ph * 0.01) + ' L' + wn(hw * 0.82) + ',' + wn(ly) + '"/>';
  }
  o += '</g>';
  if (!opts.blank) {
    o += '<path d="M' + wn(-hw * 0.72) + ',' + wn(-ph * 0.72) + ' Q' + wn(-hw * 0.5) + ',' + wn(-ph * 0.88) + ' ' + wn(-hw * 0.3) + ',' + wn(-ph * 0.73) +
      ' Q' + wn(-hw * 0.12) + ',' + wn(-ph * 0.6) + ' ' + wn(hw * 0.04) + ',' + wn(-ph * 0.74) +
      '" fill="none" stroke="#3a2e12" stroke-width="' + wn(w * 0.009) + '" stroke-linecap="round"/>';
    o += '<ellipse cx="' + wn(hw * 0.48) + '" cy="' + wn(-ph * 0.68) + '" rx="' + wn(w * 0.07) + '" ry="' + wn(w * 0.046) +
      '" fill="none" stroke="#3a2e12" stroke-width="' + wn(w * 0.008) + '"/>';
    o += '<path d="M' + wn(hw * 0.48 - w * 0.075) + ',' + wn(-ph * 0.7) + ' L' + wn(hw * 0.48 - w * 0.12) + ',' + wn(-ph * 0.78) +
      ' M' + wn(hw * 0.48 + w * 0.075) + ',' + wn(-ph * 0.7) + ' L' + wn(hw * 0.48 + w * 0.12) + ',' + wn(-ph * 0.78) +
      ' M' + wn(hw * 0.48 - w * 0.05) + ',' + wn(-ph * 0.58) + ' L' + wn(hw * 0.48 - w * 0.075) + ',' + wn(-ph * 0.47) +
      ' M' + wn(hw * 0.48 + w * 0.05) + ',' + wn(-ph * 0.58) + ' L' + wn(hw * 0.48 + w * 0.075) + ',' + wn(-ph * 0.47) +
      '" stroke="#3a2e12" stroke-width="' + wn(w * 0.006) + '" stroke-linecap="round"/>';
  }
  return '<g transform="translate(' + opts.x + ',' + opts.y + ')' + (opts.scale ? ' scale(' + opts.scale + ')' : '') + '">' + o + '</g>';
}

// THE TABLE the book sits on: a bolted plate on two legs. w is the top width,
// legH how far it drops to the deck, so the legs always reach the deck.
function wTable(w, legH, opts) {
  opts = opts || {};
  var hw = w / 2, o = '';
  o += '<path d="M' + wn(-hw) + ',0 L' + wn(hw) + ',0 L' + wn(hw + w * 0.028) + ',' + wn(w * 0.042) + ' L' + wn(-hw - w * 0.028) + ',' + wn(w * 0.042) + ' Z" fill="#1d3b3a"/>';
  o += '<path d="M' + wn(-hw) + ',0 L' + wn(hw) + ',0 L' + wn(hw) + ',' + wn(w * 0.011) + ' L' + wn(-hw) + ',' + wn(w * 0.011) + ' Z" fill="#2c5450" opacity="0.6"/>';
  var lx = hw * 0.72, lw = w * 0.03;
  o += '<rect x="' + wn(-lx - lw / 2) + '" y="' + wn(w * 0.042) + '" width="' + wn(lw) + '" height="' + wn(legH) + '" fill="#173537"/>';
  o += '<rect x="' + wn(lx - lw / 2) + '" y="' + wn(w * 0.042) + '" width="' + wn(lw) + '" height="' + wn(legH) + '" fill="#173537"/>';
  // bolt plates where the legs meet the deck, so it is fixed and not floating
  o += '<rect x="' + wn(-lx - lw * 1.4) + '" y="' + wn(w * 0.042 + legH - w * 0.014) + '" width="' + wn(lw * 2.8) + '" height="' + wn(w * 0.014) +
    '" rx="1" fill="' + WBRASS_C + '" opacity="0.8"/>';
  o += '<rect x="' + wn(lx - lw * 1.4) + '" y="' + wn(w * 0.042 + legH - w * 0.014) + '" width="' + wn(lw * 2.8) + '" height="' + wn(w * 0.014) +
    '" rx="1" fill="' + WBRASS_C + '" opacity="0.8"/>';
  return '<g transform="translate(' + opts.x + ',' + opts.y + ')">' + o + '</g>';
}

// THE DOORMAT and THE CRAB. One crab, one mat, the same everywhere. The crab
// does not move unless the caller asks: in wreck_8 it deliberately does not.
//
// These two are FIXED SIZES and do not change between scenes -- the design doc
// says so explicitly. They were inlined per scene anyway: eight copies of the
// mat at eight widths from 26 to 84 (3.2x), and seven of the crab at five
// sizes (r 6.4 to 10.1). wreck_1 and wreck_2 are the reference frames, so
// their values are the canonical ones and every scene now uses them.
var MAT_W = 60;                    // as drawn in wreck_2, the canonical frame
var CRAB_R = 7.06;                 // implied shell radius in wreck_1 / wreck_2
function wMat(x, y, w) {
  var hw = w / 2;
  return '<g transform="translate(' + x + ',' + y + ')">' +
    '<path d="M' + wn(-hw) + ',0 L' + wn(hw) + ',0 L' + wn(hw + w * 0.11) + ',' + wn(w * 0.21) + ' L' + wn(-hw - w * 0.11) + ',' + wn(w * 0.21) + ' Z" fill="#5a4a22"/>' +
    '<path d="M' + wn(-hw) + ',0 L' + wn(hw) + ',0 L' + wn(hw + w * 0.02) + ',' + wn(w * 0.06) + ' L' + wn(-hw - w * 0.02) + ',' + wn(w * 0.06) + ' Z" fill="#75612e" opacity="0.78"/>' +
    '<path d="M' + wn(-hw * 0.9) + ',' + wn(w * 0.095) + ' L' + wn(hw * 0.93) + ',' + wn(w * 0.095) +
    ' M' + wn(-hw * 0.96) + ',' + wn(w * 0.158) + ' L' + wn(hw) + ',' + wn(w * 0.158) +
    '" stroke="#3d3216" stroke-width="0.8" opacity="0.6"/></g>';
}

function wCrab(x, y, r, wave) {
  var o = '<g transform="translate(' + x + ',' + y + ')">';
  o += '<ellipse cx="0" cy="0" rx="' + wn(r) + '" ry="' + wn(r * 0.67) + '" fill="#8f3b2e"/>';
  o += '<ellipse cx="0" cy="' + wn(-r * 0.2) + '" rx="' + wn(r * 0.85) + '" ry="' + wn(r * 0.42) + '" fill="#b04a38" opacity="0.85"/>';
  o += '<circle cx="' + wn(-r * 0.35) + '" cy="' + wn(-r * 0.48) + '" r="' + wn(r * 0.15) + '" fill="#0a1a1e"/>' +
    '<circle cx="' + wn(r * 0.35) + '" cy="' + wn(-r * 0.48) + '" r="' + wn(r * 0.15) + '" fill="#0a1a1e"/>';
  var claw = 'M' + wn(-r * 0.85) + ',' + wn(-r * 0.15) + ' L' + wn(-r * 1.58) + ',' + wn(-r * 0.58) + ' L' + wn(-r * 1.88) + ',' + wn(-r * 0.15);
  o += '<path d="' + claw + '" fill="none" stroke="#8f3b2e" stroke-width="' + wn(r * 0.23) + '" stroke-linecap="round">';
  if (wave) {
    o += '<animate attributeName="d" values="' + claw + ';' +
      'M' + wn(-r * 0.85) + ',' + wn(-r * 0.15) + ' L' + wn(-r * 1.58) + ',' + wn(-r * 0.73) + ' L' + wn(-r * 1.88) + ',' + wn(-r * 0.3) + ';' +
      claw + '" dur="3.56s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>';
  }
  o += '</path>';
  o += '<path d="M' + wn(r * 0.85) + ',' + wn(-r * 0.15) + ' L' + wn(r * 1.58) + ',' + wn(-r * 0.58) + ' L' + wn(r * 1.88) + ',' + wn(-r * 0.15) +
    '" fill="none" stroke="#8f3b2e" stroke-width="' + wn(r * 0.23) + '" stroke-linecap="round"/>';
  o += '<path d="M' + wn(-r * 0.7) + ',' + wn(r * 0.42) + ' L' + wn(-r * 1.12) + ',' + wn(r * 0.85) +
    ' M0,' + wn(r * 0.55) + ' L0,' + wn(r) +
    ' M' + wn(r * 0.7) + ',' + wn(r * 0.42) + ' L' + wn(r * 1.12) + ',' + wn(r * 0.85) +
    '" stroke="#8f3b2e" stroke-width="' + wn(r * 0.17) + '" stroke-linecap="round"/>';
  return o + '</g>';
}

// THE LURE. One object, drawn one way, in every scene it appears in (wreck_6,
// wreck_7, wreck_return_4). It was three different drawings before. A coat
// hanger of brass wire twisted closed at the top, three glass floats threaded
// on it, knotted line wound round the frame, one small brass bell with a flat
// spot where it has been dropped. Geometry is wreck_6's hero shot, origin at
// the centre of the frame, native size ~120 wide x 160 tall (bell included);
// sc scales it per scene. s suffixes the gradient ids.
// opts.bob   gentle drift (default on); opts.still  no bell swing.
function wLure(s, x, y, sc, opts) {
  opts = opts || {};
  var W = 'wLureWire' + s, F = 'wLureFloat' + s, B = 'wLureBell' + s;
  var sp = 'calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"';
  var o = '<defs><linearGradient id="' + W + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#d8bd63"/><stop offset="45%" stop-color="#a8892f"/><stop offset="100%" stop-color="#6d5a18"/></linearGradient>'
    + '<linearGradient id="' + F + '" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0%" stop-color="#9dc0b6" stop-opacity="0.62"/><stop offset="45%" stop-color="#4e7d78" stop-opacity="0.42"/><stop offset="100%" stop-color="#132a30" stop-opacity="0.8"/></linearGradient>'
    + '<linearGradient id="' + B + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#8d7a3c"/><stop offset="40%" stop-color="#5d5021"/><stop offset="100%" stop-color="#332d11"/></linearGradient></defs>';
  o += '<g transform="translate(' + x + ',' + y + ') scale(' + sc + ')">';
  if (opts.bob !== false) o += '<animateTransform attributeName="transform" type="translate" values="0,0;0,1.4;0,0" dur="8.65s" repeatCount="indefinite" additive="sum" ' + sp + '/>';
  // opts.rim: a dark backing and an ink rim, for when the lure is held
  // against something pale (his vest in wreck_7) and would otherwise vanish
  if (opts.rim) o += '<path d="M0,-52 Q-46,-34 -54,10 Q-58,40 -22,48 Q4,54 30,46 Q62,36 58,4 Q54,-32 0,-52 Z" fill="#0d2028" fill-opacity="0.62" stroke="#0a1a1e" stroke-width="10" stroke-linejoin="round"/>';
  o += '<path d="M0,-52 Q-46,-34 -54,10 Q-58,40 -22,48 Q4,54 30,46 Q62,36 58,4 Q54,-32 0,-52 Z" fill="none" stroke="url(#' + W + ')" stroke-width="4.4" stroke-linejoin="round"/>'
    + '<path d="M0,-52 Q-46,-34 -54,10 Q-58,40 -22,48 Q4,54 30,46 Q62,36 58,4 Q54,-32 0,-52 Z" fill="none" stroke="#9c8a4a" stroke-width="1" opacity="0.3"/>'
    + '<path d="M-3,-52 L-3,-70 M3,-52 L3,-70" stroke="#5f5122" stroke-width="3" stroke-linecap="round"/>'
    + '<path d="M-4,-56 L4,-59 M-4,-60 L4,-63 M-4,-64 L4,-67" stroke="#3b3414" stroke-width="1.8" stroke-linecap="round"/>'
    + '<path d="M-3,-70 Q-3,-82 3,-82 Q9,-82 8,-72" fill="none" stroke="url(#' + W + ')" stroke-width="3.4" stroke-linecap="round"/>'
    + '<path d="M-52,-2 L56,-8" stroke="url(#' + W + ')" stroke-width="3" stroke-linecap="round"/>'
    + '<circle cx="-52" cy="-2" r="4.4" fill="#5f5122"/><circle cx="-53" cy="-3.4" r="1.6" fill="#9c8a4a" opacity="0.4"/><circle cx="56" cy="-8" r="2" fill="#5f5122"/>'
    + '<g><circle cx="-28" cy="-4" r="11" fill="url(#' + F + ')"/><circle cx="-28" cy="-4" r="11" fill="none" stroke="#6a9a92" stroke-width="0.8" opacity="0.35"/>'
    + '<path d="M-34,-9 Q-31,-13 -26,-13" fill="none" stroke="#b9d6cc" stroke-width="1.8" stroke-linecap="round" opacity="0.32"><animate attributeName="opacity" values="0.18;0.4;0.18" dur="3.17s" repeatCount="indefinite" ' + sp + '/></path>'
    + '<path d="M-39,-4 L-17,-4" stroke="#5f5122" stroke-width="3" opacity="0.35"/></g>'
    + '<g><circle cx="4" cy="-6" r="14" fill="url(#' + F + ')"/><circle cx="4" cy="-6" r="14" fill="none" stroke="#6a9a92" stroke-width="0.8" opacity="0.35"/>'
    + '<path d="M-3,-12 Q1,-17 7,-16" fill="none" stroke="#b9d6cc" stroke-width="2.2" stroke-linecap="round" opacity="0.34"><animate attributeName="opacity" values="0.2;0.44;0.2" dur="4.4s" repeatCount="indefinite" begin="1.2s" ' + sp + '/></path>'
    + '<path d="M-10,-6 L18,-6" stroke="#5f5122" stroke-width="3" opacity="0.35"/></g>'
    + '<g><circle cx="36" cy="-7" r="9" fill="url(#' + F + ')"/><circle cx="36" cy="-7" r="9" fill="none" stroke="#6a9a92" stroke-width="0.7" opacity="0.32"/>'
    + '<path d="M43,-11 L46,-6 L41,-2 Z" fill="#0d2028" opacity="0.7"/><path d="M28,-7 L45,-7" stroke="#5f5122" stroke-width="2.6" opacity="0.35"/></g>'
    + '<path d="M-53,14 Q-30,26 -6,22 Q20,18 44,28 Q54,32 57,20" fill="none" stroke="#3b4a34" stroke-width="2.6"/>'
    + '<g fill="#3b4a34"><ellipse cx="-30" cy="22" rx="3.6" ry="3"/><ellipse cx="-6" cy="22" rx="3.8" ry="3.2"/><ellipse cx="20" cy="19" rx="3.4" ry="2.8"/><ellipse cx="44" cy="28" rx="3.6" ry="3"/></g>'
    + '<path d="M-53,14 Q-70,26 -64,46" fill="none" stroke="#3b4a34" stroke-width="2.2" stroke-linecap="round"><animate attributeName="d" values="M-53,14 Q-70,26 -64,46;M-53,14 Q-76,24 -66,44;M-53,14 Q-70,26 -64,46" dur="5.65s" repeatCount="indefinite" ' + sp + '/></path>'
    + '<path d="M4,50 L4,60" stroke="url(#' + W + ')" stroke-width="2.4" stroke-linecap="round"/>'
    + '<g transform="translate(4,62)">'
    + (opts.still ? '' : '<animateTransform attributeName="transform" type="rotate" values="-5,0,-2;5,0,-2;-5,0,-2" dur="4.19s" repeatCount="indefinite" additive="sum" ' + sp + '/>')
    + '<circle cx="0" cy="-2" r="3" fill="none" stroke="#5f5122" stroke-width="1.8"/>'
    + '<path d="M-12,16 Q-12,0 -6,-2 Q0,-3.4 6,-2 Q12,0 12,16 Z" fill="url(#' + B + ')"/>'
    + '<path d="M-12,16 Q0,21 12,16 L12,19.4 Q0,24.4 -12,19.4 Z" fill="#3b3414"/>'
    + '<path d="M5,2 L11.6,8 L9,15 L12,15 L12,4 Z" fill="#2a2410"/>'
    + '<path d="M-7,2 Q-4,-1 0,-1.6" fill="none" stroke="#c3b177" stroke-width="1.4" stroke-linecap="round" opacity="0.35"/>'
    + '<path d="M0,16 L0,21" stroke="#3b3414" stroke-width="1.2"/><circle cx="0" cy="22.4" r="2.4" fill="#3b3414"/></g>'
    + '<g fill="#3f4a2c" opacity="0.4"><ellipse cx="-40" cy="-24" rx="7" ry="4.4" transform="rotate(-28,-40,-24)"/><ellipse cx="46" cy="16" rx="6" ry="3.6" transform="rotate(18,46,16)"/><ellipse cx="-16" cy="42" rx="8" ry="3.8"/></g>'
    + '<path d="M-54,10 Q-70,2 -62,-10" fill="none" stroke="url(#' + W + ')" stroke-width="3" stroke-linecap="round"/>';
  return o + '</g>';
}

// FREDWARD IN THE DIVE HELMET: the approved model (approved-cast.js), plus the
// air hose carried on past the model's own end and out of the top of frame on
// the same tangent, width and dash, which wreck_3 and wreck_4 did by hand.
// Pose space: anchor (220,610), height 445; the helmet hose ends at (432,10)
// right or (20,10) left, leaving on a (+-40,-30) tangent.
function wDiveHose(x, floor, h, flip, side) {
  var s = h / 445, sx = flip ? -1 : 1, d = side === 'left' ? -1 : 1;
  var ex = x + sx * ((d > 0 ? 432 : 20) - 220) * s, ey = floor + (10 - 610) * s;
  if (ey <= -12) return '';
  // leaves on the model's own tangent, then bends up toward the surface, so a
  // long run (a small, distant figure) does not cross the frame as a ruler line
  var c = (ey + 12) / 30 * 0.6, qx = ex + sx * d * 40 * c, qy = ey - 30 * c;
  var p = 'M' + wn(ex) + ',' + wn(ey) + ' Q' + wn(qx) + ',' + wn(qy) + ' ' + wn(qx + sx * d * 40 * c * 0.3) + ',-12';
  return '<path d="' + p + '" fill="none" stroke="#2c2a22" stroke-width="' + wn(16 * s) + '" stroke-linecap="round"/>'
    + '<path d="' + p + '" fill="none" stroke="#4d4a3c" stroke-width="' + wn(9 * s) + '" stroke-linecap="round" stroke-dasharray="' + wn(6 * s) + ' ' + wn(7 * s) + '"/>';
}
function wDiver(pose, x, floor, h, flip, hose) {
  hose = hose || 'right';
  return bcApprovedPlace('fredward', pose, x, floor, h, flip, { helmet: { hose: hose } }) + wDiveHose(x, floor, h, flip, hose);
}

// FREDWARD AT HIS TABLE, the one composition for "back at the book, one hand
// flat on the page" (wreck_10, wreck_11, wreck_return_5). He stands BEHIND it:
// back legs, then his body ('cradle'), then the table top, apron and front
// legs, then the book lying open and flat, then his hands on its pages. His
// boots are on the deck between the table legs, below the top, so he never
// reads as standing on it. Table height is 0.44 of his, per scene-art.
// opts.bob  breathing drift, applied to body and hands together.
function wDesk(x, floor, h, opts) {
  opts = opts || {};
  var s = h / 445, F = bcApprovedHold('fredward', 'cradle', x, floor, h, false, { helmet: { hose: 'right' } });
  var hx = x + 5 * s, hy = floor - 198 * s;           // where the two hands meet
  // One hand FLAT on the page: the approved right hand (screen right), its
  // fingers turned toward us and foreshortened, laid on the open page instead
  // of resting as a fist on the book's top edge. Same art, only re-posed.
  F.front = F.front.replace('translate(254 412) rotate(0) scale(1 1)', 'translate(258 419) scale(1.15 0.62) rotate(90)');
  var ty = hy + h * 0.016;                             // the table's top surface: pages under the hands
  var tw = h * 1.05, td = h * 0.07, th = h * 0.035, ap = h * 0.05;
  var fy = floor + h * 0.07;                           // front legs land nearer us
  var L = x - tw / 2, R = x + tw / 2, lw = Math.max(2, h * 0.022);
  var bob = '';
  if (opts.bob !== false) {
    bob = '<animateTransform attributeName="transform" type="translate" values="0,0;0,' + wn(h * 0.012) + ';0,0" dur="' + (opts.dur || '8.33s')
      + '" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1" additive="sum"/>';
  }
  var o = '';
  // back legs, behind him
  o += '<rect x="' + wn(L + tw * 0.1) + '" y="' + wn(ty - td / 2) + '" width="' + wn(lw) + '" height="' + wn(floor - h * 0.01 - (ty - td / 2)) + '" fill="#132c30"/>';
  o += '<rect x="' + wn(R - tw * 0.1 - lw) + '" y="' + wn(ty - td / 2) + '" width="' + wn(lw) + '" height="' + wn(floor - h * 0.01 - (ty - td / 2)) + '" fill="#132c30"/>';
  o += '<g>' + bob + F.behind + '</g>';
  o += '<g>' + bob + wDiveHose(x, floor, h, false, 'right') + '</g>';
  // the top, seen a little from above, its front edge and apron, front legs
  o += '<path d="M' + wn(L + tw * 0.03) + ',' + wn(ty - td / 2) + ' L' + wn(R - tw * 0.03) + ',' + wn(ty - td / 2) + ' L' + wn(R) + ',' + wn(ty + td / 2) + ' L' + wn(L) + ',' + wn(ty + td / 2) + ' Z" fill="#2c5450"/>';
  o += '<rect x="' + wn(L) + '" y="' + wn(ty + td / 2) + '" width="' + wn(tw) + '" height="' + wn(th) + '" fill="#1d3b3a"/>';
  o += '<rect x="' + wn(L + tw * 0.04) + '" y="' + wn(ty + td / 2 + th) + '" width="' + wn(tw * 0.92) + '" height="' + wn(ap) + '" fill="#173537"/>';
  [L + tw * 0.06, R - tw * 0.06 - lw * 1.3].forEach(function (lx) {
    o += '<rect x="' + wn(lx) + '" y="' + wn(ty + td / 2 + th) + '" width="' + wn(lw * 1.3) + '" height="' + wn(fy - (ty + td / 2 + th)) + '" fill="#173537"/>';
    o += '<rect x="' + wn(lx - lw * 0.9) + '" y="' + wn(fy - h * 0.012) + '" width="' + wn(lw * 3.1) + '" height="' + wn(h * 0.012) + '" rx="1" fill="' + WBRASS_C + '" opacity="0.8"/>';
  });
  o += '<ellipse cx="' + wn(x) + '" cy="' + wn(fy) + '" rx="' + wn(tw * 0.55) + '" ry="' + wn(h * 0.02) + '" fill="#07141a" opacity="0.28"/>';
  // THE BOOK, open and lying flat: block, two pages, gutter, ruled lines
  var bw = h * 0.5, bd = td * 0.8, bt = h * 0.02, by = ty, bl = hx - bw / 2, br = hx + bw / 2;
  o += '<path d="M' + wn(bl) + ',' + wn(by + bd / 2) + ' L' + wn(br) + ',' + wn(by + bd / 2) + ' L' + wn(br) + ',' + wn(by + bd / 2 + bt) + ' L' + wn(bl) + ',' + wn(by + bd / 2 + bt) + ' Z" fill="#8a7a4c"/>';
  o += '<path d="M' + wn(bl + bw * 0.04) + ',' + wn(by - bd / 2) + ' Q' + wn(hx - bw * 0.25) + ',' + wn(by - bd / 2 - bd * 0.25) + ' ' + wn(hx) + ',' + wn(by - bd / 2 + bd * 0.1)
    + ' L' + wn(hx) + ',' + wn(by + bd / 2 + bd * 0.1) + ' Q' + wn(hx - bw * 0.25) + ',' + wn(by + bd / 2 - bd * 0.2) + ' ' + wn(bl) + ',' + wn(by + bd / 2) + ' Z" fill="#e8dcae"/>';
  o += '<path d="M' + wn(br - bw * 0.04) + ',' + wn(by - bd / 2) + ' Q' + wn(hx + bw * 0.25) + ',' + wn(by - bd / 2 - bd * 0.25) + ' ' + wn(hx) + ',' + wn(by - bd / 2 + bd * 0.1)
    + ' L' + wn(hx) + ',' + wn(by + bd / 2 + bd * 0.1) + ' Q' + wn(hx + bw * 0.25) + ',' + wn(by + bd / 2 - bd * 0.2) + ' ' + wn(br) + ',' + wn(by + bd / 2) + ' Z" fill="#ddd0a0"/>';
  o += '<path d="M' + wn(hx) + ',' + wn(by - bd / 2 + bd * 0.1) + ' L' + wn(hx) + ',' + wn(by + bd / 2 + bd * 0.1) + '" stroke="#8a7a4c" stroke-width="' + wn(Math.max(0.5, h * 0.004)) + '" opacity="0.6"/>';
  o += '<path d="M' + wn(bl + bw * 0.1) + ',' + wn(by - bd * 0.1) + ' L' + wn(hx - bw * 0.06) + ',' + wn(by - bd * 0.12) + ' M' + wn(bl + bw * 0.08) + ',' + wn(by + bd * 0.18) + ' L' + wn(hx - bw * 0.06) + ',' + wn(by + bd * 0.16)
    + ' M' + wn(hx + bw * 0.06) + ',' + wn(by - bd * 0.12) + ' L' + wn(br - bw * 0.1) + ',' + wn(by - bd * 0.1) + '" stroke="#3a2e12" stroke-width="' + wn(Math.max(0.3, h * 0.0025)) + '" opacity="0.4"/>';
  o += '<path d="M' + wn(hx + bw * 0.1) + ',' + wn(by + bd * 0.2) + ' Q' + wn(hx + bw * 0.2) + ',' + wn(by - bd * 0.05) + ' ' + wn(hx + bw * 0.3) + ',' + wn(by + bd * 0.18) + '" fill="none" stroke="#3a2e12" stroke-width="' + wn(Math.max(0.4, h * 0.004)) + '" stroke-linecap="round"/>';
  // his hands, on the pages
  o += '<g>' + bob + F.front + '</g>';
  return o;
}

// RE-POSE ONE ARM of a bcApprovedHold() figure so its hand lands ON the held
// object instead of floating over its face (round 3: "Fix hands on the book").
// Pose coordinates. The shoulder stays; the elbow and hand move, and the arm
// path, its cuff (in F.behind) and the hand group (in F.front) move together,
// so the hand always ends the arm. The hand turns with the forearm.
//   hand0  where the pose had that hand, e.g. [196, 412] (cradle, left)
function wArmTo(F, hand0, elbow, hand) {
  var m = new RegExp('M([\\d.]+) ([\\d.]+)Q([\\d.]+) ([\\d.]+) ([\\d.]+) ([\\d.]+)L' + hand0[0] + ' ' + hand0[1] + '"').exec(F.behind);
  if (!m) return F;
  var e0 = [+m[5], +m[6]];
  var c = [+m[3] + (elbow[0] - e0[0]) / 2, +m[4] + (elbow[1] - e0[1]) / 2];
  F.behind = F.behind.split(m[0]).join('M' + m[1] + ' ' + m[2] + 'Q' + wn(c[0]) + ' ' + wn(c[1]) + ' ' + wn(elbow[0]) + ' ' + wn(elbow[1]) + 'L' + wn(hand[0]) + ' ' + wn(hand[1]) + '"');
  var a0 = Math.atan2(hand0[1] - e0[1], hand0[0] - e0[0]), a1 = Math.atan2(hand[1] - elbow[1], hand[0] - elbow[0]);
  F.behind = F.behind.replace(/<path d="M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)"( stroke="[^"]+" stroke-width="5")\/>/g, function (all, x1, y1, x2, y2, rest) {
    if (Math.abs((+x1 + +x2) / 2 - hand0[0]) > 1 || Math.abs((+y1 + +y2) / 2 - hand0[1]) > 1) return all;
    var half = Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1)) / 2, px = -Math.sin(a1) * half, py = Math.cos(a1) * half;
    return '<path d="M' + wn(hand[0] - px) + ' ' + wn(hand[1] - py) + 'L' + wn(hand[0] + px) + ' ' + wn(hand[1] + py) + '"' + rest + '/>';
  });
  F.front = F.front.replace('translate(' + hand0[0] + ' ' + hand0[1] + ') rotate(0)',
    'translate(' + wn(hand[0]) + ' ' + wn(hand[1]) + ') rotate(' + wn((a1 - a0) * 180 / Math.PI) + ')');
  return F;
}

// ---------------------------------------------------------------------------
// ROUND TEN DRESSING (2026-11-17). Every wreck scene raised to the levels
// standard (design/STYLE.md "Levels"): more planes, material on the surfaces,
// lived-in things seated with contact shadows, eased ambient motion. Additive:
// nothing here redraws a scene, a prop or a character. The pieces are small
// and shared, so the cabin is one cabin and the hull one hull whichever scene
// looks at them. Underwater rule: far things go DARKER into the water, near
// things keep their value range. The only warm colour is lamp light and its
// spill. Every colour is one the file already used. New ids start "wkx".
// ---------------------------------------------------------------------------
function wkxSp(n) {              // an eased spline for every interval of n values
  var kt = [], ks = [], i;
  for (i = 0; i < n; i++) kt.push(wn(i / (n - 1)));
  for (i = 0; i < n - 1; i++) ks.push('0.42 0 0.58 1');
  return ' calcMode="spline" keyTimes="' + kt.join(';') + '" keySplines="' + ks.join(';') + '"';
}
function wkxAn(attr, values, dur, begin) {
  return '<animate attributeName="' + attr + '" values="' + values + '" dur="' + dur + 's" repeatCount="indefinite"' +
    (begin ? ' begin="' + begin + 's"' : '') + wkxSp(values.split(';').length) + '/>';
}
// One transform animation, always on a group that carries no placement.
function wkxMv(type, values, dur, begin) {
  return '<animateTransform attributeName="transform" type="' + type + '" values="' + values + '" dur="' + dur + 's" repeatCount="indefinite" additive="sum"' +
    (begin ? ' begin="' + begin + 's"' : '') + wkxSp(values.split(';').length) + '/>';
}
function wkxRng(seed) {
  var s = (seed * 9301 + 49297) % 233280;
  return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}
// A crust of barnacles: n of them about (x,y), each a pale ring with a dark
// mouth. Texture on wood and iron that has been under a long time.
function wkxBarn(x, y, n, seed, spread, k) {
  var r = wkxRng(seed), o = '', i, bx, by, br;
  k = k || 1;
  for (i = 0; i < n; i++) {
    bx = x + (r() - 0.5) * spread; by = y + (r() - 0.5) * spread * 0.45; br = (0.9 + r() * 0.8) * k;
    o += '<ellipse cx="' + wn(bx) + '" cy="' + wn(by) + '" rx="' + wn(br) + '" ry="' + wn(br * 0.8) + '" fill="#3d666c" opacity="0.5"/>' +
      '<circle cx="' + wn(bx) + '" cy="' + wn(by - br * 0.1) + '" r="' + wn(br * 0.4) + '" fill="#0a1a1e" opacity="0.8"/>';
  }
  return o;
}
// A rust streak run down from a fitting.
function wkxRust(x, y, len, w) {
  return '<path d="M' + wn(x - w / 2) + ',' + y + ' Q' + wn(x - w * 0.3) + ',' + wn(y + len * 0.6) + ' ' + x + ',' + wn(y + len) +
    ' Q' + wn(x + w * 0.4) + ',' + wn(y + len * 0.5) + ' ' + wn(x + w / 2) + ',' + y + ' Z" fill="#4a3418" opacity="0.3"/>';
}
// A blade of weed rooted at (x,y): the tip sways, the root does not.
function wkxWeed(x, y, h, lean, dur, begin, col, w, op) {
  function d(l) {
    return 'M' + x + ',' + y + ' Q' + wn(x - l) + ',' + wn(y - h * 0.35) + ' ' + wn(x + l * 0.6) + ',' + wn(y - h * 0.66) +
      ' Q' + wn(x + l * 1.5) + ',' + wn(y - h * 0.85) + ' ' + wn(x + l * 0.4) + ',' + wn(y - h);
  }
  return '<path d="' + d(lean) + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" opacity="' + op + '">' +
    wkxAn('d', d(lean) + ';' + d(-lean * 0.8) + ';' + d(lean), dur, begin) + '</path>';
}
// A tuft of short weed on a surface: three blades that lean together about
// their root (skewX on an unplaced inner group keeps the root still).
function wkxTuft(x, y, k, dur, begin, col, op) {
  return '<g transform="translate(' + x + ',' + y + ')"><g>' + wkxMv('skewX', '0;8;0;-6;0', dur, begin) +
    '<g transform="scale(' + k + ')" fill="' + col + '" opacity="' + op + '">' +
    '<path d="M-1.4,0 Q-5,-5 -3.2,-11 Q-1.8,-5 0,0 Z"/><path d="M-0.6,0 Q0.6,-8 -0.4,-15 Q2.6,-8 1.2,0 Z"/><path d="M0.6,0 Q4.6,-4 4,-9.6 Q1.6,-4.6 2.2,0 Z"/>' +
    '</g></g></g>';
}
// One small fish, nose toward +x (flip turns it), drawn in its parent's fill.
function wkxFish(x, y, k, flip) {
  return '<g transform="translate(' + x + ',' + y + ') scale(' + (flip ? -k : k) + ',' + k + ')">' +
    '<path d="M-4,0 Q-1,-2.2 3,-0.7 Q4.4,0 3,0.7 Q-1,2.2 -4,0 Z"/><path d="M-3.4,0 L-6,-1.9 L-5.3,0 L-6,1.9 Z"/></g>';
}
// A shoal crossing far off: it drifts (dx,dy) and fades in and out on the same
// clock, so the loop has no seam. list: [fx, fy, k] per fish.
function wkxShoal(list, dx, dy, dur, begin, col, op) {
  var o = '<g fill="' + col + '" opacity="0">' +
    '<animateTransform attributeName="transform" type="translate" values="0,0;' + dx + ',' + dy + '" dur="' + dur + 's" begin="' + begin + 's" repeatCount="indefinite" additive="sum" calcMode="spline" keyTimes="0;1" keySplines="0.3 0 0.7 1"/>' +
    '<animate attributeName="opacity" values="0;' + op + ';' + op + ';0" dur="' + dur + 's" begin="' + begin + 's" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.22;0.78;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/>';
  list.forEach(function (f) { o += wkxFish(f[0], f[1], f[2], dx < 0); });
  return o + '</g>';
}
// Marine snow: n specks in a box, adrift together on one slow eased loop.
function wkxSnow(seed, n, x0, y0, x1, y1, dur, begin, col, op) {
  var r = wkxRng(seed), o = '<g fill="' + col + '">' + wkxMv('translate', '0,0;' + wn(2 + r() * 3) + ',' + wn(5 + r() * 4) + ';0,0', dur, begin), i;
  for (i = 0; i < n; i++) {
    o += '<circle cx="' + wn(x0 + r() * (x1 - x0)) + '" cy="' + wn(y0 + r() * (y1 - y0)) + '" r="' + wn(0.5 + r() * 0.5) + '" opacity="' + wn(op * (0.5 + r() * 0.5)) + '"/>';
  }
  return o + '</g>';
}
// One bubble let go from (x,y), rising to `top` and fading as it goes.
function wkxBubble(x, y, r, dur, begin, top, op) {
  return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#bfe6d8" opacity="0">' +
    '<animate attributeName="cy" values="' + y + ';' + top + '" dur="' + dur + 's" repeatCount="indefinite" begin="' + begin + 's" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/>' +
    '<animate attributeName="opacity" values="0;' + op + ';0" dur="' + dur + 's" repeatCount="indefinite" begin="' + begin + 's" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>';
}
// A rock seated on the seabed: contact shadow, mass, one lit facet, one crack.
function wkxRock(x, y, w, h, base, lit, op) {
  var a = x - w / 2, b = x + w / 2;
  return '<g opacity="' + (op || 1) + '"><ellipse cx="' + wn(x + w * 0.04) + '" cy="' + wn(y + 0.5) + '" rx="' + wn(w * 0.58) + '" ry="' + wn(Math.max(1.2, w * 0.09)) + '" fill="#07141a" opacity="0.4"/>' +
    '<path d="M' + wn(a) + ',' + y + ' L' + wn(a + w * 0.1) + ',' + wn(y - h * 0.62) + ' L' + wn(a + w * 0.36) + ',' + wn(y - h) + ' L' + wn(a + w * 0.7) + ',' + wn(y - h * 0.84) + ' L' + wn(b - w * 0.06) + ',' + wn(y - h * 0.36) + ' L' + wn(b) + ',' + y + ' Z" fill="' + base + '"/>' +
    '<path d="M' + wn(a + w * 0.1) + ',' + wn(y - h * 0.62) + ' L' + wn(a + w * 0.36) + ',' + wn(y - h) + ' L' + wn(a + w * 0.7) + ',' + wn(y - h * 0.84) + ' L' + wn(a + w * 0.44) + ',' + wn(y - h * 0.56) + ' Z" fill="' + lit + '" opacity="0.5"/>' +
    '<path d="M' + wn(a + w * 0.44) + ',' + wn(y - h * 0.56) + ' L' + wn(a + w * 0.5) + ',' + wn(y - h * 0.22) + ' L' + wn(a + w * 0.4) + ',' + y + '" fill="none" stroke="#07141a" stroke-width="0.7" opacity="0.5"/></g>';
}
function wkxPebbles(list, col) {
  var o = '';
  list.forEach(function (p) {
    o += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="' + wn(2.2 * p[2]) + '" ry="' + wn(1.2 * p[2]) + '" fill="' + (p[3] || col) + '" opacity="0.8"/>';
  });
  return o;
}
// A ripple mark in silt: one shallow arc from (x0,y0) to (x1,y1).
function wkxRipple(x0, y0, x1, y1, bow, col, op, sw) {
  return '<path d="M' + x0 + ',' + y0 + ' Q' + wn((x0 + x1) / 2) + ',' + wn((y0 + y1) / 2 - bow) + ' ' + x1 + ',' + y1 + '" fill="none" stroke="' + col + '" stroke-width="' + (sw || 0.9) + '" stroke-linecap="round" opacity="' + op + '"/>';
}
// A bottle: standing on its base at (x,y), or lying on its side (rot in degrees).
function wkxBottle(x, y, k, rot) {
  return '<ellipse cx="' + wn(x + (rot ? 4 * k * (rot > 0 ? 1 : -1) : 0.8 * k)) + '" cy="' + wn(y + 0.3) + '" rx="' + wn((rot ? 6.4 : 3.2) * k) + '" ry="' + wn(0.9 * k) + '" fill="#07141a" opacity="0.4"/>' +
    '<g transform="translate(' + x + ',' + y + ')' + (rot ? ' rotate(' + rot + ',0,' + wn(-2.2 * k) + ')' : '') + ' scale(' + k + ')">' +
    '<rect x="-2.2" y="-8" width="4.4" height="8" rx="1" fill="#1a4a55"/><rect x="-0.9" y="-12.4" width="1.8" height="5" rx="0.5" fill="#1a4a55"/>' +
    '<path d="M-1.1,-7 L-1.1,-2" stroke="#7fc4b8" stroke-width="0.7" stroke-linecap="round" opacity="0.45"/></g>';
}
// A crate seated at (x,y), bottom centre: shadow, box, lit lid band, plank
// seams, corner battens, nail heads. open: one side stove in.
function wkxCrate(x, y, w, h, rot, open) {
  var hw = w / 2;
  return '<ellipse cx="' + wn(x + 1) + '" cy="' + wn(y + 0.6) + '" rx="' + wn(w * 0.62) + '" ry="' + wn(Math.max(1.4, w * 0.08)) + '" fill="#07141a" opacity="0.4"/>' +
    '<g transform="translate(' + x + ',' + y + ')' + (rot ? ' rotate(' + rot + ')' : '') + '">' +
    '<rect x="' + wn(-hw) + '" y="' + wn(-h) + '" width="' + w + '" height="' + h + '" rx="1" fill="#12292c"/>' +
    '<rect x="' + wn(-hw) + '" y="' + wn(-h) + '" width="' + w + '" height="' + wn(h * 0.2) + '" rx="1" fill="#1d3b3a" opacity="0.8"/>' +
    '<path d="M' + wn(-hw) + ',' + wn(-h * 0.52) + ' L' + wn(hw) + ',' + wn(-h * 0.52) + '" stroke="#0a1a1e" stroke-width="0.7" opacity="0.6"/>' +
    '<path d="M' + wn(-hw) + ',' + wn(-h * 0.26) + ' L' + wn(hw) + ',' + wn(-h * 0.26) + '" stroke="#0a1a1e" stroke-width="0.7" opacity="0.5"/>' +
    '<rect x="' + wn(-hw + w * 0.08) + '" y="' + wn(-h * 0.8) + '" width="' + wn(w * 0.09) + '" height="' + wn(h * 0.8) + '" fill="#0d2028" opacity="0.75"/>' +
    '<rect x="' + wn(hw - w * 0.17) + '" y="' + wn(-h * 0.8) + '" width="' + wn(w * 0.09) + '" height="' + wn(h * 0.8) + '" fill="#0d2028" opacity="0.75"/>' +
    '<circle cx="' + wn(-hw + w * 0.125) + '" cy="' + wn(-h * 0.66) + '" r="0.7" fill="#294349"/><circle cx="' + wn(hw - w * 0.125) + '" cy="' + wn(-h * 0.66) + '" r="0.7" fill="#294349"/>' +
    (open ? '<path d="M' + wn(-w * 0.14) + ',' + wn(-h * 0.8) + ' L' + wn(w * 0.2) + ',' + wn(-h * 0.8) + ' L' + wn(w * 0.12) + ',' + wn(-h * 0.5) + ' L' + wn(w * 0.24) + ',' + wn(-h * 0.26) + ' L' + wn(-w * 0.08) + ',' + wn(-h * 0.26) + ' L' + wn(-w * 0.2) + ',' + wn(-h * 0.56) + ' Z" fill="#07141a" opacity="0.85"/>' : '') +
    '</g>';
}
// A coil of rope lying on a surface, centred (x,y).
function wkxCoil(x, y, k, op) {
  return '<ellipse cx="' + x + '" cy="' + wn(y + 1.6 * k) + '" rx="' + wn(15 * k) + '" ry="' + wn(3 * k) + '" fill="#07141a" opacity="0.35"/>' +
    '<ellipse cx="' + x + '" cy="' + y + '" rx="' + wn(12 * k) + '" ry="' + wn(3.6 * k) + '" fill="none" stroke="#2a3a2c" stroke-width="' + wn(1.9 * k) + '" opacity="' + op + '"/>' +
    '<ellipse cx="' + x + '" cy="' + wn(y - 2 * k) + '" rx="' + wn(8.6 * k) + '" ry="' + wn(2.7 * k) + '" fill="none" stroke="#2a3a2c" stroke-width="' + wn(1.6 * k) + '" opacity="' + wn(op * 0.85) + '"/>' +
    '<ellipse cx="' + x + '" cy="' + wn(y - 3.6 * k) + '" rx="' + wn(5 * k) + '" ry="' + wn(1.7 * k) + '" fill="none" stroke="#3b4a34" stroke-width="' + wn(1.2 * k) + '" opacity="' + wn(op * 0.8) + '"/>' +
    '<path d="M' + wn(x + 11 * k) + ',' + wn(y + 1.4 * k) + ' Q' + wn(x + 19 * k) + ',' + wn(y + 4 * k) + ' ' + wn(x + 23 * k) + ',' + wn(y + 1.5 * k) + '" fill="none" stroke="#2a3a2c" stroke-width="' + wn(1.5 * k) + '" stroke-linecap="round" opacity="' + op + '"/>';
}
// A run of chain along a polyline: links alternate face-on and edge-on.
function wkxChain(pts, k, col, op) {
  var o = '', i, j, n, a, b, len, t, ang;
  for (i = 0; i + 1 < pts.length; i++) {
    a = pts[i]; b = pts[i + 1];
    len = Math.sqrt((b[0] - a[0]) * (b[0] - a[0]) + (b[1] - a[1]) * (b[1] - a[1]));
    n = Math.max(1, Math.round(len / (4.2 * k))); ang = wn(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI);
    for (j = 0; j < n; j++) {
      t = (j + 0.5) / n;
      o += '<ellipse cx="' + wn(a[0] + (b[0] - a[0]) * t) + '" cy="' + wn(a[1] + (b[1] - a[1]) * t) + '" rx="' + wn(2.5 * k) + '" ry="' + wn((j % 2 ? 0.6 : 1.5) * k) + '" fill="none" stroke="' + col + '" stroke-width="' + wn(0.9 * k) + '" opacity="' + op + '" transform="rotate(' + ang + ',' + wn(a[0] + (b[0] - a[0]) * t) + ',' + wn(a[1] + (b[1] - a[1]) * t) + ')"/>';
    }
  }
  return o;
}
// A fallen spar lying on the bed from (x,y), len long, at ang degrees: shadow,
// timber, lit edge, two iron bands, a splintered end.
function wkxSpar(x, y, len, ang, k) {
  return '<g transform="translate(' + x + ',' + y + ') rotate(' + ang + ')">' +
    '<ellipse cx="' + wn(len / 2) + '" cy="' + wn(3.2 * k) + '" rx="' + wn(len * 0.52) + '" ry="' + wn(2.2 * k) + '" fill="#07141a" opacity="0.4"/>' +
    '<path d="M0,' + wn(-2.3 * k) + ' L' + len + ',' + wn(-1.7 * k) + ' L' + wn(len + 3 * k) + ',' + wn(-0.4 * k) + ' L' + wn(len - 1 * k) + ',' + wn(0.5 * k) + ' L' + wn(len + 2 * k) + ',' + wn(1.6 * k) + ' L' + len + ',' + wn(1.9 * k) + ' L0,' + wn(2.3 * k) + ' Z" fill="#173537"/>' +
    '<path d="M1,' + wn(-1.5 * k) + ' L' + wn(len - 1) + ',' + wn(-1 * k) + '" stroke="#28524f" stroke-width="' + wn(0.9 * k) + '" opacity="0.6"/>' +
    '<rect x="' + wn(len * 0.18) + '" y="' + wn(-2.5 * k) + '" width="' + wn(2.4 * k) + '" height="' + wn(5 * k) + '" fill="#0a1a1e" opacity="0.75"/>' +
    '<rect x="' + wn(len * 0.68) + '" y="' + wn(-2.2 * k) + '" width="' + wn(2.2 * k) + '" height="' + wn(4.4 * k) + '" fill="#0a1a1e" opacity="0.75"/>' +
    '<path d="M' + wn(len * 0.2) + ',' + wn(2.4 * k) + ' Q' + wn(len * 0.3) + ',' + wn(7 * k) + ' ' + wn(len * 0.46) + ',' + wn(5 * k) + ' Q' + wn(len * 0.56) + ',' + wn(3.6 * k) + ' ' + wn(len * 0.6) + ',' + wn(6.4 * k) + '" fill="none" stroke="#2a3a2c" stroke-width="' + wn(1.2 * k) + '" stroke-linecap="round" opacity="0.7"/>' +
    '</g>';
}
// A porthole in the planking: dull brass rim, dark glass, a glint, rust below.
// lit: the lamp is on behind it (the one warm thing), glow is a gradient id.
function wkxPort(x, y, r, lit, glow, dur) {
  var o = wkxRust(x - r * 0.3, y + r, r * 2.6, r * 0.5);
  if (lit) {
    o += '<ellipse cx="' + x + '" cy="' + y + '" rx="' + wn(r * 5) + '" ry="' + wn(r * 3.4) + '" fill="url(#' + glow + ')" opacity="0.45">' + wkxAn('opacity', '0.3;0.52;0.3', dur) + '</ellipse>';
  }
  o += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (lit ? '#e0a83a' : '#0c2028') + '" stroke="#5c4409" stroke-width="' + wn(r * 0.3) + '" opacity="0.85"/>';
  if (lit) o += '<circle cx="' + x + '" cy="' + y + '" r="' + wn(r * 0.66) + '" fill="#F2C14E">' + wkxAn('opacity', '0.78;1;0.86;0.97;0.78', wn(dur * 0.66)) + '</circle>';
  o += '<path d="M' + wn(x - r * 0.45) + ',' + wn(y - r * 0.5) + ' Q' + wn(x - r * 0.1) + ',' + wn(y - r * 0.85) + ' ' + wn(x + r * 0.3) + ',' + wn(y - r * 0.7) + '" fill="none" stroke="' + (lit ? '#ffeaa7' : '#3a6a6a') + '" stroke-width="' + wn(Math.max(0.6, r * 0.14)) + '" stroke-linecap="round" opacity="0.5"/>';
  return o;
}
// A glass net float: dark glass ball, rim, one glint, the net's knotted lines.
function wkxFloat(x, y, r) {
  return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#1a4a55" opacity="0.62"/>' +
    '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="#3d7c80" stroke-width="0.6" opacity="0.6"/>' +
    '<path d="M' + wn(x - r * 0.5) + ',' + wn(y - r * 0.35) + ' Q' + wn(x - r * 0.3) + ',' + wn(y - r * 0.7) + ' ' + wn(x + r * 0.1) + ',' + wn(y - r * 0.68) + '" fill="none" stroke="#bfe6d8" stroke-width="' + wn(Math.max(0.5, r * 0.14)) + '" stroke-linecap="round" opacity="0.32"/>' +
    '<path d="M' + wn(x - r) + ',' + wn(y - r * 0.1) + ' Q' + x + ',' + wn(y + r * 0.5) + ' ' + wn(x + r) + ',' + wn(y - r * 0.1) + ' M' + wn(x - r * 0.2) + ',' + wn(y - r) + ' Q' + wn(x + r * 0.5) + ',' + y + ' ' + wn(x - r * 0.1) + ',' + wn(y + r) + '" fill="none" stroke="#2a3a2c" stroke-width="0.6" opacity="0.75"/>';
}

// THE CABIN'S DRESSING. wCabin calls these in its own draw order, so all eight
// book-table scenes gain the same room. dy is where deck meets bulkhead at
// x=0, ry the wainscot rail there; both fall 8 across the frame.
function wkxCabWall(dy, ry) {
  var o = '', r = wkxRng(7), rows = [], y, x, j;
  // seams converge a little toward the level ceiling beam, like the room does
  function sl(y0, px) { return wn(y0 - 8 * px / 500 * y0 / ry); }
  for (y = 31; y < ry - 9; y += 23) rows.push(y);
  // three planks a tone off their neighbours: boards, not a wash
  [[0, 40, 170, '#07141a', 0.2], [2, 250, 372, '#1a4a55', 0.07], [4, 96, 236, '#07141a', 0.16]].forEach(function (p) {
    if (p[0] + 1 >= rows.length) return;
    var a = rows[p[0]], b = rows[p[0] + 1];
    o += '<path d="M' + p[1] + ',' + sl(a, p[1]) + ' L' + p[2] + ',' + sl(a, p[2]) + ' L' + p[2] + ',' + sl(b, p[2]) + ' L' + p[1] + ',' + sl(b, p[1]) + ' Z" fill="' + p[3] + '" opacity="' + p[4] + '"/>';
  });
  rows.forEach(function (y0, i) {
    o += '<path d="M0,' + y0 + ' L500,' + sl(y0, 500) + '" stroke="#0a1a1e" stroke-width="0.9" opacity="0.36"/>';
    if (i + 1 < rows.length) {
      for (j = 0; j < 2; j++) {
        x = wn(30 + r() * 440);
        o += '<path d="M' + x + ',' + sl(y0, x) + ' L' + x + ',' + sl(rows[i + 1], x) + '" stroke="#0a1a1e" stroke-width="0.8" opacity="0.3"/>';
      }
    }
  });
  // wainscot boards between rail and deck, two a tone darker, a skirting below
  [[52, 89], [274, 311], [385, 422]].forEach(function (b) {
    o += '<path d="M' + b[0] + ',' + wn(ry - 8 * b[0] / 500 + 1) + ' L' + b[1] + ',' + wn(ry - 8 * b[1] / 500 + 1) + ' L' + b[1] + ',' + wn(dy - 8 * b[1] / 500 - 7) + ' L' + b[0] + ',' + wn(dy - 8 * b[0] / 500 - 7) + ' Z" fill="#07141a" opacity="0.14"/>';
  });
  for (x = 15; x < 500; x += 37) {
    o += '<path d="M' + x + ',' + wn(ry - 8 * x / 500 + 1.5) + ' L' + x + ',' + wn(dy - 8 * x / 500 - 7) + '" stroke="#0a1a1e" stroke-width="0.8" opacity="0.3"/>';
  }
  o += '<path d="M0,' + (dy - 7) + ' L500,' + (dy - 15) + ' L500,' + (dy - 8) + ' L0,' + dy + ' Z" fill="#0a1a1e" opacity="0.32"/>' +
    '<path d="M0,' + (dy - 7) + ' L500,' + (dy - 15) + '" stroke="#1d3b3a" stroke-width="0.8" opacity="0.5"/>';
  return o;
}
// Knees where each rib meets the ceiling beam, a bolt through each, and rivet
// heads down the rib. ribs: the x of each rib.
function wkxCabRibs(ribs, ry) {
  var o = '';
  ribs.forEach(function (x) {
    o += '<path d="M' + (x + 4.5) + ',9 L' + (x + 24) + ',9 Q' + (x + 9) + ',13 ' + (x + 6) + ',32 Z" fill="#0a1a1e" opacity="0.45"/>' +
      '<path d="M' + (x - 4.5) + ',9 L' + (x - 24) + ',9 Q' + (x - 9) + ',13 ' + (x - 4) + ',32 Z" fill="#0a1a1e" opacity="0.45"/>' +
      '<path d="M' + (x + 24) + ',9.6 Q' + (x + 9) + ',13.4 ' + (x + 6) + ',32" fill="none" stroke="#1d3b3a" stroke-width="0.8" opacity="0.5"/>' +
      '<circle cx="' + x + '" cy="5" r="1.5" fill="#294349" opacity="0.8"/>';
    for (var y = 46; y < ry - 12; y += 44) {
      var t = y / ry;
      o += '<circle cx="' + wn(x + 10 * t * (1 - t)) + '" cy="' + y + '" r="1.1" fill="#294349" opacity="0.75"/>';
    }
  });
  return o;
}
// The lamp string along the wainscot rail (the same string as on deck), its
// pegs, the depth gauge on the first rib and the bag of net floats by the door.
function wkxCabRail(ry) {
  function ay(x, d) { return wn(ry - 8 * x / 500 + d); }
  var o = '<path d="M-2,' + ay(0, -7) + ' Q32,' + ay(32, 0.5) + ' 66,' + ay(66, -5) + ' Q112,' + ay(112, 1) + ' 157,' + ay(157, -6) + ' Q202,' + ay(202, 1) + ' 248,' + ay(248, -6) + ' Q294,' + ay(294, 1) + ' 339,' + ay(339, -6) + ' Q384,' + ay(384, 1) + ' 430,' + ay(430, -5) + ' Q466,' + ay(466, 0.5) + ' 502,' + ay(500, -7) + '" fill="none" stroke="#2c5450" stroke-width="0.9" opacity="0.6"/>';
  [157, 248, 339].forEach(function (x) {
    o += '<rect x="' + (x - 1) + '" y="' + ay(x, -6.5) + '" width="2" height="6" rx="0.6" fill="#2c5450" opacity="0.65"/>';
  });
  // the gauge
  var gy = ry - 36;
  o += '<g transform="translate(26,' + gy + ')"><rect x="-7.5" y="-9.5" width="15" height="19" rx="2" fill="#0a1a1e" opacity="0.6"/>' +
    '<circle r="6" fill="#0c2028" stroke="' + WBRASS_B + '" stroke-width="1.7"/><circle r="6" fill="none" stroke="' + WBRASS_A + '" stroke-width="0.5" opacity="0.5"/>' +
    '<path d="M-4.2,0 L-3.2,0 M0,-4.2 L0,-3.2 M4.2,0 L3.2,0 M-3,-3 L-2.3,-2.3 M3,-3 L2.3,-2.3" stroke="#7fc4b8" stroke-width="0.6" opacity="0.4"/>' +
    '<path d="M0,0 L2.6,-3.2" stroke="#bfe6d8" stroke-width="0.8" stroke-linecap="round" opacity="0.6"/><circle r="0.9" fill="' + WBRASS_C + '"/></g>';
  o += wkxRust(24, gy + 10, 15, 3.4);
  // the bag of floats, hung from a peg on the rail, turning a little on its line
  var by = +ay(474, 0);
  o += '<rect x="473" y="' + wn(by - 3) + '" width="2" height="5" rx="0.6" fill="#2c5450" opacity="0.7"/>' +
    '<g transform="translate(474,' + wn(by + 1) + ')"><g>' + wkxMv('rotate', '-2.4;2.4;-2.4', 6.4) +
    '<path d="M0,0 L0,7" stroke="#2a3a2c" stroke-width="0.9"/>' +
    wkxFloat(-3, 13, 5.2) + wkxFloat(4.2, 18.5, 4.4) + wkxFloat(-2, 24.5, 4.8) +
    '<path d="M0,7 Q-11,10 -8.6,22 Q-7,31 -1.6,30.4 Q8,29 9.4,19 Q10,10 0,7 Z" fill="none" stroke="#2a3a2c" stroke-width="0.7" opacity="0.7"/>' +
    '</g></g>';
  return o;
}
// The deck's own material: plank seams along it, butt joints, nail heads, silt
// drifted against the bulkhead, and the lamp's spill on the boards.
function wkxCabDeck(dy, lx) {
  if (dy > 250) return '';          // the close shots: the deck is below frame
  var o = '', r = wkxRng(13), d, x, n = 0, prev = 0;
  function ey(x, dd) { return wn(dy - 8 * x / 500 * (1 - dd * 0.004) + dd); }
  for (d = 11; dy + d < 262; d += 11) {
    o += '<path d="M0,' + ey(0, d) + ' L500,' + ey(500, d) + '" stroke="#0a1a1e" stroke-width="1" opacity="0.42"/>';
    for (var j = 0; j < 2; j++) {
      x = wn(40 + (n * 173 + r() * 90) % 430); n++;
      o += '<path d="M' + x + ',' + ey(x, prev) + ' L' + wn(x - 1) + ',' + ey(x, d) + '" stroke="#0a1a1e" stroke-width="0.8" opacity="0.4"/>' +
        '<circle cx="' + wn(x - 3) + '" cy="' + ey(x, prev + (d - prev) * 0.5) + '" r="0.7" fill="#294349" opacity="0.7"/>' +
        '<circle cx="' + wn(x + 2.6) + '" cy="' + ey(x, prev + (d - prev) * 0.5) + '" r="0.7" fill="#294349" opacity="0.7"/>';
    }
    prev = d;
  }
  // silt against the foot of the bulkhead
  [[96, 150], [318, 392]].forEach(function (s) {
    var m = (s[0] + s[1]) / 2;
    o += '<path d="M' + s[0] + ',' + ey(s[0], 1) + ' Q' + m + ',' + ey(m, -4.5) + ' ' + s[1] + ',' + ey(s[1], 1) + ' Q' + m + ',' + ey(m, 4) + ' ' + s[0] + ',' + ey(s[0], 1) + ' Z" fill="#2f5158" opacity="0.26"/>' +
      wkxRipple(s[0] + 8, +ey(s[0] + 8, 1.6), s[1] - 10, +ey(s[1] - 10, 1.4), 1.6, '#3d666c', 0.3, 0.7);
  });
  return o;
}
// The crate at the foot of the bulkhead is a crate somebody uses: seams,
// battens, nails, a rope becket, a bottle and a tin mug on its lid.
function wkxCabCrate(cy) {
  return '<ellipse cx="41" cy="' + wn(cy + 0.8) + '" rx="27" ry="3" fill="#07141a" opacity="0.36"/>' +
    '<path d="M18,' + wn(cy - 18) + ' L62,' + wn(cy - 18) + '" stroke="#0a1a1e" stroke-width="0.7" opacity="0.6"/>' +
    '<path d="M18,' + wn(cy - 9) + ' L62,' + wn(cy - 9) + '" stroke="#0a1a1e" stroke-width="0.7" opacity="0.5"/>' +
    '<rect x="21" y="' + wn(cy - 27) + '" width="3.6" height="27" fill="#0d2028" opacity="0.75"/>' +
    '<rect x="55.4" y="' + wn(cy - 27) + '" width="3.6" height="27" fill="#0d2028" opacity="0.75"/>' +
    '<circle cx="22.8" cy="' + wn(cy - 22) + '" r="0.8" fill="#294349"/><circle cx="57.2" cy="' + wn(cy - 22) + '" r="0.8" fill="#294349"/>' +
    '<circle cx="22.8" cy="' + wn(cy - 5) + '" r="0.8" fill="#294349"/><circle cx="57.2" cy="' + wn(cy - 5) + '" r="0.8" fill="#294349"/>' +
    '<path d="M32,' + wn(cy - 21) + ' Q40,' + wn(cy - 13) + ' 48,' + wn(cy - 21) + '" fill="none" stroke="#2a3a2c" stroke-width="1.5" stroke-linecap="round" opacity="0.8"/>' +
    wkxBottle(28, wn(cy - 34), 0.85) +
    '<ellipse cx="48.6" cy="' + wn(cy - 33.8) + '" rx="4.4" ry="0.9" fill="#07141a" opacity="0.4"/>' +
    '<rect x="44.6" y="' + wn(cy - 40.4) + '" width="6.4" height="6.4" rx="0.8" fill="#294349"/>' +
    '<path d="M44.6,' + wn(cy - 39.6) + ' L51,' + wn(cy - 39.6) + '" stroke="#3d666c" stroke-width="0.8" opacity="0.8"/>' +
    '<path d="M51,' + wn(cy - 38.6) + ' Q54,' + wn(cy - 37.2) + ' 51,' + wn(cy - 35.6) + '" fill="none" stroke="#294349" stroke-width="1"/>' +
    wkxBarn(57, cy - 3, 3, 21, 8, 0.9);
}
// IN FRONT of the cast, last thing in a cabin scene: the corner of his sea
// chest at the near edge of the deck, cropped by the frame, a coil of line and
// a net float on its lid, weed come up through the deck seam beside it. x is
// the chest's inboard end; flip puts it in the left corner.
function wkxCabFront(x, flip) {
  return '<g transform="translate(' + x + ',0)' + (flip ? ' scale(-1,1)' : '') + '">' +
    wkxTuft(-9, 259, 1.5, 6.8, 0.6, '#2a3a2c', 0.9) +
    '<g transform="translate(0,-5)">' +
    '<path d="M0,243 L112,238.6 L118,246.4 L4,251.6 Z" fill="#173537"/>' +
    '<path d="M4,251.6 L118,246.4 L118,270 L4,270 Z" fill="#0d2028"/>' +
    '<path d="M0,243 L112,238.6" fill="none" stroke="#2c5450" stroke-width="1.2" opacity="0.75"/>' +
    '<path d="M4,251.6 L118,246.4" fill="none" stroke="#07141a" stroke-width="1" opacity="0.7"/>' +
    '<path d="M4,257 L118,252" fill="none" stroke="#07141a" stroke-width="0.9" opacity="0.6"/>' +
    '<path d="M38,241.6 L43,249.8 M76,240.1 L81,248.1" fill="none" stroke="#0a1a1e" stroke-width="0.8" opacity="0.6"/>' +
    '<path d="M4,251.6 L15,251.1 L15,270 L4,270 Z" fill="' + WBRASS_C + '" opacity="0.8"/>' +
    '<circle cx="9.4" cy="255.6" r="1" fill="' + WBRASS_B + '" opacity="0.8"/>' +
    '<rect x="58" y="248.8" width="7" height="9" rx="1" fill="' + WBRASS_C + '" opacity="0.85"/>' +
    '<circle cx="61.5" cy="254.6" r="1.1" fill="#07141a" opacity="0.7"/>' +
    '<ellipse cx="30" cy="246.2" rx="14" ry="3" fill="none" stroke="#2a3a2c" stroke-width="2" opacity="0.9"/>' +
    '<ellipse cx="30" cy="244.4" rx="10" ry="2.2" fill="none" stroke="#3b4a34" stroke-width="1.7" opacity="0.85"/>' +
    '<ellipse cx="96" cy="241.4" rx="8.6" ry="1.8" fill="#07141a" opacity="0.4"/>' +
    wkxFloat(96, 234.4, 7) +
    wkxBarn(100, 262, 3, 5, 14, 1.1) +
    '</g></g>';
}

// THE WRECK FROM OUTSIDE (wreck_1, wreck_return_0, wreck_return_5). The three
// views share one description of her: the same three portholes under the rail
// with his lamp behind the middle one, the same anchor run out from the broken
// bow, the same fallen spar and two crates on the bed. Each scene gives its own
// geometry as a config (WKX_OUT below) and wkxWreckOut draws the part asked
// for, back to front: 'far', 'hull', 'bed', 'front'.
// y on a quadratic [x0,y0, cx,cy, x1,y1] at a given x (x runs one way along it)
function wkxQy(q, x) {
  var lo = 0, hi = 1, t = 0.5, i, xx;
  for (i = 0; i < 22; i++) {
    t = (lo + hi) / 2; xx = q[0] * (1 - t) * (1 - t) + 2 * q[2] * t * (1 - t) + q[4] * t * t;
    if (xx < x) lo = t; else hi = t;
  }
  return q[1] * (1 - t) * (1 - t) + 2 * q[3] * t * (1 - t) + q[5] * t * t;
}
// A half-buried anchor: shank, ring, stock, the one arm and fluke still showing.
function wkxAnchor(x, y, k, rot) {
  return '<ellipse cx="' + wn(x + 2 * k) + '" cy="' + wn(y + 1.5 * k) + '" rx="' + wn(11 * k) + '" ry="' + wn(2.2 * k) + '" fill="#07141a" opacity="0.4"/>' +
    '<g transform="translate(' + x + ',' + y + ') rotate(' + rot + ') scale(' + k + ')">' +
    '<path d="M0,0 L0,-17" stroke="#0a1a1e" stroke-width="2.4" stroke-linecap="round"/>' +
    '<path d="M-0.7,-1 L-0.7,-16" stroke="#294349" stroke-width="0.7" opacity="0.8"/>' +
    '<circle cx="0" cy="-19.4" r="2.4" fill="none" stroke="#0a1a1e" stroke-width="1.3"/>' +
    '<path d="M-6,-14.6 L6,-14.6" stroke="#0a1a1e" stroke-width="1.8" stroke-linecap="round"/>' +
    '<path d="M-9,-5 Q-8,1.6 0,1.4 Q5,1.2 7,-1" fill="none" stroke="#0a1a1e" stroke-width="2.2" stroke-linecap="round"/>' +
    '<path d="M-9,-5 L-11.6,-2.6 L-7,-1.6 Z" fill="#0a1a1e"/></g>';
}
function wkxHull(c) {
  var o = '', k = c.k, n = 6, i, x;
  (c.tone || []).forEach(function (p) {          // strakes a tone off their neighbours
    var a = c.q[p[0]], b = c.q[p[0] + 1], d = 'M';
    for (i = 0; i <= n; i++) { x = p[1] + (p[2] - p[1]) * i / n; d += (i ? ' L' : '') + wn(x) + ',' + wn(wkxQy(a, x) + 0.5); }
    for (i = n; i >= 0; i--) { x = p[1] + (p[2] - p[1]) * i / n; d += ' L' + wn(x) + ',' + wn(wkxQy(b, x) - 0.5); }
    o += '<path d="' + d + ' Z" fill="' + p[3] + '" opacity="' + p[4] + '"/>';
  });
  (c.seams || []).forEach(function (q, j) {
    o += '<path d="M' + q[0] + ',' + q[1] + ' Q' + q[2] + ',' + q[3] + ' ' + q[4] + ',' + q[5] + '" fill="none" stroke="#0a1a1e" stroke-width="' + c.sw + '" opacity="' + wn(0.4 - j * 0.06) + '"/>';
  });
  (c.butts || []).forEach(function (b) {
    o += '<path d="M' + b[1] + ',' + wn(wkxQy(c.q[b[0]], b[1])) + ' L' + wn(b[1] - 0.6) + ',' + wn(wkxQy(c.q[b[0] + 1], b[1])) + '" stroke="#0a1a1e" stroke-width="' + wn(c.sw * 0.8) + '" opacity="0.4"/>';
  });
  (c.frames || []).forEach(function (fx) {       // rivet heads where each frame crosses a seam
    for (i = 1; i < c.q.length; i++) o += '<circle cx="' + wn(fx + 2.6 * k) + '" cy="' + wn(wkxQy(c.q[i], fx) + 2 * k) + '" r="' + wn(0.9 * k) + '" fill="#294349" opacity="0.7"/>';
  });
  (c.nails || []).forEach(function (m) {         // a run of trenails under a seam
    for (x = m[1]; x <= m[2]; x += m[3]) o += '<circle cx="' + x + '" cy="' + wn(wkxQy(c.q[m[0]], x) + 2.2 * k) + '" r="' + wn(0.55 * k) + '" fill="#0a1a1e" opacity="0.5"/>';
  });
  (c.rust || []).forEach(function (m) { o += wkxRust(m[0], m[1], m[2], m[3]); });
  (c.ports || []).forEach(function (p) {
    o += wkxPort(p[1], wn((wkxQy(c.q[p[0]], p[1]) + wkxQy(c.q[p[0] + 1], p[1])) / 2), p[2], p[3], c.glow, 5.1);
  });
  (c.barn || []).forEach(function (m) { o += wkxBarn(m[0], m[1], m[2], m[3], m[4], k); });
  return o;
}
function wkxWreckOut(part, c) {
  var o = '', k = c.k;
  if (part === 'far') {
    // rock standing far behind her, darker than the water it stands in, and a
    // shoal or two going by in front of it
    c.spires.forEach(function (d, i) { o += '<path d="' + d + '" fill="#0d2028" opacity="' + (i % 2 ? 0.42 : 0.5) + '"/>'; });
    c.shoals.forEach(function (s) { o += wkxShoal(s[0], s[1], s[2], s[3], s[4], '#0d2028', s[5]); });
  } else if (part === 'hull') {
    o += wkxHull(c);
    // the broken bow: plank ends still on her, two of her ribs in the dark
    c.bow.ribs.forEach(function (d) { o += '<path d="' + d + '" fill="none" stroke="#173537" stroke-width="' + wn(1.5 * k) + '" stroke-linecap="round" opacity="0.7"/>'; });
    c.bow.planks.forEach(function (d, i) { o += '<path d="' + d + '" fill="' + (i % 2 ? '#122a2c' : '#1d3b3a') + '"/>'; });
    // the tipped deck: butt joints in its planking, a skylight, a pair of bitts
    var a = c.deck.a, b = c.deck.b, nx = c.deck.n[0], ny = c.deck.n[1];
    function dp(x, u) { return [x + nx * u, a[1] + (x - a[0]) * (b[1] - a[1]) / (b[0] - a[0]) + ny * u]; }
    c.deck.ticks.forEach(function (t) {
      var p = dp(t[1], t[0] / 4), q = dp(t[1], (t[0] + 1) / 4);
      o += '<path d="M' + wn(p[0]) + ',' + wn(p[1]) + ' L' + wn(q[0]) + ',' + wn(q[1]) + '" stroke="#0a1a1e" stroke-width="' + wn(0.6 * k) + '" opacity="0.4"/>';
    });
    var s0 = dp(c.deck.sky[0], 0.46), s1 = dp(c.deck.sky[1], 0.46), s2 = dp(c.deck.sky[1], 0.9), s3 = dp(c.deck.sky[0], 0.9);
    o += '<path d="M' + wn(s0[0]) + ',' + wn(s0[1]) + ' L' + wn(s1[0]) + ',' + wn(s1[1]) + ' L' + wn(s2[0]) + ',' + wn(s2[1]) + ' L' + wn(s3[0]) + ',' + wn(s3[1]) + ' Z" fill="#0e2224"/>' +
      '<path d="M' + wn(s0[0]) + ',' + wn(s0[1]) + ' L' + wn(s1[0]) + ',' + wn(s1[1]) + ' L' + wn(s2[0]) + ',' + wn(s2[1]) + ' L' + wn(s3[0]) + ',' + wn(s3[1]) + ' Z" fill="none" stroke="#2c5450" stroke-width="' + wn(0.7 * k) + '" opacity="0.5"/>' +
      '<path d="M' + wn((s0[0] + s1[0]) / 2) + ',' + wn((s0[1] + s1[1]) / 2) + ' L' + wn((s2[0] + s3[0]) / 2) + ',' + wn((s2[1] + s3[1]) / 2) + '" stroke="#2c5450" stroke-width="' + wn(0.6 * k) + '" opacity="0.45"/>';
    c.deck.bitts.forEach(function (bx) {
      var p = dp(bx, 0.6);
      o += '<rect x="' + wn(p[0] - 1.2 * k) + '" y="' + wn(p[1] - 5.4 * k) + '" width="' + wn(2.4 * k) + '" height="' + wn(5.4 * k) + '" rx="0.6" fill="#173537"/>' +
        '<rect x="' + wn(p[0] - 1.8 * k) + '" y="' + wn(p[1] - 6.2 * k) + '" width="' + wn(3.6 * k) + '" height="' + wn(1.4 * k) + '" rx="0.6" fill="#28524f" opacity="0.8"/>';
    });
    // the mast: iron bands, two shrouds still made fast with their ratlines,
    // and a rag of sail on the crosstree that lifts in the current
    var m = c.mast, mx = m.top[0] - m.base[0], my = m.top[1] - m.base[1];
    [0.26, 0.6].forEach(function (t) {
      o += '<path d="M' + wn(m.base[0] + mx * (t - 0.012)) + ',' + wn(m.base[1] + my * (t - 0.012)) + ' L' + wn(m.base[0] + mx * (t + 0.012)) + ',' + wn(m.base[1] + my * (t + 0.012)) + '" stroke="#0a1a1e" stroke-width="' + wn(m.w + 1.2) + '" opacity="0.65"/>';
    });
    var f = m.from, t1 = m.to[0], t2 = m.to[1];
    o += '<path d="M' + f[0] + ',' + f[1] + ' L' + t1[0] + ',' + t1[1] + ' M' + f[0] + ',' + f[1] + ' L' + t2[0] + ',' + t2[1] + '" fill="none" stroke="#2a3a2c" stroke-width="' + wn(0.8 * k) + '" opacity="0.55"/>';
    [0.4, 0.58, 0.76, 0.92].forEach(function (u) {
      o += '<path d="M' + wn(f[0] + (t1[0] - f[0]) * u) + ',' + wn(f[1] + (t1[1] - f[1]) * u) + ' L' + wn(f[0] + (t2[0] - f[0]) * u) + ',' + wn(f[1] + (t2[1] - f[1]) * u) + '" stroke="#2a3a2c" stroke-width="' + wn(0.6 * k) + '" opacity="0.5"/>';
    });
    o += '<path d="' + m.rag[0] + '" fill="#12333a" opacity="0.42">' + wkxAn('d', m.rag[0] + ';' + m.rag[1] + ';' + m.rag[0], 7.6, 0.8) + '</path>';
    c.tufts.forEach(function (t) { o += wkxTuft(t[0], t[1], t[2], t[3], t[4], '#12333a', 0.85); });
  } else if (part === 'bed') {
    c.ripples.forEach(function (m) { o += wkxRipple(m[0], m[1], m[2], m[3], m[4], '#3d666c', 0.34, 0.8 * k); });
    o += wkxChain(c.chain, 0.85 * k, '#294349', 0.8) + wkxAnchor(c.anchor[0], c.anchor[1], k, c.anchor[2]);
    o += wkxSpar(c.spar[0], c.spar[1], c.spar[2], c.spar[3], k);
    c.rocks.forEach(function (m) { o += wkxRock(m[0], m[1], m[2], m[3], '#16333a', '#3d666c'); });
    o += wkxCrate(c.crates[0][0], c.crates[0][1], wn(22 * k), wn(14 * k), -4, true) + wkxCrate(c.crates[1][0], c.crates[1][1], wn(14 * k), wn(9 * k), 7, false);
    c.bottles.forEach(function (m) { o += wkxBottle(m[0], m[1], wn(m[2] * k), m[3]); });
    o += wkxPebbles(c.pebbles, '#16333a');
    c.weed.forEach(function (m) { o += wkxWeed(m[0], m[1], m[2], m[3], m[4], m[5], '#12333a', wn(3 * k), 0.7); });
  } else if (part === 'front') {
    o += wkxSnow(3, 14, 0, 40, 500, 200, 8.6, 0, '#cfeee0', 0.24) + wkxSnow(8, 12, 0, 90, 500, 250, 7.3, 2, '#cfeee0', 0.2);
    c.bubbles.forEach(function (m) { o += wkxBubble(m[0], m[1], m[2], m[3], m[4], -8, m[5]); });
    // near rock at each foot of the frame, weed rooted on it, crossing in front
    c.near.forEach(function (m, i) {
      o += wkxRock(m[0], m[1], m[2], m[3], '#14282e', '#294349') + wkxBarn(m[0] + m[2] * 0.14, m[1] - m[3] * 0.3, 4, 31 + i, m[2] * 0.3, 1.2 * k);
    });
    c.kelp.forEach(function (m) { o += wkxWeed(m[0], m[1], m[2], m[3], m[4], m[5], m[6], m[7], 0.92); });
    c.grass.forEach(function (t) { o += wkxTuft(t[0], t[1], t[2], t[3], t[4], '#183238', 0.95); });
  }
  return o;
}
var WKX_OUT = {
  // wreck_1: the first sight of her, whole
  w1: {
    k: 1, sw: 0.8, glow: 'wreckLampG1',
    q: [[106, 170, 232, 159, 358, 148], [62, 200, 180, 176, 418, 164], [60, 210, 190, 190, 424, 180], [70, 220, 200, 206, 426, 198]],
    tone: [[1, 176, 252, '#07141a', 0.16], [2, 262, 356, '#07141a', 0.14], [0, 280, 350, '#0a1a1e', 0.14]],
    butts: [[0, 140], [0, 226], [0, 296], [1, 108], [1, 182], [1, 262], [1, 356], [2, 150], [2, 236], [2, 312], [2, 392]],
    frames: [120, 168, 330], nails: [[1, 190, 320, 13]],
    rust: [[190, 165, 12, 3], [276, 158, 14, 3.4], [344, 153, 11, 3]],
    ports: [[1, 150, 3.3, false], [1, 234, 3.5, true], [1, 300, 3.3, false]],
    barn: [[206, 224, 4, 3, 16], [268, 228, 4, 5, 18], [352, 216, 4, 7, 16], [132, 210, 3, 9, 10], [398, 198, 3, 11, 10]],
    spires: ['M0,198 L0,152 L12,140 L22,148 L30,130 L44,142 L52,170 L70,178 L86,198 Z', 'M408,192 L424,162 L436,152 L446,160 L458,138 L472,148 L486,136 L500,146 L500,194 Z', 'M176,194 L186,176 L196,182 L204,170 L214,180 L224,194 Z'],
    shoals: [[[[330, 96, 1], [339, 92, 0.8], [346, 99, 0.9], [355, 94, 0.75], [362, 101, 0.85], [371, 91, 0.7], [377, 98, 0.8]], -74, 7, 8.9, -3.2, 0.5],
      [[[116, 124, 0.7], [123, 120, 0.6], [130, 126, 0.65], [137, 121, 0.55], [143, 127, 0.6]], 52, -5, 7.7, -1.4, 0.42]],
    bow: { ribs: ['M70,196 Q72,206 80,214', 'M62,200 Q64,208 70,215'], planks: ['M100,186 L90,184 L98,190 Z', 'M86,198 L76,199 L84,203 Z', 'M84,210 L73,213 L86,215 Z'] },
    deck: { a: [108, 170], b: [358, 148], n: [18, -16], ticks: [[0, 176], [0, 296], [1, 215], [1, 330], [2, 150], [2, 240], [3, 196], [3, 320]], sky: [196, 218], bitts: [160, 168] },
    mast: { base: [250, 152], top: [196, 84], w: 5, from: [246, 98], to: [[262, 154], [272, 153]], rag: ['M218,105 Q224,119 230,112 Q236,125 242,100 Z', 'M218,105 Q226,116 231,115 Q239,121 242,100 Z'] },
    tufts: [[392, 161, 0.9, 6.2, 0.4], [300, 152.5, 0.7, 7.1, 1.6], [140, 231, 1, 5.6, 2.2]],
    ripples: [[14, 238, 58, 228, 2], [36, 242, 96, 234, 2], [84, 240, 140, 239, 1.5], [30, 222, 74, 212, 2], [404, 212, 458, 210, 2], [430, 222, 486, 226, 2], [452, 236, 496, 240, 1.5], [120, 255, 210, 253, 1.5], [250, 256, 340, 257, 1.5], [372, 255, 448, 251, 1.5]],
    chain: [[102, 184], [90, 202], [66, 214], [44, 224]], anchor: [34, 230, -24],
    spar: [352, 239, 78, -13], rocks: [[110, 257, 30, 13], [410, 256, 24, 10]],
    crates: [[206, 249], [232, 252]], bottles: [[254, 254, 0.8, 80], [182, 251, 0.7, 0], [286, 256, 0.7, -78]],
    pebbles: [[150, 256, 1], [160, 258, 0.8], [300, 258, 0.9], [320, 254, 0.7], [346, 258, 1], [60, 252, 0.8], [474, 250, 0.9], [22, 256, 0.9]],
    weed: [[446, 222, 30, 4, 8.4, 0.6], [128, 238, 22, -3, 6.9, 1.8]],
    bubbles: [[282, 142, 1.2, 7.4, 0.5, 0.4], [277, 140, 0.9, 8.6, 3.6, 0.34]],
    near: [[32, 264, 86, 32], [476, 264, 62, 20]],
    kelp: [[20, 240, 60, 7, 7.8, 0, '#183238', 4], [50, 238, 44, -5, 6.6, 1.4, '#14282e', 3.4], [470, 248, 36, 5, 8.2, 2.3, '#183238', 3.2]],
    grass: [[76, 256, 1.5, 5.9, 0.7], [452, 257, 1.3, 6.4, 1.9]]
  },
  // wreck_return_0: the same wreck, closer
  r0: {
    k: 1.2, sw: 1, glow: 'wrRetLampG0',
    q: [[94, 148, 242, 131, 390, 114], [32, 192, 180, 158, 468, 140], [28, 206, 190, 176, 476, 160], [44, 219, 200, 195, 478, 182], [70, 229, 220, 212, 476, 205]],
    seams: [[44, 219, 200, 195, 478, 182], [70, 229, 220, 212, 476, 205]],
    tone: [[1, 190, 280, '#07141a', 0.16], [2, 290, 400, '#07141a', 0.14], [0, 300, 384, '#0a1a1e', 0.14], [3, 200, 300, '#07141a', 0.12]],
    butts: [[0, 168], [0, 240], [0, 312], [1, 130], [1, 216], [1, 300], [1, 400], [2, 164], [2, 262], [2, 344], [2, 430], [3, 230], [3, 320]],
    frames: [112, 180, 366], nails: [[1, 196, 350, 14]],
    rust: [[200, 138, 16, 4], [300, 126, 18, 4.4], [372, 118, 14, 4]],
    ports: [[1, 160, 4.2, false], [1, 250, 4.4, true], [1, 334, 4.2, false]],
    barn: [[214, 226, 4, 3, 20], [284, 230, 4, 5, 22], [330, 222, 3, 7, 16], [140, 196, 3, 9, 12], [440, 176, 4, 11, 14]],
    spires: ['M0,204 L0,128 L10,112 L22,122 L32,100 L46,116 L54,146 L72,158 L86,204 Z', 'M420,180 L432,128 L444,116 L454,126 L466,98 L480,110 L492,96 L500,104 L500,200 L420,200 Z'],
    shoals: [[[[340, 66, 1.1], [350, 61, 0.9], [358, 69, 1], [368, 63, 0.85], [376, 71, 0.95], [386, 60, 0.8], [393, 68, 0.9]], -84, 8, 8.9, -3.2, 0.5],
      [[[124, 92, 0.8], [132, 88, 0.7], [140, 95, 0.75], [148, 89, 0.65], [155, 96, 0.7]], 58, -6, 7.7, -1.4, 0.42]],
    bow: { ribs: ['M42,186 Q45,198 56,208', 'M32,192 Q35,202 42,210'], planks: ['M84,168 L72,166 L82,174 Z', 'M64,186 L52,188 L62,193 Z', 'M60,204 L47,208 L62,210 Z'] },
    deck: { a: [94, 148], b: [390, 114], n: [22, -18], ticks: [[0, 170], [0, 300], [1, 220], [1, 340], [2, 150], [2, 270], [3, 206], [3, 330]], sky: [208, 234], bitts: [166, 176] },
    mast: { base: [270, 118], top: [206, 44], w: 6, from: [262, 58], to: [[286, 123], [298, 121.6]], rag: ['M230,67 Q238,84 246,76 Q252,91 258,60 Z', 'M230,67 Q240,80 247,80 Q255,86 258,60 Z'] },
    tufts: [[440, 122, 1.1, 6.2, 0.4], [330, 119, 0.8, 7.1, 1.6], [152, 220, 1.2, 5.6, 2.2]],
    ripples: [[10, 232, 60, 220, 2], [36, 238, 104, 226, 2], [96, 228, 160, 222, 1.5], [14, 204, 60, 190, 2], [440, 198, 492, 200, 2], [452, 214, 498, 222, 2], [400, 240, 470, 232, 1.5], [110, 252, 210, 249, 1.5], [240, 253, 340, 254, 1.5], [352, 252, 440, 247, 1.5]],
    chain: [[90, 164], [74, 186], [52, 198], [30, 210]], anchor: [20, 217, -24],
    spar: [372, 233, 86, -17], rocks: [[104, 257, 34, 14], [424, 255, 26, 11]],
    crates: [[204, 248], [236, 251]], bottles: [[262, 253, 0.8, 80], [178, 250, 0.7, 0], [300, 255, 0.7, -78]],
    pebbles: [[150, 255, 1], [162, 257, 0.8], [318, 257, 0.9], [338, 253, 0.7], [360, 256, 1], [64, 250, 0.8], [478, 246, 0.9], [18, 254, 0.9]],
    weed: [[462, 212, 34, 4, 8.4, 0.6], [140, 226, 24, -3, 6.9, 1.8]],
    bubbles: [[304, 108, 1.3, 7.4, 0.5, 0.4], [298, 112, 1, 8.6, 3.6, 0.34]],
    near: [[38, 266, 98, 38], [472, 266, 72, 24]],
    kelp: [[58, 238, 50, -5, 6.6, 1.4, '#14282e', 3.6], [44, 240, 34, 6, 7.8, 0, '#183238', 3.4], [466, 246, 40, 5, 8.2, 2.3, '#183238', 3.4]],
    grass: [[88, 255, 1.6, 5.9, 0.7], [444, 256, 1.4, 6.4, 1.9]]
  },
  // wreck_return_5: her side from the rope, going up. Her three portholes are
  // the scene's own, so this config adds none.
  r5: {
    k: 1.5, sw: 1,
    q: [[168, 150, 334, 137, 500, 124], [164, 158, 334, 144, 500, 131], [150, 190, 300, 176, 500, 170], [146, 216, 300, 206, 500, 204], [150, 238, 300, 230, 500, 233]],
    seams: [[164, 158, 334, 144, 500, 131], [150, 238, 300, 230, 500, 233]],
    tone: [[2, 230, 330, '#07141a', 0.16], [3, 340, 470, '#07141a', 0.14], [1, 440, 500, '#0a1a1e', 0.14], [3, 160, 250, '#0a1a1e', 0.12], [2, 380, 452, '#1a4a55', 0.06]],
    butts: [[1, 226], [1, 296], [1, 380], [1, 462], [2, 176], [2, 250], [2, 330], [2, 396], [2, 470], [3, 220], [3, 300], [3, 366], [3, 452]],
    frames: [200, 424], nails: [[2, 212, 492, 14], [3, 210, 490, 16], [1, 222, 490, 22]],
    rust: [[256, 172, 18, 4], [336, 166, 20, 4.4], [416, 158, 18, 4], [200, 150, 14, 3], [424, 134, 14, 3]],
    barn: [[178, 228, 4, 3, 18], [240, 242, 4, 5, 22], [312, 238, 4, 7, 22], [394, 242, 4, 9, 20], [464, 232, 3, 11, 16], [156, 202, 3, 13, 10]],
    spires: ['M0,236 L0,166 L12,150 L24,160 L34,142 L48,158 L56,192 L74,206 L88,240 Z', 'M424,122 L436,86 L448,74 L458,84 L470,58 L484,70 L494,56 L500,62 L500,116 Z'],
    shoals: [[[[388, 58, 1.1], [398, 53, 0.9], [406, 61, 1], [416, 55, 0.85], [424, 63, 0.95], [434, 52, 0.8], [441, 60, 0.9]], -82, 8, 8.9, -3.2, 0.5],
      [[[232, 96, 0.8], [240, 92, 0.7], [248, 99, 0.75], [256, 93, 0.65], [263, 100, 0.7]], 56, -6, 7.7, -1.4, 0.42]],
    ticks: [[0, 230], [0, 300], [0, 372], [0, 444], [1, 262], [1, 334], [1, 408], [1, 476]],
    posts: [190, 250, 310, 370, 430, 490], scuppers: [232, 300, 382, 458], bitts: [238, 247], hatch: [274, 302],
    chain: [[170, 181], [165, 206], [160, 232], [150, 243]],
    tufts: [[330, 135, 1, 6.2, 0.4], [468, 121, 1.1, 7.1, 1.6], [126, 229, 1.1, 5.6, 2.2]],
    ripples: [[66, 238, 108, 229, 1.5], [84, 241, 130, 231, 1.5], [10, 247, 50, 241, 1.5], [180, 256, 250, 257, 1], [330, 257, 420, 256, 1]],
    rocks: [[126, 252, 20, 9], [264, 262, 30, 10], [372, 263, 22, 8]],
    pebbles: [[146, 254, 1], [158, 257, 0.8], [206, 258, 0.9], [226, 256, 0.7], [300, 258, 1], [404, 258, 0.8], [424, 256, 0.9], [112, 256, 0.8]],
    near: [[470, 266, 72, 24]],
    kelp: [[462, 246, 38, 5, 8.2, 2.3, '#183238', 3.4], [482, 248, 28, -4, 6.6, 1.2, '#14282e', 3]],
    grass: [[434, 258, 1.4, 6.4, 1.9], [288, 256, 1.2, 5.9, 0.7]]
  }
};
// The rope view (wreck_return_5): 'far', 'hull', 'bed', 'front', back to front.
function wkxRopeView(part) {
  var c = WKX_OUT.r5, o = '', k = c.k;
  function T(x) { return 140 - (x - 184) * 28 / 316; }       // the rail line
  function B(x) { return 150 - (x - 168) * 26 / 332; }       // the deck edge
  if (part === 'far') {
    c.spires.forEach(function (d, i) { o += '<path d="' + d + '" fill="#0d2028" opacity="' + (i % 2 ? 0.42 : 0.5) + '"/>'; });
    c.shoals.forEach(function (s) { o += wkxShoal(s[0], s[1], s[2], s[3], s[4], '#0d2028', s[5]); });
  } else if (part === 'hull') {
    o += wkxHull(c);
    // the strip of deck you can see: one plank seam, butt joints, a hatch, bitts
    o += '<path d="M176,' + wn((T(176) + B(176)) / 2) + ' L500,' + wn((T(500) + B(500)) / 2) + '" stroke="#0a1a1e" stroke-width="0.7" opacity="0.4"/>';
    c.ticks.forEach(function (t) {
      var m = (T(t[1]) + B(t[1])) / 2;
      o += '<path d="M' + t[1] + ',' + wn(t[0] ? m : T(t[1])) + ' L' + (t[1] - 1) + ',' + wn(t[0] ? B(t[1]) : m) + '" stroke="#0a1a1e" stroke-width="0.7" opacity="0.4"/>';
    });
    var h0 = c.hatch[0], h1 = c.hatch[1];
    var hd = 'M' + h0 + ',' + wn(T(h0) + 2.4) + ' L' + h1 + ',' + wn(T(h1) + 2.4) + ' L' + (h1 - 2) + ',' + wn(B(h1) - 2.4) + ' L' + (h0 - 2) + ',' + wn(B(h0) - 2.4) + ' Z';
    o += '<path d="' + hd + '" fill="#0e2224"/><path d="' + hd + '" fill="none" stroke="#2c5450" stroke-width="0.8" opacity="0.5"/>' +
      '<path d="M' + ((h0 + h1) / 2) + ',' + wn(T((h0 + h1) / 2) + 2.4) + ' L' + ((h0 + h1) / 2 - 2) + ',' + wn(B((h0 + h1) / 2) - 2.4) + '" stroke="#2c5450" stroke-width="0.7" opacity="0.45"/>';
    c.bitts.forEach(function (bx) {
      var y = (T(bx) + B(bx)) / 2 + 1;
      o += '<rect x="' + wn(bx - 1.5) + '" y="' + wn(y - 7) + '" width="3" height="7" rx="0.7" fill="#173537"/>' +
        '<rect x="' + wn(bx - 2.3) + '" y="' + wn(y - 8) + '" width="4.6" height="1.8" rx="0.7" fill="#28524f" opacity="0.8"/>';
    });
    // scuppers under the deck edge, each with its own stain
    c.scuppers.forEach(function (sx) {
      o += '<path d="M' + sx + ',' + wn(B(sx) + 2.6) + ' L' + (sx + 7) + ',' + wn(B(sx + 7) + 2.6) + ' L' + (sx + 7) + ',' + wn(B(sx + 7) + 4.6) + ' L' + sx + ',' + wn(B(sx) + 4.6) + ' Z" fill="#07141a" opacity="0.6"/>';
    });
    // the rail: stanchions and the top wire the lamps hang from
    c.posts.forEach(function (px) {
      o += '<path d="M' + px + ',' + wn(T(px)) + ' L' + px + ',' + wn(T(px) - 7.4) + '" stroke="#2c5450" stroke-width="1.3" stroke-linecap="round" opacity="0.6"/>';
    });
    o += '<path d="M186,' + wn(T(186) - 7) + ' L500,' + wn(T(500) - 7) + '" stroke="#2c5450" stroke-width="0.9" opacity="0.45"/>';
    // the hawse pipe at her bow, and the cable still hanging out of it
    o += '<ellipse cx="170" cy="177" rx="3.4" ry="4.4" fill="#07141a" opacity="0.85"/><ellipse cx="170" cy="177" rx="3.4" ry="4.4" fill="none" stroke="#294349" stroke-width="1.1" opacity="0.8"/>' +
      wkxRust(169.4, 181, 22, 4) + wkxChain(c.chain, 1.1, '#294349', 0.75);
    // the toppled mast: two iron bands, the crosstree, two shrouds with ratlines
    o += '<path d="M199.6,129.8 L198.4,127.9 M189.2,113.1 L188,111.2" stroke="#0a1a1e" stroke-width="4.2" opacity="0.65"/>' +
      '<path d="M177.6,109.6 L191.2,101.2" stroke="#173537" stroke-width="2" stroke-linecap="round" opacity="0.8"/>' +
      '<path d="M185,105 Q188,114 190.4,110.4 Q193.6,116.4 191.2,101.2 Z" fill="#12333a" opacity="0.42">' +
      wkxAn('d', 'M185,105 Q188,114 190.4,110.4 Q193.6,116.4 191.2,101.2 Z;M185,105 Q189.4,112 191,112.4 Q195.6,113 191.2,101.2 Z;M185,105 Q188,114 190.4,110.4 Q193.6,116.4 191.2,101.2 Z', 7.6, 0.8) + '</path>' +
      '<path d="M183,103 L222,' + wn(T(222) + 3) + ' M183,103 L234,' + wn(T(234) + 3) + '" fill="none" stroke="#2a3a2c" stroke-width="0.9" opacity="0.5"/>';
    [0.42, 0.6, 0.78, 0.93].forEach(function (u) {
      o += '<path d="M' + wn(183 + 39 * u) + ',' + wn(103 + (T(222) + 3 - 103) * u) + ' L' + wn(183 + 51 * u) + ',' + wn(103 + (T(234) + 3 - 103) * u) + '" stroke="#2a3a2c" stroke-width="0.7" opacity="0.45"/>';
    });
    c.tufts.forEach(function (t) { o += wkxTuft(t[0], t[1], t[2], t[3], t[4], '#12333a', 0.85); });
  } else if (part === 'bed') {
    c.ripples.forEach(function (m) { o += wkxRipple(m[0], m[1], m[2], m[3], m[4], '#3d666c', 0.34, 1); });
    c.rocks.forEach(function (m) { o += wkxRock(m[0], m[1], m[2], m[3], '#16333a', '#3d666c'); });
    o += wkxCrate(332, 259, 18, 11, 5, false) + wkxBottle(212, 258, 1, 80) + wkxPebbles(c.pebbles, '#16333a');
  } else if (part === 'front') {
    o += wkxSnow(5, 14, 120, 30, 500, 200, 8.6, 0, '#cfeee0', 0.24) + wkxSnow(12, 12, 0, 20, 500, 240, 7.3, 2, '#cfeee0', 0.2);
    c.near.forEach(function (m, i) {
      o += wkxRock(m[0], m[1], m[2], m[3], '#14282e', '#294349') + wkxBarn(m[0] + m[2] * 0.14, m[1] - m[3] * 0.3, 4, 41 + i, m[2] * 0.3, 1.4);
    });
    c.kelp.forEach(function (m) { o += wkxWeed(m[0], m[1], m[2], m[3], m[4], m[5], m[6], m[7], 0.92); });
    c.grass.forEach(function (t) { o += wkxTuft(t[0], t[1], t[2], t[3], t[4], '#183238', 0.95); });
  }
  return o;
}

// THE DECK (wreck_2, wreck_8, wreck_return_1). The same planking, rail
// stanchions, mooring bitts and far rock on all three, each scene giving its
// own deck edge and rail line. wreck_8 gets material only: no drift of pale
// silt, nothing that could read as a pool of light.
// A pair of mooring bitts on a base plate, a line still made fast round them.
function wkxBitts(x, y, k, dir) {
  function post(px) {
    return '<rect x="' + wn(px) + '" y="' + wn(y - 17 * k) + '" width="' + wn(6 * k) + '" height="' + wn(14.6 * k) + '" rx="1" fill="#173537"/>' +
      '<rect x="' + wn(px) + '" y="' + wn(y - 17 * k) + '" width="' + wn(1.6 * k) + '" height="' + wn(14.6 * k) + '" rx="0.6" fill="#28524f" opacity="0.6"/>' +
      '<rect x="' + wn(px - 1.1 * k) + '" y="' + wn(y - 19.2 * k) + '" width="' + wn(8.2 * k) + '" height="' + wn(2.8 * k) + '" rx="1" fill="#2c5450"/>';
  }
  return '<ellipse cx="' + wn(x + 2 * k) + '" cy="' + wn(y + 1) + '" rx="' + wn(18 * k) + '" ry="' + wn(3 * k) + '" fill="#07141a" opacity="0.4"/>' +
    '<path d="M' + wn(x - 14 * k) + ',' + y + ' L' + wn(x + 14 * k) + ',' + y + ' L' + wn(x + 12 * k) + ',' + wn(y - 3 * k) + ' L' + wn(x - 12 * k) + ',' + wn(y - 3 * k) + ' Z" fill="#12292c"/>' +
    '<path d="M' + wn(x - 12 * k) + ',' + wn(y - 3 * k) + ' L' + wn(x + 12 * k) + ',' + wn(y - 3 * k) + '" stroke="#28524f" stroke-width="0.8" opacity="0.6"/>' +
    post(x - 9.5 * k) + post(x + 3.5 * k) +
    '<path d="M' + wn(x - 12 * k) + ',' + wn(y - 12.4 * k) + ' L' + wn(x + 12 * k) + ',' + wn(y - 12.4 * k) + '" stroke="#0a1a1e" stroke-width="' + wn(1.3 * k) + '" stroke-linecap="round" opacity="0.8"/>' +
    '<path d="M' + wn(x - 10.4 * k) + ',' + wn(y - 8 * k) + ' Q' + x + ',' + wn(y - 5 * k) + ' ' + wn(x + 10.4 * k) + ',' + wn(y - 9 * k) + '" fill="none" stroke="#2a3a2c" stroke-width="' + wn(2 * k) + '" stroke-linecap="round"/>' +
    '<path d="M' + wn(x - 10.4 * k) + ',' + wn(y - 5.6 * k) + ' Q' + x + ',' + wn(y - 9 * k) + ' ' + wn(x + 10.4 * k) + ',' + wn(y - 6 * k) + '" fill="none" stroke="#3b4a34" stroke-width="' + wn(1.7 * k) + '" stroke-linecap="round" opacity="0.9"/>' +
    '<path d="M' + wn(x + dir * 10.4 * k) + ',' + wn(y - 6 * k) + ' Q' + wn(x + dir * 19 * k) + ',' + wn(y - 5 * k) + ' ' + wn(x + dir * 21 * k) + ',' + wn(y - 0.4 * k) + ' Q' + wn(x + dir * 23 * k) + ',' + wn(y + 2.4 * k) + ' ' + wn(x + dir * 31 * k) + ',' + wn(y + 1.4 * k) + '" fill="none" stroke="#2a3a2c" stroke-width="' + wn(1.7 * k) + '" stroke-linecap="round"/>';
}
// A ring bolt lying flat on the planking.
function wkxRing(x, y, k) {
  return '<ellipse cx="' + wn(x + 0.6) + '" cy="' + wn(y + 0.8) + '" rx="' + wn(4.4 * k) + '" ry="' + wn(1.7 * k) + '" fill="#07141a" opacity="0.4"/>' +
    '<ellipse cx="' + x + '" cy="' + y + '" rx="' + wn(3.6 * k) + '" ry="' + wn(1.3 * k) + '" fill="none" stroke="#294349" stroke-width="' + wn(0.9 * k) + '" opacity="0.85"/>' +
    '<circle cx="' + wn(x - 3.6 * k) + '" cy="' + y + '" r="' + wn(1.1 * k) + '" fill="#0a1a1e" opacity="0.8"/>';
}
var WKX_DECK = {
  w2: {
    seed: 21, e: [196, 168], r: [190, 162], per: 3,
    seams: [[223, 196.4], [242, 216.3], [253, 228], [265, 240.5], [277, 253]],
    rows: [[206, 178], [214, 186], [223, 196.4], [232, 206], [242, 216.3], [253, 228], [265, 240.5], [277, 253]],
    spires: ['M318,180 L332,146 L344,134 L356,146 L368,124 L384,138 L394,160 L404,168 L404,180 Z'],
    shoals: [[[[36, 66, 0.9], [45, 62, 0.75], [53, 69, 0.8], [62, 63, 0.7], [69, 70, 0.75], [78, 61, 0.65]], 62, -5, 8.4, -2.6, 0.45],
      [[[430, 72, 0.75], [438, 68, 0.65], [446, 75, 0.7], [454, 69, 0.6], [461, 76, 0.65]], -58, 6, 7.2, -0.8, 0.4]],
    house: '<path d="M66,116 L118,112 M476,104 L500,102" stroke="#1a4a55" stroke-width="1" opacity="0.35"/>' +
      '<path d="M0,150 L60,146 M124,148 L200,144 M410,140 L470,134" stroke="#1a4a55" stroke-width="0.9" opacity="0.3"/>' +
      '<path d="M0,162 L200,156 M0,174 L200,167 M66,133 L122,130" stroke="#07141a" stroke-width="0.8" opacity="0.4"/>' +
      '<path d="M408,154 L500,147 M407,168 L500,160 M474,124 L500,122" stroke="#07141a" stroke-width="0.8" opacity="0.4"/>' +
      '<rect x="80" y="119" width="15" height="10" rx="1" fill="#07141a" opacity="0.5"/><rect x="80" y="119" width="15" height="10" rx="1" fill="none" stroke="#1a4a55" stroke-width="0.6" opacity="0.4"/>' +
      '<path d="M87.5,119 L87.5,129" stroke="#1a4a55" stroke-width="0.6" opacity="0.35"/>' +
      '<rect x="483" y="109" width="12" height="9" rx="1" fill="#07141a" opacity="0.5"/><rect x="483" y="109" width="12" height="9" rx="1" fill="none" stroke="#1a4a55" stroke-width="0.6" opacity="0.4"/>' +
      '<circle cx="30" cy="163" r="3.2" fill="#07141a" stroke="#294349" stroke-width="0.9" opacity="0.6"/><circle cx="162" cy="157.4" r="3.2" fill="#07141a" stroke="#294349" stroke-width="0.9" opacity="0.6"/>' +
      '<circle cx="440" cy="148" r="3.2" fill="#07141a" stroke="#294349" stroke-width="0.9" opacity="0.6"/>' +
      '<path d="M102,113 L102,104 Q102,100 107.4,100 L107.4,104 Q105.4,104 105.4,106 L105.4,113 Z" fill="#0d2028" opacity="0.7"/>' +
      '<path d="M136,168 L136,150 Q142,146.6 148,149.6 L148,167.6" fill="none" stroke="#07141a" stroke-width="0.9" opacity="0.4"/>',
    posts: [14, 130, 190, 330, 388, 470],
    drifts: [[172, 222, 40, 4.6], [384, 230, 48, 5]],
    barn: [[20, 207, 3, 3, 12], [190, 204, 3, 5, 12], [330, 192, 3, 7, 12], [474, 181, 3, 9, 12], [300, 246, 3, 11, 14]],
    rings: [[168, 208], [346, 205]],
    crate: [392, 198, 24, 16, -3], bottles: [[411, 199, 0.9, 0]],
    tufts: [[140, 192, 1, 6.4, 0.5], [464, 174, 1, 7.3, 1.9]],
    bitts: [428, 254, 1.5, 1], frontBarn: [[414, 253, 3, 13, 10]]
  },
  w8: {
    seed: 22, e: [196, 160], r: [178, 142], per: 2,
    seams: [[229, 187], [252, 206], [266, 217.4], [280, 229], [294, 240.4], [308, 252]],
    rows: [[204, 168], [218, 180], [229, 187], [240, 198], [252, 206], [266, 217.4], [280, 229], [294, 240.4], [308, 252]],
    spires: ['M112,142.4 L126,118 L138,106 L150,118 L162,94 L178,108 L190,128 L208,134 L216,135.3 Z'],
    shoals: [[[[196, 66, 0.8], [204, 62, 0.7], [212, 69, 0.75], [220, 63, 0.65], [227, 70, 0.7]], 54, -5, 7.9, -1.8, 0.4],
      [[[452, 84, 0.7], [460, 80, 0.6], [467, 86, 0.65], [475, 81, 0.55]], -50, 5, 8.7, -3.4, 0.36]],
    house: '<path d="M376,112 L418,108" stroke="#1a4a55" stroke-width="1" opacity="0.35"/>' +
      '<path d="M330,142 L372,138 M422,136 L458,134 M0,150 L328,127.7" stroke="#1a4a55" stroke-width="0.9" opacity="0.3"/>' +
      '<path d="M329,150 L458,144 M0,164 L326,141.8 M376,124 L420,121" stroke="#07141a" stroke-width="0.8" opacity="0.4"/>' +
      '<rect x="390" y="113" width="13" height="8" rx="1" fill="#07141a" opacity="0.5"/><rect x="390" y="113" width="13" height="8" rx="1" fill="none" stroke="#1a4a55" stroke-width="0.6" opacity="0.4"/>' +
      '<circle cx="440" cy="142" r="2.6" fill="#07141a" stroke="#294349" stroke-width="0.8" opacity="0.6"/>' +
      '<path d="M399.3,92.9 L398.3,90.7 M390.9,74 L389.9,71.8" stroke="#0a1a1e" stroke-width="5.2" opacity="0.6"/>' +
      '<path d="M346,161 Q370,153 394,153 M432,153 Q456,149 482,153" fill="none" stroke="#3d666c" stroke-width="0.8" stroke-linecap="round" opacity="0.3"/>',
    posts: [2, 99, 205, 308, 404, 496],
    drifts: [],
    barn: [[130, 212, 3, 3, 12], [236, 194, 3, 5, 12], [424, 176, 3, 7, 12], [286, 238, 3, 9, 14], [470, 206, 3, 11, 12]],
    rings: [[188, 203], [446, 181]],
    bottles: [[288, 193.6, 0.8, 80]],
    tufts: [[120, 190, 0.9, 6.4, 0.5], [478, 164, 0.8, 7.3, 1.9]],
    bitts: [462, 254, 1.5, -1], frontBarn: [[476, 253, 3, 13, 10]], coil: [26, 251, 1.3]
  },
  r1: {
    seed: 23, e: [196, 178], r: [178, 158], per: 3,
    seams: [[231, 210], [254, 231], [267, 242.8], [280, 254.7]],
    rows: [[204, 186], [220, 200], [231, 210], [242, 220], [254, 231], [267, 242.8], [280, 254.7]],
    spires: ['M20,149.3 L34,118 L46,106 L58,118 L70,94 L86,108 L98,130 L116,142 L124,145.5 Z', 'M340,137.8 L354,106 L366,96 L378,106 L392,84 L406,98 L418,116 L436,126 L444,134 Z'],
    shoals: [[[[96, 56, 0.9], [105, 52, 0.75], [113, 59, 0.8], [122, 53, 0.7], [129, 60, 0.75], [138, 51, 0.65]], 60, -5, 8.4, -2.6, 0.45],
      [[[330, 60, 0.75], [338, 56, 0.65], [346, 63, 0.7], [354, 57, 0.6], [361, 64, 0.65]], -56, 6, 7.2, -0.8, 0.4]],
    house: '<path d="M0,150 L500,132" stroke="#1a4a55" stroke-width="0.9" opacity="0.3"/>' +
      '<path d="M0,164 L500,145" stroke="#07141a" stroke-width="0.8" opacity="0.4"/>' +
      '<path d="M132,186.2 L146,185.7 L146,189.7 L132,190.2 Z M372,177.6 L386,177.1 L386,181.1 L372,181.6 Z" fill="#07141a" opacity="0.5"/>',
    posts: [8, 120, 180, 330, 388, 492],
    drifts: [[120, 228, 46, 5], [396, 238, 50, 5]],
    barn: [[30, 208, 3, 3, 12], [170, 214, 3, 5, 12], [340, 204, 3, 7, 12], [470, 196, 3, 9, 12], [330, 248, 3, 11, 14]],
    rings: [[166, 212], [368, 224]],
    crate: [404, 206, 26, 17, 4], bottles: [[425, 207, 0.9, 0]],
    tufts: [[150, 193, 1, 6.4, 0.5], [474, 181, 1, 7.3, 1.9]],
    bitts: [64, 254, 1.5, 1], frontBarn: [[50, 253, 3, 13, 10]], coil: [446, 249, 1.3]
  }
};
function wkxDeck(part, c) {
  var o = '', r = wkxRng(c.seed), i, j, x, a, b, ya, yb;
  function at(l, x) { return l[0] + (l[1] - l[0]) * x / 500; }
  if (part === 'far') {
    c.spires.forEach(function (d, i) { o += '<path d="' + d + '" fill="#0d2028" opacity="' + (i % 2 ? 0.42 : 0.5) + '"/>'; });
    c.shoals.forEach(function (s) { o += wkxShoal(s[0], s[1], s[2], s[3], s[4], '#0d2028', s[5]); });
  } else if (part === 'house') {
    o += c.house;
  } else if (part === 'posts') {
    // marine snow goes in here too, behind the cast, so no speck crosses a face
    o += wkxSnow(c.seed, 14, 0, 30, 500, 190, 8.6, 0, '#cfeee0', 0.24) + wkxSnow(c.seed + 4, 12, 0, 80, 500, 250, 7.3, 2, '#cfeee0', 0.2);
    c.posts.forEach(function (px) {
      o += '<path d="M' + px + ',' + wn(at(c.e, px)) + ' L' + px + ',' + wn(at(c.r, px)) + '" stroke="#2c5450" stroke-width="1.5" stroke-linecap="round" opacity="0.6"/>';
    });
  } else if (part === 'deck') {
    c.seams.forEach(function (l, i) {
      o += '<path d="M0,' + l[0] + ' L500,' + l[1] + '" stroke="#0a1a1e" stroke-width="1" opacity="' + wn(0.38 - i * 0.02) + '"/>';
    });
    // butt joints between the seams, a nail head either side of each
    for (i = 0; i + 1 < c.rows.length; i++) {
      a = c.rows[i]; b = c.rows[i + 1];
      for (j = 0; j < c.per; j++) {
        x = Math.round(24 + (j + 0.15 + r() * 0.7) * 452 / c.per + (i % 2) * 30) % 500;
        ya = at(a, x); yb = at(b, x);
        if (ya > 258) continue;
        o += '<path d="M' + x + ',' + wn(ya) + ' L' + (x - 1) + ',' + wn(Math.min(yb, 262)) + '" stroke="#0a1a1e" stroke-width="0.8" opacity="0.4"/>' +
          '<circle cx="' + (x - 4) + '" cy="' + wn(ya + (yb - ya) * 0.5) + '" r="0.7" fill="#0a1a1e" opacity="0.5"/>' +
          '<circle cx="' + (x + 3) + '" cy="' + wn(ya + (yb - ya) * 0.5) + '" r="0.7" fill="#0a1a1e" opacity="0.5"/>';
      }
    }
    // silt drifted on the planking, combed by the current
    c.drifts.forEach(function (d) {
      o += '<ellipse cx="' + d[0] + '" cy="' + d[1] + '" rx="' + d[2] + '" ry="' + d[3] + '" fill="#3d666c" opacity="0.12"/>' +
        wkxRipple(d[0] - d[2] * 0.6, d[1] + 0.6, d[0] + d[2] * 0.4, d[1] - 1, 1.6, '#3d666c', 0.3, 0.8) +
        wkxRipple(d[0] - d[2] * 0.2, d[1] + 2.4, d[0] + d[2] * 0.7, d[1] + 1, 1.4, '#3d666c', 0.26, 0.8);
    });
    c.barn.forEach(function (m) { o += wkxBarn(m[0], m[1], m[2], m[3], m[4], 1.1); });
    c.rings.forEach(function (m) { o += wkxRing(m[0], m[1], 1); });
    if (c.crate) o += wkxCrate(c.crate[0], c.crate[1], c.crate[2], c.crate[3], c.crate[4], false);
    c.bottles.forEach(function (m) { o += wkxBottle(m[0], m[1], m[2], m[3]); });
    c.tufts.forEach(function (t) { o += wkxTuft(t[0], t[1], t[2], t[3], t[4], '#12333a', 0.85); });
  } else if (part === 'front') {
    o += wkxBitts(c.bitts[0], c.bitts[1], c.bitts[2], c.bitts[3]);
    c.frontBarn.forEach(function (m) { o += wkxBarn(m[0], m[1], m[2], m[3], m[4], 1.3); });
    if (c.coil) o += wkxCoil(c.coil[0], c.coil[1], c.coil[2], 0.95);
  }
  return o;
}

// THE WATER COLUMN (wreck_0 going down, wreck_11 coming up). Rock walls that
// go dark with distance, shoals, marine snow, and a near ledge at the foot of
// the frame. In wreck_0 the wreck stays an unreadable shape: nothing here
// touches her, and the bed around her is blurred through the scene's own
// filter.
function wkxCaustics(list, col, op) {
  var o = '<g fill="none" stroke="' + col + '" stroke-width="0.9" stroke-linecap="round" opacity="' + op + '">';
  list.forEach(function (m) { o += '<path d="M' + m[0] + ',' + m[1] + ' Q' + wn(m[0] + m[2] / 2) + ',' + wn(m[1] - 4.5) + ' ' + (m[0] + m[2]) + ',' + wn(m[1] + 0.6) + '"/>'; });
  return o;
}
function wkxDescent(part) {
  var o = '';
  if (part === 'far') {
    // the walls of the deep, two ranks a side, the far rank barely there
    o += '<path d="M0,240 L0,150 L14,138 L26,148 L38,126 L52,140 L62,168 L80,180 L96,206 L118,222 L130,240 Z" fill="#0d2028" opacity="0.45"/>' +
      '<path d="M500,240 L500,140 L488,128 L476,140 L462,118 L448,134 L438,162 L420,176 L404,204 L384,224 L372,240 Z" fill="#0d2028" opacity="0.45"/>' +
      '<path d="M132,240 L146,214 L156,206 L166,214 L176,198 L190,210 L198,228 L210,240 Z" fill="#0d2028" opacity="0.3"/>' +
      '<path d="M318,240 L330,222 L340,212 L350,220 L362,204 L374,218 L380,240 Z" fill="#0d2028" opacity="0.3"/>' +
      '<path d="M0,244 L0,186 L16,176 L30,188 L44,170 L58,186 L70,214 L88,226 L98,244 Z" fill="#0a1a1e" opacity="0.5"/>' +
      '<path d="M500,244 L500,180 L486,170 L472,184 L458,168 L444,186 L432,212 L414,226 L404,244 Z" fill="#0a1a1e" opacity="0.5"/>' +
      '<path d="M16,176 L30,188 L26,204 L10,196 Z M44,170 L58,186 L50,204 L40,190 Z" fill="#16333a" opacity="0.2"/>' +
      '<path d="M486,170 L472,184 L478,202 L492,194 Z M458,168 L444,186 L452,204 L462,188 Z" fill="#16333a" opacity="0.2"/>' +
      '<path d="M30,188 L34,214 L28,232 M58,186 L62,214" fill="none" stroke="#07141a" stroke-width="0.8" opacity="0.5"/>' +
      '<path d="M472,184 L468,212 L474,230 M444,186 L440,214" fill="none" stroke="#07141a" stroke-width="0.8" opacity="0.5"/>';
  } else if (part === 'life') {
    // light on the underside of the surface, shoals at three depths, snow
    o += wkxCaustics([[30, 27, 40], [196, 25, 36], [352, 24, 40], [70, 41, 36], [392, 40, 40]], '#8fd0c4', 0.2) + wkxMv('translate', '0,0;6,1.5;0,0', 6.9, 0) + '</g>' +
      wkxCaustics([[110, 33, 48], [276, 31, 48], [430, 32, 44], [236, 42, 40]], '#8fd0c4', 0.16) + wkxMv('translate', '0,0;-5,2;0,0', 8.3, 1.1) + '</g>';
    o += wkxShoal([[60, 66, 1.3], [72, 60, 1.1], [82, 70, 1.2], [94, 63, 1], [103, 73, 1.1], [115, 61, 0.95], [124, 69, 1.05], [88, 78, 0.9]], 72, -6, 8.8, -3, '#0a1a1e', 0.55) +
      wkxShoal([[380, 104, 0.8], [389, 100, 0.7], [397, 107, 0.75], [406, 101, 0.65], [413, 108, 0.7], [422, 99, 0.6]], -62, 5, 7.4, -1.2, '#0d2028', 0.45) +
      wkxShoal([[130, 170, 0.5], [136, 167, 0.45], [142, 172, 0.5], [148, 168, 0.4], [153, 173, 0.45]], 42, -3, 8.2, -5, '#0d2028', 0.4) +
      wkxShoal([[330, 46, 0.55], [337, 43, 0.5], [343, 48, 0.5], [350, 44, 0.45], [356, 49, 0.5]], -44, 4, 6.6, -2.2, '#133440', 0.4);
    o += wkxSnow(31, 20, 0, 20, 500, 150, 8.6, 0, '#cfeee0', 0.24) + wkxSnow(37, 20, 0, 90, 500, 230, 7.3, 2, '#cfeee0', 0.2) + wkxSnow(41, 16, 100, 10, 400, 250, 6.1, 4, '#cfeee0', 0.16);
    o += wkxBubble(246, 150, 1, 6.4, 0.9, -10, 0.35) + wkxBubble(256, 170, 0.8, 7.7, 3.6, -10, 0.3) + wkxBubble(272, 96, 1.1, 5.2, 2.1, -10, 0.36);
  } else if (part === 'bed') {
    // the bed she lies on, as far and as soft as she is
    o += '<g filter="url(#wreckDeepBlur0)" opacity="0.5">' +
      '<ellipse cx="150" cy="238" rx="56" ry="6" fill="#1c3c42"/><ellipse cx="388" cy="234" rx="66" ry="7" fill="#1c3c42"/>' +
      '<path d="M96,238 L108,224 L122,228 L130,240 Z" fill="#0a1a20"/><path d="M404,232 L414,218 L430,222 L440,234 Z" fill="#0a1a20"/>' +
      '<path d="M352,244 L360,236 L372,240 L376,246 Z" fill="#0a1a20"/><path d="M146,229 L172,223 L174,226 L148,232 Z" fill="#1c3c42"/>' +
      '<path d="M60,246 Q110,240 160,246 M300,246 Q360,240 430,245" fill="none" stroke="#1c3c42" stroke-width="1.4"/></g>';
  } else if (part === 'near') {
    // the ledge at the foot of the frame, near enough to have its full values
    o += wkxRipple(126, 254, 196, 251, 1.5, '#294349', 0.3, 0.9) + wkxRipple(230, 256, 300, 253, 1.5, '#294349', 0.28, 0.9) + wkxRipple(310, 252, 386, 254, 1.5, '#294349', 0.3, 0.9) + wkxRipple(170, 258, 240, 257, 1, '#294349', 0.24, 0.9);
    o += wkxRock(24, 264, 86, 26, '#14282e', '#294349') + wkxBarn(30, 254, 5, 51, 26, 1.3) +
      wkxRock(476, 264, 80, 24, '#14282e', '#294349') + wkxBarn(470, 255, 5, 53, 24, 1.3) +
      wkxRock(214, 262, 20, 8, '#14282e', '#294349') + wkxRock(304, 263, 26, 9, '#14282e', '#294349');
    o += wkxChain([[62, 248], [86, 253], [112, 251], [140, 256]], 1, '#294349', 0.7) + wkxSpar(150, 254, 56, -5, 0.9) +
      wkxCrate(352, 259, 18, 11, -6, true) + wkxBottle(380, 258, 0.9, 80) +
      wkxPebbles([[128, 258, 1], [142, 256, 0.8], [182, 258, 0.9], [246, 257, 0.8], [262, 259, 1], [286, 257, 0.7], [330, 258, 0.9], [398, 257, 0.8], [246, 252, 0.6], [196, 255, 0.7]], '#16333a');
    o += wkxWeed(14, 246, 52, 6, 7.8, 0, '#183238', 3.6, 0.92) + wkxWeed(4, 250, 34, -4, 6.6, 1.4, '#14282e', 3.2, 0.92) +
      wkxWeed(488, 246, 48, -5, 8.2, 2.3, '#183238', 3.4, 0.92) + wkxWeed(497, 250, 32, 4, 5.9, 0.7, '#14282e', 3, 0.92) +
      wkxTuft(118, 257, 1.3, 5.9, 0.7, '#183238', 0.95) + wkxTuft(398, 258, 1.2, 6.4, 1.9, '#183238', 0.95);
  }
  return o;
}
function wkxAscent(part) {
  var o = '';
  if (part === 'far') {
    o += wkxCaustics([[26, 48, 44], [130, 44, 40], [330, 46, 44], [432, 50, 40], [70, 60, 36], [384, 62, 40]], '#dff6ea', 0.2) + '</g>';
    // rock either side of her, dark against the bright water above it
    o += '<path d="M0,254 L0,200 L12,188 L24,198 L34,180 L48,194 L58,218 L76,230 L92,254 Z" fill="#0d2028" opacity="0.5"/>' +
      '<path d="M500,252 L500,192 L488,180 L476,192 L462,172 L448,188 L440,212 L424,224 L410,252 Z" fill="#0d2028" opacity="0.5"/>' +
      '<path d="M12,188 L24,198 L20,214 L6,206 Z M476,192 L462,172 L454,196 L466,208 Z" fill="#16333a" opacity="0.3"/>' +
      '<path d="M24,198 L28,222 M476,192 L472,220" fill="none" stroke="#07141a" stroke-width="0.8" opacity="0.5"/>';
    o += wkxShoal([[60, 118, 1], [70, 113, 0.85], [79, 121, 0.9], [89, 115, 0.8], [97, 123, 0.85], [107, 112, 0.75]], 64, -6, 8.4, -2.6, '#133440', 0.5) +
      wkxShoal([[384, 70, 0.7], [392, 66, 0.6], [400, 73, 0.65], [408, 67, 0.55], [415, 74, 0.6]], -56, 5, 7.1, -0.8, '#1a4a55', 0.45);
    o += wkxSnow(61, 16, 0, 60, 500, 180, 8.6, 0, '#dff6ea', 0.26) + wkxSnow(67, 14, 0, 120, 500, 245, 7.3, 2, '#cfeee0', 0.2);
  } else if (part === 'hull') {
    // her planking and her rail, as much as shows from this far up
    o += '<path d="M148,244 Q250,236 359,240" fill="none" stroke="#0a1a1e" stroke-width="0.7" opacity="0.45"/>' +
      '<path d="M178,241.6 L177.6,250 M214,239.4 L213.6,250.6 M262,237.6 L261.6,250.4 M300,238 L299.6,249.6" stroke="#0a1a1e" stroke-width="0.6" opacity="0.4"/>' +
      '<g fill="#07141a" stroke="#294349" stroke-width="0.6" opacity="0.7"><circle cx="196" cy="246" r="1.5"/><circle cx="244" cy="244.4" r="1.5"/><circle cx="286" cy="243.6" r="1.5"/></g>' +
      '<path d="M170,226.8 L170,222.6 M204,225.1 L204,220.9 M250,222.8 L250,218.6 M294,220.6 L294,216.4" stroke="#2c5450" stroke-width="0.8" opacity="0.6"/>' +
      '<path d="M229.4,208.9 L228.6,207.5" stroke="#0a1a1e" stroke-width="3.2" opacity="0.6"/>';
    o += wkxRipple(74, 250, 112, 242, 1.5, '#3d666c', 0.34, 0.8) + wkxRipple(104, 244, 142, 237, 1.2, '#3d666c', 0.3, 0.8) +
      wkxRipple(372, 242, 420, 234, 1.5, '#3d666c', 0.34, 0.8) + wkxRipple(404, 244, 460, 241, 1.5, '#3d666c', 0.3, 0.8);
    o += wkxChain([[140, 244], [128, 250], [112, 254]], 0.6, '#294349', 0.8) + wkxAnchor(104, 257, 0.55, -24) +
      wkxSpar(378, 256, 40, -8, 0.6) +
      wkxRock(36, 262, 44, 14, '#14282e', '#294349') + wkxBarn(40, 256, 3, 71, 14, 1) +
      wkxRock(452, 262, 40, 13, '#14282e', '#294349') + wkxBarn(448, 256, 3, 73, 14, 1) + wkxRock(204, 262, 14, 5, '#16333a', '#3d666c') +
      wkxPebbles([[70, 258, 0.8], [126, 258, 0.7], [164, 257, 0.6], [286, 257, 0.7], [344, 256, 0.6], [418, 257, 0.8], [436, 254, 0.6], [300, 259, 0.8]], '#16333a');
    o += wkxWeed(22, 250, 30, 4, 7.8, 0, '#183238', 2.6, 0.9) + wkxWeed(466, 250, 26, -4, 6.2, 1.4, '#183238', 2.4, 0.9);
  }
  return o;
}

// THE CLOSE SHOTS (wreck_6, wreck_return_3). The same cabin, soft behind him:
// its planking, ribs, rail, lamp string and bag of floats, at lower contrast
// than the wide shots so the hands and the book stay the subject.
// Things a man who draws all day keeps on his table: two closed volumes, ink,
// a pen, a glass float for a paperweight. (x,y) is on the table top.
function wkxDeskBits(x, y, flip, few) {
  if (few) {                         // the other end of the table: three volumes and the float
    return '<g transform="translate(' + x + ',' + y + ')' + (flip ? ' scale(-1,1)' : '') + '">' +
      '<ellipse cx="15" cy="0.6" rx="20" ry="2.2" fill="#07141a" opacity="0.35"/>' +
      '<rect x="0" y="-5.6" width="30" height="5.6" rx="0.8" fill="#33240f"/><path d="M2,-1.5 L28,-1.5" stroke="#c8b784" stroke-width="0.9" opacity="0.45"/>' +
      '<rect x="2" y="-11.6" width="26" height="6" rx="0.8" fill="#3d2a12"/><path d="M4,-7.2 L26,-7.2" stroke="#c8b784" stroke-width="1" opacity="0.5"/>' +
      '<rect x="5" y="-16.6" width="21" height="5" rx="0.8" fill="#2b1f0d" transform="rotate(-5,15,-14)"/>' +
      '<rect x="20" y="-11.6" width="1.6" height="6" fill="' + WBRASS_C + '" opacity="0.7"/><rect x="22" y="-5.6" width="1.6" height="5.6" fill="' + WBRASS_C + '" opacity="0.7"/>' +
      '<ellipse cx="46.6" cy="0.6" rx="7" ry="1.6" fill="#07141a" opacity="0.35"/>' + wkxFloat(46, -5.2, 5.6) + '</g>';
  }
  return '<g transform="translate(' + x + ',' + y + ')' + (flip ? ' scale(-1,1)' : '') + '">' +
    '<ellipse cx="14" cy="0.6" rx="19" ry="2.2" fill="#07141a" opacity="0.35"/>' +
    '<rect x="0" y="-6" width="28" height="6" rx="0.8" fill="#3d2a12"/><path d="M2,-1.6 L26,-1.6" stroke="#c8b784" stroke-width="1" opacity="0.5"/>' +
    '<rect x="3" y="-11.4" width="24" height="5.4" rx="0.8" fill="#4a3418"/><path d="M5,-7.4 L25,-7.4" stroke="#c8b784" stroke-width="0.9" opacity="0.45"/>' +
    '<rect x="7" y="-6" width="1.6" height="6" fill="' + WBRASS_C + '" opacity="0.7"/><rect x="9" y="-11.4" width="1.6" height="5.4" fill="' + WBRASS_C + '" opacity="0.7"/>' +
    '<ellipse cx="44.6" cy="0.5" rx="6" ry="1.4" fill="#07141a" opacity="0.35"/>' +
    '<rect x="40" y="-7" width="8" height="7" rx="1.2" fill="#0c2028"/><rect x="42.4" y="-10" width="3.2" height="3.4" fill="#0c2028"/>' +
    '<rect x="41.8" y="-10.8" width="4.4" height="1.4" rx="0.6" fill="' + WBRASS_C + '"/>' +
    '<path d="M41.8,-5.6 L41.8,-1.6" stroke="#7fc4b8" stroke-width="0.8" stroke-linecap="round" opacity="0.45"/>' +
    '<path d="M55,0.6 L77,-1.8" stroke="#07141a" stroke-width="1.2" stroke-linecap="round" opacity="0.35"/>' +
    '<path d="M54,-1 L74,-3.4" stroke="#2b1f0d" stroke-width="1.5" stroke-linecap="round"/><path d="M74,-3.4 L78.4,-3.9" stroke="' + WBRASS_B + '" stroke-width="1" stroke-linecap="round"/>' +
    '<ellipse cx="92.6" cy="0.6" rx="7" ry="1.6" fill="#07141a" opacity="0.35"/>' + wkxFloat(92, -5.2, 5.6) + '</g>';
}
// wreck_return_3: the room exactly as wreck_return_2 has it (deck at 262, rail
// at 194), drawn from the same helpers, with its porthole and the pinned sketch.
function wkxCabSoftR3() {
  var dy = 262, ry = 194, o = '<g opacity="0.78">';
  o += '<path d="M0,' + (dy - 88) + ' L500,' + (dy - 98) + '" stroke="#1a4a55" stroke-width="1.2" opacity="0.35"/>' + wkxCabWall(dy, ry);
  [24, 404].forEach(function (x) {
    var yb = wn(ry - 8 * x / 500);
    o += '<path d="M' + x + ',0 Q' + (x + 5) + ',' + wn(ry / 2) + ' ' + x + ',' + yb + '" fill="none" stroke="#0a1a1e" stroke-width="9" opacity="0.4"/>' +
      '<path d="M' + (x - 3.5) + ',0 Q' + (x + 1.5) + ',' + wn(ry / 2) + ' ' + (x - 3.5) + ',' + yb + '" fill="none" stroke="#1d3b3a" stroke-width="1" opacity="0.5"/>';
  });
  o += wkxCabRibs([24, 404], ry);
  o += '<path d="M0,' + ry + ' L500,' + (ry - 8) + '" stroke="#1a4a55" stroke-width="1.4" opacity="0.3"/><path d="M0,' + (ry + 2) + ' L500,' + (ry - 6) + '" stroke="#07141a" stroke-width="1.6" opacity="0.3"/>';
  o += wkxCabRail(ry) + wkxBarn(70, ry - 1, 3, 3, 12, 1) + wkxBarn(140, ry - 2, 3, 5, 12, 1) + wkxBarn(440, ry - 7, 3, 7, 12, 1);
  // the porthole, its glass dark from this side of the lamp
  o += wkxRust(89, 98, 30, 5) + wkxRust(105, 99, 17, 3.4) +
    '<rect x="69" y="73.5" width="6" height="9" rx="1" fill="' + WBRASS_C + '" opacity="0.85"/>' +
    '<path d="M117,75 L123,76.4 L123,79.6 L117,81 Z" fill="' + WBRASS_C + '" opacity="0.85"/>' +
    '<g transform="translate(96,78)"><circle r="22" fill="#0a1a1e" opacity="0.7"/><circle r="16" fill="#0c2028"/>' +
    '<path d="M4,9 Q9,7 11,2" fill="none" stroke="#bfe6d8" stroke-width="1" stroke-linecap="round" opacity="0.12"/>' +
    '<path d="M-9,-6 Q-3,-12 5,-11" fill="none" stroke="#bfe6d8" stroke-width="2" stroke-linecap="round" opacity="0.2">' + wkxAn('opacity', '0.12;0.3;0.12', 6.9) + '</path>' +
    '<circle r="17.5" fill="none" stroke="' + WBRASS_B + '" stroke-width="4.2"/><circle r="17.5" fill="none" stroke="' + WBRASS_A + '" stroke-width="1.2" opacity="0.55"/>' +
    '<g fill="' + WBRASS_C + '"><circle cx="0" cy="-21" r="1.5"/><circle cx="21" cy="0" r="1.5"/><circle cx="0" cy="21" r="1.5"/><circle cx="-21" cy="0" r="1.5"/></g></g>';
  // the sketch pinned to the bulkhead
  o += '<g opacity="0.45" transform="rotate(-4,432,66)"><rect x="414" y="44" width="36" height="44" fill="#c8b784"/>' +
    '<path d="M421,72 Q428,58 437,65 Q444,71 442,78" fill="none" stroke="#4a3a18" stroke-width="1"/>' +
    '<path d="M419,82 L445,82 M419,86 L438,86" stroke="#4a3a18" stroke-width="0.6" opacity="0.7"/>' +
    '<circle cx="432" cy="46" r="1.8" fill="#8f3b2e"/></g>';
  return o + '</g>' + wkxSnow(83, 14, 0, 44, 500, 220, 8.2, 0, '#cfeee0', 0.2);
}
// wreck_6: the camera is 1.7 times nearer than the wide cabin shots, so the
// same room is drawn that much larger. The scene's own line at y 126 is the
// top of the lighter band of wall; the rail runs under it.
function wkxCabSoft6() {
  var o = '<defs><radialGradient id="wkxSoftG6" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffd700" stop-opacity="0.5"/><stop offset="36%" stop-color="#F2C14E" stop-opacity="0.16"/><stop offset="100%" stop-color="#F2C14E" stop-opacity="0"/></radialGradient></defs><g opacity="0.72">';
  // planking above
  o += '<path d="M100,47.7 L200,47.4 L200,86.9 L100,87.4 Z" fill="#07141a" opacity="0.2"/><path d="M330,85.2 L420,84.7 L420,122.6 L330,123.4 Z" fill="#1a4a55" opacity="0.07"/>' +
    '<path d="M0,87 L500,84.2 M0,48 L500,46.4" stroke="#0a1a1e" stroke-width="1.2" opacity="0.4"/>' +
    '<path d="M58,0 L58,47.8" stroke="#0a1a1e" stroke-width="1" opacity="0.32"/><path d="M150,47.5 L150,86.2" stroke="#0a1a1e" stroke-width="1" opacity="0.32"/>' +
    '<path d="M22,87 L22,125.8" stroke="#0a1a1e" stroke-width="1" opacity="0.32"/><path d="M396,0 L396,46.7" stroke="#0a1a1e" stroke-width="1" opacity="0.32"/>' +
    '<path d="M344,46.9 L344,85" stroke="#0a1a1e" stroke-width="1" opacity="0.32"/>';
  // two of her ribs, their rivets
  [96, 366].forEach(function (x) {
    o += '<path d="M' + x + ',0 Q' + (x + 5) + ',63 ' + x + ',' + wn(126 - 4 * x / 500) + '" fill="none" stroke="#0a1a1e" stroke-width="15" opacity="0.4"/>' +
      '<path d="M' + (x - 6) + ',0 Q' + (x - 1) + ',63 ' + (x - 6) + ',' + wn(126 - 4 * x / 500) + '" fill="none" stroke="#1d3b3a" stroke-width="1.4" opacity="0.5"/>' +
      '<circle cx="' + (x + 2) + '" cy="26" r="1.9" fill="#294349" opacity="0.75"/><circle cx="' + (x + 2.6) + '" cy="68" r="1.9" fill="#294349" opacity="0.75"/><circle cx="' + (x + 1.4) + '" cy="108" r="1.9" fill="#294349" opacity="0.75"/>';
  });
  // the porthole, high on the right, dark from this side of the light
  o += wkxRust(425, 58, 34, 6) + wkxRust(446, 59, 20, 4) +
    '<g transform="translate(436,32)" opacity="0.62"><circle r="29" fill="#0a1a1e" opacity="0.7"/><circle r="22" fill="#0c2028"/>' +
    '<path d="M6,12 Q12,9 15,3" fill="none" stroke="#bfe6d8" stroke-width="1.2" stroke-linecap="round" opacity="0.12"/>' +
    '<path d="M-12,-8 Q-4,-16 7,-15" fill="none" stroke="#bfe6d8" stroke-width="2.4" stroke-linecap="round" opacity="0.2">' + wkxAn('opacity', '0.12;0.3;0.12', 6.9) + '</path>' +
    '<circle r="23.6" fill="none" stroke="' + WBRASS_B + '" stroke-width="5.4"/><circle r="23.6" fill="none" stroke="' + WBRASS_A + '" stroke-width="1.4" opacity="0.5"/>' +
    '<g fill="' + WBRASS_C + '"><circle cx="0" cy="-28" r="1.9"/><circle cx="28" cy="0" r="1.9"/><circle cx="0" cy="28" r="1.9"/><circle cx="-28" cy="0" r="1.9"/></g></g>';
  // the box by the wall: its lid and one seam
  o += '<path d="M430,88 L500,88" stroke="#1d3b3a" stroke-width="1.2" opacity="0.6"/><path d="M430,108 L500,108" stroke="#07141a" stroke-width="1" opacity="0.5"/>' +
    '<circle cx="438" cy="98" r="1.1" fill="#294349" opacity="0.7"/><circle cx="438" cy="120" r="1.1" fill="#294349" opacity="0.7"/>';
  // the rail, the wainscot boards under it
  o += '<path d="M94,163 L158,162.5 L158,262 L94,262 Z" fill="#07141a" opacity="0.16"/><path d="M350,161 L414,160.5 L414,262 L350,262 Z" fill="#07141a" opacity="0.12"/>';
  [30, 94, 158, 222, 286, 350, 414, 478].forEach(function (x) {
    var y = wn(162.6 - 4 * x / 500);
    o += '<path d="M' + x + ',' + y + ' L' + x + ',262" stroke="#0a1a1e" stroke-width="1.1" opacity="0.34"/>' +
      '<path d="M' + (x + 1.3) + ',' + y + ' L' + (x + 1.3) + ',262" stroke="#1a4a55" stroke-width="0.8" opacity="0.12"/>' +
      '<circle cx="' + (x + 9) + '" cy="' + wn(+y + 8) + '" r="1" fill="#294349" opacity="0.5"/>';
  });
  o += '<path d="M0,160 L500,156" stroke="#1a4a55" stroke-width="1.6" opacity="0.3"/><path d="M0,162.2 L500,158.2" stroke="#07141a" stroke-width="2" opacity="0.35"/>';
  // the lamp string, one lamp on it, the bag of floats on its peg
  o += '<path d="M-2,150 Q52,163 104,151 Q187,166 270,150 Q355,164 440,149 Q472,160 502,148" fill="none" stroke="#2c5450" stroke-width="1.2" opacity="0.6"/>' +
    '<rect x="102.6" y="148" width="2.8" height="8" rx="0.8" fill="#2c5450" opacity="0.65"/><rect x="438.6" y="146" width="2.8" height="8" rx="0.8" fill="#2c5450" opacity="0.7"/>' +
    wkxRust(440, 160, 18, 4) + wkxBarn(56, 159, 3, 3, 14, 1.5) + wkxBarn(330, 157, 3, 5, 14, 1.5) + wkxBarn(480, 156, 3, 7, 12, 1.5);
  o += '<circle cx="104" cy="158" r="24" fill="url(#wkxSoftG6)" opacity="0.4">' + wkxAn('opacity', '0.28;0.46;0.34;0.42;0.28', 4.3) + '</circle>' +
    '<rect x="100.6" y="154" width="6.8" height="8" rx="1.8" fill="#F2C14E">' + wkxAn('opacity', '0.74;1;0.82;0.95;0.74', 3.1) + '</rect>' +
    '<rect x="99.6" y="153" width="8.8" height="10" rx="2" fill="none" stroke="#8b6914" stroke-width="0.8" opacity="0.7"/>';
  o += '<g transform="translate(440,153)"><g>' + wkxMv('rotate', '-2.4;2.4;-2.4', 6.4) +
    '<path d="M0,0 L0,10" stroke="#2a3a2c" stroke-width="1.2"/>' + wkxFloat(-4.5, 19, 7.6) + wkxFloat(6, 27.5, 6.4) + wkxFloat(-3, 36.5, 7) +
    '<path d="M0,10 Q-16,15 -12.6,33 Q-10,46 -2.4,45 Q12,43 14,28 Q15,15 0,10 Z" fill="none" stroke="#2a3a2c" stroke-width="0.9" opacity="0.7"/></g></g>';
  return o + '</g>' + wkxSnow(66, 16, 0, 10, 500, 250, 8.2, 0, '#cfeee0', 0.2);
}

// THE CABIN. Decision desk 2026-10-25 ("Where the book table stands": Cabin):
// the book table lives in ONE room, and every table scene draws that room from
// here: wreck_3 to 5, 7, 9, 10, wreck_return_2 and wreck_return_4. Built from
// wreck_3's room: teal water dark toward the deck, a bulkhead with ship's ribs
// and a ceiling beam, a wainscot rail with two small lamps, a porthole, the
// pinned sketch, the lamp hung over the table as the one warm accent, a crate
// and a coil of rope at the deck edge. Background only: the table, the book and
// the cast are drawn by the scene, in front of it.
// opts.deckY   where deck meets bulkhead at x=0 (it falls 8 across the frame);
//              figures and table legs land on or below this line
// opts.lampX   the hanging lamp       opts.lit [cx%, cy%] its pool on the table
// opts.portX/portY  the porthole      opts.sketchX  the pinned sketch (null: none)
// opts.shelfX  shelf of finished volumes (9, return_4)   opts.crate/opts.rope  false to omit
// opts.life    false: no fish passes the porthole (wreck_5, whose water is empty on purpose)
// Round ten (2026-11-17): the room's material and its lived-in things come from
// the wkxCab* helpers above, called here so all eight scenes share them. The
// scene finishes with wkxCabFront(), the near corner of his sea chest.
function wCabin(s, opts) {
  opts = opts || {};
  var dy = opts.deckY != null ? opts.deckY : 236, dr = dy - 8, ry = dy - 68;
  function at(y, x) { return wn(y - 8 * x / 500); }
  var lx = opts.lampX != null ? opts.lampX : 148, lit = opts.lit || [42, 56];
  var px = opts.portX != null ? opts.portX : 330, py = opts.portY != null ? opts.portY : 82;
  var sp = 'calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"';
  var sp4 = 'calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"';
  var o = '<defs><linearGradient id="wCabWater' + s + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#133440"/><stop offset="45%" stop-color="#133440"/><stop offset="100%" stop-color="#07141a"/></linearGradient>'
    + '<linearGradient id="wCabDeck' + s + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#20423f"/><stop offset="100%" stop-color="#0d2024"/></linearGradient>'
    + '<radialGradient id="wCabLampG' + s + '" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffd700" stop-opacity="0.55"/><stop offset="35%" stop-color="#F2C14E" stop-opacity="0.18"/><stop offset="100%" stop-color="#F2C14E" stop-opacity="0"/></radialGradient>'
    + '<radialGradient id="wCabLit' + s + '" cx="' + lit[0] + '%" cy="' + lit[1] + '%" r="60%"><stop offset="0%" stop-color="#ffeaa7" stop-opacity="0.3"/><stop offset="45%" stop-color="#F2C14E" stop-opacity="0.09"/><stop offset="100%" stop-color="#07141a" stop-opacity="0"/></radialGradient>'
    + '<radialGradient id="wCabPort' + s + '" cx="38%" cy="34%" r="70%"><stop offset="0%" stop-color="#3d7c80"/><stop offset="60%" stop-color="#1a4a55"/><stop offset="100%" stop-color="#0d2028"/></radialGradient></defs>';
  o += '<rect width="500" height="260" fill="url(#wCabWater' + s + ')"/>';
  o += '<rect width="500" height="260" fill="url(#wCabLit' + s + ')"/>';
  // the bulkhead: darker above the wainscot, ribs, a beam along the ceiling
  o += '<path d="M0,0 L500,0 L500,' + wn(dr - 86) + ' L0,' + wn(dy - 86) + ' Z" fill="#0d2028" opacity="0.5"/>';
  o += '<path d="M0,' + wn(dy - 88) + ' L500,' + wn(dr - 90) + '" stroke="#1a4a55" stroke-width="1.2" opacity="0.35"/>';
  o += wkxCabWall(dy, ry);                      // round ten: planking, wainscot boards, skirting
  [24, 182, 404].forEach(function (x) {
    o += '<path d="M' + x + ',0 Q' + (x + 5) + ',' + wn(ry / 2) + ' ' + x + ',' + at(ry, x) + '" fill="none" stroke="#0a1a1e" stroke-width="9" opacity="0.4"/>'
      + '<path d="M' + (x - 3.5) + ',0 Q' + (x + 1.5) + ',' + wn(ry / 2) + ' ' + (x - 3.5) + ',' + at(ry, x) + '" fill="none" stroke="#1d3b3a" stroke-width="1" opacity="0.5"/>';
  });
  o += '<rect x="0" y="0" width="500" height="9" fill="#0a1a1e" opacity="0.6"/><path d="M0,9 L500,9" stroke="#1d3b3a" stroke-width="1" opacity="0.6"/>';
  o += wkxCabRibs([24, 182, 404], ry);          // round ten: knees, bolts, rivet heads
  // weed that has got in and hangs off the beam
  o += '<path d="M56,10 Q38,48 54,72 Q68,90 52,106" fill="none" stroke="#2a3a2c" stroke-width="2" opacity="0.45"><animate attributeName="d" values="M56,10 Q38,48 54,72 Q68,90 52,106;M56,10 Q44,48 50,72 Q64,90 56,106;M56,10 Q38,48 54,72 Q68,90 52,106" dur="10.7s" repeatCount="indefinite" ' + sp + '/></path>';
  // THE PORTHOLE: brass ring, rivets, the open water beyond, a slow shimmer
  if (opts.portX !== null) {
    // round ten: rust run down from the ring, its hinge and dog, and (unless
    // opts.life is false: wreck_5 keeps its water empty) one small fish going
    // by outside, faded in and out inside the glass so it never crosses the brass
    o += wkxRust(px - 7, py + 20, 30, 5) + wkxRust(px + 9, py + 21, 17, 3.4);
    o += '<rect x="' + (px - 27) + '" y="' + (py - 4.5) + '" width="6" height="9" rx="1" fill="' + WBRASS_C + '" opacity="0.85"/>'
      + '<path d="M' + (px + 21) + ',' + (py - 3) + ' L' + (px + 27) + ',' + (py - 1.6) + ' L' + (px + 27) + ',' + (py + 1.6) + ' L' + (px + 21) + ',' + (py + 3) + ' Z" fill="' + WBRASS_C + '" opacity="0.85"/>';
    o += '<g transform="translate(' + px + ',' + py + ')"><circle r="22" fill="#0a1a1e" opacity="0.7"/>'
      + '<circle r="16" fill="url(#wCabPort' + s + ')"/>'
      + (opts.life === false ? '' : '<g transform="translate(-11,3)">' + wkxShoal([[0, 0, 1.15]], 22, -3, 8.2, -2.4, '#0d2028', 0.75) + '</g>')
      + '<path d="M4,9 Q9,7 11,2" fill="none" stroke="#bfe6d8" stroke-width="1" stroke-linecap="round" opacity="0.12"/>'
      + '<path d="M-9,-6 Q-3,-12 5,-11" fill="none" stroke="#bfe6d8" stroke-width="2" stroke-linecap="round" opacity="0.2"><animate attributeName="opacity" values="0.12;0.3;0.12" dur="6.9s" repeatCount="indefinite" ' + sp + '/></path>'
      + '<circle r="17.5" fill="none" stroke="' + WBRASS_B + '" stroke-width="4.2"/><circle r="17.5" fill="none" stroke="' + WBRASS_A + '" stroke-width="1.2" opacity="0.55"/>'
      + '<g fill="' + WBRASS_C + '"><circle cx="0" cy="-21" r="1.5"/><circle cx="21" cy="0" r="1.5"/><circle cx="0" cy="21" r="1.5"/><circle cx="-21" cy="0" r="1.5"/></g></g>';
  }
  // the sketch pinned to the bulkhead
  if (opts.sketchX !== null) {
    var kx = opts.sketchX != null ? opts.sketchX : 432;
    o += '<g opacity="0.45" transform="translate(' + (kx - 432) + ',0) rotate(-4,432,66)"><rect x="414" y="44" width="36" height="44" fill="#c8b784"/>'
      + '<path d="M421,72 Q428,58 437,65 Q444,71 442,78" fill="none" stroke="#4a3a18" stroke-width="1"/>'
      + '<path d="M419,82 L445,82 M419,86 L438,86" stroke="#4a3a18" stroke-width="0.6" opacity="0.7"/>'
      + '<circle cx="432" cy="46" r="1.8" fill="#8f3b2e"/></g>';
  }
  // the shelf of finished volumes: the work already done
  if (opts.shelfX != null) {
    var b = opts.shelfX, sy = opts.shelfY != null ? opts.shelfY : 66;
    o += '<rect x="' + b + '" y="' + sy + '" width="104" height="5" fill="#1d3b3a"/>';
    [[6, 26, 9, '#3d2a12'], [16, 22, 8, '#4a3418'], [25, 28, 10, '#33240f'], [36, 23, 7, '#4a3418'], [44, 25, 9, '#3d2a12'],
      [54, 21, 8, '#2b1f0d'], [63, 27, 10, '#4a3418'], [74, 22, 7, '#33240f'], [82, 24, 9, '#3d2a12'], [92, 20, 8, '#2b1f0d']].forEach(function (v) {
      o += '<rect x="' + (b + v[0]) + '" y="' + (sy - v[1]) + '" width="' + v[2] + '" height="' + v[1] + '" fill="' + v[3] + '"/>';
    });
    // round ten: the shelf is fixed to the wall (two brackets, its shadow on
    // the planking) and the volumes are bound: a band across five spines
    o += '<path d="M' + (b + 2) + ',' + (sy + 5) + ' L' + (b + 102) + ',' + (sy + 5) + ' L' + (b + 100) + ',' + (sy + 9) + ' L' + (b + 4) + ',' + (sy + 9) + ' Z" fill="#07141a" opacity="0.4"/>'
      + '<path d="M' + (b + 10) + ',' + (sy + 5) + ' L' + (b + 10) + ',' + (sy + 15) + ' L' + (b + 19) + ',' + (sy + 5) + ' Z" fill="#12292c"/>'
      + '<path d="M' + (b + 86) + ',' + (sy + 5) + ' L' + (b + 86) + ',' + (sy + 15) + ' L' + (b + 95) + ',' + (sy + 5) + ' Z" fill="#12292c"/>'
      + '<path d="M' + b + ',' + sy + ' L' + (b + 104) + ',' + sy + '" stroke="#2c5450" stroke-width="0.8" opacity="0.6"/>';
    [[6, 26, 9], [25, 28, 10], [44, 25, 9], [63, 27, 10], [82, 24, 9]].forEach(function (v) {
      o += '<rect x="' + (b + v[0]) + '" y="' + (sy - v[1] + 5) + '" width="' + v[2] + '" height="1.4" fill="' + WBRASS_C + '" opacity="0.7"/>';
    });
  }
  // THE LAMP hung over the table, the warm accent
  o += '<rect x="' + (lx - 2) + '" y="0" width="4" height="16" fill="#2c5450"/>'
    + '<path d="M' + (lx - 16) + ',16 L' + (lx + 16) + ',16 L' + (lx + 10) + ',28 L' + (lx - 10) + ',28 Z" fill="' + WBRASS_C + '"/>'
    + '<rect x="' + (lx - 8) + '" y="26" width="16" height="9" rx="2" fill="#F2C14E"><animate attributeName="opacity" values="0.78;1;0.85;0.96;0.78" dur="4.05s" repeatCount="indefinite" ' + sp4 + '/></rect>'
    + '<ellipse cx="' + lx + '" cy="34" rx="44" ry="15" fill="#ffd700" opacity="0.11"><animate attributeName="opacity" values="0.06;0.16;0.06" dur="3.26s" repeatCount="indefinite" ' + sp + '/></ellipse>';
  // round ten: the lamp's guard bars and drip ring, and two specks of plankton
  // that have found the light and will not leave it
  o += '<path d="M' + (lx - 4) + ',27 L' + (lx - 4) + ',35 M' + lx + ',27 L' + lx + ',35 M' + (lx + 4) + ',27 L' + (lx + 4) + ',35" stroke="' + WBRASS_C + '" stroke-width="0.8" opacity="0.8"/>'
    + '<rect x="' + (lx - 9) + '" y="34.4" width="18" height="1.8" rx="0.9" fill="' + WBRASS_C + '"/>'
    + '<path d="M' + (lx - 15) + ',17 L' + (lx + 15) + ',17" stroke="' + WBRASS_B + '" stroke-width="0.8" opacity="0.6"/>'
    + '<circle cx="' + (lx - 14) + '" cy="42" r="0.8" fill="#ffeaa7" opacity="0.5">' + wkxAn('cx', (lx - 14) + ';' + (lx + 12) + ';' + (lx - 14), 5.3) + wkxAn('cy', '42;47;40;42', 3.7) + '</circle>'
    + '<circle cx="' + (lx + 18) + '" cy="46" r="0.7" fill="#ffeaa7" opacity="0.42">' + wkxAn('cx', (lx + 18) + ';' + (lx - 6) + ';' + (lx + 18), 6.7, 1.1) + wkxAn('cy', '46;41;48;46', 4.3, 1.1) + '</circle>';
  // the deck
  o += '<path d="M0,' + dy + ' L500,' + dr + ' L500,260 L0,260 Z" fill="url(#wCabDeck' + s + ')"/>';
  o += '<path d="M0,' + dy + ' L500,' + dr + ' L500,' + (dr + 6) + ' L0,' + (dy + 6) + ' Z" fill="#2c5450" opacity="0.3"/>';
  o += wkxCabDeck(dy, lx);                      // round ten: seams, butts, nails, silt
  // round ten: the hanging lamp's spill on the boards, soft-edged (the room's own lamp gradient)
  if (dy <= 250) o += '<ellipse cx="' + lx + '" cy="' + wn(+at(dy, lx) + 13) + '" rx="92" ry="9" fill="url(#wCabLampG' + s + ')" opacity="0.3"/>';
  // the wainscot rail and its two small lamps
  o += '<path d="M0,' + ry + ' L500,' + (ry - 8) + '" fill="none" stroke="#2c5450" stroke-width="1.6" opacity="0.6"/>';
  o += wkxCabRail(ry);                          // round ten: lamp string, gauge, bag of floats
  o += wkxBarn(27, ry - 5, 3, 3, 9, 0.9) + wkxBarn(186, ry - 14, 3, 5, 8, 0.9) + wkxBarn(407, ry - 18, 4, 9, 9, 0.9)
    + wkxBarn(246, dy - 14, 3, 11, 12, 1) + wkxBarn(372, dy - 16, 3, 15, 10, 1);
  [[66, '2.82s', '3.94s', '0s'], [430, '2.35s', '3s', '1.2s']].forEach(function (l) {
    var y = +at(ry - 2, l[0]);
    o += '<circle cx="' + l[0] + '" cy="' + y + '" r="21" fill="url(#wCabLampG' + s + ')" opacity="0.5"><animate attributeName="opacity" values="0.35;0.62;0.42;0.56;0.35" dur="' + l[1] + '" repeatCount="indefinite" begin="' + l[3] + '" ' + sp4 + '/></circle>'
      + '<rect x="' + (l[0] - 3) + '" y="' + wn(y - 3) + '" width="6" height="7" rx="1.6" fill="#F2C14E"><animate attributeName="opacity" values="0.75;1;0.82;0.95;0.75" dur="' + l[2] + '" repeatCount="indefinite" begin="' + l[3] + '" ' + sp4 + '/></rect>';
  });
  // crate and rope coil at the foot of the bulkhead
  if (opts.crate !== false) {
    var cy = +at(dy, 40) - 2;
    o += '<rect x="18" y="' + wn(cy - 34) + '" width="44" height="34" rx="2" fill="#12292c"/><rect x="18" y="' + wn(cy - 34) + '" width="44" height="7" rx="2" fill="#1d3b3a" opacity="0.7"/>';
    o += wkxCabCrate(cy);                       // round ten
  }
  if (opts.rope !== false) {
    var qy = +at(dy, 452) + 2;
    // round ten: the coil's shadow on the deck goes down first
    o += '<ellipse cx="453" cy="' + wn(qy + 2.4) + '" rx="25" ry="5.4" fill="#07141a" opacity="0.34"/>';
    o += '<ellipse cx="452" cy="' + wn(qy) + '" rx="22" ry="6" fill="none" stroke="#2a3a2c" stroke-width="2.4" opacity="0.45"/>'
      + '<ellipse cx="452" cy="' + wn(qy - 4) + '" rx="16" ry="4.6" fill="none" stroke="#2a3a2c" stroke-width="2" opacity="0.38"/>';
    // round ten: a third turn and the loose end
    o += '<ellipse cx="452" cy="' + wn(qy - 7.4) + '" rx="10" ry="3" fill="none" stroke="#3b4a34" stroke-width="1.6" opacity="0.4"/>'
      + '<path d="M473,' + wn(qy + 1.4) + ' Q484,' + wn(qy + 7) + ' 471,' + wn(qy + 9.6) + '" fill="none" stroke="#2a3a2c" stroke-width="2" stroke-linecap="round" opacity="0.42"/>';
  }
  // the book table itself, when the scene has no table of its own in front
  if (opts.table) o += wBookTable(opts.table.x, opts.table.floor);
  return o;
}

// THE BOOK TABLE as wreck_3 draws it: the 250-wide bolted plate, top 40.5 above
// the deck, the logbook open on it at wreck_3's size. Same object in every
// scene, so a scene that has less room crops it at the frame edge, never
// shrinks it. x is the table's centre, floorY where its legs meet the deck.
function wBookTable(x, floorY) {
  var ty = floorY - 40.5;
  return wTable(250, 30, { x: x, y: ty })
    + '<g transform="translate(' + wn(x + 18) + ',' + wn(ty - 2) + ')"><path d="M-46.2,6.93 L46.2,6.93 L45.28,0 L-45.28,0 Z" fill="#8a7a4c"/>'
    + '<path d="M-45.28,0 L45.28,0 L44.35,-2.08 L-44.35,-2.08 Z" fill="#a5945f"/>'
    + '<path d="M-44.35,2.08 L44.35,2.08 M-44.35,4.3 L44.35,4.3" stroke="#6d5f38" stroke-width="0.37" opacity="0.55"/>'
    + '<path d="M-43.43,-2.08 Q-20.79,-5.57 0,-4.02 L0,-38.81 Q-20.79,-41.14 -43.43,-34.15 Z" fill="#e8dcae"/>'
    + '<path d="M0,-4.02 Q20.79,-5.57 43.43,-2.08 L43.43,-34.15 Q20.79,-41.14 0,-38.81 Z" fill="#ddd0a0"/>'
    + '<path d="M0,-38.81 L0,-4.02" stroke="#8a7a4c" stroke-width="1.11" opacity="0.5"/>'
    + '<g stroke="#3a2e12" stroke-width="0.42" opacity="0.45"><path d="M-37.88,-10.87 L-7.39,-11.25 M7.39,-11.25 L37.88,-10.87 M-37.88,-15.14 L-7.39,-15.52 M7.39,-15.52 L37.88,-15.14'
    + ' M-37.88,-19.4 L-7.39,-19.79 M7.39,-19.79 L37.88,-19.4 M-37.88,-23.67 L-7.39,-24.06 M7.39,-24.06 L37.88,-23.67"/></g>'
    + '<path d="M-33.26,-27.94 Q-23.1,-34.15 -13.86,-28.33 Q-5.54,-23.28 1.85,-28.72" fill="none" stroke="#3a2e12" stroke-width="0.83" stroke-linecap="round"/>'
    + '<ellipse cx="22.18" cy="-26.39" rx="6.47" ry="4.25" fill="none" stroke="#3a2e12" stroke-width="0.74"/>'
    + '<path d="M15.25,-27.17 L11.09,-30.27 M29.11,-27.17 L33.26,-30.27 M17.56,-22.51 L15.25,-18.24 M26.8,-22.51 L29.11,-18.24" stroke="#3a2e12" stroke-width="0.55" stroke-linecap="round"/></g>';
}

// THE PLAYER. Decision desk 2026-10-25 ("How the player appears": always the
// approved Webby). At the wreck he wears the same dive helmet as Fredward, from
// the same runtime option, with the hose carried out of frame the same way.
function wWebbyDiver(pose, x, floor, h, flip, hose) {
  hose = hose || 'right';
  return bcApprovedPlace('webby', pose, x, floor, h, flip, { helmet: { hose: hose } }) + wDiveHose(x, floor, h, flip, hose);
}

// Scene 0: The descent. Inside the water column, looking down. Rope, small
// figure, green going darker, the wreck an unreadable silhouette below.
STORY_SCENES['wreck_0'] = `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="wreckCol0" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#1a4a55"/><stop offset="35%" stop-color="#133440"/><stop offset="70%" stop-color="#0d2028"/><stop offset="100%" stop-color="#07141a"/>
  </linearGradient>
  <linearGradient id="wreckShaft0" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#bfe6d8" stop-opacity="0.22"/><stop offset="55%" stop-color="#7fc4b8" stop-opacity="0.07"/><stop offset="100%" stop-color="#133440" stop-opacity="0"/>
  </linearGradient>
  <radialGradient id="wreckSurf0" cx="50%" cy="0%" r="70%">
    <stop offset="0%" stop-color="#cfeee0" stop-opacity="0.3"/><stop offset="45%" stop-color="#4f9d94" stop-opacity="0.09"/><stop offset="100%" stop-color="#133440" stop-opacity="0"/>
  </radialGradient>
  <filter id="wreckSoft0"><feGaussianBlur stdDeviation="2.5" result="b"/><feComposite in="SourceGraphic" in2="b" operator="over"/></filter>
  <filter id="wreckDeepBlur0"><feGaussianBlur stdDeviation="2.6"/></filter>
</defs>
<rect width="500" height="260" fill="url(#wreckCol0)"/>
<!-- Surface light pooling at the top of the column -->
<rect width="500" height="150" fill="url(#wreckSurf0)"/>
<!-- Caustic shafts falling from the surface -->
<polygon points="60,0 96,0 150,200 128,200" fill="url(#wreckShaft0)" opacity="0.55"><animate attributeName="opacity" values="0.35;0.65;0.35" dur="5.88s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></polygon>
<polygon points="180,0 204,0 232,190 216,190" fill="url(#wreckShaft0)" opacity="0.4"><animate attributeName="opacity" values="0.22;0.5;0.22" dur="9.63s" repeatCount="indefinite" begin="1.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></polygon>
<polygon points="300,0 342,0 320,210 296,210" fill="url(#wreckShaft0)" opacity="0.5"><animate attributeName="opacity" values="0.3;0.6;0.3" dur="9.52s" repeatCount="indefinite" begin="3s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></polygon>
<polygon points="418,0 444,0 400,180 382,180" fill="url(#wreckShaft0)" opacity="0.35"><animate attributeName="opacity" values="0.18;0.45;0.18" dur="9.6s" repeatCount="indefinite" begin="0.8s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></polygon>
<!-- Surface seen from beneath, a moving ceiling -->
<path d="M0,0 L500,0 L500,14 Q440,22 380,14 Q320,6 260,14 Q200,22 140,14 Q80,6 0,14 Z" fill="#8fd0c4" opacity="0.16"><animate attributeName="d" values="M0,0 L500,0 L500,14 Q440,22 380,14 Q320,6 260,14 Q200,22 140,14 Q80,6 0,14 Z;M0,0 L500,0 L500,18 Q440,10 380,18 Q320,26 260,18 Q200,10 140,18 Q80,26 0,18 Z;M0,0 L500,0 L500,14 Q440,22 380,14 Q320,6 260,14 Q200,22 140,14 Q80,6 0,14 Z" dur="7.98s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
` + wkxDescent('far') + `
<!-- The seabed, far down, and the wreck on it: unreadable -->
<path d="M0,238 Q120,230 240,234 Q360,238 500,231 L500,260 L0,260 Z" fill="#07141a"/>
` + wkxDescent('life') + `
<!-- The rope, hanging down the middle of the column -->
<path d="M252,0 Q248,60 254,120 Q259,156 252,190" fill="none" stroke="#2a3a2c" stroke-width="2.4" stroke-linecap="round" opacity="0.85"><animate attributeName="d" values="M252,0 Q248,60 254,120 Q259,156 252,190;M252,0 Q256,60 248,120 Q245,156 252,190;M252,0 Q248,60 254,120 Q259,156 252,190" dur="9.04s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M252,0 Q248,60 254,120 Q259,156 252,190" fill="none" stroke="#4a5a3e" stroke-width="0.8" opacity="0.4"><animate attributeName="d" values="M252,0 Q248,60 254,120 Q259,156 252,190;M252,0 Q256,60 248,120 Q245,156 252,190;M252,0 Q248,60 254,120 Q259,156 252,190" dur="7.28s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<!-- The player, small, on the rope -->
<g transform="translate(250,112)"><animateTransform attributeName="transform" type="translate" values="0,0;2,6;0,0" dur="10.16s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1" additive="sum"/>
  <ellipse cx="0" cy="3" rx="5" ry="8" fill="#0a1a20"/>
  <circle cx="0" cy="-7" r="4.4" fill="#0a1a20"/>
  <circle cx="1.4" cy="-7.4" r="2.6" fill="#1a4a55" opacity="0.55"/>
  <line x1="-3" y1="-2" x2="-6" y2="-8" stroke="#0a1a20" stroke-width="2" stroke-linecap="round"/>
  <line x1="3" y1="-2" x2="6" y2="-9" stroke="#0a1a20" stroke-width="2" stroke-linecap="round"/>
  <path d="M-3,10 Q-5,20 -3,27" fill="none" stroke="#0a1a20" stroke-width="2.4" stroke-linecap="round"><animate attributeName="d" values="M-3,10 Q-5,20 -3,27;M-3,10 Q-1,20 -4,27;M-3,10 Q-5,20 -3,27" dur="2.86s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
  <path d="M3,10 Q6,20 4,27" fill="none" stroke="#0a1a20" stroke-width="2.4" stroke-linecap="round"><animate attributeName="d" values="M3,10 Q6,20 4,27;M3,10 Q2,20 5,27;M3,10 Q6,20 4,27" dur="3.64s" repeatCount="indefinite" begin="0.6s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
</g>
<!-- Bubbles rising past the descent -->
<circle cx="262" cy="120" r="2" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="120;-10" dur="5.95s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.5;0" dur="5.95s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="268" cy="126" r="1.3" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="126;-10" dur="8.51s" repeatCount="indefinite" begin="1.4s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.45;0" dur="8.51s" repeatCount="indefinite" begin="1.4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="258" cy="118" r="1.6" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="118;-10" dur="7.2s" repeatCount="indefinite" begin="2.9s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.4;0" dur="7.2s" repeatCount="indefinite" begin="2.9s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<!-- Drifting motes -->
<circle cx="80" cy="90" r="1" fill="#cfeee0" opacity="0.25"><animate attributeName="cy" values="90;70;90" dur="10.92s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.1;0.3;0.1" dur="7.62s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="410" cy="140" r="1.2" fill="#cfeee0" opacity="0.2"><animate attributeName="cy" values="140;118;140" dur="11.76s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.08;0.26;0.08" dur="7.49s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="150" cy="180" r="0.9" fill="#cfeee0" opacity="0.18"><animate attributeName="cy" values="180;160;180" dur="15.47s" repeatCount="indefinite" begin="4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.06;0.22;0.06" dur="4.8s" repeatCount="indefinite" begin="4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="350" cy="70" r="0.9" fill="#cfeee0" opacity="0.22"><animate attributeName="cy" values="70;52;70" dur="14.63s" repeatCount="indefinite" begin="1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.08;0.28;0.08" dur="5.72s" repeatCount="indefinite" begin="1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<!-- Deep haze at the bottom of frame -->
<rect x="0" y="190" width="500" height="70" fill="#07141a" opacity="0.5"/>
` + wkxDescent('bed') + `
<!-- wreck_1's heeled hull, far below and blurred, with a broken-off mast stub
     angled away from the rope. It had a conning-tower block and a flat
     keel line, which read as a submarine with the rope landing on its tower.
     It is wreck_1's own outline: broken bow low on the left, the deck tipped
     toward us as a lighter plane above the rail, stern riding high on the
     right, and the whole hull rolled a few degrees so she lies over. Lifted
     out of the water's value and drawn after the deep haze, veiled by its own
     opacity instead, so the haze band's edge does not cut across her. -->
<g filter="url(#wreckDeepBlur0)" opacity="0.62">
  <g transform="translate(118,118) scale(0.61,0.5) rotate(-5,240,190)">
    <path d="M52,214 Q60,182 108,172 L360,150 Q404,148 420,164 Q432,178 428,202 L424,222 Q300,232 180,230 Q100,228 52,214 Z" fill="#1c3c42"/>
    <path d="M108,170 L358,148 L374,132 L126,154 Z" fill="#2a5052"/>
    <path d="M52,214 Q60,182 108,172 L100,186 Q86,192 82,206 L88,218 Q68,220 52,214 Z" fill="#0a1a20"/>
    <path d="M300,146 L272,108" stroke="#1c3c42" stroke-width="8" stroke-linecap="round"/>
  </g>
</g>
<!-- Two faint amber pinpricks, too far to resolve: two of her rail lamps -->
<circle cx="214" cy="203" r="2" fill="#F2C14E" opacity="0.16" filter="url(#wreckSoft0)"><animate attributeName="opacity" values="0.08;0.22;0.08" dur="3.52s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="299" cy="191" r="1.8" fill="#F2C14E" opacity="0.13" filter="url(#wreckSoft0)"><animate attributeName="opacity" values="0.06;0.18;0.06" dur="5.5s" repeatCount="indefinite" begin="1.2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
` + wkxDescent('near') + `
<!-- Sparse foreground sea grass gives depth without revealing the wreck. -->
<path d="M34 260Q42 246 36 231Q48 245 43 260 M47 260Q48 239 57 226Q52 246 54 260 M66 260Q62 249 69 238Q68 252 72 260 M452 260Q443 241 449 227Q448 245 460 260 M469 260Q467 246 479 231Q471 250 476 260" fill="#183238" opacity=".52"/>
<path d="M81 255L96 248L108 253L112 260H80Z M409 258L420 249L435 253L441 260Z" fill="#14282e" opacity=".6"/>
<path d="M83 255L96 250L104 253 M411 257L420 251L430 254" fill="none" stroke="#294349" stroke-width=".8" opacity=".45"/>
</svg>`;

// Scene 1: The wreck in full. On her side, sand banked along the hull like a
// drift of snow. Amber lamps strung along the rail. Doormat and one crab,
// tiny, foreground. The whole visual idea of the file lives in this frame.
STORY_SCENES['wreck_1'] = `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="wreckWater1" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#1a4a55"/><stop offset="40%" stop-color="#133440"/><stop offset="100%" stop-color="#07141a"/>
  </linearGradient>
  <linearGradient id="wreckShaft1" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#bfe6d8" stop-opacity="0.16"/><stop offset="100%" stop-color="#133440" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="wreckHull1" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#1d3b3a"/><stop offset="55%" stop-color="#122a2c"/><stop offset="100%" stop-color="#0a1a1e"/>
  </linearGradient>
  <linearGradient id="wreckSand1" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#2f5158"/><stop offset="100%" stop-color="#16333a"/>
  </linearGradient>
  <radialGradient id="wreckLampG1" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#ffd700" stop-opacity="0.55"/><stop offset="35%" stop-color="#F2C14E" stop-opacity="0.18"/><stop offset="100%" stop-color="#F2C14E" stop-opacity="0"/>
  </radialGradient>
  <filter id="wreckGlow1"><feGaussianBlur stdDeviation="2.5" result="b"/><feComposite in="SourceGraphic" in2="b" operator="over"/></filter>
</defs>
<rect width="500" height="260" fill="url(#wreckWater1)"/>
<!-- Caustic shafts from far above -->
<polygon points="70,0 100,0 138,150 118,150" fill="url(#wreckShaft1)" opacity="0.6"><animate attributeName="opacity" values="0.35;0.7;0.35" dur="8s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></polygon>
<polygon points="250,0 288,0 262,160 238,160" fill="url(#wreckShaft1)" opacity="0.5"><animate attributeName="opacity" values="0.28;0.6;0.28" dur="11.3s" repeatCount="indefinite" begin="2.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></polygon>
<polygon points="400,0 424,0 388,140 370,140" fill="url(#wreckShaft1)" opacity="0.45"><animate attributeName="opacity" values="0.22;0.55;0.22" dur="8.19s" repeatCount="indefinite" begin="1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></polygon>
<!-- Distant seabed ridge -->
<path d="M0,196 Q80,186 170,192 Q280,198 380,188 Q450,182 500,190 L500,260 L0,260 Z" fill="#0d2028" opacity="0.85"/>
` + wkxWreckOut('far', WKX_OUT.w1) + `
<!-- Kelp behind the wreck, slow sway -->
<path d="M40,260 Q34,222 44,190 Q50,170 44,150" fill="none" stroke="#12333a" stroke-width="4" stroke-linecap="round" opacity="0.7"><animate attributeName="d" values="M40,260 Q34,222 44,190 Q50,170 44,150;M40,260 Q46,222 36,190 Q30,170 38,150;M40,260 Q34,222 44,190 Q50,170 44,150" dur="13.97s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M62,260 Q58,228 66,204 Q70,188 64,172" fill="none" stroke="#0f2b31" stroke-width="3" stroke-linecap="round" opacity="0.6"><animate attributeName="d" values="M62,260 Q58,228 66,204 Q70,188 64,172;M62,260 Q68,228 58,204 Q54,188 62,172;M62,260 Q58,228 66,204 Q70,188 64,172" dur="10.92s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M462,260 Q456,224 466,196 Q472,178 466,160" fill="none" stroke="#12333a" stroke-width="4" stroke-linecap="round" opacity="0.65"><animate attributeName="d" values="M462,260 Q456,224 466,196 Q472,178 466,160;M462,260 Q470,224 458,196 Q452,178 460,160;M462,260 Q456,224 466,196 Q472,178 466,160" dur="12.84s" repeatCount="indefinite" begin="4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<!-- THE HULL, lying over on her side, bow left, stern right -->
<!-- Main hull mass -->
<path d="M52,214 Q60,182 108,172 L360,150 Q404,148 420,164 Q432,178 428,202 L424,222 Q300,232 180,230 Q100,228 52,214 Z" fill="url(#wreckHull1)"/>
<!-- Upper plating catching the last of the green light -->
<path d="M52,214 Q60,182 108,172 L360,150 Q404,148 420,164 L418,176 Q300,166 178,180 Q104,190 56,208 Z" fill="#25494a" opacity="0.55"/>
<!-- Plank/plate seams running the length of her -->
<path d="M62,200 Q180,176 418,164" fill="none" stroke="#0a1a1e" stroke-width="1" opacity="0.6"/>
<path d="M60,210 Q190,190 424,180" fill="none" stroke="#0a1a1e" stroke-width="1" opacity="0.5"/>
<path d="M70,220 Q200,206 426,198" fill="none" stroke="#0a1a1e" stroke-width="0.8" opacity="0.4"/>
<!-- Rib frames showing where the planking has gone -->
<path d="M120,172 L114,224" stroke="#0a1a1e" stroke-width="2" opacity="0.45"/>
<path d="M168,168 L164,228" stroke="#0a1a1e" stroke-width="2" opacity="0.4"/>
<path d="M330,152 L332,226" stroke="#0a1a1e" stroke-width="2" opacity="0.35"/>
<!-- Broken bow, open to the water -->
<path d="M52,214 Q60,182 108,172 L100,186 Q86,192 82,206 L88,218 Q68,220 52,214 Z" fill="#07141a" opacity="0.8"/>
<!-- THE DECK, tipped toward us: she lies over on her side, so the deck shows
     as a sloping plane above the rail instead of the hull standing upright -->
<path d="M108,170 L358,148 L374,132 L126,154 Z" fill="#21403f"/>
<path d="M126,154 L374,132" fill="none" stroke="#0a1a1e" stroke-width="1.6" opacity="0.6"/>
<path d="M114,166 L363,144 M119,161 L367,139 M123,157 L371,135" fill="none" stroke="#0a1a1e" stroke-width="0.6" opacity="0.4"/>
<!-- Hatch on the deck, closed for now -->
<rect x="268" y="142" width="26" height="8" rx="2" fill="#0e2224" transform="rotate(-5,281,146)"/>
<rect x="270" y="143" width="22" height="2" rx="1" fill="#2c5450" opacity="0.5" transform="rotate(-5,281,146)"/>
<!-- The doormat is NOT here any more: it used to sit on this strip above the
     rail, where it read as a plank floating over the rail line. It is now on
     the deck plane below the rail, after the lamps. -->
<!-- Rail line along the top of the deck -->
<path d="M106,170 L358,148" fill="none" stroke="#2c5450" stroke-width="2" stroke-linecap="round" opacity="0.85"/>
<!-- Rail stanchions -->
<rect x="128" y="160" width="2.4" height="10" fill="#2c5450" opacity="0.8"/>
<rect x="180" y="156" width="2.4" height="10" fill="#2c5450" opacity="0.8"/>
<rect x="234" y="151" width="2.4" height="10" fill="#2c5450" opacity="0.8"/>
<rect x="288" y="147" width="2.4" height="10" fill="#2c5450" opacity="0.8"/>
<rect x="340" y="143" width="2.4" height="10" fill="#2c5450" opacity="0.8"/>
<!-- Toppled mast, still attached, angled off toward the seabed -->
<path d="M250,152 L196,84" stroke="#173537" stroke-width="5" stroke-linecap="round"/>
<path d="M250,152 L196,84" stroke="#28524f" stroke-width="1.6" stroke-linecap="round" opacity="0.5"/>
<path d="M214,106 L246,98" stroke="#173537" stroke-width="3" stroke-linecap="round"/>
<!-- Rope hanging from the mast in loops that no longer go anywhere -->
<path d="M200,90 Q184,116 196,132 Q208,146 194,158" fill="none" stroke="#2a3a2c" stroke-width="1.6" opacity="0.75"><animate attributeName="d" values="M200,90 Q184,116 196,132 Q208,146 194,158;M200,90 Q188,116 192,132 Q204,146 198,158;M200,90 Q184,116 196,132 Q208,146 194,158" dur="10.71s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M228,101 Q244,124 232,140 Q222,152 234,162" fill="none" stroke="#2a3a2c" stroke-width="1.3" opacity="0.6"><animate attributeName="d" values="M228,101 Q244,124 232,140 Q222,152 234,162;M228,101 Q238,124 236,140 Q228,152 230,162;M228,101 Q244,124 232,140 Q222,152 234,162" dur="10.56s" repeatCount="indefinite" begin="1.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M356,150 Q372,168 360,182 Q350,192 362,200" fill="none" stroke="#2a3a2c" stroke-width="1.4" opacity="0.6"><animate attributeName="d" values="M356,150 Q372,168 360,182 Q350,192 362,200;M356,150 Q366,168 364,182 Q356,192 358,200;M356,150 Q372,168 360,182 Q350,192 362,200" dur="13.3s" repeatCount="indefinite" begin="3s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
` + wkxWreckOut('hull', WKX_OUT.w1) + `
<!-- SAND banked along the hull like a drift of snow -->
<path d="M0,246 Q60,232 130,236 Q160,238 186,244 Q140,222 116,206 Q90,192 44,206 Q16,216 0,232 Z" fill="url(#wreckSand1)" opacity="0.9"/>
<path d="M300,244 Q346,224 388,206 Q420,192 462,204 Q488,212 500,228 L500,260 L296,260 Z" fill="url(#wreckSand1)" opacity="0.9"/>
<path d="M0,250 Q120,240 250,246 Q380,252 500,242 L500,260 L0,260 Z" fill="#2f5158" opacity="0.75"/>
<!-- Sand crest highlights -->
<path d="M20,230 Q60,214 104,208" fill="none" stroke="#3d666c" stroke-width="1.4" opacity="0.5"/>
<path d="M396,206 Q436,198 476,210" fill="none" stroke="#3d666c" stroke-width="1.4" opacity="0.45"/>
` + wkxWreckOut('bed', WKX_OUT.w1) + `
<!-- AMBER LAMPS strung along the rail, the only warm thing down here -->
<path d="M124,158 Q152,166 178,154 Q206,162 232,149 Q260,157 286,145 Q314,153 338,141" fill="none" stroke="#2c5450" stroke-width="0.9" opacity="0.7"/>
<circle cx="152" cy="164" r="26" fill="url(#wreckLampG1)" opacity="0.55"><animate attributeName="opacity" values="0.4;0.65;0.45;0.6;0.4" dur="2.82s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="206" cy="160" r="24" fill="url(#wreckLampG1)" opacity="0.5"><animate attributeName="opacity" values="0.35;0.6;0.4;0.55;0.35" dur="2.7s" repeatCount="indefinite" begin="0.7s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="260" cy="155" r="26" fill="url(#wreckLampG1)" opacity="0.55"><animate attributeName="opacity" values="0.4;0.68;0.45;0.6;0.4" dur="4.07s" repeatCount="indefinite" begin="1.4s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="314" cy="151" r="24" fill="url(#wreckLampG1)" opacity="0.5"><animate attributeName="opacity" values="0.35;0.6;0.42;0.55;0.35" dur="2.73s" repeatCount="indefinite" begin="2.1s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<g fill="#F2C14E">
  <rect x="149" y="161" width="6" height="7" rx="1.6"><animate attributeName="opacity" values="0.75;1;0.82;0.95;0.75" dur="4.06s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></rect>
  <rect x="203" y="157" width="6" height="7" rx="1.6"><animate attributeName="opacity" values="0.7;1;0.8;0.92;0.7" dur="2.27s" repeatCount="indefinite" begin="0.7s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></rect>
  <rect x="257" y="152" width="6" height="7" rx="1.6"><animate attributeName="opacity" values="0.78;1;0.85;0.96;0.78" dur="3.85s" repeatCount="indefinite" begin="1.4s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></rect>
  <rect x="311" y="148" width="6" height="7" rx="1.6"><animate attributeName="opacity" values="0.72;1;0.8;0.94;0.72" dur="3.57s" repeatCount="indefinite" begin="2.1s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></rect>
</g>
<g fill="none" stroke="#8b6914" stroke-width="0.7" opacity="0.7">
  <rect x="148" y="160" width="8" height="9" rx="1.8"/>
  <rect x="202" y="156" width="8" height="9" rx="1.8"/>
  <rect x="256" y="151" width="8" height="9" rx="1.8"/>
  <rect x="310" y="147" width="8" height="9" rx="1.8"/>
</g>
<!-- THE DOORMAT, on the deck below the rail and clear of the last lamp,
     level despite everything, and THE CRAB standing on it, apparently in
     charge. Same helpers, scaled for distance, laid to the rail's slope.
     Contact shadows seat the mat on the deck and the crab on the mat. -->
<g transform="translate(345,154) rotate(-5) scale(0.76)">
<ellipse cx="0" cy="7.6" rx="36" ry="7.2" fill="#0a1a1e" opacity="0.4"/>
` + wMat(0, 0, MAT_W) + `
<ellipse cx="0" cy="3.4" rx="10" ry="2" fill="#0a1a1e" opacity="0.38"/>
` + wCrab(0, -4, CRAB_R, false) + `
</g>
<!-- Amber wash on the sand directly under the lamps -->
<ellipse cx="235" cy="228" rx="120" ry="16" fill="#F2C14E" opacity="0.07"><animate attributeName="opacity" values="0.04;0.1;0.04" dur="3.84s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></ellipse>
<!-- Drifting motes in the lamplight -->
<circle cx="180" cy="188" r="1" fill="#ffeaa7" opacity="0.3"><animate attributeName="cy" values="188;170;188" dur="10s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.12;0.35;0.12" dur="5.65s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="292" cy="176" r="1.2" fill="#ffeaa7" opacity="0.25"><animate attributeName="cy" values="176;158;176" dur="10.92s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.1;0.3;0.1" dur="7.62s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="96" cy="140" r="1" fill="#cfeee0" opacity="0.2"><animate attributeName="cy" values="140;120;140" dur="10.92s" repeatCount="indefinite" begin="3s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.07;0.24;0.07" dur="7.49s" repeatCount="indefinite" begin="3s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="420" cy="120" r="0.9" fill="#cfeee0" opacity="0.18"><animate attributeName="cy" values="120;100;120" dur="16.66s" repeatCount="indefinite" begin="1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.06;0.22;0.06" dur="5.76s" repeatCount="indefinite" begin="1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
` + wkxWreckOut('front', WKX_OUT.w1) + `
<!-- Cold vignette from the water itself, top corners -->
<rect x="0" y="0" width="500" height="46" fill="#07141a" opacity="0.18"/>
</svg>`;

// Scene 2: Fredward comes out of the hatch upside down, waving. Brass suit,
// huge polished faceplate, comic body language, warm light on the glass.
STORY_SCENES['wreck_2'] = `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="wreckWater2" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#1a4a55"/><stop offset="45%" stop-color="#133440"/><stop offset="100%" stop-color="#07141a"/>
  </linearGradient>
  <linearGradient id="wreckDeck2" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#20423f"/><stop offset="100%" stop-color="#0d2024"/>
  </linearGradient>
  <linearGradient id="wreckBrass2" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#c9962e"/><stop offset="45%" stop-color="#8b6914"/><stop offset="100%" stop-color="#5c4409"/>
  </linearGradient>
  <radialGradient id="wreckLampG2" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#ffd700" stop-opacity="0.55"/><stop offset="35%" stop-color="#F2C14E" stop-opacity="0.18"/><stop offset="100%" stop-color="#F2C14E" stop-opacity="0"/>
  </radialGradient>
  <filter id="wreckGlow2"><feGaussianBlur stdDeviation="2" result="b"/><feComposite in="SourceGraphic" in2="b" operator="over"/></filter>
`+ wDefs('2') +`</defs>
<rect width="500" height="260" fill="url(#wreckWater2)"/>
<!-- Light from far above -->
<polygon points="120,0 152,0 176,120 152,120" fill="#bfe6d8" opacity="0.06"><animate attributeName="opacity" values="0.03;0.09;0.03" dur="10.64s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></polygon>
<polygon points="330,0 358,0 336,130 314,130" fill="#bfe6d8" opacity="0.05"><animate attributeName="opacity" values="0.02;0.08;0.02" dur="8.8s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></polygon>
` + wkxDeck('far', WKX_DECK.w2) + `
<!-- Superstructure behind, silhouetted -->
<path d="M0,150 L60,146 L66,116 L118,112 L124,148 L200,144 L200,260 L0,260 Z" fill="#0d2028" opacity="0.7"/>
<path d="M410,140 L470,134 L476,104 L500,102 L500,260 L406,260 Z" fill="#0d2028" opacity="0.6"/>
` + wkxDeck('house', WKX_DECK.w2) + `
<!-- Deck plane, tilted because she is on her side -->
<path d="M0,196 L500,168 L500,260 L0,260 Z" fill="url(#wreckDeck2)"/>
<path d="M0,196 L500,168 L500,178 L0,206 Z" fill="#2c5450" opacity="0.4"/>
<path d="M0,214 L500,186" stroke="#0a1a1e" stroke-width="1" opacity="0.5"/>
<path d="M0,232 L500,206" stroke="#0a1a1e" stroke-width="1" opacity="0.4"/>
` + wkxDeck('deck', WKX_DECK.w2) + wkxDeck('posts', WKX_DECK.w2) + `
<!-- Rail along the far edge with amber lamps -->
<path d="M0,190 L500,162" fill="none" stroke="#2c5450" stroke-width="2" opacity="0.8"/>
<circle cx="72" cy="178" r="24" fill="url(#wreckLampG2)" opacity="0.5"><animate attributeName="opacity" values="0.35;0.6;0.42;0.55;0.35" dur="3.1s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="424" cy="158" r="24" fill="url(#wreckLampG2)" opacity="0.5"><animate attributeName="opacity" values="0.35;0.62;0.4;0.56;0.35" dur="3.16s" repeatCount="indefinite" begin="1.2s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<rect x="69" y="175" width="6" height="7" rx="1.6" fill="#F2C14E"><animate attributeName="opacity" values="0.75;1;0.82;0.95;0.75" dur="2.82s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></rect>
<rect x="421" y="155" width="6" height="7" rx="1.6" fill="#F2C14E"><animate attributeName="opacity" values="0.72;1;0.8;0.94;0.72" dur="3.56s" repeatCount="indefinite" begin="1.2s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></rect>
<!-- THE HATCH, open, ring of brass, and Fredward coming out of it head first -->
<ellipse cx="250" cy="188" rx="46" ry="15" fill="#07141a"/>
<ellipse cx="250" cy="188" rx="46" ry="15" fill="none" stroke="url(#wreckBrass2)" stroke-width="3"/>
<ellipse cx="250" cy="186" rx="42" ry="12" fill="none" stroke="#c9962e" stroke-width="0.8" opacity="0.4"/>
<!-- Hatch cover swung back -->
<path d="M292,184 L338,160 L344,168 L298,192 Z" fill="#1d3b3a"/>
<path d="M292,184 L338,160 L340,163 L294,187 Z" fill="#2c5450" opacity="0.6"/>
<!-- Warm light spilling out of the open hatch -->
<ellipse cx="250" cy="188" rx="40" ry="12" fill="#F2C14E" opacity="0.18"><animate attributeName="opacity" values="0.1;0.24;0.1" dur="2.86s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></ellipse>
<!-- FREDWARD, the approved model with the dive helmet on his own collar (same
     otter, same clothes, same scale as wreck_3: height 166). Just righted,
     boots still down in the hatch, waving. Placement on the outer group, the
     bob on an inner one. -->
<g><animateTransform attributeName="transform" type="translate" values="0,0;0,-5;0,0" dur="4.49s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1" additive="sum"/>
` + bcApprovedPlace('fredward', 'welcome', 250, 210, 166, false, { helmet: { hose: 'right' }, shadow: false }) + `
</g>
<!-- Front lip of the hatch, drawn over his boots so he stands IN it -->
<path d="M204,188 Q204,203 250,203 Q296,203 296,188 L296,196 Q296,212 250,212 Q204,212 204,196 Z" fill="#0d2024"/>
<path d="M204,188 Q204,203 250,203 Q296,203 296,188" fill="none" stroke="url(#wreckBrass2)" stroke-width="3"/>
<!-- Bubbles from the helmet valve -->
<circle cx="266" cy="26" r="2" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="26;-10" dur="4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.5;0" dur="4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="272" cy="30" r="1.4" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="30;-10" dur="4.7s" repeatCount="indefinite" begin="1.3s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.45;0" dur="4.7s" repeatCount="indefinite" begin="1.3s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="260" cy="22" r="1.6" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="22;-10" dur="7.38s" repeatCount="indefinite" begin="2.8s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.4;0" dur="7.38s" repeatCount="indefinite" begin="2.8s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<!-- The doormat and the crab, foreground left, unbothered -->
` + wMat(92, 238, MAT_W) + `
` + wCrab(92, 234, CRAB_R, false) + `
` + wkxDeck('front', WKX_DECK.w2) + `
<!-- Motes -->
<circle cx="160" cy="120" r="1" fill="#cfeee0" opacity="0.22"><animate attributeName="cy" values="120;102;120" dur="10.56s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.08;0.28;0.08" dur="6s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="380" cy="96" r="1.1" fill="#cfeee0" opacity="0.2"><animate attributeName="cy" values="96;76;96" dur="15.82s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.06;0.24;0.06" dur="6.37s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="330" cy="200" r="1" fill="#ffeaa7" opacity="0.25"><animate attributeName="cy" values="200;184;200" dur="12.7s" repeatCount="indefinite" begin="3s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.1;0.3;0.1" dur="4.2s" repeatCount="indefinite" begin="3s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
</svg>`;

// Scene 3: Close on the catalogue book, open on a bolted table. Hand-drawn
// creature pages, notes down the margin, water not touching it, his gloved
// hand turning a page.
STORY_SCENES['wreck_3'] = (function () {
// The approved Fredward, helmet on his own collar (Joshua 2026-10-25), mirrored
// so his pointing hand reaches toward the logbook on the table. Height 166 keeps
// the helmet top where the old rig's was, so the room's scale is unchanged.
return `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="wreckWater3" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#133440"/>
<stop offset="45%" stop-color="#133440"/>
<stop offset="100%" stop-color="#07141a"/>
</linearGradient><linearGradient id="wreckDeck3" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#20423f"/>
<stop offset="100%" stop-color="#0d2024"/>
</linearGradient><radialGradient id="wreckLampG3" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffd700" stop-opacity="0.55"/>
<stop offset="35%" stop-color="#F2C14E" stop-opacity="0.18"/>
<stop offset="100%" stop-color="#F2C14E" stop-opacity="0"/>
</radialGradient><linearGradient id="wSuit3" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#2e4a3c"/>
<stop offset="52%" stop-color="#40614e"/>
<stop offset="100%" stop-color="#22382e"/>
</linearGradient><linearGradient id="wBrass3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#c9962e"/>
<stop offset="50%" stop-color="#8b6914"/>
<stop offset="100%" stop-color="#5c4409"/>
</linearGradient><radialGradient id="wGlass3" cx="42%" cy="72%" r="82%"><stop offset="0%" stop-color="#3a5540" stop-opacity="0.95"/>
<stop offset="38%" stop-color="#1c3630" stop-opacity="0.95"/>
<stop offset="100%" stop-color="#0c2028" stop-opacity="0.98"/>
</radialGradient><radialGradient id="wreckBookLit3" cx="42%" cy="56%" r="60%"><stop offset="0%" stop-color="#ffeaa7" stop-opacity="0.3"/>
<stop offset="45%" stop-color="#F2C14E" stop-opacity="0.09"/>
<stop offset="100%" stop-color="#07141a" stop-opacity="0"/>
</radialGradient></defs>
`
  // THE CABIN, shared by every book-table scene (wCabin)
  + wCabin('3', { deckY: 236, lampX: 148, lit: [42, 56], portX: 374, portY: 78 })
  + `
<g transform="translate(168,196)"><path d="M-125,0 L125,0 L132,10.5 L-132,10.5 Z" fill="#1d3b3a"/>
<path d="M-125,0 L125,0 L125,2.75 L-125,2.75 Z" fill="#2c5450" opacity="0.6"/>
<rect x="-93.75" y="10.5" width="7.5" height="30" fill="#173537"/>
<rect x="86.25" y="10.5" width="7.5" height="30" fill="#173537"/>
<rect x="-100.5" y="37" width="21" height="3.5" rx="1" fill="#5c4409" opacity="0.8"/>
<rect x="79.5" y="37" width="21" height="3.5" rx="1" fill="#5c4409" opacity="0.8"/>
</g>
<g transform="translate(186,194)"><path d="M-46.2,6.93 L46.2,6.93 L45.28,0 L-45.28,0 Z" fill="#8a7a4c"/>
<path d="M-45.28,0 L45.28,0 L44.35,-2.08 L-44.35,-2.08 Z" fill="#a5945f"/>
<path d="M-44.35,2.08 L44.35,2.08 M-44.35,4.3 L44.35,4.3" stroke="#6d5f38" stroke-width="0.37" opacity="0.55"/>
<path d="M-43.43,-2.08 Q-20.79,-5.57 0,-4.02 L0,-38.81 Q-20.79,-41.14 -43.43,-34.15 Z" fill="#e8dcae"/>
<path d="M0,-4.02 Q20.79,-5.57 43.43,-2.08 L43.43,-34.15 Q20.79,-41.14 0,-38.81 Z" fill="#ddd0a0"/>
<path d="M0,-38.81 L0,-4.02" stroke="#8a7a4c" stroke-width="1.11" opacity="0.5"/>
<g stroke="#3a2e12" stroke-width="0.42" opacity="0.45"><path d="M-37.88,-10.87 L-7.39,-11.25"/>
<path d="M7.39,-11.25 L37.88,-10.87"/>
<path d="M-37.88,-15.14 L-7.39,-15.52"/>
<path d="M7.39,-15.52 L37.88,-15.14"/>
<path d="M-37.88,-19.4 L-7.39,-19.79"/>
<path d="M7.39,-19.79 L37.88,-19.4"/>
<path d="M-37.88,-23.67 L-7.39,-24.06"/>
<path d="M7.39,-24.06 L37.88,-23.67"/>
</g>
<path d="M-33.26,-27.94 Q-23.1,-34.15 -13.86,-28.33 Q-5.54,-23.28 1.85,-28.72" fill="none" stroke="#3a2e12" stroke-width="0.83" stroke-linecap="round"/>
<ellipse cx="22.18" cy="-26.39" rx="6.47" ry="4.25" fill="none" stroke="#3a2e12" stroke-width="0.74"/>
<path d="M15.25,-27.17 L11.09,-30.27 M29.11,-27.17 L33.26,-30.27 M17.56,-22.51 L15.25,-18.24 M26.8,-22.51 L29.11,-18.24" stroke="#3a2e12" stroke-width="0.55" stroke-linecap="round"/>
</g>
`
  + bcApprovedPlace('fredward', 'observe', 292, 236, 166, true, { helmet: { hose: 'right' } })
  // air hose carried on past the model's end (213,12) and out of frame, same
  // tangent, width and dash phase, so it does not stop short of the edge
  + '<path d="M212.9,12.2 L180.6,-12" fill="none" stroke="#2c2a22" stroke-width="5.97" stroke-linecap="round"/>'
  + '<path d="M212.9,12.2 L180.6,-12" fill="none" stroke="#4d4a3c" stroke-width="3.36" stroke-linecap="round" stroke-dasharray="2.24 2.61" stroke-dashoffset="0.19"/>'
  + `
<circle cx="308" cy="49.349999999999994" r="1.7" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="49.349999999999994;-10" dur="7.45s" repeatCount="indefinite" begin="1s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/>
<animate attributeName="opacity" values="0;0.42;0" dur="7.45s" repeatCount="indefinite" begin="1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
<circle cx="302" cy="43.349999999999994" r="1.2" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="43.349999999999994;-10" dur="7s" repeatCount="indefinite" begin="3.4s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/>
<animate attributeName="opacity" values="0;0.36;0" dur="7s" repeatCount="indefinite" begin="3.4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
<rect x="70" y="188" width="34" height="2.6" rx="1.3" fill="#7a5a18" transform="rotate(-3,87,189)"/>
<path d="M104,188 L110,189.4 L104,190.8 Z" fill="#2a2a2a" transform="rotate(-3,87,189)"/>
<rect x="248" y="180" width="11" height="13" rx="2" fill="#0e2224"/>
<rect x="248" y="180" width="11" height="4" rx="2" fill="#1a3a3c"/>
<rect x="251" y="176" width="5" height="5" rx="1" fill="#5c4409"/>
<g transform="translate(120,184)"><circle cx="0" cy="0" r="8" fill="#123038" opacity="0.5"/>
<circle cx="0" cy="0" r="8" fill="none" stroke="url(#wBrass3)" stroke-width="2"/>
<path d="M6,6 L14,13" stroke="url(#wBrass3)" stroke-width="2.6" stroke-linecap="round"/>
</g>
<circle cx="96" cy="70" r="1" fill="#ffeaa7" opacity="0.2"><animate attributeName="cy" values="70;52;70" dur="10.71s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
<animate attributeName="opacity" values="0.07;0.26;0.07" dur="4.32s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
<circle cx="352" cy="52" r="1.2" fill="#ffeaa7" opacity="0.2"><animate attributeName="cy" values="52;34;52" dur="14.63s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
<animate attributeName="opacity" values="0.07;0.26;0.07" dur="4.84s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
<circle cx="468" cy="118" r="1" fill="#cfeee0" opacity="0.2"><animate attributeName="cy" values="118;100;118" dur="12s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
<animate attributeName="opacity" values="0.07;0.26;0.07" dur="6.78s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
<circle cx="34" cy="104" r="0.9" fill="#cfeee0" opacity="0.2"><animate attributeName="cy" values="104;86;104" dur="11.83s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
<animate attributeName="opacity" values="0.07;0.26;0.07" dur="8.26s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
` + wkxCabFront(392) + `
</svg>`;
})();

// Scene 4: Fredward with his palm flat on the open book, holding your eye,
// the one moment he is making a case. The book magnificent. Whole deck behind.
STORY_SCENES['wreck_4'] = (function () {
// Same room, same light, same Fredward as wreck_3 (Joshua 2026-10-25: "consistent
// with wreck_3"): the approved model in the dive helmet at height 166 on the
// 236/228 deck, the book lit from the lamp hung over the table. 'explain' puts
// his open palm down over the page.
return `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="wreckWater4" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#133440"/>
<stop offset="45%" stop-color="#133440"/>
<stop offset="100%" stop-color="#07141a"/>
</linearGradient><linearGradient id="wreckDeck4" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#20423f"/>
<stop offset="100%" stop-color="#0d2024"/>
</linearGradient><radialGradient id="wreckLampG4" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffd700" stop-opacity="0.55"/>
<stop offset="35%" stop-color="#F2C14E" stop-opacity="0.18"/>
<stop offset="100%" stop-color="#F2C14E" stop-opacity="0"/>
</radialGradient><radialGradient id="wreckBookLit4" cx="49%" cy="56%" r="60%"><stop offset="0%" stop-color="#ffeaa7" stop-opacity="0.3"/>
<stop offset="45%" stop-color="#F2C14E" stop-opacity="0.09"/>
<stop offset="100%" stop-color="#07141a" stop-opacity="0"/>
</radialGradient></defs>
`
  // THE CABIN, shared by every book-table scene (wCabin)
  + wCabin('4', { deckY: 236, lampX: 232, lit: [49, 56], portX: 136, portY: 78 })
  + `
<g transform="translate(246,196)"><path d="M-118,0 L118,0 L124.61,9.91 L-124.61,9.91 Z" fill="#1d3b3a"/>
<path d="M-118,0 L118,0 L118,2.6 L-118,2.6 Z" fill="#2c5450" opacity="0.6"/>
<rect x="-88.5" y="9.91" width="7.08" height="30" fill="#173537"/>
<rect x="81.42" y="9.91" width="7.08" height="30" fill="#173537"/>
<rect x="-94.87" y="36.61" width="19.82" height="3.3" rx="1" fill="#5c4409" opacity="0.8"/>
<rect x="75.05" y="36.61" width="19.82" height="3.3" rx="1" fill="#5c4409" opacity="0.8"/>
</g>
<g transform="translate(246,194)"><path d="M-46.2,6.93 L46.2,6.93 L45.28,0 L-45.28,0 Z" fill="#8a7a4c"/>
<path d="M-45.28,0 L45.28,0 L44.35,-2.08 L-44.35,-2.08 Z" fill="#a5945f"/>
<path d="M-44.35,2.08 L44.35,2.08 M-44.35,4.3 L44.35,4.3" stroke="#6d5f38" stroke-width="0.37" opacity="0.55"/>
<path d="M-43.43,-2.08 Q-20.79,-5.57 0,-4.02 L0,-38.81 Q-20.79,-41.14 -43.43,-34.15 Z" fill="#e8dcae"/>
<path d="M0,-4.02 Q20.79,-5.57 43.43,-2.08 L43.43,-34.15 Q20.79,-41.14 0,-38.81 Z" fill="#ddd0a0"/>
<path d="M0,-38.81 L0,-4.02" stroke="#8a7a4c" stroke-width="1.11" opacity="0.5"/>
<g stroke="#3a2e12" stroke-width="0.42" opacity="0.45"><path d="M-37.88,-10.87 L-7.39,-11.25"/>
<path d="M7.39,-11.25 L37.88,-10.87"/>
<path d="M-37.88,-15.14 L-7.39,-15.52"/>
<path d="M7.39,-15.52 L37.88,-15.14"/>
<path d="M-37.88,-19.4 L-7.39,-19.79"/>
<path d="M7.39,-19.79 L37.88,-19.4"/>
<path d="M-37.88,-23.67 L-7.39,-24.06"/>
<path d="M7.39,-24.06 L37.88,-23.67"/>
</g>
<path d="M-33.26,-27.94 Q-23.1,-34.15 -13.86,-28.33 Q-5.54,-23.28 1.85,-28.72" fill="none" stroke="#3a2e12" stroke-width="0.83" stroke-linecap="round"/>
<ellipse cx="22.18" cy="-26.39" rx="6.47" ry="4.25" fill="none" stroke="#3a2e12" stroke-width="0.74"/>
<path d="M15.25,-27.17 L11.09,-30.27 M29.11,-27.17 L33.26,-30.27 M17.56,-22.51 L15.25,-18.24 M26.8,-22.51 L29.11,-18.24" stroke="#3a2e12" stroke-width="0.55" stroke-linecap="round"/>
</g>
<ellipse cx="246" cy="175.67" rx="46.2" ry="18.48" fill="#ffeaa7" opacity="0.09"><animate attributeName="opacity" values="0.05;0.13;0.05" dur="3.64s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</ellipse>
`
  + bcApprovedPlace('fredward', 'explain', 310, 234, 166, false, { helmet: { hose: 'right' } })
  // air hose carried on past the model's end (389,10) and out of frame, same
  // tangent, width and dash phase
  + '<path d="M389.1,10.2 L418.7,-12" fill="none" stroke="#2c2a22" stroke-width="5.97" stroke-linecap="round"/>'
  + '<path d="M389.1,10.2 L418.7,-12" fill="none" stroke="#4d4a3c" stroke-width="3.36" stroke-linecap="round" stroke-dasharray="2.24 2.61" stroke-dashoffset="0.19"/>'
  + `
<circle cx="314" cy="46" r="1.7" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="46;-10" dur="7.11s" repeatCount="indefinite" begin="0s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/>
<animate attributeName="opacity" values="0;0.42;0" dur="7.11s" repeatCount="indefinite" begin="0s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
<circle cx="308" cy="40" r="1.2" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="40;-10" dur="7.49s" repeatCount="indefinite" begin="2.4s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/>
<animate attributeName="opacity" values="0;0.36;0" dur="7.49s" repeatCount="indefinite" begin="2.4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
<circle cx="90" cy="110" r="1" fill="#cfeee0" opacity="0.2"><animate attributeName="cy" values="110;92;110" dur="11.52s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
<animate attributeName="opacity" values="0.07;0.26;0.07" dur="7.98s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
<circle cx="400" cy="90" r="1.1" fill="#cfeee0" opacity="0.2"><animate attributeName="cy" values="90;72;90" dur="12.32s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
<animate attributeName="opacity" values="0.07;0.26;0.07" dur="7s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
<circle cx="200" cy="60" r="1" fill="#ffeaa7" opacity="0.2"><animate attributeName="cy" values="60;42;60" dur="11.3s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
<animate attributeName="opacity" values="0.07;0.26;0.07" dur="4.55s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
` + wkxCabFront(392) + `
</svg>`;
})();

// Scene 5: Fredward propped against the rail mid-explanation, hands open and
// deliberately still, not reaching for anything. The step is about asking
// rather than chasing, so the water behind him is EMPTY. No creature in frame,
// deliberately: nothing is being approached and nothing is approaching.
STORY_SCENES['wreck_5'] = (function () {
return `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="wreckWater5" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#133440"/>
<stop offset="55%" stop-color="#0d2028"/>
<stop offset="100%" stop-color="#07141a"/>
</linearGradient><linearGradient id="wreckDeck5" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#20423f"/>
<stop offset="100%" stop-color="#0d2024"/>
</linearGradient><radialGradient id="wreckLampG5" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffd700" stop-opacity="0.55"/>
<stop offset="35%" stop-color="#F2C14E" stop-opacity="0.18"/>
<stop offset="100%" stop-color="#F2C14E" stop-opacity="0"/>
</radialGradient><linearGradient id="wSuit5" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#2e4a3c"/>
<stop offset="52%" stop-color="#40614e"/>
<stop offset="100%" stop-color="#22382e"/>
</linearGradient><linearGradient id="wBrass5" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#c9962e"/>
<stop offset="50%" stop-color="#8b6914"/>
<stop offset="100%" stop-color="#5c4409"/>
</linearGradient><radialGradient id="wGlass5" cx="42%" cy="72%" r="82%"><stop offset="0%" stop-color="#3a5540" stop-opacity="0.95"/>
<stop offset="38%" stop-color="#1c3630" stop-opacity="0.95"/>
<stop offset="100%" stop-color="#0c2028" stop-opacity="0.98"/>
</radialGradient><radialGradient id="wreckPool5" cx="50%" cy="62%" r="54%"><stop offset="0%" stop-color="#F2C14E" stop-opacity="0.14"/>
<stop offset="70%" stop-color="#F2C14E" stop-opacity="0.03"/>
<stop offset="100%" stop-color="#07141a" stop-opacity="0"/>
</radialGradient></defs>
`
  // THE CABIN, shared by every book-table scene (wCabin); the "rail" he props
  // himself against is the cabin's wainscot rail
  // with wreck_3's table at wreck_3's size, cropped by the left edge so it
  // stays clear of him rather than shrunk
  + wCabin('5', { deckY: 218, lampX: 66, lit: [13, 64], portX: 374, portY: 70, crate: false, life: false, table: { x: 40, floor: 218 } })
  // The approved Fredward in the dive helmet at wreck_3's scale, by the rail,
  // hands open mid-explanation. The model emits his contact shadow.
  + wDiver('explain', 240, 224, 166, false, 'right')
  + `
<circle cx="248" cy="31.349999999999994" r="1.7" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="31.349999999999994;-10" dur="5.38s" repeatCount="indefinite" begin="0.6s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/>
<animate attributeName="opacity" values="0;0.42;0" dur="5.38s" repeatCount="indefinite" begin="0.6s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
<circle cx="242" cy="25.349999999999994" r="1.2" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="25.349999999999994;-10" dur="6.16s" repeatCount="indefinite" begin="3s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/>
<animate attributeName="opacity" values="0;0.36;0" dur="6.16s" repeatCount="indefinite" begin="3s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
` + wMat(422, 236, MAT_W) + `
` + wCrab(422, 232, CRAB_R, false) + `
<circle cx="200" cy="90" r="1" fill="#ffeaa7" opacity="0.2"><animate attributeName="cy" values="90;72;90" dur="12.43s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
<animate attributeName="opacity" values="0.07;0.26;0.07" dur="5.01s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
<circle cx="112" cy="140" r="1.1" fill="#ffeaa7" opacity="0.2"><animate attributeName="cy" values="140;122;140" dur="16.51s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
<animate attributeName="opacity" values="0.07;0.26;0.07" dur="5.46s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
<circle cx="300" cy="46" r="0.9" fill="#cfeee0" opacity="0.2"><animate attributeName="cy" values="46;28;46" dur="14.98s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
<animate attributeName="opacity" values="0.07;0.26;0.07" dur="8.33s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
` + wkxCabFront(108, true) + `
</svg>`;
})();


// Scene 6: The lure held flat on two palms. Hero prop shot. Every part of it
// is a named thing a man bent by hand and did not get quite right: a coat
// hanger of brass wire twisted closed at the top, three glass floats threaded
// on it, a length of knotted fishing line wound round the frame, and one small
// brass bell with a flat spot where it has been dropped.
STORY_SCENES['wreck_6'] = (function () {
  // Close shot. The composition is anchored on the HANDS, since that is what
  // the shot is about.
  // The approved Fredward in his own clothes, dive helmet seated on the collar
  // his model already wears (Joshua 2026-10-25: same otter as the dry scenes,
  // not a generic suit with his face in the port). 'cradle' is the held-object
  // pose: the cage goes down between F.behind and F.front, so his hands close
  // over it. Scale puts the helmet just inside the top of frame.
  var F = bcApprovedHold('fredward', 'cradle', 246.8, 318.7, 284.8, false, { helmet: { hose: 'right' } });
  return `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="wreckWater6" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#133440"/>
<stop offset="60%" stop-color="#0d2028"/>
<stop offset="100%" stop-color="#07141a"/>
</linearGradient><radialGradient id="wreckLureLit6" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#ffeaa7" stop-opacity="0.24"/>
<stop offset="50%" stop-color="#F2C14E" stop-opacity="0.07"/>
<stop offset="100%" stop-color="#07141a" stop-opacity="0"/>
</radialGradient><linearGradient id="wSuit6" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#2e4a3c"/>
<stop offset="52%" stop-color="#40614e"/>
<stop offset="100%" stop-color="#22382e"/>
</linearGradient><linearGradient id="wBrass6" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#c9962e"/>
<stop offset="50%" stop-color="#8b6914"/>
<stop offset="100%" stop-color="#5c4409"/>
</linearGradient><radialGradient id="wGlass6" cx="42%" cy="72%" r="82%"><stop offset="0%" stop-color="#3a5540" stop-opacity="0.95"/>
<stop offset="38%" stop-color="#1c3630" stop-opacity="0.95"/>
<stop offset="100%" stop-color="#0c2028" stop-opacity="0.98"/>
</radialGradient></defs>
<rect width="500" height="260" fill="url(#wreckWater6)"/>
<rect width="500" height="260" fill="url(#wreckLureLit6)"/>
<rect x="0" y="0" width="500" height="128" fill="#07141a" opacity="0.5"/>
<path d="M0,126 L500,122" stroke="#1a4a55" stroke-width="1.2" opacity="0.25"/>
<rect x="430" y="86" width="70" height="46" rx="2" fill="#0f2528" opacity="0.6"/>
` + wkxCabSoft6() + `
<path d="M34,20 Q14,48 32,68 Q48,84 28,102" fill="none" stroke="#2a3a2c" stroke-width="2.4" opacity="0.35"><animate attributeName="d" values="M34,20 Q14,48 32,68 Q48,84 28,102;M34,20 Q20,48 28,68 Q44,84 32,102;M34,20 Q14,48 32,68 Q48,84 28,102" dur="10.56s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</path>
`
    + F.behind
    // THE LURE, from the shared helper so it is the same object in 7 and return_4
    + wLure('6', 250, 175, 0.40)
    + F.front + `
<ellipse cx="250" cy="191.6" rx="56" ry="20" fill="#F2C14E" opacity="0.05"><animate attributeName="opacity" values="0.03;0.09;0.03" dur="5.08s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</ellipse>
<circle cx="140" cy="62" r="1" fill="#ffeaa7" opacity="0.2"><animate attributeName="cy" values="62;44;62" dur="8.4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
<animate attributeName="opacity" values="0.07;0.26;0.07" dur="5.35s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
<circle cx="366" cy="48" r="1.1" fill="#ffeaa7" opacity="0.2"><animate attributeName="cy" values="48;30;48" dur="14.28s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
<animate attributeName="opacity" values="0.07;0.26;0.07" dur="5.76s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
<circle cx="64" cy="100" r="0.9" fill="#cfeee0" opacity="0.2"><animate attributeName="cy" values="100;82;100" dur="17.29s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
<animate attributeName="opacity" values="0.07;0.26;0.07" dur="5.72s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
<circle cx="452" cy="74" r="0.9" fill="#cfeee0" opacity="0.2"><animate attributeName="cy" values="74;56;74" dur="14s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
<animate attributeName="opacity" values="0.07;0.26;0.07" dur="7.91s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
</svg>`;
})();

// Scene 7: The lure changing hands. Both figures, mid-deck.
STORY_SCENES['wreck_7'] = (function () {
// The approved Fredward at wreck_3's scale, 'cradle': the lure goes down
// between F.behind and F.front so his hands close over it, held out to you.
// The lure is wreck_6's, from wLure. Strictly proportional it would be 0.23
// and lost against his vest at this distance, so it is nudged up to 0.30.
var FX7 = 226, FL7 = 228, FH7 = 166, s7 = FH7 / 445;
var F7 = bcApprovedHold('fredward', 'cradle', FX7, FL7, FH7, false, { helmet: { hose: 'right' } });
// Held a little forward of his chest toward the player, with a dark backing
// and rim so it reads against the pale vest; the player's arm ends at it.
var lure7 = wLure('7', wn(FX7 + 5 * s7 + 8), wn(FL7 - 198 * s7 - 26.6 * s7), wn(0.30), { rim: true });
return `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="wreckWater7" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1a4a55"/>
<stop offset="45%" stop-color="#133440"/>
<stop offset="100%" stop-color="#07141a"/>
</linearGradient><linearGradient id="wreckDeck7" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#20423f"/>
<stop offset="100%" stop-color="#0d2024"/>
</linearGradient><radialGradient id="wreckLampG7" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffd700" stop-opacity="0.55"/>
<stop offset="35%" stop-color="#F2C14E" stop-opacity="0.18"/>
<stop offset="100%" stop-color="#F2C14E" stop-opacity="0"/>
</radialGradient><linearGradient id="wSuit7" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#2e4a3c"/>
<stop offset="52%" stop-color="#40614e"/>
<stop offset="100%" stop-color="#22382e"/>
</linearGradient><linearGradient id="wBrass7" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#c9962e"/>
<stop offset="50%" stop-color="#8b6914"/>
<stop offset="100%" stop-color="#5c4409"/>
</linearGradient><radialGradient id="wGlass7" cx="42%" cy="72%" r="82%"><stop offset="0%" stop-color="#3a5540" stop-opacity="0.95"/>
<stop offset="38%" stop-color="#1c3630" stop-opacity="0.95"/>
<stop offset="100%" stop-color="#0c2028" stop-opacity="0.98"/>
</radialGradient></defs>
`
  // THE CABIN, shared by every book-table scene (wCabin)
  // with wreck_3's table at wreck_3's size, cropped by the left edge
  + wCabin('7', { deckY: 222, lampX: 52, lit: [11, 66], portX: 420, portY: 72, sketchX: 140, crate: false, table: { x: 30, floor: 222 } })
  + `
`
  + F7.behind + wDiveHose(FX7, FL7, FH7, false, 'right') + lure7 + F7.front
  + `
<circle cx="232" cy="39.349999999999994" r="1.7" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="39.349999999999994;-10" dur="5.6s" repeatCount="indefinite" begin="1s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/>
<animate attributeName="opacity" values="0;0.42;0" dur="5.6s" repeatCount="indefinite" begin="1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
<circle cx="226" cy="33.349999999999994" r="1.2" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="33.349999999999994;-10" dur="6.37s" repeatCount="indefinite" begin="3.4s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/>
<animate attributeName="opacity" values="0;0.36;0" dur="6.37s" repeatCount="indefinite" begin="3.4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
`
  // THE PLAYER: the approved Webby in the dive helmet (decision desk: the
  // player is always Webby), at Fredward's height and on his deck, facing him,
  // one hand reaching up under the lure he is being given. Drawn after the
  // lure so the hand comes in front of it.
  + wWebbyDiver('reach', 314, 237, 166, true, 'left')
  + `
<circle cx="304" cy="46" r="1.7" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="46;-10" dur="4.7s" repeatCount="indefinite" begin="2.2s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/>
<animate attributeName="opacity" values="0;0.42;0" dur="4.7s" repeatCount="indefinite" begin="2.2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
<circle cx="298" cy="40" r="1.2" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="40;-10" dur="8.33s" repeatCount="indefinite" begin="4.6s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/>
<animate attributeName="opacity" values="0;0.36;0" dur="8.33s" repeatCount="indefinite" begin="4.6s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
` + wMat(126, 244, MAT_W) + `
` + wCrab(126, 240, CRAB_R, false) + `
<circle cx="120" cy="88" r="1" fill="#ffeaa7" opacity="0.2"><animate attributeName="cy" values="88;70;88" dur="9.24s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
<animate attributeName="opacity" values="0.07;0.26;0.07" dur="5.89s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
<circle cx="430" cy="100" r="1.1" fill="#cfeee0" opacity="0.2"><animate attributeName="cy" values="100;82;100" dur="15.47s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
<animate attributeName="opacity" values="0.07;0.26;0.07" dur="6.24s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
<circle cx="272" cy="50" r="0.9" fill="#cfeee0" opacity="0.2"><animate attributeName="cy" values="50;32;50" dur="18.62s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
<animate attributeName="opacity" values="0.07;0.26;0.07" dur="6.16s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
</circle>
` + wkxCabFront(396) + `
</svg>`;
})();

// Scene 8: Fredward turned away, looking down the length of his own wreck,
// smiling. Player figure small and still in the foreground.
// DELIBERATE, DO NOT "IMPROVE": the lamps here use the same colours, radii and
// flicker timings as wreck_1 and wreck_7. There is no glow pool, no vignette,
// no spotlight and no centring. Fredward is off-centre and small, turned away,
// lit by nothing but the same rail lamps that light the rest of the deck. The
// frame must look exactly as warm as every other scene in this file. Every bit
// of the cold is composition: he is facing away down his own hull, and the
// player is stopped at the near end of it.
STORY_SCENES['wreck_8'] = `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="wreckWater8" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#1a4a55"/><stop offset="42%" stop-color="#133440"/><stop offset="100%" stop-color="#07141a"/>
  </linearGradient>
  <linearGradient id="wreckShaft8" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#bfe6d8" stop-opacity="0.16"/><stop offset="100%" stop-color="#133440" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="wreckDeck8" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#20423f"/><stop offset="100%" stop-color="#0d2024"/>
  </linearGradient>
  <linearGradient id="wreckHull8" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#1d3b3a"/><stop offset="100%" stop-color="#0a1a1e"/>
  </linearGradient>
  <linearGradient id="wreckSand8" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#2f5158"/><stop offset="100%" stop-color="#16333a"/>
  </linearGradient>
  <radialGradient id="wreckLampG8" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#ffd700" stop-opacity="0.55"/><stop offset="35%" stop-color="#F2C14E" stop-opacity="0.18"/><stop offset="100%" stop-color="#F2C14E" stop-opacity="0"/>
  </radialGradient>
</defs>
<rect width="500" height="260" fill="url(#wreckWater8)"/>
<!-- Same caustics as wreck_1 -->
<polygon points="70,0 100,0 138,150 118,150" fill="url(#wreckShaft8)" opacity="0.6"><animate attributeName="opacity" values="0.35;0.7;0.35" dur="8s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></polygon>
<polygon points="250,0 288,0 262,160 238,160" fill="url(#wreckShaft8)" opacity="0.5"><animate attributeName="opacity" values="0.28;0.6;0.28" dur="11.3s" repeatCount="indefinite" begin="2.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></polygon>
<polygon points="400,0 424,0 388,140 370,140" fill="url(#wreckShaft8)" opacity="0.45"><animate attributeName="opacity" values="0.22;0.55;0.22" dur="8.19s" repeatCount="indefinite" begin="1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></polygon>
` + wkxDeck('far', WKX_DECK.w8) + `
<!-- The deck running away to the right: the whole length of his wreck -->
<path d="M0,150 L500,116 L500,160 L0,196 Z" fill="#0d2028" opacity="0.6"/>
<path d="M0,196 L500,160 L500,260 L0,260 Z" fill="url(#wreckDeck8)"/>
<path d="M0,196 L500,160 L500,168 L0,204 Z" fill="#2c5450" opacity="0.35"/>
<path d="M0,218 L500,180 M0,240 L500,198" stroke="#0a1a1e" stroke-width="1" opacity="0.4"/>
` + wkxDeck('deck', WKX_DECK.w8) + `
<!-- Far superstructure and the broken bow, going off into the green -->
<path d="M330,142 L372,138 L376,112 L418,108 L422,136 L458,134 L458,152 L328,158 Z" fill="#0d2028" opacity="0.7"/>
<path d="M458,134 Q480,128 500,134 L500,150 L458,152 Z" fill="url(#wreckHull8)" opacity="0.75"/>
<path d="M406,108 L382,54" stroke="#173537" stroke-width="4" stroke-linecap="round" opacity="0.75"/>
<path d="M384,60 Q370,80 380,94" fill="none" stroke="#2a3a2c" stroke-width="1.6" opacity="0.5"><animate attributeName="d" values="M384,60 Q370,80 380,94;M384,60 Q374,80 376,94;M384,60 Q370,80 380,94" dur="12.7s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<!-- Sand banked along the far side, same as wreck_1 -->
<path d="M320,162 Q372,148 424,142 Q466,136 500,146 L500,164 L320,174 Z" fill="url(#wreckSand8)" opacity="0.75"/>
<path d="M400,146 Q436,140 470,150" fill="none" stroke="#3d666c" stroke-width="1.3" opacity="0.4"/>
` + wkxDeck('house', WKX_DECK.w8) + wkxDeck('posts', WKX_DECK.w8) + `
<!-- Rail with the lamp string, running the whole length away from us -->
<path d="M0,178 L500,142" fill="none" stroke="#2c5450" stroke-width="2" opacity="0.8"/>
<path d="M0,184 Q46,192 92,182 Q140,190 186,178 Q234,186 280,172 Q328,180 374,164 Q420,172 466,156" fill="none" stroke="#2c5450" stroke-width="0.9" opacity="0.6"/>
<!-- LAMPS. Exactly the wreck_1 values: same fill, same radii, same timings. -->
<circle cx="46" cy="190" r="26" fill="url(#wreckLampG8)" opacity="0.55"><animate attributeName="opacity" values="0.4;0.65;0.45;0.6;0.4" dur="2.69s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="152" cy="182" r="24" fill="url(#wreckLampG8)" opacity="0.5"><animate attributeName="opacity" values="0.35;0.6;0.4;0.55;0.35" dur="2.89s" repeatCount="indefinite" begin="0.7s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="258" cy="174" r="26" fill="url(#wreckLampG8)" opacity="0.55"><animate attributeName="opacity" values="0.4;0.68;0.45;0.6;0.4" dur="4.28s" repeatCount="indefinite" begin="1.4s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="358" cy="166" r="24" fill="url(#wreckLampG8)" opacity="0.5"><animate attributeName="opacity" values="0.35;0.6;0.42;0.55;0.35" dur="2.88s" repeatCount="indefinite" begin="2.1s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="450" cy="158" r="22" fill="url(#wreckLampG8)" opacity="0.48"><animate attributeName="opacity" values="0.32;0.58;0.4;0.52;0.32" dur="3.86s" repeatCount="indefinite" begin="1.1s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<g fill="#F2C14E">
  <rect x="43" y="187" width="6" height="7" rx="1.6"><animate attributeName="opacity" values="0.75;1;0.82;0.95;0.75" dur="2.82s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></rect>
  <rect x="149" y="179" width="6" height="7" rx="1.6"><animate attributeName="opacity" values="0.7;1;0.8;0.92;0.7" dur="2.7s" repeatCount="indefinite" begin="0.7s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></rect>
  <rect x="255" y="171" width="6" height="7" rx="1.6"><animate attributeName="opacity" values="0.78;1;0.85;0.96;0.78" dur="4.07s" repeatCount="indefinite" begin="1.4s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></rect>
  <rect x="355" y="163" width="6" height="7" rx="1.6"><animate attributeName="opacity" values="0.72;1;0.8;0.94;0.72" dur="2.73s" repeatCount="indefinite" begin="2.1s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></rect>
  <rect x="447.4" y="155" width="5.4" height="6.4" rx="1.5"><animate attributeName="opacity" values="0.7;1;0.78;0.92;0.7" dur="3.68s" repeatCount="indefinite" begin="1.1s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></rect>
</g>
<g fill="none" stroke="#8b6914" stroke-width="0.7" opacity="0.7">
  <rect x="42" y="186" width="8" height="9" rx="1.8"/>
  <rect x="148" y="178" width="8" height="9" rx="1.8"/>
  <rect x="254" y="170" width="8" height="9" rx="1.8"/>
  <rect x="354" y="162" width="8" height="9" rx="1.8"/>
</g>
<!-- Same broad amber wash on the sand as wreck_1, no stronger, not centred -->
<ellipse cx="235" cy="222" rx="120" ry="16" fill="#F2C14E" opacity="0.07"><animate attributeName="opacity" values="0.04;0.1;0.04" dur="3.36s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></ellipse>
<!-- Deck furniture down the length: crates, coiled rope. The book table is
     not out here: it stands in the cabin (decision desk 2026-10-25, wCabin). -->
<rect x="298" y="172" width="28" height="20" rx="2" fill="#1d3b3a"/>
<rect x="298" y="172" width="28" height="5" rx="2" fill="#2c5450" opacity="0.55"/>
<ellipse cx="392" cy="170" rx="13" ry="4.2" fill="none" stroke="#2a3a2c" stroke-width="1.7" opacity="0.55"/>
<ellipse cx="392" cy="167.8" rx="9" ry="3.2" fill="none" stroke="#2a3a2c" stroke-width="1.3" opacity="0.45"/>
<!-- FREDWARD. Off centre, mid-size, turned away down the deck. Lit by the
     rail lamps and nothing else: no halo of his own.
     2026-10-25: the approved model in the dive helmet, 'observe', facing
     right down the hull. It was a hand-built brass sphere seen from behind;
     the approved cast has no back view, so he is turned three-quarters to
     his ship instead. Kept small (96, against 166 in the close scenes) and
     aside, standing further down the deck past the crate, so the frame is
     the hull's length and he is one figure on it. -->
` + wDiver('observe', 334, 207, 96, false, 'left') + `
<!-- His bubbles, the same calm regular rate as every other scene -->
<circle cx="344" cy="116" r="1.4" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="116;-10" dur="5.38s" repeatCount="indefinite" begin="1s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.42;0" dur="5.38s" repeatCount="indefinite" begin="1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="340" cy="111" r="1" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="111;-10" dur="6.16s" repeatCount="indefinite" begin="3.4s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.36;0" dur="6.16s" repeatCount="indefinite" begin="3.4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<!-- THE PLAYER, small and still, near left. Not moving, not reaching.
     2026-10-25 (decision desk: the player is always the approved Webby): Webby
     in the dive helmet, 'ready', hands down, facing down the deck toward him.
     Further back than the old silhouette so he sits on the same perspective as
     Fredward (115 at 216 against 96 at 207), still the near end of the hull.
     The lure (wLure) hangs from his near fist, between his body and hands. -->
` + (function () {
  var P = bcApprovedHold('webby', 'ready', 74, 216, 115, false, { helmet: { hose: 'right' } }), s = 115 / 445;
  return P.behind + wDiveHose(74, 216, 115, false, 'right')
    + wLure('8', wn(74 + (140 - 220) * s), wn(216 + (466 - 610) * s + 82 * 0.11), 0.11, { bob: false, still: true, rim: true })
    + P.front;
})() + `
<!-- Player bubbles, slower than his -->
<circle cx="76" cy="96" r="1.4" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="96;-10" dur="7.64s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.34;0" dur="7.64s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="80" cy="92" r="1" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="92;-10" dur="8.57s" repeatCount="indefinite" begin="4s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.3;0" dur="8.57s" repeatCount="indefinite" begin="4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<!-- The doormat and the crab, foreground right. It has not moved. -->
` + wMat(376, 232, MAT_W) + `
` + wCrab(376, 228, CRAB_R, false) + `
` + wkxDeck('front', WKX_DECK.w8) + `
<!-- Motes, same density and drift as the rest of the deck scenes -->
<circle cx="160" cy="86" r="1" fill="#ffeaa7" opacity="0.24"><animate attributeName="cy" values="86;68;86" dur="13.09s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.1;0.28;0.1" dur="5.28s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="440" cy="94" r="1.1" fill="#cfeee0" opacity="0.2"><animate attributeName="cy" values="94;76;94" dur="17.29s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.07;0.24;0.07" dur="5.72s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="308" cy="46" r="0.9" fill="#cfeee0" opacity="0.17"><animate attributeName="cy" values="46;28;46" dur="14s" repeatCount="indefinite" begin="4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.05;0.2;0.05" dur="7.91s" repeatCount="indefinite" begin="4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="60" cy="118" r="0.9" fill="#cfeee0" opacity="0.18"><animate attributeName="cy" values="118;100;118" dur="11.38s" repeatCount="indefinite" begin="1.2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.06;0.22;0.06" dur="7.62s" repeatCount="indefinite" begin="1.2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<!-- Same top-corner water darkening as wreck_1 and nothing more -->
<rect x="0" y="0" width="500" height="46" fill="#07141a" opacity="0.18"/>
</svg>`;

// Scene 9: Back at the book, fresh page, his posture already re-absorbed in
// work. Same table and framing as scene 3, but the spread is blank and his
// whole body has gone back to it.
STORY_SCENES['wreck_9'] = (function () {
  var H = 21;                       // reference scale, same as wreck_2
  var DECK = 234;                   // where his boots land
  var TABLE_X = 176, TABLE_Y = 194, TABLE_W = 248;
  var BOOK_W = H * 4.4;             // an object on a table, not a billboard
  // The approved Fredward in the dive helmet at wreck_3's scale, 'explain',
  // at the table's end and facing the book: his open hand comes down on the
  // corner of the fresh right-hand page, turning it for you. The glass is back
  // on the table. fx/fy only seat his bubbles at the top of the helmet.
  var FX = 250, FH = 166;
  var fx = 250, fy = DECK - 482 * FH / 445 + 26;

  return '<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg">'
    + '<defs>'
    + '<linearGradient id="wreckWater9" x1="0" y1="0" x2="0" y2="1">'
    + '<stop offset="0%" stop-color="#133440"/><stop offset="100%" stop-color="#07141a"/></linearGradient>'
    + '<radialGradient id="wreckBookLit9" cx="42%" cy="52%" r="58%">'
    + '<stop offset="0%" stop-color="#ffeaa7" stop-opacity="0.3"/>'
    + '<stop offset="45%" stop-color="#F2C14E" stop-opacity="0.09"/>'
    + '<stop offset="100%" stop-color="#07141a" stop-opacity="0"/></radialGradient>'
    + '<linearGradient id="wreckDeck9" x1="0" y1="0" x2="0" y2="1">'
    + '<stop offset="0%" stop-color="#20423f"/><stop offset="100%" stop-color="#0d2024"/></linearGradient>'
    + wDefs('9')
    + '</defs>'
    // THE CABIN, shared by every book-table scene (wCabin), with the shelf of
    // finished volumes on its bulkhead: the work already done
    + wCabin('9', { deckY: DECK, lampX: 224, lit: [42, 52], portX: 374, portY: 78, shelfX: 74 })
    // THE TABLE and THE BOOK go down first: he works behind them
    + wTable(TABLE_W, DECK - TABLE_Y - 10, { x: TABLE_X, y: TABLE_Y })
    + book('9', BOOK_W, { x: TABLE_X, y: TABLE_Y - 2, blank: true })
    // the first mark of the new entry, just started
    + '<path d="M' + wn(TABLE_X + BOOK_W * 0.22) + ',' + wn(TABLE_Y - BOOK_W * 0.22)
    + ' Q' + wn(TABLE_X + BOOK_W * 0.3) + ',' + wn(TABLE_Y - BOOK_W * 0.27)
    + ' ' + wn(TABLE_X + BOOK_W * 0.38) + ',' + wn(TABLE_Y - BOOK_W * 0.22)
    + '" fill="none" stroke="#3a2e12" stroke-width="1.5" stroke-linecap="round">'
    + '<animate attributeName="opacity" values="0.85;1;0.85" dur="4.4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>'
    // the magnifier, laid down on the table beside the book
    + '<path d="M' + wn(TABLE_X - BOOK_W * 0.78) + ',' + wn(TABLE_Y - 5) + ' L' + wn(TABLE_X - BOOK_W * 0.62) + ',' + wn(TABLE_Y - 1) + '" stroke="#5c4409" stroke-width="3" stroke-linecap="round"/>'
    + '<ellipse cx="' + wn(TABLE_X - BOOK_W * 0.86) + '" cy="' + wn(TABLE_Y - 7) + '" rx="8" ry="6.5" fill="#9ccfcb" fill-opacity="0.18" stroke="#c9962e" stroke-width="2.2"/>'
    // ink on the table, so it is a working surface
    + '<rect x="' + wn(TABLE_X - BOOK_W * 1.18) + '" y="' + wn(TABLE_Y - 16) + '" width="11" height="13" rx="2" fill="#0e2224"/>'
    + '<rect x="' + wn(TABLE_X - BOOK_W * 1.18) + '" y="' + wn(TABLE_Y - 16) + '" width="11" height="4" rx="2" fill="#1a3a3c"/>'
    // FREDWARD, at the table end, his hand on the corner of the new page
    + wDiver('explain', FX, DECK + 2, FH, false, 'right')
    // his bubbles, unhurried
    + '<circle cx="' + (fx + 16) + '" cy="' + wn(fy - 26) + '" r="1.6" fill="#bfe6d8" opacity="0">'
    + '<animate attributeName="cy" values="' + wn(fy - 26) + ';-10" dur="6s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/>'
    + '<animate attributeName="opacity" values="0;0.4;0" dur="6s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>'
    + '<circle cx="' + (fx + 22) + '" cy="' + wn(fy - 20) + '" r="1.1" fill="#bfe6d8" opacity="0">'
    + '<animate attributeName="cy" values="' + wn(fy - 20) + ';-10" dur="6.92s" repeatCount="indefinite" begin="2.4s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/>'
    + '<animate attributeName="opacity" values="0;0.34;0" dur="6.92s" repeatCount="indefinite" begin="2.4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>'
    // motes
    + '<circle cx="140" cy="56" r="1" fill="#ffeaa7" opacity="0.28">'
    + '<animate attributeName="cy" values="56;40;56" dur="7.56s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>'
    + '<animate attributeName="opacity" values="0.12;0.32;0.12" dur="4.82s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>'
    + '<circle cx="452" cy="106" r="1" fill="#cfeee0" opacity="0.2">'
    + '<animate attributeName="cy" values="106;88;106" dur="14.28s" repeatCount="indefinite" begin="3s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>'
    + '<animate attributeName="opacity" values="0.07;0.24;0.07" dur="5.76s" repeatCount="indefinite" begin="3s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>'
    + '<circle cx="30" cy="96" r="0.9" fill="#cfeee0" opacity="0.18">'
    + '<animate attributeName="cy" values="96;78;96" dur="17.29s" repeatCount="indefinite" begin="1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>'
    + '<animate attributeName="opacity" values="0.06;0.22;0.06" dur="5.72s" repeatCount="indefinite" begin="1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>'
    + wkxCabFront(392)
    + '</svg>';
})();

// Scene 10: Fredward with one hand flat on the page, mid-sentence, the one
// beat where his face is not certain. Under a second's worth of expression:
// the eyes go level, the smile stays, and that is all.
STORY_SCENES['wreck_10'] = (function () {
return `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="wreckWater10" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#133440"/><stop offset="100%" stop-color="#07141a"/>
  </linearGradient>
  <radialGradient id="wreckBookLit10" cx="50%" cy="50%" r="58%">
    <stop offset="0%" stop-color="#ffeaa7" stop-opacity="0.32"/><stop offset="45%" stop-color="#F2C14E" stop-opacity="0.09"/><stop offset="100%" stop-color="#07141a" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="wreckPage10" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#f0e5bc"/><stop offset="100%" stop-color="#cfbe8c"/>
  </linearGradient>
  <linearGradient id="wreckBrass10" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#c9962e"/><stop offset="50%" stop-color="#8b6914"/><stop offset="100%" stop-color="#5c4409"/>
  </linearGradient>
  <linearGradient id="wreckSuit10" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#2e4a3c"/><stop offset="52%" stop-color="#40614e"/><stop offset="100%" stop-color="#22382e"/>
  </linearGradient>
  <radialGradient id="wreckGlass10" cx="42%" cy="72%" r="82%">
    <stop offset="0%" stop-color="#3a5540" stop-opacity="0.95"/><stop offset="38%" stop-color="#1c3630" stop-opacity="0.95"/><stop offset="100%" stop-color="#0c2028" stop-opacity="0.98"/>
  </radialGradient>
<linearGradient id="wSuit10" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#2e4a3c"/><stop offset="52%" stop-color="#40614e"/><stop offset="100%" stop-color="#22382e"/></linearGradient><linearGradient id="wBrass10" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#c9962e"/><stop offset="50%" stop-color="#8b6914"/><stop offset="100%" stop-color="#5c4409"/></linearGradient><radialGradient id="wGlass10" cx="42%" cy="72%" r="82%"><stop offset="0%" stop-color="#3a5540" stop-opacity="0.95"/><stop offset="38%" stop-color="#1c3630" stop-opacity="0.95"/><stop offset="100%" stop-color="#0c2028" stop-opacity="0.98"/></radialGradient></defs>
<!-- THE CABIN, shared by every book-table scene (wCabin) -->
` + wCabin('10', { deckY: 232, lampX: 148, lit: [50, 50], portX: 374, portY: 78 }) + `
<!-- FREDWARD behind THE TABLE, hands flat on the open book, mid-sentence.
     2026-10-25: the approved model in the dive helmet at wreck_3's scale,
     through wDesk, the same composition as wreck_return_5: body, then table
     and book, then his hands on the pages. -->
` + wDesk(250, 229, 166, { dur: '7.6s' }) + `
<!-- Bubbles. One gap in the stream where the sentence stops, then normal. -->
<circle cx="256" cy="46" r="1.7" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="46;-10" dur="4.19s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.42;0" dur="4.19s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="262" cy="52" r="1.2" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="52;-10" dur="5.71s" repeatCount="indefinite" begin="3.6s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.36;0" dur="5.71s" repeatCount="indefinite" begin="3.6s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="250" cy="42" r="1.3" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="42;-10" dur="6.43s" repeatCount="indefinite" begin="8s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.38;0" dur="6.43s" repeatCount="indefinite" begin="8s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<!-- Motes -->
<circle cx="140" cy="70" r="1" fill="#ffeaa7" opacity="0.26"><animate attributeName="cy" values="70;54;70" dur="13.3s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.1;0.3;0.1" dur="4.4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="452" cy="120" r="1" fill="#cfeee0" opacity="0.19"><animate attributeName="cy" values="120;102;120" dur="12s" repeatCount="indefinite" begin="2.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.06;0.23;0.06" dur="6.78s" repeatCount="indefinite" begin="2.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="240" cy="52" r="0.9" fill="#cfeee0" opacity="0.17"><animate attributeName="cy" values="52;34;52" dur="12.29s" repeatCount="indefinite" begin="4.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.05;0.21;0.05" dur="8.64s" repeatCount="indefinite" begin="4.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
` + wkxCabFront(392) + `
</svg>`;
})();

// Scene 11: Looking up the rope from below. Wreck and its amber lamps small
// at the bottom of frame, surface light huge above. Ascent framing.
STORY_SCENES['wreck_11'] = `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="wreckAsc11" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#9fdccd"/><stop offset="18%" stop-color="#4f9d94"/><stop offset="44%" stop-color="#1a4a55"/><stop offset="72%" stop-color="#133440"/><stop offset="100%" stop-color="#07141a"/>
  </linearGradient>
  <radialGradient id="wreckSun11" cx="50%" cy="4%" r="46%">
    <stop offset="0%" stop-color="#dff6ea" stop-opacity="0.72"/><stop offset="28%" stop-color="#dff6ea" stop-opacity="0.3"/><stop offset="100%" stop-color="#4f9d94" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="wreckShaft11" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#dff6ea" stop-opacity="0.34"/><stop offset="45%" stop-color="#bfe6d8" stop-opacity="0.12"/><stop offset="100%" stop-color="#1a4a55" stop-opacity="0"/>
  </linearGradient>
  <radialGradient id="wreckLampG11" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#ffd700" stop-opacity="0.5"/><stop offset="38%" stop-color="#F2C14E" stop-opacity="0.15"/><stop offset="100%" stop-color="#F2C14E" stop-opacity="0"/>
  </radialGradient>
  <filter id="wreckSoft11"><feGaussianBlur stdDeviation="1.6" result="b"/><feComposite in="SourceGraphic" in2="b" operator="over"/></filter>
</defs>
<rect width="500" height="260" fill="url(#wreckAsc11)"/>
<!-- The surface, huge, right at the top of frame -->
<rect width="500" height="120" fill="url(#wreckSun11)"/>
<path d="M0,0 L500,0 L500,20 Q450,32 400,20 Q350,8 300,20 Q250,32 200,20 Q150,8 100,20 Q50,32 0,20 Z" fill="#dff6ea" opacity="0.4"><animate attributeName="d" values="M0,0 L500,0 L500,20 Q450,32 400,20 Q350,8 300,20 Q250,32 200,20 Q150,8 100,20 Q50,32 0,20 Z;M0,0 L500,0 L500,26 Q450,14 400,26 Q350,38 300,26 Q250,14 200,26 Q150,38 100,26 Q50,14 0,26 Z;M0,0 L500,0 L500,20 Q450,32 400,20 Q350,8 300,20 Q250,32 200,20 Q150,8 100,20 Q50,32 0,20 Z" dur="5.04s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M0,18 Q60,30 120,18 Q180,6 240,18 Q300,30 360,18 Q420,6 500,18 L500,34 Q420,22 360,34 Q300,46 240,34 Q180,22 120,34 Q60,46 0,34 Z" fill="#dff6ea" opacity="0.22"><animate attributeName="d" values="M0,18 Q60,30 120,18 Q180,6 240,18 Q300,30 360,18 Q420,6 500,18 L500,34 Q420,22 360,34 Q300,46 240,34 Q180,22 120,34 Q60,46 0,34 Z;M0,24 Q60,12 120,24 Q180,36 240,24 Q300,12 360,24 Q420,36 500,24 L500,40 Q420,52 360,40 Q300,28 240,40 Q180,52 120,40 Q60,28 0,40 Z;M0,18 Q60,30 120,18 Q180,6 240,18 Q300,30 360,18 Q420,6 500,18 L500,34 Q420,22 360,34 Q300,46 240,34 Q180,22 120,34 Q60,46 0,34 Z" dur="8.03s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<!-- Great wide caustic shafts opening downward: the surface light is enormous -->
<polygon points="200,10 262,10 330,240 268,240" fill="url(#wreckShaft11)" opacity="0.7"><animate attributeName="opacity" values="0.5;0.85;0.5" dur="8.33s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></polygon>
<polygon points="120,10 168,10 190,230 140,230" fill="url(#wreckShaft11)" opacity="0.55"><animate attributeName="opacity" values="0.36;0.7;0.36" dur="8.64s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></polygon>
<polygon points="292,10 348,10 400,220 344,220" fill="url(#wreckShaft11)" opacity="0.5"><animate attributeName="opacity" values="0.32;0.66;0.32" dur="10.64s" repeatCount="indefinite" begin="4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></polygon>
<polygon points="42,10 76,10 74,210 36,210" fill="url(#wreckShaft11)" opacity="0.4"><animate attributeName="opacity" values="0.24;0.55;0.24" dur="8.8s" repeatCount="indefinite" begin="1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></polygon>
<polygon points="404,10 438,10 462,200 424,200" fill="url(#wreckShaft11)" opacity="0.38"><animate attributeName="opacity" values="0.22;0.52;0.22" dur="11s" repeatCount="indefinite" begin="5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></polygon>
` + wkxAscent('far') + `
<!-- The hull of the boat waiting on the surface, a small dark oval up there -->
<path d="M212,14 Q246,4 288,10 Q300,14 288,20 Q246,26 212,20 Z" fill="#0d2028" opacity="0.55"><animate attributeName="opacity" values="0.4;0.62;0.4" dur="6.78s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<!-- THE ROPE, running the whole height of frame, the way home -->
<path d="M248,10 Q256,60 244,110 Q234,158 250,206 Q258,232 248,252" fill="none" stroke="#2a3a2c" stroke-width="2.8" stroke-linecap="round" opacity="0.85"><animate attributeName="d" values="M248,10 Q256,60 244,110 Q234,158 250,206 Q258,232 248,252;M248,10 Q240,60 252,110 Q262,158 246,206 Q238,232 248,252;M248,10 Q256,60 244,110 Q234,158 250,206 Q258,232 248,252" dur="8.19s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M248,10 Q256,60 244,110 Q234,158 250,206 Q258,232 248,252" fill="none" stroke="#5c6b4a" stroke-width="0.9" opacity="0.45"><animate attributeName="d" values="M248,10 Q256,60 244,110 Q234,158 250,206 Q258,232 248,252;M248,10 Q240,60 252,110 Q262,158 246,206 Q238,232 248,252;M248,10 Q256,60 244,110 Q234,158 250,206 Q258,232 248,252" dur="11.43s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<!-- THE WRECK, small at the bottom of frame, on her side, lamps still lit -->
<g opacity="0.9">
  <path d="M0,250 Q80,242 170,246 Q280,250 380,244 Q450,240 500,246 L500,260 L0,260 Z" fill="#07141a"/>
  <path d="M136,248 Q142,232 168,228 L326,220 Q352,220 358,230 L360,246 Q250,252 160,251 Q142,250 136,248 Z" fill="#0f2528"/>
  <path d="M136,248 Q142,232 168,228 L326,220 Q352,220 358,230 L356,234 Q250,228 164,240 Q142,244 136,248 Z" fill="#1d3b3a" opacity="0.6"/>
  <!-- her mast, angled, tiny -->
  <path d="M238,224 L222,196" stroke="#173537" stroke-width="2.4" stroke-linecap="round"/>
  <!-- sand banked along her -->
  <path d="M96,252 Q124,240 152,236 Q126,232 100,240 Q80,246 68,252 Z" fill="#2f5158" opacity="0.6"/>
  <path d="M352,244 Q384,232 416,230 Q444,229 468,238 L468,250 Q410,246 352,250 Z" fill="#2f5158" opacity="0.6"/>
  <!-- rail line -->
  <path d="M166,227 L324,219" fill="none" stroke="#2c5450" stroke-width="1.2" opacity="0.7"/>
</g>
` + wkxAscent('hull') + `
<!-- FREDWARD at his table under the lamps, the book open, drawing: the last
     you see of him. Same wDesk composition as wreck_10 and wreck_return_5,
     small at this distance. -->
` + wDesk(328, 222, 40, { dur: '9.1s' }) + `
<!-- HER LAMPS, small, warm, and still on. The last thing in the frame. -->
<circle cx="182" cy="230" r="14" fill="url(#wreckLampG11)" opacity="0.55"><animate attributeName="opacity" values="0.38;0.66;0.46;0.6;0.38" dur="2.69s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="228" cy="227" r="15" fill="url(#wreckLampG11)" opacity="0.55"><animate attributeName="opacity" values="0.4;0.68;0.46;0.62;0.4" dur="3s" repeatCount="indefinite" begin="0.9s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="274" cy="224" r="14" fill="url(#wreckLampG11)" opacity="0.52"><animate attributeName="opacity" values="0.36;0.64;0.44;0.58;0.36" dur="4.28s" repeatCount="indefinite" begin="1.8s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="316" cy="221" r="13" fill="url(#wreckLampG11)" opacity="0.5"><animate attributeName="opacity" values="0.34;0.6;0.42;0.55;0.34" dur="2.88s" repeatCount="indefinite" begin="2.6s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<g fill="#F2C14E" filter="url(#wreckSoft11)">
  <rect x="180" y="228" width="4.4" height="5" rx="1.2"><animate attributeName="opacity" values="0.76;1;0.84;0.96;0.76" dur="4.26s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></rect>
  <rect x="226" y="225" width="4.4" height="5" rx="1.2"><animate attributeName="opacity" values="0.8;1;0.86;0.97;0.8" dur="2.46s" repeatCount="indefinite" begin="0.9s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></rect>
  <rect x="272" y="222" width="4.4" height="5" rx="1.2"><animate attributeName="opacity" values="0.74;1;0.82;0.95;0.74" dur="3.6s" repeatCount="indefinite" begin="1.8s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></rect>
  <rect x="314" y="219" width="4" height="4.6" rx="1.1"><animate attributeName="opacity" values="0.72;1;0.8;0.93;0.72" dur="3.39s" repeatCount="indefinite" begin="2.6s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></rect>
</g>
<!-- Bubbles, big and going the same way you are -->
<circle cx="264" cy="200" r="3" fill="#dff6ea" opacity="0"><animate attributeName="cy" values="200;-14" dur="3.86s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="r" values="2.2;4.4" dur="3.86s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.55;0" dur="3.86s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="238" cy="212" r="2.2" fill="#dff6ea" opacity="0"><animate attributeName="cy" values="212;-14" dur="5.57s" repeatCount="indefinite" begin="1.2s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="r" values="1.6;3.6" dur="5.57s" repeatCount="indefinite" begin="1.2s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.5;0" dur="5.57s" repeatCount="indefinite" begin="1.2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="272" cy="220" r="1.8" fill="#dff6ea" opacity="0"><animate attributeName="cy" values="220;-14" dur="6.6s" repeatCount="indefinite" begin="2.6s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="r" values="1.3;3" dur="6.6s" repeatCount="indefinite" begin="2.6s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.45;0" dur="6.6s" repeatCount="indefinite" begin="2.6s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="230" cy="190" r="1.5" fill="#dff6ea" opacity="0"><animate attributeName="cy" values="190;-14" dur="9.4s" repeatCount="indefinite" begin="4s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="r" values="1.1;2.6" dur="9.4s" repeatCount="indefinite" begin="4s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.4;0" dur="9.4s" repeatCount="indefinite" begin="4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="258" cy="180" r="1.2" fill="#dff6ea" opacity="0"><animate attributeName="cy" values="180;-14" dur="9.76s" repeatCount="indefinite" begin="5.4s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.36;0" dur="9.76s" repeatCount="indefinite" begin="5.4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<!-- THE PLAYER, on the rope, going up. 2026-10-25 (decision desk: the player
     is always the approved Webby): Webby in the dive helmet, his raised hand
     ('welcome') closed on the rope, drifting up with it. No contact shadow: he
     is in open water. The approved cast has no back view, so he faces us. -->
<g><animateTransform attributeName="transform" type="translate" values="0,6;0,-4;0,6" dur="13.3s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1" additive="sum"/>
` + (function () {
  // the lure in his other fist, as the text has it, between body and hand
  var P = bcApprovedHold('webby', 'welcome', 224, 180, 72, false, { helmet: { hose: 'left' }, shadow: false }), s = 72 / 445;
  return P.behind + wDiveHose(224, 180, 72, false, 'left')
    + wLure('11', wn(224 + (140 - 220) * s), wn(180 + (466 - 610) * s + 82 * 0.07), 0.07, { bob: false, rim: true })
    + P.front;
})() + `
</g>
<!-- Motes, thinning as the water gets brighter -->
<circle cx="90" cy="150" r="1" fill="#dff6ea" opacity="0.24"><animate attributeName="cy" values="150;130;150" dur="10.92s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.08;0.3;0.08" dur="7.62s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="404" cy="120" r="1.1" fill="#dff6ea" opacity="0.22"><animate attributeName="cy" values="120;98;120" dur="11.76s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.07;0.28;0.07" dur="7.49s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="152" cy="70" r="0.9" fill="#dff6ea" opacity="0.26"><animate attributeName="cy" values="70;52;70" dur="13.09s" repeatCount="indefinite" begin="3.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.1;0.32;0.1" dur="5.28s" repeatCount="indefinite" begin="3.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="352" cy="60" r="0.8" fill="#dff6ea" opacity="0.24"><animate attributeName="cy" values="60;42;60" dur="17.29s" repeatCount="indefinite" begin="1.4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.08;0.3;0.08" dur="5.72s" repeatCount="indefinite" begin="1.4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="60" cy="220" r="0.9" fill="#cfeee0" opacity="0.16"><animate attributeName="cy" values="220;200;220" dur="15s" repeatCount="indefinite" begin="5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.05;0.2;0.05" dur="8.48s" repeatCount="indefinite" begin="5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
</svg>`;

// ---------------------------------------------------------------------------
// STORY 2: wreck_return — "Back Down to Fishington's"
// ---------------------------------------------------------------------------

// Return scene 0: Arrival. The story-1 wreck composition, but closer and more
// familiar. Crab on the mat, foreground.
STORY_SCENES['wreck_return_0'] = `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="wrRetWater0" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#1a4a55"/><stop offset="42%" stop-color="#133440"/><stop offset="100%" stop-color="#07141a"/>
  </linearGradient>
  <linearGradient id="wrRetShaft0" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#bfe6d8" stop-opacity="0.16"/><stop offset="100%" stop-color="#133440" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="wrRetHull0" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#1d3b3a"/><stop offset="55%" stop-color="#122a2c"/><stop offset="100%" stop-color="#0a1a1e"/>
  </linearGradient>
  <linearGradient id="wrRetSand0" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#2f5158"/><stop offset="100%" stop-color="#16333a"/>
  </linearGradient>
  <radialGradient id="wrRetLampG0" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#ffd700" stop-opacity="0.55"/><stop offset="34%" stop-color="#F2C14E" stop-opacity="0.18"/><stop offset="100%" stop-color="#F2C14E" stop-opacity="0"/>
  </radialGradient>
</defs>
<rect width="500" height="260" fill="url(#wrRetWater0)"/>
<polygon points="100,0 132,0 158,140 130,140" fill="url(#wrRetShaft0)" opacity="0.6"><animate attributeName="opacity" values="0.34;0.7;0.34" dur="7.28s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></polygon>
<polygon points="330,0 366,0 340,150 312,150" fill="url(#wrRetShaft0)" opacity="0.5"><animate attributeName="opacity" values="0.28;0.6;0.28" dur="12.7s" repeatCount="indefinite" begin="2.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></polygon>
` + wkxWreckOut('far', WKX_OUT.r0) + `
<!-- Kelp, closer than in story 1 -->
<path d="M22,260 Q14,214 26,178 Q34,154 26,128" fill="none" stroke="#12333a" stroke-width="5" stroke-linecap="round" opacity="0.7"><animate attributeName="d" values="M22,260 Q14,214 26,178 Q34,154 26,128;M22,260 Q30,214 16,178 Q8,154 18,128;M22,260 Q14,214 26,178 Q34,154 26,128" dur="9.24s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M482,260 Q474,220 486,186 Q492,164 484,142" fill="none" stroke="#12333a" stroke-width="4.4" stroke-linecap="round" opacity="0.65"><animate attributeName="d" values="M482,260 Q474,220 486,186 Q492,164 484,142;M482,260 Q492,220 476,186 Q470,164 478,142;M482,260 Q474,220 486,186 Q492,164 484,142" dur="13.91s" repeatCount="indefinite" begin="3s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<!-- THE HULL, closer, filling more of frame -->
<path d="M20,208 Q30,164 96,150 L392,116 Q450,112 470,134 Q488,154 482,190 L476,220 Q300,238 150,234 Q60,230 20,208 Z" fill="url(#wrRetHull0)"/>
<path d="M20,208 Q30,164 96,150 L392,116 Q450,112 470,134 L466,150 Q300,138 148,158 Q60,176 24,200 Z" fill="#25494a" opacity="0.55"/>
<path d="M32,192 Q180,158 468,140" fill="none" stroke="#0a1a1e" stroke-width="1.2" opacity="0.55"/>
<path d="M28,206 Q190,176 476,160" fill="none" stroke="#0a1a1e" stroke-width="1.2" opacity="0.45"/>
<path d="M112,150 L104,222" stroke="#0a1a1e" stroke-width="2.2" opacity="0.4"/>
<path d="M180,142 L174,230" stroke="#0a1a1e" stroke-width="2.2" opacity="0.35"/>
<path d="M366,120 L370,228" stroke="#0a1a1e" stroke-width="2.2" opacity="0.3"/>
<!-- Broken bow, open water inside -->
<path d="M20,208 Q30,164 96,150 L84,168 Q62,178 58,196 L66,212 Q38,216 20,208 Z" fill="#07141a" opacity="0.8"/>
<!-- THE DECK, tipped toward us as she lies over, a sloping plane above the
     rail; the mat sits on it and the stanchions stand in front of it -->
<path d="M94,148 L390,114 L410,96 L116,130 Z" fill="#21403f"/>
<path d="M116,130 L410,96" fill="none" stroke="#0a1a1e" stroke-width="1.8" opacity="0.6"/>
<path d="M100,143 L396,109 M105,138 L401,104 M110,134 L405,100" fill="none" stroke="#0a1a1e" stroke-width="0.7" opacity="0.4"/>
<!-- The doormat used to sit HERE, on the strip above the rail, where it read
     as a sloped plank floating over the rail line. It now sits on the deck
     below the rail, after the lamps. -->
<!-- Rail with stanchions -->
<path d="M94,148 L390,114" fill="none" stroke="#2c5450" stroke-width="2.2" stroke-linecap="round" opacity="0.85"/>
<rect x="122" y="134" width="2.6" height="12" fill="#2c5450" opacity="0.8"/>
<rect x="188" y="126" width="2.6" height="12" fill="#2c5450" opacity="0.8"/>
<rect x="254" y="118" width="2.6" height="12" fill="#2c5450" opacity="0.8"/>
<rect x="320" y="111" width="2.6" height="12" fill="#2c5450" opacity="0.8"/>
<!-- Toppled mast and its hanging loops of rope -->
<path d="M270,118 L206,44" stroke="#173537" stroke-width="6" stroke-linecap="round"/>
<path d="M270,118 L206,44" stroke="#28524f" stroke-width="1.8" stroke-linecap="round" opacity="0.5"/>
<path d="M226,68 L262,58" stroke="#173537" stroke-width="3.4" stroke-linecap="round"/>
<path d="M212,50 Q192,82 208,102 Q224,120 206,136" fill="none" stroke="#2a3a2c" stroke-width="1.8" opacity="0.75"><animate attributeName="d" values="M212,50 Q192,82 208,102 Q224,120 206,136;M212,50 Q198,82 202,102 Q218,120 212,136;M212,50 Q192,82 208,102 Q224,120 206,136" dur="10.71s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<path d="M248,60 Q268,88 252,108 Q240,124 254,140" fill="none" stroke="#2a3a2c" stroke-width="1.5" opacity="0.6"><animate attributeName="d" values="M248,60 Q268,88 252,108 Q240,124 254,140;M248,60 Q260,88 258,108 Q248,124 250,140;M248,60 Q268,88 252,108 Q240,124 254,140" dur="10.56s" repeatCount="indefinite" begin="1.6s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
` + wkxWreckOut('hull', WKX_OUT.r0) + `
<!-- SAND banked along her -->
<path d="M0,242 Q52,224 116,216 Q152,212 176,220 Q126,196 96,182 Q64,166 26,182 Q4,192 0,206 Z" fill="url(#wrRetSand0)" opacity="0.9"/>
<path d="M340,236 Q392,214 436,194 Q466,180 500,192 L500,260 L336,260 Z" fill="url(#wrRetSand0)" opacity="0.9"/>
<path d="M0,248 Q120,238 250,244 Q380,250 500,238 L500,260 L0,260 Z" fill="#2f5158" opacity="0.75"/>
<path d="M12,214 Q56,196 100,188" fill="none" stroke="#3d666c" stroke-width="1.5" opacity="0.5"/>
<path d="M420,194 Q456,186 490,198" fill="none" stroke="#3d666c" stroke-width="1.5" opacity="0.45"/>
` + wkxWreckOut('bed', WKX_OUT.r0) + `
<!-- THE LAMPS, closer and brighter than the first dive -->
<path d="M112,132 Q146,142 178,128 Q212,138 244,122 Q278,132 310,116 Q344,126 374,110" fill="none" stroke="#2c5450" stroke-width="1" opacity="0.7"/>
<circle cx="146" cy="140" r="32" fill="url(#wrRetLampG0)" opacity="0.6"><animate attributeName="opacity" values="0.42;0.72;0.5;0.66;0.42" dur="4.26s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="212" cy="136" r="30" fill="url(#wrRetLampG0)" opacity="0.55"><animate attributeName="opacity" values="0.38;0.66;0.46;0.6;0.38" dur="2.38s" repeatCount="indefinite" begin="0.8s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="278" cy="130" r="32" fill="url(#wrRetLampG0)" opacity="0.6"><animate attributeName="opacity" values="0.42;0.74;0.5;0.66;0.42" dur="3.6s" repeatCount="indefinite" begin="1.6s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="344" cy="124" r="29" fill="url(#wrRetLampG0)" opacity="0.55"><animate attributeName="opacity" values="0.38;0.68;0.46;0.6;0.38" dur="3.39s" repeatCount="indefinite" begin="2.4s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<g fill="#F2C14E">
  <rect x="142" y="136" width="7.4" height="8.6" rx="1.8"><animate attributeName="opacity" values="0.78;1;0.85;0.96;0.78" dur="2.91s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></rect>
  <rect x="208" y="132" width="7.4" height="8.6" rx="1.8"><animate attributeName="opacity" values="0.74;1;0.82;0.94;0.74" dur="3.43s" repeatCount="indefinite" begin="0.8s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></rect>
  <rect x="274" y="126" width="7.4" height="8.6" rx="1.8"><animate attributeName="opacity" values="0.8;1;0.86;0.97;0.8" dur="3.02s" repeatCount="indefinite" begin="1.6s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></rect>
  <rect x="340" y="120" width="7.4" height="8.6" rx="1.8"><animate attributeName="opacity" values="0.75;1;0.83;0.95;0.75" dur="3.21s" repeatCount="indefinite" begin="2.4s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></rect>
</g>
<g fill="none" stroke="#8b6914" stroke-width="0.8" opacity="0.7">
  <rect x="141" y="135" width="9.4" height="10.6" rx="2"/>
  <rect x="207" y="131" width="9.4" height="10.6" rx="2"/>
  <rect x="273" y="125" width="9.4" height="10.6" rx="2"/>
  <rect x="339" y="119" width="9.4" height="10.6" rx="2"/>
</g>
<!-- THE DOORMAT, on the deck below the rail and clear of the last lamp, and
     the crab on it, with strong views about it. Contact shadows seat the mat
     on the deck and the crab on the mat. -->
<g transform="translate(382,121) rotate(-6.5) scale(0.8)">
<ellipse cx="0" cy="7.6" rx="36" ry="7.2" fill="#0a1a1e" opacity="0.4"/>
` + wMat(0, 0, MAT_W) + `
<ellipse cx="0" cy="3.4" rx="10" ry="2" fill="#0a1a1e" opacity="0.38"/>
` + wCrab(0, -4, CRAB_R, false) + `
</g>
<ellipse cx="244" cy="222" rx="150" ry="20" fill="#F2C14E" opacity="0.08"><animate attributeName="opacity" values="0.05;0.12;0.05" dur="4.76s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></ellipse>
<!-- The hatch used to sit HERE, a black rounded slab with a brass dot on it,
     on the rail between the third and fourth lights. At that size and in that
     place it had no context, no shadow and no scale reference, and it broke
     the hull's sheer: the top edge reads as one continuous line all the way
     across, and this interrupted it. The shot is the boat's silhouette, so
     the object goes and the silhouette stays. -->
<!-- The rope you came down on, still there, off to the left -->
<path d="M76,0 Q70,40 80,80 Q88,110 76,138" fill="none" stroke="#2a3a2c" stroke-width="2.2" stroke-linecap="round" opacity="0.7"><animate attributeName="d" values="M76,0 Q70,40 80,80 Q88,110 76,138;M76,0 Q82,40 72,80 Q66,110 76,138;M76,0 Q70,40 80,80 Q88,110 76,138" dur="8s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
<!-- Motes -->
<circle cx="170" cy="170" r="1" fill="#ffeaa7" opacity="0.3"><animate attributeName="cy" values="170;152;170" dur="11.3s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.12;0.34;0.12" dur="4.55s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="310" cy="158" r="1.2" fill="#ffeaa7" opacity="0.26"><animate attributeName="cy" values="158;140;158" dur="15.24s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.1;0.3;0.1" dur="5.04s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="440" cy="80" r="1" fill="#cfeee0" opacity="0.2"><animate attributeName="cy" values="80;60;80" dur="13.91s" repeatCount="indefinite" begin="3s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.07;0.24;0.07" dur="7.74s" repeatCount="indefinite" begin="3s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="56" cy="100" r="0.9" fill="#cfeee0" opacity="0.18"><animate attributeName="cy" values="100;80;100" dur="13.44s" repeatCount="indefinite" begin="1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.06;0.22;0.06" dur="9.31s" repeatCount="indefinite" begin="1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
` + wkxWreckOut('front', WKX_OUT.r0) + `
<rect x="0" y="0" width="500" height="40" fill="#07141a" opacity="0.16"/>
</svg>`;

// Return scene 1: The hatch bangs open and Fredward is already coming at the
// viewer with the book. Motion, joy, ink.
// The approved Fredward in the dive helmet (Joshua 2026-10-25: consistent with
// wreck_3 across every wreck_return scene). 'cradle' is the held-object pose:
// the book goes down between F.behind and F.front so his hands close over it.
// The camera is closer than wreck_3, so he is drawn at 196 rather than 166.
STORY_SCENES['wreck_return_1'] = (function () {
  var F = bcApprovedHold('fredward', 'cradle', 248, 222, 196, false, { helmet: { hose: 'right' }, shadow: false });
  // round 3: the cradle hands sat in the middle of the open spread. Elbows out,
  // hands on the two lower corners of the book, closing over its edge.
  wArmTo(F, [196, 412], [130, 398], [148, 434]);
  wArmTo(F, [254, 412], [318, 398], [301, 434]);
  return `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="wrRetWater1" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#1a4a55"/><stop offset="48%" stop-color="#133440"/><stop offset="100%" stop-color="#07141a"/>
  </linearGradient>
  <linearGradient id="wrRetDeck1" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#20423f"/><stop offset="100%" stop-color="#0d2024"/>
  </linearGradient>
  <linearGradient id="wrRetBrass1" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#c9962e"/><stop offset="48%" stop-color="#8b6914"/><stop offset="100%" stop-color="#5c4409"/>
  </linearGradient>
  <linearGradient id="wrRetSuit1" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#2e4a3c"/><stop offset="52%" stop-color="#40614e"/><stop offset="100%" stop-color="#22382e"/>
  </linearGradient>
  <radialGradient id="wrRetGlass1" cx="42%" cy="72%" r="82%">
    <stop offset="0%" stop-color="#3a5540" stop-opacity="0.95"/><stop offset="38%" stop-color="#1c3630" stop-opacity="0.95"/><stop offset="100%" stop-color="#0c2028" stop-opacity="0.98"/>
  </radialGradient>
  <radialGradient id="wrRetLampG1" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#ffd700" stop-opacity="0.55"/><stop offset="34%" stop-color="#F2C14E" stop-opacity="0.18"/><stop offset="100%" stop-color="#F2C14E" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="wrRetPage1" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#f2e7be"/><stop offset="100%" stop-color="#d2c190"/>
  </linearGradient>
`+ wDefs('R1') +`  <clipPath id="wrRetTorso1"><path d="M208,132 Q246,122 284,132 L292,232 Q246,242 200,232 Z"/></clipPath>
</defs>
<rect width="500" height="260" fill="url(#wrRetWater1)"/>
<polygon points="60,0 92,0 116,130 88,130" fill="#bfe6d8" opacity="0.055"><animate attributeName="opacity" values="0.03;0.085;0.03" dur="7.92s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></polygon>
<polygon points="400,0 428,0 404,136 380,136" fill="#bfe6d8" opacity="0.05"><animate attributeName="opacity" values="0.02;0.08;0.02" dur="11s" repeatCount="indefinite" begin="3s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></polygon>
` + wkxDeck('far', WKX_DECK.r1) + `
<!-- Deck and rail -->
<path d="M0,150 L500,132 L500,178 L0,196 Z" fill="#0d2028" opacity="0.6"/>
<path d="M0,196 L500,178 L500,260 L0,260 Z" fill="url(#wrRetDeck1)"/>
<path d="M0,196 L500,178 L500,186 L0,204 Z" fill="#2c5450" opacity="0.35"/>
<path d="M0,220 L500,200 M0,242 L500,220" stroke="#0a1a1e" stroke-width="1" opacity="0.35"/>
<path d="M0,178 L500,158" fill="none" stroke="#2c5450" stroke-width="2" opacity="0.75"/>
` + wkxDeck('house', WKX_DECK.r1) + wkxDeck('deck', WKX_DECK.r1) + wkxDeck('posts', WKX_DECK.r1) + `
<circle cx="62" cy="180" r="26" fill="url(#wrRetLampG1)" opacity="0.55"><animate attributeName="opacity" values="0.38;0.66;0.46;0.6;0.38" dur="3.62s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="436" cy="162" r="26" fill="url(#wrRetLampG1)" opacity="0.55"><animate attributeName="opacity" values="0.38;0.68;0.46;0.62;0.38" dur="2.55s" repeatCount="indefinite" begin="1.4s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<rect x="59" y="177" width="6.4" height="7.4" rx="1.7" fill="#F2C14E"><animate attributeName="opacity" values="0.78;1;0.85;0.96;0.78" dur="4.06s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></rect>
<rect x="433" y="159" width="6.4" height="7.4" rx="1.7" fill="#F2C14E"><animate attributeName="opacity" values="0.75;1;0.83;0.95;0.75" dur="2.35s" repeatCount="indefinite" begin="1.4s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></rect>
<!-- THE HATCH, banged open, cover still swinging -->
<ellipse cx="248" cy="196" rx="52" ry="17" fill="#07141a"/>
<ellipse cx="248" cy="196" rx="52" ry="17" fill="none" stroke="url(#wrRetBrass1)" stroke-width="3.4"/>
<ellipse cx="248" cy="194" rx="47" ry="13" fill="none" stroke="#c9962e" stroke-width="0.9" opacity="0.4"/>
<g transform="translate(296,192)">
  <animateTransform attributeName="transform" type="rotate" values="-8,0,0;5,0,0;-3,0,0;2,0,0;0,0,0" dur="2.57s" repeatCount="1" fill="freeze" additive="sum" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/>
  <path d="M0,-6 L54,-38 L62,-24 L8,8 Z" fill="#1d3b3a"/>
  <path d="M0,-6 L54,-38 L56,-34 L2,-2 Z" fill="#2c5450" opacity="0.6"/>
  <circle cx="52" cy="-32" r="2.4" fill="#8b6914"/>
</g>
<!-- Silt kicked up by the bang, settling -->
<ellipse cx="248" cy="208" rx="76" ry="12" fill="#3d666c" opacity="0.2"><animate attributeName="rx" values="40;96;110" dur="4.05s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 1 1;0 0 0.58 1"/><animate attributeName="opacity" values="0.3;0.12;0" dur="4.05s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></ellipse>
<ellipse cx="248" cy="196" rx="46" ry="14" fill="#F2C14E" opacity="0.2"><animate attributeName="opacity" values="0.12;0.28;0.12" dur="4.52s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></ellipse>
<!-- FREDWARD, up out of the hatch and already coming at you with the book.
     Approved model, helmet on his own collar; figure, book and hands share one
     slow rise on an unplaced outer group, one transform animation per level. -->
<g><animateTransform attributeName="transform" type="translate" values="0,3;0,-5;0,3" dur="2.6s" repeatCount="indefinite" additive="sum" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>
` + F.behind + `
<!-- THE BOOK, held out open in both hands, new page on the right -->
<g transform="translate(250,146)">
  <g transform="scale(0.44)">
  <!-- the closed block of pages beneath, thick -->
  <path d="M-96,18 L96,18 L92,2 L-92,2 Z" fill="#8a7a4c"/>
  <path d="M-92,2 L92,2 L88,-2 L-88,-2 Z" fill="#a5945f"/>
  <path d="M-88,6 L88,6 M-88,11 L88,11 M-88,16 L88,16" stroke="#6d5f38" stroke-width="0.7" opacity="0.55"/>
  <!-- the cover boards, kept INSIDE the block so they read as the edge of the
       binding rather than as four legs hanging under it. They used to stick
       out to +/-100 with nothing beneath them anywhere in the scene, which is
       the single reason this frame read as "holding the book with his feet". -->
  <path d="M-94,18 L-88,18 L-88,-4 L-94,-2 Z" fill="#3d2a12"/>
  <path d="M94,18 L88,18 L88,-4 L94,-2 Z" fill="#3d2a12"/>
  <!-- open spread, tipped toward the viewer -->
  <path d="M-88,0 Q-44,-14 0,-10 L0,-72 Q-44,-80 -88,-64 Z" fill="url(#wrRetPage1)"/>
  <path d="M0,-10 Q44,-14 88,0 L88,-64 Q44,-80 0,-72 Z" fill="url(#wrRetPage1)" opacity="0.94"/>
  <path d="M0,-72 L0,-10" stroke="#8a7a4c" stroke-width="3.4" opacity="0.5"/>
  <!-- left page: finished entries -->
  <g stroke="#3a2e12" stroke-width="0.6" opacity="0.45">
    <path d="M-78,-52 L-24,-55 M-78,-46 L-16,-49 M-78,-40 L-36,-43"/>
    <path d="M-78,-26 L-20,-28 M-78,-20 L-30,-22"/>
  </g>
  <path d="M-70,-36 Q-56,-46 -42,-36 Q-30,-27 -18,-36" fill="none" stroke="#3a2e12" stroke-width="1.6" stroke-linecap="round"/>
  <!-- right page: THE NEW ONE, ink still tacky -->
  <path d="M16,-64 L64,-66" stroke="#3a2e12" stroke-width="1.5" opacity="0.75"/>
  <ellipse cx="46" cy="-40" rx="19" ry="12" fill="none" stroke="#26200c" stroke-width="2"/>
  <path d="M28,-43 L16,-49 M28,-37 L15,-34 M62,-43 L74,-49 M62,-37 L75,-34 M36,-29 L30,-20 M56,-29 L62,-20" stroke="#26200c" stroke-width="1.3" stroke-linecap="round"/>
  <circle cx="40" cy="-43" r="1.5" fill="#26200c"/><circle cx="52" cy="-43" r="1.5" fill="#26200c"/>
  <!-- wet ink: a faint sheen that moves -->
  <ellipse cx="46" cy="-40" rx="19" ry="12" fill="none" stroke="#5b4a20" stroke-width="2" opacity="0.4"><animate attributeName="opacity" values="0.2;0.55;0.2" dur="3.39s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></ellipse>
  <g stroke="#3a2e12" stroke-width="0.6" opacity="0.4">
    <path d="M16,-22 L78,-24 M16,-16 L70,-18"/>
  </g>
  <!-- a smudge where a glove has already touched it -->
  <ellipse cx="24" cy="-18" rx="6" ry="3" fill="#4a3a18" opacity="0.25"/>
  <!-- The book no longer paints its own gloves on. It used to draw two green
       blobs here standing in for hands, while the man's real arms ended in
       nothing and passed behind the covers. His actual hands close on these
       edges from outside, and they are drawn after this group. -->
  <!-- warm light landing on the open spread -->
  <path d="M-88,0 Q-44,-14 0,-10 L0,-72 Q-44,-80 -88,-64 Z" fill="#ffeaa7" opacity="0.1"><animate attributeName="opacity" values="0.06;0.14;0.06" dur="3.64s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
</g></g>
<!-- HIS HANDS, closing on the boards: after the book, so they shut over it -->
` + F.front + `
</g>
<!-- Front lip of the hatch, over his boots: he is standing IN it -->
<path d="M196,196 Q196,213 248,213 Q300,213 300,196 L300,206 Q300,226 248,226 Q196,226 196,206 Z" fill="#163432"/>
<path d="M196,196 Q196,213 248,213 Q300,213 300,196" fill="none" stroke="url(#wrRetBrass1)" stroke-width="3.4"/>
<!-- Bubbles, fast, because he has come up out of the hatch in a hurry -->
<circle cx="254" cy="10" r="2" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="10;-10" dur="4.57s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.5;0" dur="4.57s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="260" cy="14" r="1.5" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="14;-10" dur="4.71s" repeatCount="indefinite" begin="0.8s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.46;0" dur="4.71s" repeatCount="indefinite" begin="0.8s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="250" cy="8" r="1.7" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="8;-10" dur="3.84s" repeatCount="indefinite" begin="1.7s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.48;0" dur="3.84s" repeatCount="indefinite" begin="1.7s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="264" cy="12" r="1.2" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="12;-10" dur="4.58s" repeatCount="indefinite" begin="2.6s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.42;0" dur="4.58s" repeatCount="indefinite" begin="2.6s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
` + wkxDeck('front', WKX_DECK.r1) + `
<!-- Motes -->
<circle cx="120" cy="110" r="1" fill="#ffeaa7" opacity="0.26"><animate attributeName="cy" values="110;92;110" dur="11.3s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.1;0.3;0.1" dur="4.55s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="404" cy="88" r="1.1" fill="#cfeee0" opacity="0.2"><animate attributeName="cy" values="88;70;88" dur="16.51s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.07;0.24;0.07" dur="5.46s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="46" cy="60" r="0.9" fill="#cfeee0" opacity="0.18"><animate attributeName="cy" values="60;42;60" dur="14.98s" repeatCount="indefinite" begin="4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.06;0.22;0.06" dur="8.33s" repeatCount="indefinite" begin="4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
</svg>`;
})();

// Return scene 2: The new page. The drawing pool rotates per visit, so all
// four creatures sit on the spread as separate entries and the page reads
// correctly whichever line the story picks: the eel that only swims through
// gaps, the crab building a shell out of letters, the thing that comes to look
// at the lamps, and the octopus who has moved into the ship's bell.
STORY_SCENES['wreck_return_2'] = `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="wrRetWater2" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#133440"/><stop offset="100%" stop-color="#07141a"/>
  </linearGradient>
  <radialGradient id="wrRetLit2" cx="50%" cy="46%" r="60%">
    <stop offset="0%" stop-color="#ffeaa7" stop-opacity="0.34"/><stop offset="45%" stop-color="#F2C14E" stop-opacity="0.1"/><stop offset="100%" stop-color="#07141a" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="wrRetPage2" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#f2e7be"/><stop offset="100%" stop-color="#cfbe8c"/>
  </linearGradient>
  <linearGradient id="wrRetBrass2" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#c9962e"/><stop offset="50%" stop-color="#8b6914"/><stop offset="100%" stop-color="#5c4409"/>
  </linearGradient>
  <linearGradient id="wrRetGlove2" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#40614e"/><stop offset="100%" stop-color="#22382e"/>
  </linearGradient>
` + wDefs('R2') + `</defs>
<!-- THE CABIN, shared by every book-table scene (wCabin). The camera is close,
     so the deck line is below frame and the table hides where it would be. -->
` + wCabin('R2', { deckY: 262, lampX: 186, lit: [37, 70], portX: 96, portY: 74, sketchX: 252 }) + `
<!-- The table -->
<path d="M26,222 L474,222 L484,238 L16,238 Z" fill="#1d3b3a"/>
<path d="M26,222 L474,222 L476,226 L24,226 Z" fill="#2c5450" opacity="0.55"/>
<rect x="54" y="238" width="12" height="22" fill="#173537"/>
<rect x="434" y="238" width="12" height="22" fill="#173537"/>
<!-- THE BOOK, on the table, scaled so the entries still read while staying an
     object he leans over rather than a backdrop. HE is at model scale and the
     book is fitted to him, which is how wreck_return_1 stages it. It used to
     span the whole 500 frame with a gloved hand entering from the edge. -->
<g transform="translate(186,228) scale(0.46) translate(-250,-224)">
<!-- THE BOOK, filling the frame, open to the new spread -->
<path d="M60,222 L440,222 L438,200 L62,200 Z" fill="#8a7a4c"/>
<path d="M62,200 L438,200 L436,195 L64,195 Z" fill="#a5945f"/>
<path d="M68,203 L432,203 M68,209 L432,209 M68,215 L432,215" stroke="#6d5f38" stroke-width="0.7" opacity="0.55"/>
<path d="M54,224 L62,224 L62,192 L54,193 Z" fill="#3d2a12"/>
<path d="M446,224 L438,224 L438,192 L446,193 Z" fill="#3d2a12"/>
<path d="M68,198 Q160,182 250,187 L250,44 Q160,36 68,54 Z" fill="url(#wrRetPage2)"/>
<path d="M250,187 Q340,182 432,198 L432,54 Q340,36 250,44 Z" fill="url(#wrRetPage2)" opacity="0.95"/>
<path d="M250,44 L250,187" stroke="#8a7a4c" stroke-width="4" opacity="0.5"/>
<!-- Ruled margins -->
<path d="M92,50 L92,192 M408,50 L408,192" stroke="#c9705a" stroke-width="0.6" opacity="0.35"/>
<!-- ENTRY 1, upper left: the eel that only swims through gaps between things -->
<g stroke="#3a2e12" fill="none">
  <path d="M104,84 Q124,66 140,80 Q154,92 172,76 Q186,64 202,72" stroke-width="1.9" stroke-linecap="round"/>
  <path d="M104,84 Q124,70 140,83 Q154,94 172,79 Q186,68 202,75" stroke-width="0.7" opacity="0.55"/>
</g>
<circle cx="106" cy="83" r="1.3" fill="#3a2e12"/>
<!-- the gaps it swims through, drawn as two rocks with a slot between -->
<path d="M132,96 Q140,88 150,96 L150,104 L132,104 Z" fill="none" stroke="#3a2e12" stroke-width="0.9" opacity="0.55"/>
<path d="M158,96 Q166,88 176,96 L176,104 L158,104 Z" fill="none" stroke="#3a2e12" stroke-width="0.9" opacity="0.55"/>
<path d="M154,90 L154,106" stroke="#3a2e12" stroke-width="0.6" opacity="0.4" stroke-dasharray="2 2"/>
<path d="M104,58 L172,56" stroke="#3a2e12" stroke-width="1.5" opacity="0.75"/>
<g stroke="#3a2e12" stroke-width="0.6" opacity="0.42">
  <path d="M104,112 L200,109 M104,117 L192,114 M104,122 L162,120"/>
</g>
<!-- ENTRY 2, lower left: the crab building a shell out of letters -->
<ellipse cx="140" cy="152" rx="17" ry="11" fill="none" stroke="#3a2e12" stroke-width="1.8"/>
<path d="M126,150 L118,145 M126,156 L117,158 M154,150 L162,145 M154,156 L163,158" stroke="#3a2e12" stroke-width="1.2" stroke-linecap="round"/>
<path d="M132,162 L128,170 M148,162 L152,170" stroke="#3a2e12" stroke-width="1" stroke-linecap="round"/>
<circle cx="135" cy="148" r="1.1" fill="#3a2e12"/><circle cx="145" cy="148" r="1.1" fill="#3a2e12"/>
<!-- the shell, made of actual letters -->
<text x="132" y="155" font-family="Georgia,serif" font-size="7" fill="#3a2e12" opacity="0.85">A</text>
<text x="140" y="151" font-family="Georgia,serif" font-size="6" fill="#3a2e12" opacity="0.75">R</text>
<text x="146" y="156" font-family="Georgia,serif" font-size="7" fill="#3a2e12" opacity="0.8">G</text>
<text x="134" y="147" font-family="Georgia,serif" font-size="5" fill="#3a2e12" opacity="0.6">S</text>
<text x="149" y="149" font-family="Georgia,serif" font-size="5" fill="#3a2e12" opacity="0.6">U</text>
<!-- drawn twice, and a different word both times -->
<ellipse cx="196" cy="158" rx="12" ry="8" fill="none" stroke="#3a2e12" stroke-width="1.2" opacity="0.55"/>
<text x="190" y="160" font-family="Georgia,serif" font-size="5" fill="#3a2e12" opacity="0.5">GUAR</text>
<path d="M168,152 L182,155" stroke="#3a2e12" stroke-width="0.6" opacity="0.4" stroke-dasharray="2 2"/>
<path d="M104,136 L176,134" stroke="#3a2e12" stroke-width="1.5" opacity="0.75"/>
<g stroke="#3a2e12" stroke-width="0.6" opacity="0.42">
  <path d="M104,176 L204,173 M104,181 L196,178"/>
</g>
<!-- ENTRY 3, upper right: the thing that comes to look at the lamps -->
<!-- fourteen tally marks, and it has never once come closer -->
<path d="M270,84 Q292,66 318,78 Q338,88 320,98 Q292,110 270,94 Z" fill="none" stroke="#3a2e12" stroke-width="1.8"/>
<path d="M270,94 L256,104 L260,84 Z" fill="none" stroke="#3a2e12" stroke-width="1.4"/>
<circle cx="312" cy="82" r="1.4" fill="#3a2e12"/>
<!-- the lamp it looks at, drawn small at the far side, and the gap between -->
<rect x="358" y="80" width="7" height="9" rx="1.8" fill="none" stroke="#3a2e12" stroke-width="1.1"/>
<path d="M336,86 L354,85" stroke="#3a2e12" stroke-width="0.6" opacity="0.45" stroke-dasharray="3 3"/>
<!-- fourteen tallies -->
<g stroke="#3a2e12" stroke-width="0.9" opacity="0.7">
  <path d="M266,110 L266,118 M270,110 L270,118 M274,110 L274,118 M278,110 L278,118 M264,118 L280,110"/>
  <path d="M286,110 L286,118 M290,110 L290,118 M294,110 L294,118 M298,110 L298,118 M284,118 L300,110"/>
  <path d="M306,110 L306,118 M310,110 L310,118 M314,110 L314,118 M318,110 L318,118"/>
</g>
<path d="M266,58 L340,56" stroke="#3a2e12" stroke-width="1.5" opacity="0.75"/>
<g stroke="#3a2e12" stroke-width="0.6" opacity="0.42">
  <path d="M266,126 L390,123 M266,131 L380,128"/>
</g>
<!-- ENTRY 4, lower right: the octopus who has moved into the ship's bell -->
<path d="M300,150 Q300,136 314,134 Q328,136 328,150 Z" fill="none" stroke="#3a2e12" stroke-width="1.8"/>
<path d="M300,150 Q314,156 328,150 L328,153 Q314,159 300,153 Z" fill="none" stroke="#3a2e12" stroke-width="1.2"/>
<circle cx="314" cy="131" r="2.4" fill="none" stroke="#3a2e12" stroke-width="1"/>
<!-- her, inside it, not ringing it -->
<ellipse cx="314" cy="145" rx="7" ry="6" fill="none" stroke="#3a2e12" stroke-width="1.3"/>
<circle cx="311" cy="144" r="1" fill="#3a2e12"/><circle cx="317" cy="144" r="1" fill="#3a2e12"/>
<path d="M308,151 Q304,157 300,158 M312,152 Q311,159 307,162 M317,152 Q319,159 323,161 M321,151 Q326,156 330,157" fill="none" stroke="#3a2e12" stroke-width="1" stroke-linecap="round"/>
<!-- the clapper, hanging perfectly still -->
<path d="M314,150 L314,155" stroke="#3a2e12" stroke-width="0.7" opacity="0.5"/>
<circle cx="314" cy="156" r="1.4" fill="none" stroke="#3a2e12" stroke-width="0.7" opacity="0.5"/>
<path d="M266,136 L336,134" stroke="#3a2e12" stroke-width="1.5" opacity="0.75"/>
<g stroke="#3a2e12" stroke-width="0.6" opacity="0.42">
  <path d="M266,172 L392,169 M266,177 L378,174 M266,182 L330,179"/>
</g>
<!-- the newest ink, still wet: a sheen over the octopus entry -->
<ellipse cx="314" cy="146" rx="20" ry="18" fill="#5b4a20" opacity="0.1"><animate attributeName="opacity" values="0.05;0.16;0.05" dur="2.82s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></ellipse>
</g>
<!-- FREDWARD at the table, one finger down on the newest entry. The approved
     model in the dive helmet, the same otter as wreck_3 (Joshua 2026-10-25),
     mirrored so his pointing hand comes in over the page. The camera is
     closer than wreck_3, so he is 196 tall and the frame crops him at the
     shins. -->
` + bcApprovedPlace('fredward', 'observe', 326, 287, 196, true, { helmet: { hose: 'left' }, shadow: false }) + `
<!-- Air hose carried on past the model's own end (414,23) and out of the top
     of frame, on the same tangent, width and dash phase, so it does not stop
     in open water. -->
<path d="M414.1,22.7 L460.4,-12" fill="none" stroke="#2c2a22" stroke-width="7.05" stroke-linecap="round"/>
<path d="M414.1,22.7 L460.4,-12" fill="none" stroke="#4d4a3c" stroke-width="3.96" stroke-linecap="round" stroke-dasharray="2.64 3.08" stroke-dashoffset="0.22"/>
<!-- Pen, put down flat on the table top beside the book. Nobody holds it in
     this frame, so it rests on a surface rather than hanging off the page. -->
<rect x="44" y="228" width="44" height="3.2" rx="1.6" fill="#7a5a18" transform="rotate(-4,66,229.6)"/>
<path d="M88,228 L95,229.6 L88,231.2 Z" fill="#2a2a2a" transform="rotate(-4,66,229.6)"/>
<!-- Motes in the lamplight -->
<circle cx="140" cy="34" r="1" fill="#ffeaa7" opacity="0.3"><animate attributeName="cy" values="34;18;34" dur="10.17s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.12;0.34;0.12" dur="4.1s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="368" cy="28" r="1.1" fill="#ffeaa7" opacity="0.26"><animate attributeName="cy" values="28;12;28" dur="13.97s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.1;0.3;0.1" dur="4.62s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="472" cy="120" r="1" fill="#cfeee0" opacity="0.2"><animate attributeName="cy" values="120;102;120" dur="12.84s" repeatCount="indefinite" begin="3s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.07;0.24;0.07" dur="7.14s" repeatCount="indefinite" begin="3s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="24" cy="140" r="0.9" fill="#cfeee0" opacity="0.18"><animate attributeName="cy" values="140;122;140" dur="12.48s" repeatCount="indefinite" begin="1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.06;0.22;0.06" dur="8.65s" repeatCount="indefinite" begin="1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
</svg>`;

// Return scene 3: The book fanned open at a hundred pages back, two spreads
// visible, identical handwriting on both. The old spread is stained and the
// new one is not, and the hand is exactly the same hand.
STORY_SCENES['wreck_return_3'] = `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="wrRetWater3" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#133440"/><stop offset="100%" stop-color="#07141a"/>
  </linearGradient>
  <radialGradient id="wrRetLit3" cx="50%" cy="48%" r="60%">
    <stop offset="0%" stop-color="#ffeaa7" stop-opacity="0.32"/><stop offset="45%" stop-color="#F2C14E" stop-opacity="0.09"/><stop offset="100%" stop-color="#07141a" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="wrRetOldPg3" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#dbcb98"/><stop offset="100%" stop-color="#b8a672"/>
  </linearGradient>
  <linearGradient id="wrRetNewPg3" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#f2e7be"/><stop offset="100%" stop-color="#cfbe8c"/>
  </linearGradient>
  <linearGradient id="wrRetBrass3" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#c9962e"/><stop offset="50%" stop-color="#8b6914"/><stop offset="100%" stop-color="#5c4409"/>
  </linearGradient>
  <linearGradient id="wrRetGlove3" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#40614e"/><stop offset="100%" stop-color="#22382e"/>
  </linearGradient>
` + wDefs('R3') + `</defs>
<rect width="500" height="260" fill="url(#wrRetWater3)"/>
<rect width="500" height="260" fill="url(#wrRetLit3)"/>
<rect x="0" y="0" width="500" height="40" fill="#0d2028" opacity="0.5"/>
` + wkxCabSoftR3() + `
<!-- Lamp glow from off-frame left -->
<ellipse cx="60" cy="20" rx="70" ry="30" fill="#ffd700" opacity="0.09"><animate attributeName="opacity" values="0.05;0.13;0.05" dur="2.99s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></ellipse>
<!-- Table -->
<path d="M14,228 L486,228 L496,244 L4,244 Z" fill="#1d3b3a"/>
<path d="M14,228 L486,228 L488,232 L12,232 Z" fill="#2c5450" opacity="0.55"/>
<rect x="48" y="244" width="12" height="16" fill="#173537"/>
<rect x="440" y="244" width="12" height="16" fill="#173537"/>
` + wkxDeskBits(52, 233) + wkxDeskBits(446, 233, true, true) + `
<!-- FREDWARD holding the book open, restaged.
     It was drawn as a FANNED book: two spreads side by side with a gap
     between them, which does not read as one book held open ,  it reads as
     two separate books with a man standing between them, and his legs came
     out of the gap so he appeared to be growing from the binding. Both arms
     were single strokes bowing OUTSIDE the covers with the hands landing on
     the outer faces, so nothing showed him holding anything.
     Now it is ONE book at the model's own size (4.4 h open, the size the doc
     gives), held up in front of him: body first, book in front, then his arms
     and hands closing on the covers from outside. -->
` + (function () {
  // 2026-10-25: the approved Fredward in the dive helmet, same otter and same
  // close-camera scale (196) as wreck_return_1/2. 'cradle' is the held-object
  // pose: book between F.behind and F.front so his hands close over it.
  var F = bcApprovedHold('fredward', 'cradle', 250, 287, 196, false, { helmet: { hose: 'right' }, shadow: false });
  // round 3: hands on the book's two lower corners, not in mid-page
  wArmTo(F, [196, 412], [108, 390], [123, 424]);
  wArmTo(F, [254, 412], [332, 390], [317, 424]);
  return F.behind
    + book('R3', 96.8, { x: 250, y: 208 })
    + F.front
    // air hose carried on past the model's end (343,23) and out of frame,
    // same tangent, width and dash phase
    + '<path d="M343.4,22.7 L389.7,-12" fill="none" stroke="#2c2a22" stroke-width="7.05" stroke-linecap="round"/>'
    + '<path d="M343.4,22.7 L389.7,-12" fill="none" stroke="#4d4a3c" stroke-width="3.96" stroke-linecap="round" stroke-dasharray="2.64 3.08" stroke-dashoffset="0.22"/>';
})() + `
` + wkxBubble(266, 70, 1.6, 4.6, 0, -10, 0.45) + wkxBubble(272, 74, 1.2, 5.3, 1.4, -10, 0.4) + wkxBubble(260, 66, 1.4, 6.1, 2.9, -10, 0.4) + `
<!-- Motes -->
<circle cx="240" cy="40" r="1" fill="#ffeaa7" opacity="0.28"><animate attributeName="cy" values="40;24;40" dur="8.19s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.12;0.32;0.12" dur="5.72s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="466" cy="100" r="1" fill="#cfeee0" opacity="0.2"><animate attributeName="cy" values="100;82;100" dur="10.08s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.07;0.24;0.07" dur="6.42s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="22" cy="120" r="0.9" fill="#cfeee0" opacity="0.18"><animate attributeName="cy" values="120;102;120" dur="15.47s" repeatCount="indefinite" begin="3.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.06;0.22;0.06" dur="6.24s" repeatCount="indefinite" begin="3.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
</svg>`;

// Return scene 4: Two-shot at the table. He is turned to the player, the book
// between them, and his eyes are on the player's hands, which is what both
// branches need: branch A he glances at empty hands, branch B he is turning
// the proper catcher over. The catcher is drawn on the table between them so
// the frame reads either way.
// THE PLAYER for wreck_return_4: right, across the table from Fredward,
// standing on the deck BEHIND it. 2026-10-25 (decision desk: the player is
// always the approved Webby): Webby in the dive helmet, 'reach', facing him,
// his near hand coming in over the table toward the catcher. Body drawn before
// wTable, so the table top crosses his thighs and its leg stands in front;
// hands drawn after the book, so the reaching hand comes over its page.
// Round 3: his fingertips stopped 13px short of the page. He stands closer
// (390 -> 368) and the reaching forearm extends and dips, so the hand lies on
// the right-hand page, drawn after the book.
var WR4_WEBBY = wArmTo(bcApprovedHold('webby', 'reach', 368, 240, 162, true, { helmet: { hose: 'left' } }), [355, 402], [322, 387], [376, 428]);
STORY_SCENES['wreck_return_4'] = `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="wrRetWater4" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#1a4a55"/><stop offset="50%" stop-color="#133440"/><stop offset="100%" stop-color="#07141a"/>
  </linearGradient>
  <linearGradient id="wrRetDeck4" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#20423f"/><stop offset="100%" stop-color="#0d2024"/>
  </linearGradient>
  <linearGradient id="wrRetBrass4" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#c9962e"/><stop offset="50%" stop-color="#8b6914"/><stop offset="100%" stop-color="#5c4409"/>
  </linearGradient>
  <linearGradient id="wrRetSuit4" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#2e4a3c"/><stop offset="52%" stop-color="#40614e"/><stop offset="100%" stop-color="#22382e"/>
  </linearGradient>
  <radialGradient id="wrRetGlass4" cx="42%" cy="72%" r="82%">
    <stop offset="0%" stop-color="#3a5540" stop-opacity="0.95"/><stop offset="38%" stop-color="#1c3630" stop-opacity="0.95"/><stop offset="100%" stop-color="#0c2028" stop-opacity="0.98"/>
  </radialGradient>
  <radialGradient id="wrRetLampG4" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#ffd700" stop-opacity="0.55"/><stop offset="34%" stop-color="#F2C14E" stop-opacity="0.18"/><stop offset="100%" stop-color="#F2C14E" stop-opacity="0"/>
  </radialGradient>
` + wDefs('R4') + `</defs>
<!-- THE CABIN, shared by every book-table scene (wCabin), with the shelf of
     finished volumes on its bulkhead -->
` + wCabin('R4', { deckY: 236, lampX: 236, lit: [47, 66], portX: 452, portY: 92, sketchX: null, shelfX: 128, shelfY: 78 }) + `
<!-- FREDWARD, left, the approved model in the dive helmet at wreck_3's scale
     (166), one open hand out over the book. The table goes down BEFORE him;
     bcApprovedPlace emits his contact shadow. -->
` + '<ellipse cx="252" cy="256" rx="168" ry="9" fill="#07141a" opacity="0.3"/>'
  + WR4_WEBBY.behind + wDiveHose(368, 240, 162, true, 'left')
  + wTable(288, 30, { x: 252, y: 212 })
  + bcApprovedPlace('fredward', 'explain', 104, 252, 166, false, { helmet: { hose: 'left' } }) + `
<!-- Air hose carried on past the model's end (29,28) and out of frame, same
     tangent, width and dash phase -->
<path d="M29.4,28.2 L-24.2,-12" fill="none" stroke="#2c2a22" stroke-width="5.97" stroke-linecap="round"/>
<path d="M29.4,28.2 L-24.2,-12" fill="none" stroke="#4d4a3c" stroke-width="3.36" stroke-linecap="round" stroke-dasharray="2.24 2.61" stroke-dashoffset="0.19"/>
<!-- The book, open, pushed a little to one side. Its block used to overhang
     the table's front edge by 6px with nothing under it; it now sits inside
     the top, so the book rests ON the table rather than off it. -->
<path d="M152,208 L316,203 L314,190 L154,196 Z" fill="#8a7a4c"/>
<ellipse cx="234" cy="209" rx="86" ry="4" fill="#07141a" opacity="0.28"/>
<path d="M154,196 L314,190 L312,186 L156,192 Z" fill="#a5945f"/>
<path d="M156,198 Q194,190 232,192 L232,158 Q194,152 156,162 Z" fill="#f0e5bc"/>
<path d="M232,192 Q272,190 310,196 L310,162 Q272,152 232,158 Z" fill="#e6d9a8"/>
<path d="M232,158 L232,192" stroke="#8a7a4c" stroke-width="2.4" opacity="0.5"/>
<g stroke="#3a2e12" stroke-width="0.55" opacity="0.42">
  <path d="M164,172 L222,170 M164,177 L226,174 M164,182 L206,180 M244,172 L302,169 M244,177 L296,174"/>
</g>
<path d="M178,166 Q192,158 206,166" fill="none" stroke="#3a2e12" stroke-width="1.4" stroke-linecap="round"/>
<!-- THE CATCHER on the table between them: a proper one, and next to it his -->
<g transform="translate(276,204)">
  <!-- the proper catcher: neat, machined, a clean glass dome and a good clasp.
       It used to sit over the book's right page with no shadow, so it floated
       on the paper. The shadow puts it on the table. -->
  <ellipse cx="1" cy="4" rx="23" ry="5" fill="#07141a" opacity="0.32"/>
  <ellipse cx="0" cy="0" rx="20" ry="5" fill="#5c4409"/>
  <path d="M-18,-1 Q-18,-18 0,-20 Q18,-18 18,-1 Z" fill="#7fc4b8" opacity="0.22"/>
  <path d="M-18,-1 Q-18,-18 0,-20 Q18,-18 18,-1" fill="none" stroke="#c9962e" stroke-width="1.6"/>
  <path d="M-11,-6 Q-9,-14 -2,-17" fill="none" stroke="#ffeaa7" stroke-width="1.6" opacity="0.5"><animate attributeName="opacity" values="0.28;0.66;0.28" dur="3.85s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
  <rect x="-4" y="-25" width="8" height="6" rx="2" fill="url(#wrRetBrass4)"/>
  <circle cx="0" cy="-27" r="2.4" fill="none" stroke="#8b6914" stroke-width="1.2"/>
  <path d="M-20,0 L20,0" stroke="#c9962e" stroke-width="1" opacity="0.6"/>
</g>
<!-- and his, the same lure as wreck_6 and wreck_7 (wLure), laid on its side
     on the table in front of the book, clear of the pages -->
<ellipse cx="186" cy="220" rx="18" ry="2.4" fill="#07141a" opacity="0.32"/>
<g transform="rotate(-80,186,212)">` + wLure('R4', 186, 212, 0.2, { bob: false, still: true }) + `</g>
` + WR4_WEBBY.front + `
<!-- Bubbles from both, at their own rates -->
<circle cx="194" cy="86" r="1.7" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="86;-10" dur="4.75s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.42;0" dur="4.75s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="188" cy="80" r="1.2" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="80;-10" dur="7.91s" repeatCount="indefinite" begin="2.6s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.36;0" dur="7.91s" repeatCount="indefinite" begin="2.6s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="348" cy="66" r="1.5" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="66;-10" dur="8.13s" repeatCount="indefinite" begin="1.2s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.38;0" dur="8.13s" repeatCount="indefinite" begin="1.2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="354" cy="62" r="1" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="62;-10" dur="8.56s" repeatCount="indefinite" begin="4s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.32;0" dur="8.56s" repeatCount="indefinite" begin="4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<!-- Motes -->
<circle cx="266" cy="80" r="1" fill="#ffeaa7" opacity="0.26"><animate attributeName="cy" values="80;62;80" dur="13.3s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.1;0.3;0.1" dur="4.4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="60" cy="110" r="1" fill="#cfeee0" opacity="0.2"><animate attributeName="cy" values="110;92;110" dur="12.5s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.07;0.24;0.07" dur="6.78s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="470" cy="70" r="0.9" fill="#cfeee0" opacity="0.18"><animate attributeName="cy" values="70;52;70" dur="12.74s" repeatCount="indefinite" begin="4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.06;0.22;0.06" dur="8.89s" repeatCount="indefinite" begin="4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
` + wkxCabFront(404) + `
</svg>`;

// Return scene 5: seen from the rope, going away. The rope is in the near
// foreground and the wreck is already receding below. Review 2026-10-26: "the
// inside of the boat can't suddenly be open": no hole in her side, no cabin,
// no Fredward, no crab. Just her intact outside, as in wreck_return_0/1, with
// his lamp still glowing through one porthole and bubbles rising off her.
// YOUR GLOVED HAND ON THE ROPE, for wreck_return_5. Generated by the character
// rig, not drawn: shoulder (-6,286) off the bottom-left edge,
//   wrist = BCRig.reach(34, shoulder, -48, 0.93)         -> (65.94, 206.11)
//   BCRig.arm(34, -6, 286, wrist, 34 * 0.25, { fill: '#132c30' })
//   BCRig.hand(34, wrist, { pose: 'fist', rot: 90, flip: true, skin: '#1a4a55', edge: '#0a1a1e', edgeW: 10 })
// Regenerate from the rig rather than editing the numbers. Round 3 ("the hand
// doesn't work"): it was a half-open 'grab' with the rope drawn through its
// palm and the fingertips hanging past it, on a rope swaying out from under
// it. Now a closed fist, knuckle line along the rope, drawn OVER the rope so
// the rope goes in at the top of the fist and out at the bottom; rope and
// hand share one bob, because a rope you hang from moves with you.
var WR5_ARM = '<path d="M-6,286 Q38.5,253.73 65.94,206.11" fill="none" stroke="#132c30" stroke-width="13.6" stroke-linecap="round"/>';
var WR5_FIST = '<g transform="translate(65.94,206.11) rotate(90) scale(-0.25,0.25) translate(-158,-330)"><g fill="#1a4a55" stroke="#0a1a1e" stroke-width="10" stroke-linejoin="round"><g transform="translate(212,232) rotate(74)"><path d="M -12 0 C -12 -23.65 -10.8 -33.54 -10.8 -32.2 A 10.8 10.8 0 0 1 10.8 -32.2 C 10.8 -33.54 12 -23.65 12 0 A 12 12 0 0 1 -12 0 Z"/><g transform="translate(0,-43) rotate(88)"><path d="M -10.8 0 C -10.8 -15.4 -9.6 -21.84 -9.6 -18.4 A 9.6 9.6 0 0 1 9.6 -18.4 C 9.6 -21.84 10.8 -15.4 10.8 0 A 10.8 10.8 0 0 1 -10.8 0 Z"/><g transform="translate(0,-28) rotate(46)"><path d="M -9.6 0 C -9.6 -12.65 -8.88 -17.94 -8.88 -14.12 A 8.88 8.88 0 0 1 8.88 -14.12 C 8.88 -17.94 9.6 -12.65 9.6 0 A 9.6 9.6 0 0 1 -9.6 0 Z"/></g></g></g><g transform="translate(184,212) rotate(70)"><path d="M -14 0 C -14 -30.8 -12.6 -43.68 -12.6 -43.4 A 12.6 12.6 0 0 1 12.6 -43.4 C 12.6 -43.68 14 -30.8 14 0 A 14 14 0 0 1 -14 0 Z"/><g transform="translate(0,-56) rotate(86)"><path d="M -12.6 0 C -12.6 -20.35 -11.2 -28.86 -11.2 -25.8 A 11.2 11.2 0 0 1 11.2 -25.8 C 11.2 -28.86 12.6 -20.35 12.6 0 A 12.6 12.6 0 0 1 -12.6 0 Z"/><g transform="translate(0,-37) rotate(42)"><path d="M -11.2 0 C -11.2 -14.85 -10.36 -21.06 -10.36 -16.64 A 10.36 10.36 0 0 1 10.36 -16.64 C 10.36 -21.06 11.2 -14.85 11.2 0 A 11.2 11.2 0 0 1 -11.2 0 Z"/></g></g></g><path d="M 104 290 C 96 266 98 240 108 222 C 114 210 124 204 136 202 C 145 200 152 201 158 203 C 170 199 186 202 197 211 C 208 220 215 236 218 253 C 222 273 222 294 218 311 C 213 328 202 340 187 346 C 171 353 149 353 134 346 C 120 340 110 328 106 313 C 103 303 104 296 104 290 Z"/><ellipse cx="122" cy="290" rx="31" ry="44" transform="rotate(-16 122 290)"/><g transform="translate(152,204) rotate(66)"><path d="M -15 0 C -15 -34.1 -13.5 -48.36 -13.5 -48.5 A 13.5 13.5 0 0 1 13.5 -48.5 C 13.5 -48.36 15 -34.1 15 0 A 15 15 0 0 1 -15 0 Z"/><g transform="translate(0,-62) rotate(84)"><path d="M -13.5 0 C -13.5 -22 -12 -31.2 -12 -28 A 12 12 0 0 1 12 -28 C 12 -31.2 13.5 -22 13.5 0 A 13.5 13.5 0 0 1 -13.5 0 Z"/><g transform="translate(0,-40) rotate(38)"><path d="M -12 0 C -12 -15.95 -11.1 -22.62 -11.1 -17.9 A 11.1 11.1 0 0 1 11.1 -17.9 C 11.1 -22.62 12 -15.95 12 0 A 12 12 0 0 1 -12 0 Z"/></g></g></g><g transform="translate(120,214) rotate(62)"><path d="M -14.5 0 C -14.5 -30.8 -13.05 -43.68 -13.05 -42.95 A 13.05 13.05 0 0 1 13.05 -42.95 C 13.05 -43.68 14.5 -30.8 14.5 0 A 14.5 14.5 0 0 1 -14.5 0 Z"/><g transform="translate(0,-56) rotate(78)"><path d="M -13.05 0 C -13.05 -19.8 -11.6 -28.08 -11.6 -24.4 A 11.6 11.6 0 0 1 11.6 -24.4 C 11.6 -28.08 13.05 -19.8 13.05 0 A 13.05 13.05 0 0 1 -13.05 0 Z"/><g transform="translate(0,-36) rotate(34)"><path d="M -11.6 0 C -11.6 -15.4 -10.73 -21.84 -10.73 -17.27 A 10.73 10.73 0 0 1 10.73 -17.27 C 10.73 -21.84 11.6 -15.4 11.6 0 A 11.6 11.6 0 0 1 -11.6 0 Z"/></g></g></g><g transform="translate(104,298) rotate(-46) rotate(34)"><path d="M -17 0 C -17 -27.5 -14.96 -39 -14.96 -35.04 A 14.96 14.96 0 0 1 14.96 -35.04 C 14.96 -39 17 -27.5 17 0 A 17 17 0 0 1 -17 0 Z"/><g transform="translate(0,-50) rotate(40)"><path d="M -14.96 0 C -14.96 -22 -13.6 -31.2 -13.6 -26.4 A 13.6 13.6 0 0 1 13.6 -26.4 C 13.6 -31.2 14.96 -22 14.96 0 A 14.96 14.96 0 0 1 -14.96 0 Z"/></g></g></g><g fill="#1a4a55"><g transform="translate(212,232) rotate(74)"><path d="M -12 0 C -12 -23.65 -10.8 -33.54 -10.8 -32.2 A 10.8 10.8 0 0 1 10.8 -32.2 C 10.8 -33.54 12 -23.65 12 0 A 12 12 0 0 1 -12 0 Z"/><g transform="translate(0,-43) rotate(88)"><path d="M -10.8 0 C -10.8 -15.4 -9.6 -21.84 -9.6 -18.4 A 9.6 9.6 0 0 1 9.6 -18.4 C 9.6 -21.84 10.8 -15.4 10.8 0 A 10.8 10.8 0 0 1 -10.8 0 Z"/><g transform="translate(0,-28) rotate(46)"><path d="M -9.6 0 C -9.6 -12.65 -8.88 -17.94 -8.88 -14.12 A 8.88 8.88 0 0 1 8.88 -14.12 C 8.88 -17.94 9.6 -12.65 9.6 0 A 9.6 9.6 0 0 1 -9.6 0 Z"/></g></g></g><g transform="translate(184,212) rotate(70)"><path d="M -14 0 C -14 -30.8 -12.6 -43.68 -12.6 -43.4 A 12.6 12.6 0 0 1 12.6 -43.4 C 12.6 -43.68 14 -30.8 14 0 A 14 14 0 0 1 -14 0 Z"/><g transform="translate(0,-56) rotate(86)"><path d="M -12.6 0 C -12.6 -20.35 -11.2 -28.86 -11.2 -25.8 A 11.2 11.2 0 0 1 11.2 -25.8 C 11.2 -28.86 12.6 -20.35 12.6 0 A 12.6 12.6 0 0 1 -12.6 0 Z"/><g transform="translate(0,-37) rotate(42)"><path d="M -11.2 0 C -11.2 -14.85 -10.36 -21.06 -10.36 -16.64 A 10.36 10.36 0 0 1 10.36 -16.64 C 10.36 -21.06 11.2 -14.85 11.2 0 A 11.2 11.2 0 0 1 -11.2 0 Z"/></g></g></g><path d="M 104 290 C 96 266 98 240 108 222 C 114 210 124 204 136 202 C 145 200 152 201 158 203 C 170 199 186 202 197 211 C 208 220 215 236 218 253 C 222 273 222 294 218 311 C 213 328 202 340 187 346 C 171 353 149 353 134 346 C 120 340 110 328 106 313 C 103 303 104 296 104 290 Z"/><ellipse cx="122" cy="290" rx="31" ry="44" transform="rotate(-16 122 290)"/><g transform="translate(152,204) rotate(66)"><path d="M -15 0 C -15 -34.1 -13.5 -48.36 -13.5 -48.5 A 13.5 13.5 0 0 1 13.5 -48.5 C 13.5 -48.36 15 -34.1 15 0 A 15 15 0 0 1 -15 0 Z"/><g transform="translate(0,-62) rotate(84)"><path d="M -13.5 0 C -13.5 -22 -12 -31.2 -12 -28 A 12 12 0 0 1 12 -28 C 12 -31.2 13.5 -22 13.5 0 A 13.5 13.5 0 0 1 -13.5 0 Z"/><g transform="translate(0,-40) rotate(38)"><path d="M -12 0 C -12 -15.95 -11.1 -22.62 -11.1 -17.9 A 11.1 11.1 0 0 1 11.1 -17.9 C 11.1 -22.62 12 -15.95 12 0 A 12 12 0 0 1 -12 0 Z"/></g></g></g><g transform="translate(120,214) rotate(62)"><path d="M -14.5 0 C -14.5 -30.8 -13.05 -43.68 -13.05 -42.95 A 13.05 13.05 0 0 1 13.05 -42.95 C 13.05 -43.68 14.5 -30.8 14.5 0 A 14.5 14.5 0 0 1 -14.5 0 Z"/><g transform="translate(0,-56) rotate(78)"><path d="M -13.05 0 C -13.05 -19.8 -11.6 -28.08 -11.6 -24.4 A 11.6 11.6 0 0 1 11.6 -24.4 C 11.6 -28.08 13.05 -19.8 13.05 0 A 13.05 13.05 0 0 1 -13.05 0 Z"/><g transform="translate(0,-36) rotate(34)"><path d="M -11.6 0 C -11.6 -15.4 -10.73 -21.84 -10.73 -17.27 A 10.73 10.73 0 0 1 10.73 -17.27 C 10.73 -21.84 11.6 -15.4 11.6 0 A 11.6 11.6 0 0 1 -11.6 0 Z"/></g></g></g><g transform="translate(104,298) rotate(-46) rotate(34)"><path d="M -17 0 C -17 -27.5 -14.96 -39 -14.96 -35.04 A 14.96 14.96 0 0 1 14.96 -35.04 C 14.96 -39 17 -27.5 17 0 A 17 17 0 0 1 -17 0 Z"/><g transform="translate(0,-50) rotate(40)"><path d="M -14.96 0 C -14.96 -22 -13.6 -31.2 -13.6 -26.4 A 13.6 13.6 0 0 1 13.6 -26.4 C 13.6 -31.2 14.96 -22 14.96 0 A 14.96 14.96 0 0 1 -14.96 0 Z"/></g></g></g></g>';
var WR5_BOB = '<animateTransform attributeName="transform" type="translate" values="0,4;0,-8;0,4" additive="sum" dur="8.64s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/>';
STORY_SCENES['wreck_return_5'] = `<svg width="100%" viewBox="0 0 500 260" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="wrRetWater5" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#2a6a70"/><stop offset="28%" stop-color="#1a4a55"/><stop offset="66%" stop-color="#133440"/><stop offset="100%" stop-color="#07141a"/>
  </linearGradient>
  <linearGradient id="wrRetShaft5" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#bfe6d8" stop-opacity="0.22"/><stop offset="100%" stop-color="#133440" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="wrRetHull5" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#1d3b3a"/><stop offset="100%" stop-color="#0a1a1e"/>
  </linearGradient>
  <linearGradient id="wrRetSand5" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#2f5158"/><stop offset="100%" stop-color="#16333a"/>
  </linearGradient>
  <linearGradient id="wrRetBrass5" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#c9962e"/><stop offset="50%" stop-color="#8b6914"/><stop offset="100%" stop-color="#5c4409"/>
  </linearGradient>
  <radialGradient id="wrRetLampG5" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#ffd700" stop-opacity="0.52"/><stop offset="36%" stop-color="#F2C14E" stop-opacity="0.17"/><stop offset="100%" stop-color="#F2C14E" stop-opacity="0"/>
  </radialGradient>
</defs>
<rect width="500" height="260" fill="url(#wrRetWater5)"/>
<!-- Surface light above, because you are already on your way up to it -->
<polygon points="150,0 196,0 214,150 178,150" fill="url(#wrRetShaft5)" opacity="0.6"><animate attributeName="opacity" values="0.34;0.7;0.34" dur="6.72s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></polygon>
<polygon points="320,0 362,0 336,160 302,160" fill="url(#wrRetShaft5)" opacity="0.5"><animate attributeName="opacity" values="0.28;0.62;0.28" dur="10.7s" repeatCount="indefinite" begin="2.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></polygon>
<polygon points="40,0 72,0 96,140 66,140" fill="url(#wrRetShaft5)" opacity="0.42"><animate attributeName="opacity" values="0.24;0.55;0.24" dur="10.71s" repeatCount="indefinite" begin="1s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></polygon>
` + wkxRopeView('far') + `
<!-- The wreck, below and to the right, seen from the rope: her side, the deck
     edge and rail above it. Intact: the cabin is behind her planking. -->
<path d="M0,240 Q90,230 190,234 Q300,238 400,232 Q460,228 500,234 L500,260 L0,260 Z" fill="#07141a"/>
<path d="M184,140 L500,112 L500,124 L168,150 Z" fill="#25494a" opacity="0.8"/>
<path d="M138,236 Q130,180 168,150 L500,124 L500,252 Q300,254 160,246 Q142,244 138,236 Z" fill="url(#wrRetHull5)"/>
<path d="M150,190 Q300,176 500,170 M146,216 Q300,206 500,204" fill="none" stroke="#0a1a1e" stroke-width="1" opacity="0.5"/>
<path d="M200,152 L196,246 M424,132 L426,252" stroke="#0a1a1e" stroke-width="1.6" opacity="0.35"/>
<!-- sand banked along her -->
<path d="M60,244 Q96,230 140,226 Q104,220 74,228 Q46,236 34,244 Z" fill="url(#wrRetSand5)" opacity="0.7"/>
<!-- her toppled mast -->
<path d="M206,140 L176,92" stroke="#173537" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
<path d="M180,98 Q166,118 176,132" fill="none" stroke="#2a3a2c" stroke-width="1.4" opacity="0.45"><animate attributeName="d" values="M180,98 Q166,118 176,132;M180,98 Q170,118 172,132;M180,98 Q166,118 176,132" dur="9.6s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></path>
` + wkxRopeView('hull') + `
<!-- Her portholes, a row along the side under the deck edge, brass rims gone
     dull. The middle one is his cabin: the lamp is still lit in there, and
     its glow breathes on her planking. The others are dark glass. -->
<ellipse cx="338" cy="160" rx="62" ry="40" fill="url(#wrRetLampG5)" opacity="0.5"><animate attributeName="opacity" values="0.36;0.6;0.36" dur="5.13s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.333;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></ellipse>
<g stroke="#5c4409" stroke-width="2" opacity="0.85">
  <circle cx="258" cy="166" r="6.5" fill="#0c2028"/>
  <circle cx="338" cy="159" r="7" fill="#e0a83a"/>
  <circle cx="418" cy="152" r="6.5" fill="#0c2028"/>
</g>
<circle cx="338" cy="159" r="4.6" fill="#F2C14E"><animate attributeName="opacity" values="0.78;1;0.86;0.97;0.78" dur="3.37s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<path d="M335,155 Q337,153 340,154" fill="none" stroke="#ffeaa7" stroke-width="1" opacity="0.6"/>
<path d="M255,162 Q257,160 260,161 M415,148 Q417,146 420,147" fill="none" stroke="#3a6a6a" stroke-width="0.9" opacity="0.5"/>
<!-- rail and the amber lamps along it, still lit -->
<path d="M184,140 L500,112" fill="none" stroke="#2c5450" stroke-width="1.4" opacity="0.7"/>
<circle cx="204" cy="138" r="20" fill="url(#wrRetLampG5)" opacity="0.55"><animate attributeName="opacity" values="0.38;0.66;0.46;0.6;0.38" dur="4.26s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="420" cy="119" r="20" fill="url(#wrRetLampG5)" opacity="0.52"><animate attributeName="opacity" values="0.36;0.64;0.44;0.58;0.36" dur="3.6s" repeatCount="indefinite" begin="1.8s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<g fill="#F2C14E">
  <rect x="201.4" y="133" width="5.2" height="6.2" rx="1.4"><animate attributeName="opacity" values="0.76;1;0.84;0.96;0.76" dur="2.91s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></rect>
  <rect x="417.4" y="114" width="5.2" height="6.2" rx="1.4"><animate attributeName="opacity" values="0.74;1;0.82;0.95;0.74" dur="3.02s" repeatCount="indefinite" begin="1.8s" calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"/></rect>
</g>
<!-- his bubbles, seeping up through her deck seams above the lit porthole -->
<circle cx="344" cy="132" r="1.4" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="132;-10" dur="9.37s" repeatCount="indefinite" begin="5.2s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.36;0" dur="9.37s" repeatCount="indefinite" begin="5.2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="310" cy="138" r="1.2" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="138;-10" dur="7.91s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.34;0" dur="7.91s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="306" cy="134" r="0.9" fill="#bfe6d8" opacity="0"><animate attributeName="cy" values="134;-10" dur="10.92s" repeatCount="indefinite" begin="3s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.3;0" dur="10.92s" repeatCount="indefinite" begin="3s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
` + wkxRopeView('bed') + `
<!-- your arm, THE ROPE, and your gloved fist closed on it, all on one bob.
     The rope runs past both frame edges so the bob never shows its ends. -->
<g>` + WR5_BOB + WR5_ARM + `
<path d="M93,276 Q78,196 96,132 Q112,76 88,-16" fill="none" stroke="#2a3a2c" stroke-width="5" stroke-linecap="round"/>
<path d="M93,276 Q78,196 96,132 Q112,76 88,-16" fill="none" stroke="#5c6b4a" stroke-width="1.6" opacity="0.45"/>
<!-- the twist of the rope's lay, close enough to see -->
<g stroke="#1e2a20" stroke-width="1" opacity="0.6">
  <path d="M89,232 L95,228 M91,206 L97,202 M93,180 L98,176 M95,154 L100,150 M97,128 L103,124 M100,102 L106,98 M101,76 L107,72 M99,50 L105,46 M95,24 L101,20"/>
</g>
` + WR5_FIST + `</g>
<!-- Bubbles going up past you the way you are going -->
<circle cx="112" cy="180" r="2.4" fill="#dff6ea" opacity="0"><animate attributeName="cy" values="180;-12" dur="6.38s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="r" values="1.8;3.6" dur="6.38s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.5;0" dur="6.38s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="104" cy="196" r="1.7" fill="#dff6ea" opacity="0"><animate attributeName="cy" values="196;-12" dur="7.01s" repeatCount="indefinite" begin="1.6s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="r" values="1.3;2.8" dur="7.01s" repeatCount="indefinite" begin="1.6s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.44;0" dur="7.01s" repeatCount="indefinite" begin="1.6s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="118" cy="206" r="1.3" fill="#dff6ea" opacity="0"><animate attributeName="cy" values="206;-12" dur="6.22s" repeatCount="indefinite" begin="3.4s" calcMode="spline" keyTimes="0;1" keySplines="0.42 0 1 1"/><animate attributeName="opacity" values="0;0.38;0" dur="6.22s" repeatCount="indefinite" begin="3.4s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
` + wkxRopeView('front') + `
<!-- Motes -->
<circle cx="330" cy="110" r="1" fill="#cfeee0" opacity="0.22"><animate attributeName="cy" values="110;90;110" dur="14.28s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.08;0.28;0.08" dur="5.76s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="446" cy="70" r="1" fill="#cfeee0" opacity="0.2"><animate attributeName="cy" values="70;50;70" dur="18.62s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.07;0.24;0.07" dur="6.16s" repeatCount="indefinite" begin="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="220" cy="60" r="0.9" fill="#dff6ea" opacity="0.24"><animate attributeName="cy" values="60;40;60" dur="11s" repeatCount="indefinite" begin="3.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.08;0.3;0.08" dur="6.22s" repeatCount="indefinite" begin="3.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
<circle cx="30" cy="150" r="0.9" fill="#cfeee0" opacity="0.16"><animate attributeName="cy" values="150;130;150" dur="13.65s" repeatCount="indefinite" begin="5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/><animate attributeName="opacity" values="0.05;0.2;0.05" dur="9.53s" repeatCount="indefinite" begin="5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"/></circle>
</svg>`;
