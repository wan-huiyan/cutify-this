/* scroll_indicator.js - sparkle-that-page: a scroll-depth companion. Starts on load. Pick one on <html>:
 *   data-scroll="ring" (default): a filling % ring, bottom-right, idle bob; "comet": a top bar with a star head;
 *   "mascot" (or "climber"): a pixel climber down a rail on the right, data-scroll-mascot = cat (default) | bunny |
 *   bear | frog | koala | octopus | sloth; "sprout": bottom-right, grows a leaf at each step, flowers at the end;
 *   "rocket": rises up the right, lands on a moon; "caterpillar": crawls along the bottom to a leaf; "moon":
 *   bottom-right, new to full; "balloon": rises up the right and bobs.
 *   Little scenes, smooth instead of pixel: "boba": bottom-right, the drink goes down and the pearls go up the straw;
 *   "bookworm": bottom-right, its pile of books grows, then it graduates; "snail": along the bottom, leaves a trail,
 *   hides in its shell on a fast scroll, finds a strawberry; "spider": comes down the right on its own thread to a
 *   daisy; "train": along the bottom on a track with a chick on board; "puffer": sinks down the right to a treasure
 *   chest and puffs up on a fast scroll.
 *   Travellers get a rail, .stp-scroll-track (one z-index below): dotted, or the snail's trail, the thread, the track.
 * Progress: 0 at the top, 1 at the bottom (position, growth, the moon's phase, the drink left). The element
 * [data-stp-scroll="<variant>"] carries data-stp-progress, data-stp-state (idle|moving|holding|end) and the classes
 * "is-moving" (scrolling), "is-holding" (a fast scroll: clings on, hides or puffs up, wind lines; gone when it ends) and
 * "is-end" (the very bottom: cheers once; removed when you scroll up).
 * API: SparkleThatPage.scrollIndicator.start() / .destroy() (start() is idempotent; destroy() then start() re-reads
 * data-scroll), .progress(), .state(), and for galleries .families, .mascots, .states and
 * .svg(family, state, dark, { mascot, progress, cell }), a still picture.
 * Light/dark follows the PAGE: isDark() is copied from fairy_cursor.js (data-theme, else the <body> then <html>
 * background, else the system scheme if color-scheme allows dark); repaints live on data-theme / class / style
 * changes on <html> or <body>, a background transition ending, load, and a system scheme change.
 * Motion: transform only (and the ring's stroke-dashoffset). Position is the element's transform; the sway, the
 * fast-scroll shiver and the balloon's bob animate its own rotate / translate / scale; the cheer hops the inner
 * wrapper; blinks swap the picture on a timer. No frame callback runs while nothing scrolls. Reduced motion: no
 * sway, shiver, bob, blink, hop or position easing; classes, progress and pictures still track.
 * Strict CSP (style-src 'self') is fine: styles go through the CSSOM, the markup has no style="".
 * Every shape is an SVG path (pixel art: one path per colour; scenes: ink-outlined shapes, with a pale rim on dark
 * pages), never a font character; the ring keeps its 1.x circles and "N%" label. Drawing one: references/scroll-mascots.md. In <head> it waits for DOMContentLoaded. */
(function () {
"use strict";
var root = document.documentElement, el = null, wrap = null, track = null, grows = false, raf = 0, variant, look, ring, label, bar, head;
var wasEnd = false, firstScroll = true, moving = false, holding = false, vel = 0, lastY = 0, lastT = 0, settleT = 0, blinkT = 0, blinking = false;
var cur = { p: 0, state: "idle" }, poseKey = "", motion = "", anim = null, bob = null, mo = null, mq = null, dark = false, probe;
var NS = "http://www.w3.org/2000/svg", FAST = 4;  // px per ms: faster than this is a fast scroll ("holding on")
var FAMS = ["ring", "comet", "mascot", "sprout", "rocket", "caterpillar", "moon", "balloon", "boba", "bookworm", "snail", "spider", "train", "puffer"];
var MASCOTS = ["cat", "bunny", "bear", "frog", "koala", "octopus", "sloth"], STATES = ["idle", "moving", "holding", "end"];
var motionPref = matchMedia("(prefers-reduced-motion: reduce)");
function reduced() { return motionPref.matches; }
function onPref() { destroy(); start(); }  // switched while the page is open
function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k) ? o[k] : null; }

// ---- colours
function mix(a, b, t) {  // hex colour a -> b by t
  var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), o = "#";
  for (var s = 16; s >= 0; s -= 8) { var u = (x >> s) & 255; o += ("0" + Math.round(u + (((y >> s) & 255) - u) * t).toString(16)).slice(-2); }
  return o;
}
// Shared keys: o outline, k eyes, h blush, s sweat, y sparkle, n wind lines, x mouth inside. Each look adds its own.
var BASE = { k: "#1f2937", h: "#f472b6", s: "#7dd3fc", x: "#be185d" };
var LOOKS = {
  cat: { b: "#ffffff", e: "#f9a8d4", m: "#fde7f0", B: "#f3d7e6" },
  bunny: { b: "#fdba74", e: "#f472b6", m: "#ffedd5", B: "#f59e0b" },
  bear: { b: "#c98a4e", e: "#f6c49a", m: "#fdebd0", B: "#8a5528" },
  frog: { b: "#84cc16", e: "#65a30d", m: "#ecfccb", B: "#4d7c0f", w: "#ffffff" },
  koala: { b: "#a8b3c7", e: "#f9c6d0", m: "#eef2f7", B: "#64748b", g: "#4ade80" },
  octopus: { b: "#fb8f7c", e: "#fed7ca", m: "#ffe4dc", B: "#d9573f" },
  sloth: { b: "#a5805c", e: "#8d6748", m: "#f3e3cc", B: "#7a5a41" },
  sprout: { t: "#f08a5d", T: "#c2410c", S: "#78350f", g: "#4ade80", G: "#15803d", p: "#f9a8d4", c: "#fde047" },
  rocket: { b: "#f8fafc", p: "#f472b6", e: "#a78bfa", c: "#7dd3fc", B: "#94a3b8", f: "#fb923c", F: "#fde047", M: "#fde68a", N: "#e2b84a" },
  caterpillar: { b: "#86efac", B: "#4ade80", e: "#bef264", p: "#f9a8d4", g: "#22c55e", G: "#15803d" },
  moon: { b: "#fde68a", B: "#f2c94c", d: "#cbd5e1" },
  balloon: { b: "#f9a8d4", w: "#ffffff", B: "#db2777", d: "#f07fb8" }
};
function palette(name, dk) {
  var src = own(LOOKS, name) || LOOKS.cat, out = {}, i;
  for (i in BASE) out[i] = BASE[i];
  for (i in src) out[i] = dk ? mix(src[i], "#ffffff", 0.1) : src[i];
  out.o = dk ? "#efe6ff" : "#2a2140";  // outline flips with the page, like the wand's ink
  out.n = dk ? "#cbd5e1" : "#64748b";  // wind lines
  out.y = dk ? "#fde047" : "#d97706";  // sparkles: gold on dark, deep amber on white
  if (name === "moon" && dk) out.d = "#475569";  // the unlit part of the moon
  out.K = dk ? "#e2e8f0" : "#1f2937";  // eyes drawn on the unlit moon
  return out;
}

// ---- the pixel kit: draw on a grid, outline the filled cells, then emit one path per colour
function grid(W, H) {
  var c = new Array(W * H), g = { W: W, H: H, c: c };
  g.r = function (x, y, w, h, k) { for (var j = y; j < y + h; j++) for (var i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < W && j < H) c[j * W + i] = k; };
  g.m = function (x, y, w, h, k) { g.r(x, y, w, h, k); g.r(W - x - w, y, w, h, k); };  // a rect and its mirror
  g.p = function (k, s) { for (var i = 0; i < s.length; i += 2) g.r(parseInt(s[i], 36), parseInt(s[i + 1], 36), 1, 1, k); };
  g.pm = function (k, s) { for (var i = 0; i < s.length; i += 2) g.m(parseInt(s[i], 36), parseInt(s[i + 1], 36), 1, 1, k); };
  g.at = function (x, y) { return c[y * W + x]; };
  g.line = function () {  // outline: every empty cell beside a filled one
    var add = [];
    for (var j = 0; j < H; j++) for (var i = 0; i < W; i++) if (!c[j * W + i] && ((i && c[j * W + i - 1]) || (i < W - 1 && c[j * W + i + 1]) || (j && c[(j - 1) * W + i]) || (j < H - 1 && c[(j + 1) * W + i]))) add.push(j * W + i);
    add.forEach(function (n) { c[n] = "o"; });
  };
  return g;
}
function toSVG(g, pal, cell) {
  var by = {}, out = "", W = g.W;
  for (var y = 0; y < g.H; y++) for (var x = 0; x < W; x++) {
    var k = g.c[y * W + x]; if (!k) continue;
    var n = 1; while (x + n < W && g.c[y * W + x + n] === k) n++;
    by[k] = (by[k] || "") + "M" + x + " " + y + "h" + n + "v1h-" + n + "z"; x += n - 1;
  }
  for (var k2 in by) out += '<path fill="' + (pal[k2] || "#f0f") + '" d="' + by[k2] + '"/>';
  return '<svg xmlns="' + NS + '" width="' + W * cell + '" height="' + g.H * cell + '" viewBox="0 0 ' + W + " " + g.H + '" shape-rendering="crispEdges">' + out + "</svg>";
}

function dots(g, k, x, y, s) { for (var i = 0; i < s.length; i += 2) g.r(x + +s[i], y + +s[i + 1], 1, 1, k); }  // cells at offsets "dxdy..."
function spark(g, x, y) { dots(g, "y", x - 1, y - 1, "1001112112"); }
function wind(g, rows) { rows.forEach(function (r) { g.r(r[0], r[1], r[2], 1, "n"); }); }
// A face: eyes at ex (left eye x; the right one mirrors), ey; mouth centred on cx (two cells: cx, cx+1) at my.
function face(g, st, ex, ey, cx, my, blink, eyeKey) {
  var W = g.W, rx = W - 1 - ex, k = eyeKey || "k";
  if (st === "holding") {  // squeezed shut: > <
    dots(g, k, ex - 1, ey, "001102"); dots(g, k, rx, ey, "100112"); dots(g, k, cx - 1, my, "01102130");
  } else if (st === "end") {  // happy ^ ^ and an open smile
    dots(g, k, ex - 1, ey, "011021"); dots(g, k, rx - 1, ey, "011021");
    g.r(cx, my, 2, 1, k); g.r(cx, my + 1, 2, 1, "x");
  } else {
    if (blink) { g.r(ex - 1, ey + 1, 2, 1, k); g.r(rx, ey + 1, 2, 1, k); }
    else { var up = st === "moving" ? -1 : 0; g.r(ex, ey + up, 1, 2, k); g.r(rx, ey + up, 1, 2, k); }
    if (st === "moving") g.r(cx, my, 2, 1, k); else dots(g, k, cx - 1, my, "00301121");
  }
}

// ---- the looks: each draws one state; p is the progress
// Climbers: 20 x 20 cells, head x 4-15 y 6-14.
function climber(name, st, p, blink) {
  if (name === "octopus") return octopus(st, blink);
  var g = grid(20, 20), frog = name === "frog", koala = name === "koala", sloth = name === "sloth";
  if (name === "cat") { g.pm("b", "434445545565"); g.pm("e", "55"); }
  if (name === "bunny") { g.m(5, 1, 2, 5, "b"); g.m(6, 2, 1, 3, "e"); }
  if (name === "bear") { g.m(4, 3, 2, 1, "b"); g.m(3, 4, 4, 3, "b"); g.m(4, 4, 2, 2, "e"); }  // round ears
  if (frog) { g.m(4, 3, 5, 4, "b"); g.m(5, 4, 3, 2, "w"); }
  if (koala) { g.m(1, 5, 5, 5, "b"); g.m(2, 4, 3, 7, "b"); g.m(2, 6, 2, 3, "e"); }
  g.r(5, 6, 10, 1, "b"); g.r(4, 7, 12, 7, "b"); g.r(5, 14, 10, 1, "b");
  if (name === "bear") { g.r(7, 10, 6, 4, "m"); g.r(6, 11, 8, 2, "m"); }  // muzzle
  if (frog) g.r(5, 13, 10, 1, "e");
  if (sloth) { g.m(3, 8, 1, 5, "b"); g.r(5, 8, 10, 5, "m"); g.r(6, 7, 8, 7, "m"); g.m(5, 9, 3, 2, "e"); g.m(4, 10, 2, 2, "e"); }
  g.r(6, 15, 8, 2, "b"); g.r(8, 15, 4, 2, "m");  // body and belly
  if (st === "holding") { g.r(5, 17, 2, 2, "B"); g.r(13, 17, 2, 2, "B"); }  // dangling feet
  else { g.r(6, 17, 3, 1, "B"); g.r(11, 17, 3, 1, "B"); }
  if (st === "idle") { g.r(5, 14, 2, 2, "m"); g.r(13, 14, 2, 2, "m"); }  // paws on the rail
  if (st === "moving" && !sloth) { g.r(16, 3, 2, 6, "b"); g.r(16, 2, 2, 2, "m"); g.r(3, 13, 2, 2, "m"); }
  if (st === "holding" && !sloth) { if (frog) g.r(9, 2, 2, 1, "b"); else g.m(8, 3, 1, 3, "b"); g.r(8, 1, 4, 2, "m"); }  // paws grip the rail
  if (st === "end" && koala) { g.m(2, 13, 3, 2, "b"); g.m(1, 12, 2, 2, "m"); }  // paws under the ears, not over them
  else if (st === "end") { g.pm("b", "38372726161515"); g.pm("m", "1424"); g.pm("m", "1323"); }
  if (sloth && st !== "end") { g.r(15, 1, 3, 9, "b"); if (st === "moving") g.r(2, 3, 2, 9, "b"); g.r(13, 0, 4, 1, "e"); if (st === "holding") { g.r(2, 1, 3, 9, "b"); g.r(3, 0, 4, 1, "e"); } }
  g.line();
  if (frog) {  // the frog's eyes sit on its bumps
    if (st === "holding" || st === "end" || blink) g.m(5, 4, 3, 2, "b");
    if (st === "holding" || st === "end") g.pm("k", st === "end" ? "556475" : "546574");
    else if (blink) g.m(5, 5, 3, 1, "k");
    else g.m(6, 4, 1, st === "moving" ? 1 : 2, "k");
    if (st === "end") { g.r(8, 10, 4, 1, "k"); g.r(9, 11, 2, 1, "x"); }
    else if (st === "holding") g.p("k", "8b9aabba");
    else { g.p("k", "7a8bbbca"); g.r(9, 11, 2, 1, "k"); }
    g.r(5, 10, 2, 1, "h"); g.r(13, 10, 2, 1, "h");
  } else {
    var bear = name === "bear"; face(g, st, koala || bear ? 6 : 7, bear ? 8 : 9, 9, koala || bear ? 12 : 11, blink);
    g.r(bear ? 4 : 5, 11, 2, 1, "h"); g.r(bear ? 14 : 13, 11, 2, 1, "h");
    if (koala) g.r(9, 9, 2, 2, "k");
    if (sloth && st !== "holding") g.r(9, 10, 2, 1, "k");
    if (name === "bunny") g.r(9, 10, 2, 1, "e");
    if (bear) g.r(9, 10, 2, 1, "k");
  }
  if (st === "holding") { if (!koala && !sloth) g.p("s", "h6h7i7"); wind(g, [[0, 9, 3], [1, 12, 2], [0, 15, 3]]); }
  if (st === "end") { spark(g, 1, 1); spark(g, 18, 1); }
  return g;
}

// The octopus: a dome and four curly arms, so it draws its own body.
function octopus(st, blink) {
  var g = grid(20, 20), up = st === "end", hold = st === "holding", y = up || hold ? 4 : 2;
  g.r(7, y - 1, 6, 1, "b"); g.r(5, y, 10, 1, "b"); g.r(4, y + 1, 12, 9, "b"); g.r(3, y + 4, 14, 5, "b");
  if (up) { g.m(1, 5, 2, 5, "b"); g.m(1, 4, 1, 1, "m"); g.m(4, 14, 3, 4, "b"); g.m(3, 17, 2, 1, "b"); g.r(8, 14, 1, 4, "b"); g.r(11, 14, 1, 4, "b"); }
  else if (hold) { g.m(7, 0, 2, 4, "b"); g.m(7, 1, 1, 1, "m"); g.m(5, 14, 2, 3, "b"); g.m(4, 16, 2, 2, "b"); g.m(8, 14, 1, 5, "b"); }
  else {
    g.m(4, 12, 2, 4, "b"); g.m(7, 12, 2, 5, "b"); g.m(2, 15, 3, 2, "b"); g.m(1, 13, 1, 3, "b"); g.m(7, 16, 1, 2, "B");
    if (st === "moving") { g.r(16, 12, 4, 6, ""); g.r(17, 4, 2, 5, "b"); g.r(17, 3, 1, 1, "m"); g.r(14, 12, 2, 4, "b"); }
  }
  g.line(); g.p("e", y === 4 ? "6675" : "6473");
  face(g, st, 7, y + 5, 9, y + 7, blink); g.r(5, y + 7, 2, 1, "h"); g.r(13, y + 7, 2, 1, "h");
  if (hold) { g.p("s", "h2h3i3"); wind(g, [[0, 3, 2], [0, 13, 3], [1, 16, 3]]); }
  if (up) { spark(g, 3, 1); spark(g, 16, 1); }
  return g;
}

// Rocket: 20 x 28; a flame when moving / holding, a moon at the end.
function rocket(st, p, blink) {
  var g = grid(20, 28);
  g.r(9, 1, 2, 1, "p"); g.r(8, 2, 4, 1, "p"); g.r(7, 3, 6, 2, "p");
  g.r(6, 5, 8, 11, "b"); g.r(6, 15, 8, 1, "e"); g.r(7, 16, 6, 1, "b"); g.r(8, 17, 4, 1, "B");
  g.r(8, 6, 4, 1, "e"); g.m(7, 7, 1, 2, "e"); g.r(8, 9, 4, 1, "e"); g.r(8, 7, 4, 2, "c"); g.r(8, 7, 1, 1, "b");  // window
  g.m(4, 12, 2, 5, "p"); g.m(3, 14, 1, 3, "p");  // fins
  if (st === "moving") { g.r(8, 18, 4, 2, "f"); g.r(9, 20, 2, 1, "f"); g.r(9, 18, 2, 1, "F"); }
  if (st === "holding") { g.r(7, 18, 6, 3, "f"); g.r(8, 21, 4, 2, "f"); g.r(9, 23, 2, 2, "f"); g.r(8, 18, 4, 2, "F"); g.r(9, 20, 2, 2, "F"); }
  if (st === "end") { g.m(6, 18, 1, 2, "B"); g.r(6, 20, 8, 1, "M"); g.r(4, 21, 12, 1, "M"); g.r(3, 22, 14, 1, "M"); g.r(2, 23, 16, 4, "M"); g.r(4, 24, 3, 2, "N"); g.r(5, 26, 1, 1, "N"); g.r(12, 23, 2, 1, "N"); g.r(10, 26, 3, 1, "N"); }
  g.line();
  face(g, st, 8, 10, 9, 13, blink);
  g.m(6, 12, 1, 1, "h");
  if (st === "holding") wind(g, [[1, 3, 2], [17, 5, 2], [0, 9, 2], [18, 10, 2]]), g.p("s", "eaebfb");
  if (st === "end") { spark(g, 2, 3); spark(g, 17, 8); }
  return g;
}

// Balloon: 16 x 28, with an ink string.
function balloon(st, p, blink) {
  var g = grid(16, 28), sq = st === "holding";
  if (sq) { g.r(4, 3, 8, 1, "b"); g.r(2, 4, 12, 1, "b"); g.r(1, 5, 14, 7, "b"); g.r(2, 12, 12, 1, "b"); g.r(4, 13, 8, 1, "b"); }
  else { g.r(5, 1, 6, 1, "b"); g.r(3, 2, 10, 1, "b"); g.r(2, 3, 12, 1, "b"); g.r(1, 4, 14, 7, "b"); g.r(2, 11, 12, 1, "b"); g.r(3, 12, 10, 1, "b"); g.r(5, 13, 6, 1, "b"); }
  // the shaded side, then a bow for a knot
  if (sq) { g.r(13, 6, 2, 6, "d"); g.r(11, 12, 3, 1, "d"); g.r(8, 13, 4, 1, "d"); }
  else { g.r(13, 4, 2, 7, "d"); g.r(12, 10, 2, 2, "d"); g.r(10, 12, 3, 1, "d"); g.r(8, 13, 3, 1, "d"); }
  g.r(7, 14, 2, 2, "B"); g.m(5, 14, 1, 3, "B"); g.m(6, 15, 1, 1, "B");
  g.line();
  g.p("w", sq ? "36465637" : "3444544536");  // shine
  face(g, st, 5, sq ? 7 : 6, 7, sq ? 10 : 9, blink);
  g.m(3, sq ? 10 : 9, 2, 1, "h");
  var s = st === "moving" ? "8g9h9iajakalambncnbo" : sq ? "7g7h6i5j5k6l7m7n6o5p" : "7g8h8i7j6k6l7m8n8o7p";
  if (!sq && st !== "moving") s += "7q";
  g.p("o", s);
  if (sq) { wind(g, [[13, 1, 2], [14, 15, 2], [11, 18, 3]]); g.p("s", "d4d5"); }
  if (st === "end") { spark(g, 1, 16); spark(g, 13, 20); }
  return g;
}

// Caterpillar: 34 x 14, heading right; a leaf at the end.
function caterpillar(st, p, blink) {
  var g = grid(34, 14), off = st === "moving" ? [0, -2, -2, 0] : st === "holding" ? [-3, -2, -1, 0] : [0, 0, 0, 0];
  for (var i = 0; i < 4; i++) {
    var x = 1 + i * 5, y = 6 + off[i], k = i % 2 ? "B" : "b";
    g.r(x + 1, y, 3, 1, k); g.r(x, y + 1, 5, 3, k); g.r(x + 1, y + 4, 3, 1, k);
    if (!off[i]) { g.r(x + 1, y + 5, 1, 1, "G"); g.r(x + 3, y + 5, 1, 1, "G"); }
  }
  var hx = 20, hy = st === "holding" ? 5 : 4;
  g.r(hx + 1, hy, 5, 1, "e"); g.r(hx, hy + 1, 7, 5, "e"); g.r(hx + 1, hy + 6, 5, 1, "e");
  g.r(hx + 1, hy - 1, 1, 1, "G"); g.r(hx + 5, hy - 1, 1, 1, "G"); g.r(hx, hy - 2, 1, 1, "p"); g.r(hx + 6, hy - 2, 1, 1, "p");
  if (st === "end") { g.r(30, 1, 1, 1, "g"); g.r(29, 2, 3, 1, "g"); g.r(28, 3, 5, 5, "g"); g.r(29, 8, 3, 1, "g"); g.r(30, 9, 1, 3, "G"); g.r(30, 3, 1, 6, "G"); g.p("G", "v4x5"); g.r(28, 4, 1, 3, ""); }
  g.line();
  face({ W: 2 * hx + 7, r: g.r }, st, hx + 2, hy + 2, hx + 2, hy + 4, blink);
  g.r(hx + 1, hy + 4, 1, 1, "h"); g.r(hx + 5, hy + 4, 1, 1, "h");
  if (st === "holding") { wind(g, [[0, 1, 3], [6, 0, 3], [12, 2, 2]]); g.p("s", "r4s4"); }
  if (st === "end") { spark(g, 3, 2); spark(g, 14, 1); }
  return g;
}

// Moon: 20 x 20, lit from the right as p goes 0 -> 1.
function moon(st, p, blink) {
  var g = grid(20, 20), R = 8.6, c = 9.5, kk = 1 - 2 * p;
  for (var y = 0; y < 20; y++) for (var x = 0; x < 20; x++) {
    var u = (x + 0.5 - c) / R, v = (y + 0.5 - c) / R;
    if (u * u + v * v <= 1) g.r(x, y, 1, 1, u > kk * Math.sqrt(Math.max(0, 1 - v * v)) ? "b" : "d");
  }
  g.line();
  if (g.at(13, 5) === "b") g.r(13, 5, 2, 2, "B");
  if (g.at(15, 12) === "b") g.r(15, 12, 1, 1, "B");
  if (g.at(4, 13) === "b") g.r(4, 13, 2, 1, "B");
  var under = g.c.slice();
  face(g, st, 6, 8, 9, 11, st === "idle" ? !blink : blink);  // idle: sleepy eyes, opening when it "blinks"
  g.c.forEach(function (k, i) { if (k === "k" && under[i] === "d") g.c[i] = "K"; });
  g.r(4, 11, 2, 1, "h"); g.r(14, 11, 2, 1, "h");
  if (st === "holding") { g.p("s", "h3h4i4"); wind(g, [[0, 2, 3], [0, 17, 3]]); }
  if (st === "end") { spark(g, 1, 1); spark(g, 18, 2); spark(g, 18, 18); }
  return g;
}

// Sprout: 19 x 26; the stem grows with p, a flower at the end.
function sprout(st, p, blink) {
  var g = grid(19, 26), h = 1 + Math.round(p * 11), top = 18 - h, bend = st === "holding", i;
  function sx(y) { return 9 + (bend ? Math.round((18 - y) * (18 - y) / 30) : 0); }
  for (i = 0; i < h; i++) g.r(sx(17 - i), 17 - i, 1, 1, "G");
  var leaves = Math.min(4, Math.floor(p * 5));
  for (i = 0; i < leaves; i++) {
    var ly = 15 - i * 2, lx = sx(ly), side = i % 2 ? 1 : -1;
    g.r(lx + side, ly, 1, 1, "g"); g.r(lx + side * 2, ly, 1, 1, "g"); g.r(lx + side * 2, ly - 1, 1, 1, "g"); g.r(lx + side * 3, ly - 1, 1, 1, "g");
  }
  var tx = sx(top);
  if (st === "end") { g.r(tx - 1, top - 4, 3, 1, "p"); g.r(tx - 3, top - 3, 2, 3, "p"); g.r(tx + 2, top - 3, 2, 3, "p"); g.r(tx - 1, top, 3, 1, "p"); g.r(tx - 1, top - 3, 3, 3, "c"); }
  else { g.r(tx - 2, top - 1, 2, 1, "g"); g.r(tx + 1, top - 1, 2, 1, "g"); g.r(tx - 1, top, 1, 1, "g"); g.r(tx + 1, top, 1, 1, "g"); }
  g.r(4, 18, 11, 2, "T"); g.r(5, 18, 9, 1, "S"); g.r(5, 20, 9, 4, "t"); g.r(6, 24, 7, 1, "t");
  g.line();
  face(g, st, 7, 20, 8, 22, blink);
  g.r(5, 22, 1, 1, "h"); g.r(13, 22, 1, 1, "h");
  if (st === "end") { g.r(tx, top - 2, 1, 1, "k"); spark(g, 2, 4); spark(g, 16, 8); }
  if (st === "holding") { wind(g, [[0, 3, 3], [1, 8, 3], [0, 13, 2]]); g.p("s", "f1"); }
  return g;
}

var DRAW = { sprout: sprout, rocket: rocket, caterpillar: caterpillar, moon: moon, balloon: balloon };
function mascot(n) { return MASCOTS.indexOf(n) < 0 ? "cat" : n; }
function picture(fam, mas, st, dk, p, cell, blink) {
  if (own(SCENES, fam)) return sceneSVG(fam, st, dk, p, cell, blink);
  var name = fam === "mascot" ? mas : fam, g = fam === "mascot" ? climber(mas, st, p, blink) : DRAW[fam](st, p, blink);
  return toSVG(g, palette(name, dk), cell || 2);
}

// ---- the scenes: smooth, in the style of adopt-that-buddy's characters (warm ink outline, flat colour, a small face).
// Units are px at real size. On dark pages every outlined shape is drawn once more underneath, wider, in a pale colour.
var INK = "#2b201b", SKIN = "#fffaf3", rim = 0;
function path(d, fill, ink, w) {
  if (rim) return w ? path2(d, fill === "none" ? fill : "#efe6ff", "#efe6ff", w + 3.2) : "";
  return path2(d, fill, ink, w);
}
function path2(d, fill, ink, w) { return '<path d="' + d + '" fill="' + fill + '"' + (w ? ' stroke="' + ink + '" stroke-width="' + (+w.toFixed(1)) + '" stroke-linecap="round" stroke-linejoin="round"' : "") + "/>"; }
function O(d, fill, w) { return path(d, fill, INK, w || 2.2); }  // a filled shape with the ink outline
function F(d, fill) { return path(d, fill); }                    // a flat mark inside one
function L(d, ink, w) { return path(d, "none", ink || INK, w || 1.7); }
function limb(d, col, w) { return L(d, INK, w + 4) + L(d, col, w); }
function C(x, y, a, b) { b = b || a; return "M" + (x - a) + " " + y + "a" + a + " " + b + " 0 1 0 " + 2 * a + " 0a" + a + " " + b + " 0 1 0-" + 2 * a + " 0Z"; }
function R(x, y, w, h) { return "M" + (x + 2) + " " + y + "h" + (w - 4) + "q2 0 2 2v" + (h - 4) + "q0 2-2 2h-" + (w - 4) + "q-2 0-2-2v-" + (h - 4) + "q0-2 2-2Z"; }
function G(t, s) { return '<g transform="' + t + '">' + s + "</g>"; }
function heart(x, y, k) { return G("translate(" + x + " " + y + ") scale(" + k + ")", O("M0 4.6C-5.6 1-5-4.4-2-4.4-.8-4.4 0-3.2 0-2.6 0-3.2.8-4.4 2-4.4 5-4.4 5.6 1 0 4.6Z", "#ee6c8a", 2.2 / k)); }
function gust(dk, d) { return path2(d, "none", dk ? "#cbd5e1" : "#64748b", 1.8); }
function drop(x, y) { return O("M" + x + " " + y + "q3 3.6 0 5.2q-3-1.6 0-5.2Z", "#7dd3fc", 1.2); }
// The face: centre x, eye height y, half the gap between the eyes.
function mug(st, x, y, g, blink) {
  var l = x - g, r = x + g, k = INK, s = F(C(l - 2.4, y + 3.9, 2, 1.3) + C(r + 2.4, y + 3.9, 2, 1.3), "#f58d92");
  if (st === "holding") return s + L("M" + (l - 1.8) + " " + (y - 2) + "l3.4 2-3.4 2M" + (r + 1.8) + " " + (y - 2) + "l-3.4 2 3.4 2M" + (x - 3) + " " + (y + 5.4) + "q1.5-2.2 3 0t3 0");
  if (st === "end") return s + L("M" + (l - 2) + " " + (y + 1) + "q2-3.6 4 0M" + (r - 2) + " " + (y + 1) + "q2-3.6 4 0") + F("M" + (x - 2.8) + " " + (y + 3.4) + "h5.6q0 4.4-2.8 4.4t-2.8-4.4Z", "#8a2f3b");
  if (blink) s += L("M" + (l - 1.8) + " " + y + "h3.6M" + (r - 1.8) + " " + y + "h3.6");
  else s += F(C(l, y, 1.6, 2.2) + C(r, y, 1.6, 2.2), k) + F(C(l + .5, y - .9, .7) + C(r + .5, y - .9, .7), "#fff");
  return s + (st === "moving" ? F(C(x, y + 4.8, 1.4, 1.7), k) : L("M" + (x - 2.3) + " " + (y + 3.8) + "q2.3 2.8 4.6 0"));
}

var SCENES = {
  // A cup of boba, 44 x 66. The drink goes down, a pearl leaves with every sixth of the page.
  boba: function (st, p, blink) {
    var cup = "M7 22 11.6 60Q12 63.4 15 63.4H29Q32 63.4 32.4 60L37 22Z", y = 26 + p * 33, a = st === "moving" ? 2 : st === "holding" ? 5 : 0, i, s, n = 6 - Math.floor(p * 6);
    function side(v) { return 8 + (v - 22) * .121; }
    a = Math.min(a, 60 - y);
    s = limb(st === "holding" ? "M26 17 27 11 35 7" : "M26 17 29 5", "#f58fb0", 3);
    if (st === "moving") s += F(C(27.5, 10.8, 1.7), "#5b3a2c");
    s += O(cup, SKIN);
    if (p < .98) s += F("M" + side(y + a).toFixed(1) + " " + (y + a).toFixed(1) + "Q16 " + (y - a).toFixed(1) + " 22 " + y.toFixed(1) + "T" + (44 - side(y - a)).toFixed(1) + " " + (y - a).toFixed(1) + "L31.4 60Q31 62.4 29 62.4H15Q13 62.4 12.6 60Z", "#e2ad78");
    for (i = 0; i < n; i++) s += F(C([15.6, 22, 28.4, 18.8, 25.2, 22][i], [59.4, 59.8, 59.4, 54.6, 54.6, 50][i], 2.7), "#5b3a2c");
    s += L(cup, INK, 2.2) + O(R(4, 16, 36, 6.6), "#fff") + mug(st, 22, 34, 5.5, blink);
    return s + (st === "end" ? heart(10, 8, 1.2) : "");
  },
  // A bookworm on its pile, 56 x 72. One book at the top of the page, five at the bottom.
  bookworm: function (st, p, blink) {
    var y = 69.6, n = 1 + 4 * p, s = "", i, h, x, w, fast = st === "holding", hx = 21, hy;
    for (i = 0; i < 5; i++) {
      h = Math.min(1, n - i) * 7.4; if (h < 1.6) break;
      y -= h; x = [6, 9, 5, 8, 6][i] + (fast ? [0, 2, -2, 3, -1][i] : 0); w = [43, 38, 44, 38, 42][i];
      s += O("M" + x + " " + y.toFixed(1) + "h" + w + "v" + h.toFixed(1) + "h-" + w + "Z", ["#ef7f6d", "#5fb7a8", "#f6c453", "#6fa3d8", "#f39bb4"][i]);
      if (h > 5) s += F("M" + (x + w - 9) + " " + (y + 2.4).toFixed(1) + "h8v" + (h - 4.8).toFixed(1) + "h-8Z", SKIN) + L("M" + (x + 6) + " " + (y + 1.2).toFixed(1) + "v" + (h - 2.4).toFixed(1), INK, 1.4);
    }
    hy = y - (st === "moving" ? 14.5 : fast ? 11 : 13);
    s += O(C(45, y - 4.6, 4.4), "#8fcf6b") + O(C(37, y - 6.2, 5.8), "#a9dd84") + O(C(hx, hy, 11.6, 10.6), "#a9dd84");
    s += G("rotate(" + (fast ? 14 : 0) + " " + hx + " " + hy.toFixed(1) + ")", O(C(hx - 5, hy - 1.4, 4.4) + C(hx + 5, hy - 1.4, 4.4), "#fff", 1.5)) + mug(st, hx, hy - 1.4, 5, blink);
    if (st === "end") s += O("M" + hx + " " + (hy - 17) + "l13 5-13 5-13-5Z", "#4c5a78") + L("M" + (hx + 9) + " " + (hy - 11.4) + "v6", "#e0a020", 2);
    return s + (fast ? drop(38, y - 22) : "");
  },
  // A snail, 72 x 46, heading right.
  snail: function (st, p, blink) {
    var go = st === "moving", s = "", shell = O(C(25, 25, 16.4, 15.8), "#ee8f7a") + L("M10.5 30C16 40 34 40 36 27 37 15 21 12 18 22 16 31 29 32 28 25 27.5 22 24 22 24 25", "#a8432f", 2.4);
    if (st === "holding") return G("translate(6 2)", shell + O(C(32, 30, 7.4), "#6b4a3c", 2) + F(C(29.4, 29.6, 2.1, 2.5) + C(34.8, 29.6, 2.1, 2.5), "#fff") + F(C(30, 30.2, 1.1) + C(35.4, 30.2, 1.1), INK));
    s = L(go ? "M49 20 44 10M55 20 52 9" : "M49 20 47 9M56 20 59 9", INK, 2.4) + O(go ? C(44, 9, 2.6) + C(52, 8, 2.6) : C(47, 8, 2.6) + C(59, 8, 2.6), "#f7d9a8", 1.8);
    s += O((go ? "M2.6 43.4Q5 37 18 36" : "M7 43.4Q8 37 18 36") + "H38Q42 34 42.4 27C43 14 61.4 14 61.4 28C61.4 38 57 43.4 49 43.4Z", "#f7d9a8") + shell + mug(st, 52, 26, 4.4, blink);
    if (st === "end") s += O("M59 36C58 31 70 31 69.4 36 69 40 66 43.4 64.2 43.4S59.6 40 59 36Z", "#f25c6e", 2) + O("M60 33 64.2 29 68.6 33Q64 35.4 60 33Z", "#7cc46b", 1.6);
    return s;
  },
  // A spider in socks, 48 x 52, on a thread.
  spider: function (st, p, blink) {
    var end = st === "end", fast = st === "holding", go = st === "moving", y = fast ? 27 : 24, s = rim ? "" : L("M24 0V14", "#8d7f9c", 1.6),
      top = "M14 19 8.6 11 5 19.4", up = "M15 18 11 8 20 5";  // the legs, front pair first: hip, knee, sock
    function leg(d, i) {
      var e = d.split(" "), x = +e[4], v = +e[5];
      return L(d, INK, 2.4) + O("M" + (x - 2) + " " + (v - 2.4) + "h4v5.4h-4Z", ["#f6c453", "#ef7f6d", "#5fb7a8", "#f39bb4"][i], 1.6);
    }
    function side(front) { return [front].concat(fast ? ["M13 26 5.4 21 6 31", "M13 32 8 34 11.6 42", "M17 35 13 42 19.4 45"] : ["M12 26 5.6 25.4 6.2 37.6", "M13 30 8.4 32 11 44.6", "M17 34 15 38 17.6 47"]).map(leg).join(""); }
    s += side(end ? "M14 20 6 20 5 10" : go || fast ? up : top) + G("matrix(-1 0 0 1 48 0)", side(end ? "M14 20 6 20 5 11" : fast ? up : top));
    s += O(C(24, y, 13, 11.8), "#8f83b8") + F(C(18.6, y - 7.4, 3, 1.5), "#c9c1e2") + mug(st, 24, y - 1, 5, blink);
    if (end) s += [0, 72, 144, 216, 288].map(function (a) { return G("rotate(" + a + " 42 7)", O(C(42, 3.4, 2.1, 2.5), "#fff", 1.2)); }).join("") + F(C(42, 7, 2.1), "#f6c453");
    return s + (fast ? drop(40, 6) : "");
  },
  // A steam engine, 72 x 56, with a chick in the wagon.
  train: function (st, p, blink) {
    var fast = st === "holding", go = st === "moving", s = L("M24 46H32", INK, 2.6), wheel = "#f6c453", hop = go ? 1.6 : fast ? 3 : 0;
    s += O("M14 " + (31 - hop) + "q-7 0-7-7 0-6.6 7-6.6t7 6.6q0 7-7 7Z", "#ffd95e") + F(C(11.4, 23.4 - hop, 1.1, 1.5) + C(16.6, 23.4 - hop, 1.1, 1.5), INK) + F("M12.4 " + (25.6 - hop) + "h3.2l-1.6 2Z", "#ef8a3d");
    s += O("M4 30H24V46H4Z", "#6fa3d8") + F("M5.4 36h17.2v3H5.4Z", "#cfe2f5");
    s += O("M54 30V22H51.5V17.6H62.5V22H60V30Z", "#4c5a78") + O("M46 28H60Q68 28 68 37V47H46Z", "#ef7f6d") + O("M31 20H47V47H31Z", "#ef7f6d") + O("M28.6 15.6H49.4V20.6H28.6Z", "#5fb7a8") + O("M35 25H43V33H35Z", "#d9f0fb", 1.6);
    s += O(C(9.6, 48.6, 4.2) + C(18.6, 48.6, 4.2), wheel, 2) + O(C(38, 48, 5.2) + C(59, 48, 5.2), wheel, 2) + F(C(38, 48, 1.4) + C(59, 48, 1.4), INK) + mug(st, 57, 34, 4.4, blink);
    if (st === "end") s += heart(57, 8, 1.35);
    else (fast ? [[22, 7, 2.6], [30, 7.6, 3.4], [40, 8, 4.6], [51, 10, 5.4]] : go ? [[44, 6.4, 3], [52, 9, 5]] : [[62, 8, 3], [57, 11, 4]]).forEach(function (c) { s += O(C(c[0], c[1], c[2]), "#eef2f6", 1.8); });
    return s;
  },
  // A pufferfish, 54 x 66: small and prickly, a spiky ball on a fast scroll, a treasure chest at the end.
  puffer: function (st, p, blink) {
    var fast = st === "holding", x = fast ? 26 : 25, y = fast ? 32 : 26, a = fast ? 17 : 15, b = fast ? 17.4 : 11.6, s = "", i, t, n = fast ? 14 : 12, k = fast ? 6 : 3.4;
    for (i = 0; i < n; i++) {
      t = i / n * 6.283 + (fast ? 0 : .26);
      if (!fast && Math.cos(t) > .8) continue;
      s += "M" + [t - .14, t, t + .14].map(function (u, j) { var e = j === 1 ? k : -1; return (x + Math.cos(u) * (a + e)).toFixed(1) + " " + (y + Math.sin(u) * (b + e)).toFixed(1); }).join("L") + "Z";
    }
    s = O(fast ? "M41 32 51 24Q53 32 51 40Z" : "M37 26 48 18Q51 26 48 34Z", "#f29a3f") + O(s, "#e2a45a", 2) + O(C(x, y, a, b), "#f0c07a") + F(C(x + 5, y - b + 4, 2.4, 1.5) + C(x - 3, y - b + 3.4, 1.8, 1.2) + C(x + 10.4, y - b * .4, 1.8, 1.4), "#c98a45");
    s += F(fast ? "M8.6 35Q25 42 41.4 35Q40 49 25 49T8.6 35Z" : "M12.4 30Q25 35 37 30Q33 36.6 25 36.6T12.4 30Z", "#fff6e0") + mug(st, x - 3, y - 2, fast ? 6.4 : 5.4, blink) + O(fast ? "M39 29l5-3v7Z" : "M34 24q5 1 5 5-4 1-6-2Z", "#f29a3f", 1.6);
    if (st === "moving") s = G("rotate(-24 25 26)", s) + O(C(41, 8, 3), "#d9f0fb", 1.6) + O(C(33, 4, 2), "#d9f0fb", 1.4);
    if (st === "end") s = O("M8 44Q8 38 14 38H40Q46 38 46 44V50H8Z", "#8a5a35") + O("M12 51Q14 43 20 45 24 40 30 44 38 41 42 51Z", "#ffd34d", 1.8) + O("M6 51H48V63H6Z", "#b9773f") + O("M23.5 49h7v6.4h-7Z", "#ffd34d", 1.6) + G("translate(0 -7)", s);
    return s;
  }
};
// Wind lines, where the scene leaves room for them.
var GUSTS = { boba: "M1.4 9h9M1.4 4h5", bookworm: "M38 22h9M42 17h7", snail: "M58 14h11M62 21h8M58 28h6", spider: "M3 3v9M45.6 14v8", train: "M6 13h9M3 8h6", puffer: "M5 4v9M48 50v9M8 52v7" };
function sceneSVG(fam, st, dk, p, cell, blink) {
  var b = BOX[fam], under = "", s, k = (cell || 2) / 2;
  if (dk) { rim = 1; under = SCENES[fam](st, p, blink); rim = 0; }
  s = SCENES[fam](st, p, blink);
  return '<svg xmlns="' + NS + '" width="' + b[0] * k + '" height="' + b[1] * k + '" viewBox="0 0 ' + b[0] + " " + b[1] + '">' + under + s + (st === "holding" ? gust(dk, GUSTS[fam]) : "") + "</svg>";
}

// The two classics. The ring and comet stills are only for a gallery; the live ones are built in build().
var RINGC = [["#f3e8ff", "#9333ea", "#7e22ce"], ["#3b2a55", "#d8b4fe", "#e9d5ff"]];
var STAR = "M7 0C7.7 4.5 9.5 6.3 14 7 9.5 7.7 7.7 9.5 7 14 6.3 9.5 4.5 7.7 0 7 4.5 6.3 6.3 4.5 7 0Z";
function ringSVG(p, dk, size) {
  var c = RINGC[dk ? 1 : 0];
  return '<svg xmlns="' + NS + '" width="' + size + '" height="' + size + '" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" fill="none" stroke="' + c[0] + '" stroke-width="4"/><circle class="stp-ring" cx="18" cy="18" r="15" fill="none" stroke="' + c[1] + '" stroke-width="4" stroke-linecap="round" stroke-dasharray="94.2" stroke-dashoffset="' + (94.2 * (1 - p)).toFixed(1) + '" transform="rotate(-90 18 18)"/></svg>';
}
function starSVG(dk) { return '<svg xmlns="' + NS + '" width="14" height="14" viewBox="-1 -1 16 16"><path d="' + STAR + '" fill="#fde047" stroke="' + (dk ? "#ffffff" : "#a16207") + '" stroke-width="1.2" stroke-linejoin="round" paint-order="stroke"/></svg>'; }
function svg(fam, st, dk, o) {
  o = o || {};
  fam = fam === "climber" ? "mascot" : FAMS.indexOf(fam) < 0 ? "mascot" : fam;
  st = STATES.indexOf(st) < 0 ? "idle" : st;
  var p = typeof o.progress === "number" ? Math.min(1, Math.max(0, o.progress)) : st === "end" ? 1 : { idle: 0.35, moving: 0.5, holding: 0.65 }[st];
  if (fam === "ring") return ringSVG(p, !!dk, o.cell ? o.cell * 24 : 48);
  if (fam === "comet") {
    var w = 48, x = Math.round(p * w);
    return '<svg xmlns="' + NS + '" width="' + (w + 8) + '" height="16" viewBox="-4 -6 ' + (w + 8) + ' 16"><path fill="#f472b6" d="M0 0h' + x + 'v4H0z"/><g transform="translate(' + (x - 7) + ' -5)">' + starSVG(!!dk).replace(/^<svg[^>]*>|<\/svg>$/g, "") + "</g></svg>";
  }
  return picture(fam, mascot(o.mascot), st, !!dk, p, o.cell, !!o.blink);
}

// ---- light or dark: copied from fairy_cursor.js (the same rule as pageIsDark() in sparkle_trail.js)
function rgba(css) {  // any CSS colour -> [r, g, b, a]
  if (!probe) { var cv = document.createElement("canvas"); cv.width = cv.height = 1; probe = cv.getContext("2d", { willReadFrequently: true }); }
  probe.clearRect(0, 0, 1, 1); probe.fillStyle = "rgba(0,0,0,0)"; probe.fillStyle = css; probe.fillRect(0, 0, 1, 1);
  return probe.getImageData(0, 0, 1, 1).data;
}
function isDark() {
  var t = root.getAttribute("data-theme"), els = [document.body, root], d, i;
  if (t === "dark" || t === "light") return t === "dark";
  for (i = 0; i < 2; i++) if (els[i] && (d = rgba(getComputedStyle(els[i]).backgroundColor))[3] >= 128) return d[0] * 0.299 + d[1] * 0.587 + d[2] * 0.114 < 128;
  return matchMedia("(prefers-color-scheme: dark)").matches && /\bdark\b/.test(getComputedStyle(root).colorScheme);
}

// ---- the live element
// Per family: [width, height, css, which way it goes, what it pivots on, the sway while moving: from, to, ms, and for
// the ones whose picture changes with progress, in how many steps].
var RIGHT = "right:8px;top:0", LOW = "left:4px;bottom:2px", MID = "50% 50%", TOP = "50% 0", FOOT = "50% 100%";
function rot(a) { return [{ rotate: "-" + a + "deg" }, { rotate: a + "deg" }]; }
var BOX = {
  mascot: [40, 40, RIGHT, "down", TOP, rot(6), 260], rocket: [40, 56, RIGHT, "up", MID, [{ translate: "-1px 0" }, { translate: "1px 0" }], 90],
  balloon: [32, 56, "right:12px;top:0", "up", FOOT, rot(7), 700], caterpillar: [68, 28, LOW, "along", FOOT, [{ scale: "1 1" }, { scale: "1.06 .9" }], 280],
  sprout: [38, 52, "right:14px;bottom:10px", "", FOOT, rot(5), 600, 16], moon: [40, 40, "right:16px;bottom:16px", "", MID, rot(10), 800, 16],
  boba: [44, 66, "right:14px;bottom:10px", "", FOOT, rot(4), 420, 48], bookworm: [56, 72, "right:12px;bottom:8px", "", FOOT, rot(2), 520, 48],
  snail: [72, 46, LOW, "along", FOOT, [{ scale: "1 1" }, { scale: "1.05 .95" }], 520], spider: [48, 52, RIGHT, "down", TOP, rot(7), 520],
  train: [72, 56, LOW, "along", FOOT, [{ translate: "0 0" }, { translate: "0 -1px" }], 130], puffer: [54, 66, RIGHT, "down", "50% 30%", rot(5), 380]
};
// A rail's picture, else dots. The snail's trail and the spider's thread are as long as the way it has come.
function rail(dk) {
  var c = dk ? "#e9d5ff" : "#7c6a9a", flat = BOX[variant][3] === "along";
  if (variant === "spider") return c;
  if (variant === "snail") return dk ? "#7cc4d4" : "#8ccbd9";
  if (variant === "train") return "linear-gradient(" + c + "," + c + ") 0 0/100% 2px no-repeat,repeating-linear-gradient(90deg," + c + " 0 3px,transparent 3px 9px)";
  return "repeating-linear-gradient(" + (flat ? "90deg" : "180deg") + "," + c + " 0 3px,transparent 3px 8px)";
}
function build() {
  variant = root.dataset.scroll || "ring";
  if (variant === "climber") variant = "mascot";
  look = mascot(root.dataset.scrollMascot);
  dark = isDark();
  el = document.createElement("div");
  if (variant === "comet") {
    el.style.cssText = "position:fixed;top:0;left:0;height:4px;width:100%;z-index:2147483601;pointer-events:none";
    bar = document.createElement("div");
    bar.style.cssText = "height:100%;width:100%;transform-origin:left;transform:scaleX(0);background:#f472b6";
    head = document.createElement("span");
    head.style.cssText = "position:absolute;left:-7px;top:-5px;width:14px;height:14px;display:block";
    el.appendChild(bar); el.appendChild(head);
  } else if (own(BOX, variant)) {
    var b = BOX[variant];
    el.style.cssText = "position:fixed;" + b[2] + ";width:" + b[0] + "px;height:" + b[1] + "px;z-index:2147483601;pointer-events:none;transform-origin:" + b[4];
    wrap = document.createElement("div");
    wrap.style.cssText = "width:100%;height:100%;transform-origin:50% 100%";
    el.appendChild(wrap);
    if (b[3]) {
      grows = variant === "snail" || variant === "spider";
      track = document.createElement("div");
      track.className = "stp-scroll-track";
      track.setAttribute("aria-hidden", "true");
      track.style.cssText = (b[3] === "along" ? "position:fixed;left:8px;right:8px;" + ({ train: "bottom:0;height:5px", snail: "bottom:2px;height:3px;border-radius:2px" }[variant] || "bottom:3px;height:2px")
        : "position:fixed;top:" + (grows ? "0" : "8px") + ";bottom:8px;width:2px;right:" + (parseInt(b[2].slice(6), 10) + b[0] / 2 - 1) + "px") + ";z-index:2147483600;pointer-events:none;opacity:" + (grows ? ".8;transform-origin:0 0" : ".45");
      document.body.appendChild(track);
    }
  } else {  // ring
    variant = "ring";
    el.style.cssText = "position:fixed;right:16px;bottom:16px;width:48px;height:48px;z-index:2147483601;pointer-events:none";
    el.innerHTML = ringSVG(0, dark, 48);
    ring = el.querySelector(".stp-ring");
    label = document.createElement("span"); label.className = "stp-pct"; label.textContent = "0%";
    label.style.cssText = "position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:600 11px system-ui";
    el.appendChild(label);
    if (!reduced()) el.animate([{ transform: "translateY(0)" }, { transform: "translateY(-3px)" }, { transform: "translateY(0)" }], { duration: 2600, iterations: Infinity });
  }
  el.setAttribute("aria-hidden", "true");
  el.setAttribute("data-stp-scroll", variant);
  document.body.appendChild(el);
  paintTheme(true);
}

function paintTheme(force) {  // colours that follow the page; the pixel picture repaints through pose()
  if (!el) return;
  var d = isDark();
  if (d === dark && !force) { if (mo) mo.takeRecords(); return; }
  dark = d;
  if (variant === "ring") {
    var c = RINGC[dark ? 1 : 0];
    el.firstChild.firstChild.setAttribute("stroke", c[0]); ring.setAttribute("stroke", c[1]); label.style.color = c[2];
  } else if (variant === "comet") head.innerHTML = starSVG(dark);
  if (track) track.style.background = rail(dark);
  pose();
  if (mo) mo.takeRecords();
}
function pose() {  // swap the picture only when what it shows changes
  if (!wrap) return;
  var steps = BOX[variant][7] || 1, stage = BOX[variant][7] ? Math.round(cur.p * steps) : 0;
  var key = variant + look + cur.state + dark + stage + blinking;
  if (key === poseKey) return;
  poseKey = key;
  wrap.innerHTML = picture(variant, look, cur.state, dark, stage / steps, 2, blinking && cur.state === "idle");
}

// Motion of the element itself, per state. Individual rotate / translate / scale compose with the position transform.
function setMotion(st) {
  if (st === motion) return;
  motion = st;
  if (anim) { anim.cancel(); anim = null; }
  if (reduced() || !wrap) return;
  var b = BOX[variant], s = b[5];
  if (st === "moving") anim = el.animate([s[0], s[1]], { duration: b[6], iterations: Infinity, direction: "alternate", easing: "ease-in-out" });
  if (st === "holding") anim = el.animate([{ translate: "-1px 0" }, { translate: "1px 0" }], { duration: 70, iterations: Infinity, direction: "alternate" });
}
function cheer() {  // one hop or pop, on an inner part with no inline transform of its own
  if (reduced()) return;
  if (variant === "ring") el.firstChild.animate([{ transform: "scale(1)" }, { transform: "scale(1.25)" }, { transform: "scale(1)" }], { duration: 450, easing: "ease-out" });
  else if (variant === "comet") head.animate([{ scale: "1" }, { scale: "1.9" }, { scale: "1" }], { duration: 450, easing: "ease-out" }); // `scale` composes with the head's inline translateX
  else if (!BOX[variant][3]) wrap.animate([{ transform: "scale(1)" }, { transform: "scale(1.2) rotate(-6deg)" }, { transform: "scale(.95) rotate(4deg)" }, { transform: "none" }], { duration: 650, easing: "ease-out" });
  else wrap.animate([{ transform: "translateY(0) rotate(0)" }, { transform: "translateY(-10px) rotate(-8deg)" }, { transform: "translateY(0) rotate(6deg)" }, { transform: "translateY(-4px) rotate(-3deg)" }, { transform: "none" }], { duration: 650, easing: "ease-out" });
}

function blinkLater() {
  clearTimeout(blinkT); blinkT = 0;
  if (!el || !wrap || reduced()) return;
  blinkT = setTimeout(function () {
    blinkT = 0;
    if (!el) return;
    if (cur.state !== "idle" || document.hidden) return blinkLater();
    blinking = true; pose();
    blinkT = setTimeout(function () { blinking = false; pose(); blinkLater(); }, 160);
  }, 2600 + Math.random() * 2600);
}

function pct() { var h = root.scrollHeight - innerHeight; return h <= 0 ? 0 : Math.min(1, Math.max(0, scrollY / h)); }
function atEnd() { var h = root.scrollHeight - innerHeight; return h > 0 && scrollY >= h - 8; }
function render() {
  raf = 0;
  if (!el) return;
  var p = pct(), end = atEnd(), b = BOX[variant];
  cur.p = p;
  cur.state = end ? "end" : holding ? "holding" : moving ? "moving" : "idle";
  if (variant === "comet") { bar.style.transform = "scaleX(" + p + ")"; head.style.transform = "translateX(" + (p * root.clientWidth) + "px)"; }
  else if (variant === "ring") { ring.style.strokeDashoffset = String(94.2 * (1 - p)); label.textContent = Math.round(p * 100) + "%"; }
  else {
    var at = Math.round(b[3] === "along" ? p * (root.clientWidth - b[0] - 8) : 4 + (b[3] === "up" ? 1 - p : p) * (innerHeight - b[1] - 8));
    if (b[3]) el.style.transform = "translate" + (b[3] === "along" ? "X(" : "Y(") + at + "px)";
    if (grows) track.style.transform = variant === "snail" ? "scaleX(" + ((at + 8) / (root.clientWidth - 16)).toFixed(4) + ")" : "scaleY(" + ((at + 2) / (innerHeight - 8)).toFixed(4) + ")";
    pose(); setMotion(cur.state);
  }
  el.classList.toggle("is-moving", moving);
  el.classList.toggle("is-holding", holding);
  el.classList.toggle("is-end", end);
  el.setAttribute("data-stp-progress", p.toFixed(3));
  el.setAttribute("data-stp-state", cur.state);
  if (end && !wasEnd) cheer();
  wasEnd = end;
}
function settle() { settleT = 0; moving = holding = false; vel = 0; if (!raf) raf = requestAnimationFrame(render); }
function onScroll(e) {
  if (e && e.type === "scroll" && firstScroll) { firstScroll = false; lastY = scrollY; lastT = performance.now(); }  // a restored position on reload is not a fast scroll
  else if (e && e.type === "scroll") {
    var now = performance.now(), y = scrollY, dy = Math.abs(y - lastY), dt = now - lastT;
    var inst = dy / Math.min(Math.max(dt, 8), 50);  // a jump after a pause counts as one 50 ms frame
    vel = dt > 50 ? inst : vel * 0.5 + inst * 0.5;
    lastY = y; lastT = now;
    if (dy) {
      moving = true;
      holding = vel > FAST ? true : vel < FAST / 2 ? false : holding;
      clearTimeout(settleT); settleT = setTimeout(settle, 200);
    }
  }
  if (!raf) raf = requestAnimationFrame(render);
}
function onEnd(e) { if (e.target === root || e.target === document.body) paintTheme(); }
function onTheme() { paintTheme(); }
function watchBody() { if (mo && document.body) mo.observe(document.body, { attributes: true, attributeFilter: ["class", "style"] }); }

function start() {
  if (el) return;
  if (!document.body) { document.addEventListener("DOMContentLoaded", start, { once: true }); return; } // script in <head>
  if (motionPref.addEventListener) motionPref.addEventListener("change", onPref);
  poseKey = ""; motion = ""; firstScroll = true; moving = holding = blinking = false; vel = 0; lastY = scrollY; lastT = performance.now();
  build();
  wasEnd = atEnd();  // landing at the bottom is not a "reach": no cheer, but the class is right
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll, { passive: true });
  mo = new MutationObserver(onTheme);
  mo.observe(root, { attributes: true, attributeFilter: ["data-theme", "class", "style"] });
  watchBody();
  addEventListener("load", onTheme); root.addEventListener("transitionend", onEnd);
  mq = matchMedia("(prefers-color-scheme: dark)");
  if (mq.addEventListener) mq.addEventListener("change", onTheme); else mq.addListener(onTheme);
  if (variant === "balloon" && !reduced()) bob = el.animate([{ translate: "0 0" }, { translate: "0 -3px" }], { duration: 1300, iterations: Infinity, direction: "alternate", easing: "ease-in-out", composite: "add" });
  render();
  if (track && !reduced()) el.style.transition = track.style.transition = "transform .08s linear";  // only after the first placement: no slide-in
  blinkLater();
}
function destroy() {
  document.removeEventListener("DOMContentLoaded", start);
  if (!el) return;
  if (motionPref.removeEventListener) motionPref.removeEventListener("change", onPref);
  cancelAnimationFrame(raf); raf = 0;
  clearTimeout(settleT); clearTimeout(blinkT); settleT = blinkT = 0;
  removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll);
  if (mo) { mo.disconnect(); mo = null; }
  removeEventListener("load", onTheme); root.removeEventListener("transitionend", onEnd);
  if (mq) { if (mq.removeEventListener) mq.removeEventListener("change", onTheme); else mq.removeListener(onTheme); mq = null; }
  if (anim) anim.cancel(); if (bob) bob.cancel(); anim = bob = null;
  if (track) track.remove();
  el.remove(); el = wrap = track = null; grows = false;
}

window.SparkleThatPage = window.SparkleThatPage || {};
if (window.SparkleThatPage.scrollIndicator) window.SparkleThatPage.scrollIndicator.destroy();  // loaded twice: stop the first copy
window.SparkleThatPage.scrollIndicator = {
  start: start, destroy: destroy, svg: svg, families: FAMS.slice(), mascots: MASCOTS.slice(), states: STATES.slice(),
  progress: function () { return el ? cur.p : null; }, state: function () { return el ? cur.state : null; }
};
start();
})();
