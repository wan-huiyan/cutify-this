/* sparkle_trail.js — sparkle-that-page
 * Use: <script src="sparkle_trail.js"></script>   (starts on load)   Variant: <html data-trail="sparkle">
 *   one-colour pieces: sparkle | star | heart | pixel | glints (and fairydust, retired: it works, but use glints)
 *   left behind:       paws | webfeet | hops
 *   drift away:        bubbles | petals | leaves | notes | dandelion
 *   follow the pointer: ducklings | train | kitten | plane | yarn | ribbon
 *     The followers stay a step behind the pointer, settle when it stops, then fade out.
 *     Every piece is a small SVG drawn in this file (no fonts, no images, no network). See trails.html and references/trails.md.
 *   color: <html data-palette="candy">  (candy | neon | meadow) — multi-color picks per particle
 *     Reads CSS tokens --stp-c1…c6 (see cute_chrome.css) first; the built-in arrays are the fallback.
 *     Used by sparkle, star, heart, pixel, fairydust. notes and ribbon take --stp-c1..c6 if set. The other drawn trails keep their own colours.
 *   glints: two-grain fairy dust — a tiny round mote + a thin four-point glint that twinkles (scale and opacity) as it falls.
 *     Each spawn emits one of each. Palette follows the PAGE'S lightness, re-read every time the loop wakes: crisp gold/pink/violet
 *     on light pages (no blur), pale gold/lilac with a soft glow on dark pages. Lightness = data-theme="dark|light", else the
 *     computed <body>/<html> background, else prefers-color-scheme (only when the page declares a dark color-scheme).
 *     --stp-c1…c6, if the page sets them, win over both built-in palettes; data-palette is ignored by this variant.
 *     fairy_cursor.js decides light or dark by this same rule (its isDark()), so the wand and the dust always agree.
 *     Safe under a strict CSP (style-src 'self'): all styles are set through the CSSOM, no inline style="" in the SVG markup.
 *   density: sparse by default (a spawn every >=24 px of travel); <html data-trail-density="storm"> = dense, every ~16 ms
 *     (paws, bubbles and the other drawn trails: twice as many; followers ignore it).
 * Click bursts are unchanged. Time-based physics (same speed at 60 / 120 Hz).
 * The rAF loop RESTS when no particle is alive and no move is pending; a mousemove or click wakes it again.
 * API: SparkleThatPage.sparkleTrail.variants = every name; .pieces(name) = how many drawings a trail has;
 *   .svg(name, dark, i) = drawing i as an SVG string (works on touch and
 *   reduced motion too, so a page can show a still). SparkleThatPage.sparkleTrail.start() / .destroy() — start() is idempotent (one layer, one set of listeners);
 *   destroy() then start() brings it back and re-reads the data-* attributes.
 * No-op (start() too) on touch + on reduced-motion. Capped particle pool (80; 40 for the drawn trails). In <head> it waits for DOMContentLoaded. */
(function () {
  "use strict";
  var PALETTES = {
    candy:  ["#f472b6", "#c084fc", "#fde047", "#a5b4fc", "#fb7185"],
    neon:   ["#2ee6ff", "#b6ff3d", "#ff5ad0", "#ffb43d", "#ffffff"],
    meadow: ["#e87a90", "#6a5acd", "#4aad9a", "#d4943a", "#b8a8e0", "#f4c4a0"]
  };
  var INK = "#2b201b";
  // --- drawing helpers: o = outlined path, f = flat path, l = line, c = ellipse (w = outline width), u = several shapes sharing one outline
  function o(d, fill, w) { return '<path d="' + d + '" fill="' + fill + '" stroke="' + INK + '" stroke-width="' + (w || 1.8) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
  function f(d, fill, op) { return '<path d="' + d + '" fill="' + fill + '"' + (op ? ' opacity="' + op + '"' : "") + "/>"; }
  function l(d, col, w) { return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function c(x, y, rx, ry, fill, w) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"' + (w ? ' stroke="' + INK + '" stroke-width="' + w + '"' : "") + "/>"; }
  function limb(d, col, w) { return l(d, INK, w + 3.4) + l(d, col, w); }
  function u(shapes, fill) { return '<g fill="' + INK + '" stroke="' + INK + '" stroke-width="3.6" stroke-linejoin="round">' + shapes + '</g><g fill="' + fill + '">' + shapes + "</g>"; }
  function eye(x, y) { return c(x, y, 1.4, 1.8, INK) + c(x + 0.4, y - 0.7, 0.5, 0.5, "#fff"); }
  function blush(x, y) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="1.9" ry="1.1" fill="#ff7f7f" opacity=".6"/>'; }
  function raw(d) { return '<path d="' + d + '"/>'; }
  function grid(rows) { // pixel art from text rows: # = fill, o = ink. One path per colour
    var d = { "#": "", o: "" };
    rows.forEach(function (r, y) { for (var x = 0; x < r.length; x++) if (d[r[x]] !== undefined) d[r[x]] += "M" + x + " " + y + "h1v1h-1z"; });
    return '<g shape-rendering="crispEdges">' + f(d.o, INK) + f(d["#"], "currentColor") + "</g>";
  }
  function duck(hat) {
    return limb("M10.5 25v3.2h2.4", "#f29a3f", 1.6) + limb("M16.5 25v3.2h2.4", "#f29a3f", 1.6) +
      u(c(13, 20, 9.2, 6.4) + raw("M9 15 2.4 11.6 4.6 20Z") + c(19.8, 11.6, 7.2, 7), "#ffd95e") +
      o("M25.6 10.4C27.4 10.2 28.8 11.6 31 10.8 32 13.6 28.6 15.2 25.2 14.4Z", "#f29a3f", 1.6) + l("M9.5 19.2q3.6 4 7.4.4", "#d99a25", 1.8) + eye(22, 10) + blush(19.4, 13.8) + hat;
  }
  function cat(legs) { // side view, running right
    return limb("M9 20C3.4 19 2.8 12.5 6 9", "#f8b45f", 2.6) + legs.map(function (d) { return limb(d, "#f8b45f", 2.8); }).join("") +
      u(c(17, 21.4, 10, 6.2) + c(27, 14.6, 9.2, 8.4) + raw("M19.4 10 19.2 2.6 25.6 6.4Z") + raw("M28.6 6.4 34.6 2.6 34.8 10.4Z"), "#f8b45f") +
      l("M27 7.4v2.8M24.2 8v1.8M29.8 8v1.8", "#d98631", 1.5) + c(28.6, 18.6, 4.2, 2.8, "#fff1dc") + l("M13 16.4v3M16.6 16v3", "#d98631", 1.5) +
      eye(24.8, 14.6) + eye(32.2, 14.6) + blush(22.2, 17.6) + l("M27 17.6q.8 1.1 1.6 0 .8 1.1 1.6 0", INK, 1.1);
  }
  function wagon(col, load) {
    return l("M27 20h6", INK, 2.4) + load + o("M3 12.5H28L26.4 22.5H4.6Z", col) + l("M8.6 16h13.8", "#fff", 1.5) + c(9.6, 23.6, 3.5, 3.5, "#fff1dc", 1.8) + c(21.4, 23.6, 3.5, 3.5, "#fff1dc", 1.8);
  }
  // Every trail. No k = the original toss-and-shrink dust. k: print | drift | follow | ribbon.
  // box = [width, height] in px (also the viewBox), pair = [light page, dark page] ink for currentColor, gap = px of travel between pieces
  var TRAILS = {
    sparkle: { box: [20, 20], view: [16, 16], art: [o("M8 1C9.4 5 11 6.6 15 8 11 9.4 9.4 11 8 15 6.6 11 5 9.4 1 8 5 6.6 6.6 5 8 1Z", "currentColor", 1.2)] },
    star: { box: [20, 20], view: [17, 17], art: [o("M8.5 1.8 10.5 6 15.2 6.6 11.8 9.8 12.6 14.5 8.5 12.2 4.4 14.5 5.2 9.8 1.8 6.6 6.5 6Z", "currentColor", 1.6) + l("M6.6 7.7 7.6 7.4", "#fff", 1.3)] },
    heart: { box: [19, 18], view: [17, 16], art: [o("M8.5 14.4C3.6 11 1.4 8.4 1.4 5.5 1.4 3.2 3 1.6 5 1.6 6.6 1.6 7.8 2.4 8.5 3.8 9.2 2.4 10.4 1.6 12 1.6 14 1.6 15.6 3.2 15.6 5.5 15.6 8.4 13.4 11 8.5 14.4Z", "currentColor", 1.6) + l("M4 5.6Q4.2 4.3 5.3 4.1", "#fff", 1.4)] },
    pixel: { box: [18, 18], view: [9, 9], grid: true, art: [
      grid(["....o....", "...o#o...", "...o#o...", ".oo###oo.", "o#######o", ".oo###oo.", "...o#o...", "...o#o...", "....o...."]),
      grid([".oo...oo.", "o##o.o##o", "o###o###o", "o#######o", ".o#####o.", "..o###o..", "...o#o...", "....o...."])] },
    fairydust: { box: [6, 6], art: ['<circle cx="3" cy="3" r="2" fill="currentColor"/>'] },
    glints: { box: [20, 20], art: [f("M10 1Q10.7 9.3 19 10 10.7 10.7 10 19 9.3 10.7 1 10 9.3 9.3 10 1Z", "currentColor"), '<circle cx="10" cy="10" r="2" fill="currentColor"/>'] }, // stills only: glints builds its own two grains below

    paws: { k: "print", box: [18, 18], gap: 22, side: 7, pair: ["#a5623c", "#ffcfa3"], art: [
      f("M9 8.6C11.6 8.6 14.2 11.4 14.2 13.8 14.2 15.6 12.8 16.4 11.4 16.4 10.4 16.4 9.9 16 9 16S7.6 16.4 6.6 16.4C5.2 16.4 3.8 15.6 3.8 13.8 3.8 11.4 6.4 8.6 9 8.6Z", "currentColor") +
      [[2.9, 8.4, -24], [6.5, 4.3, -8], [11.5, 4.3, 8], [15.1, 8.4, 24]].map(function (t) { return '<ellipse cx="' + t[0] + '" cy="' + t[1] + '" rx="1.9" ry="2.5" fill="currentColor" transform="rotate(' + t[2] + " " + t[0] + " " + t[1] + ')"/>'; }).join("")] },

    webfeet: { k: "print", box: [22, 22], view: [19, 19], gap: 24, side: 8, pair: ["#d56f1f", "#ffb469"], art: [ // a duck's: three toes with skin between them
      f("M9.5 17.6C7.6 13.6 4.6 9.6 1.4 6.2Q5 6.8 6 4.6 8 4.6 9.5 1.6 11 4.6 13 4.6 14 6.8 17.6 6.2C14.4 9.6 11.4 13.6 9.5 17.6Z", "currentColor", ".55") + l("M9.5 16 2.6 6.6M9.5 16V3M9.5 16 16.4 6.6", "currentColor", 1.7) + '<circle cx="9.5" cy="16.4" r="1.9" fill="currentColor"/>'] },
    hops: { k: "print", box: [20, 26], gap: 46, side: 0, pair: ["#7d6b8f", "#e3d8f5"], art: [ // a bunny's: the long back feet land in front of the small front ones
      '<g fill="currentColor"><ellipse cx="5" cy="7.6" rx="3" ry="6.2" transform="rotate(-8 5 7.6)"/><ellipse cx="15" cy="7.6" rx="3" ry="6.2" transform="rotate(8 15 7.6)"/><ellipse cx="8" cy="18.4" rx="2.2" ry="2.8"/><ellipse cx="12.6" cy="22.6" rx="2.2" ry="2.8"/></g>'] },

    bubbles: { k: "drift", box: [24, 24], gap: 34, vy: -0.7, g: -0.006, sway: 0.45, f: 0.07, size: [0.45, 1.05], ttl: 80, pop: true, pair: ["#2f7596", "#c9f0ff"], art: [
      '<circle cx="12" cy="12" r="10" fill="#9fdcf5" fill-opacity=".32" stroke="currentColor" stroke-width="1.8"/>' + l("M5.8 11.4Q6.2 7 10.4 5.8", "#fff", 2.2) + l("M18.4 13.6Q17.6 17.2 14 18.4", "#f7a8c9", 2)] },
    petals: { k: "drift", box: [20, 20], gap: 30, vy: 0.35, g: 0.008, sway: 0.7, f: 0.06, spin: 1.6, size: [0.85, 1.15], ttl: 95, art: [
      o("M10 18.4C4.4 15 2.6 8.6 5.4 3.4L8.4 2 10 4.6 11.6 2 14.6 3.4C17.4 8.6 15.6 15 10 18.4Z", "#ffc2d6", 1.5) + l("M10 15.4V9.6", "#ea7fa4", 1.4),
      [0, 72, 144, 216, 288].map(function (a) { return '<g transform="rotate(' + a + ' 10 10)">' + o("M10 10C6.4 7.6 6 3.6 8 1.4L10 2.8 12 1.4C14 3.6 13.6 7.6 10 10Z", "#ffdbe7", 1.4) + "</g>"; }).join("") + c(10, 10, 2.1, 2.1, "#e85d8a"),
      o("M10 17.6C5.6 14.4 5 8.6 7.6 4L10 6 12.4 4C15 8.6 14.4 14.4 10 17.6Z", "#ff9fbf", 1.5)] },
    leaves: { k: "drift", box: [24, 24], gap: 38, vy: 0.45, g: 0.006, sway: 1.1, f: 0.075, rock: 38, size: [0.8, 1.05], ttl: 100, art: [
      l("M12 16v6.4", INK, 2.2) + o("M12 1.6 14.2 5.6 17 4.4 16.6 8.4 22.4 8 20.6 11.2 22.4 13.2 16.6 15.6 17 18 12 17 7 18 7.4 15.6 1.6 13.2 3.4 11.2 1.6 8 7.4 8.4 7 4.4 9.8 5.6Z", "#ee6c3c", 1.6) + l("M12 14.6V7.6M12 13.6 16.4 10.8M12 13.6 7.6 10.8", "#a83a1c", 1.3),
      l("M12 14.4C12 18 11 20 9.4 22.4", INK, 2.2) + o("M12 15.6C8.6 13.4 3.4 12.4 1.6 9.6 3 4.8 7.4 2.4 11 2.6L12 5.6 13 2.6C16.6 2.4 21 4.8 22.4 9.6 20.6 12.4 15.4 13.4 12 15.6Z", "#ffcb45", 1.6) + l("M12 12.8 7 7.4M12 12.8 17 7.4M12 12.8V8.6", "#c98a12", 1.2),
      l("M12 17v5.4", INK, 2.2) + o("M12 1.6C18.4 6 18.6 13.4 12 18.6 5.4 13.4 5.6 6 12 1.6Z", "#8cc152", 1.6) + l("M12 16V6M12 13.4l3-2.6M12 13.4 9 10.8M12 9.8l2.2-2M12 9.8l-2.2-2", "#4b7f22", 1.2)] },
    notes: { k: "drift", box: [24, 24], gap: 40, vy: -0.75, g: 0, sway: 0.6, f: 0.09, rock: 14, size: [0.8, 1], ttl: 80, tint: ["#ff7a6b", "#35b5a5", "#ffb52e", "#5b9df0"], art: [
      note("M12.6 18V3.6C13.4 7.4 19 7.8 17.6 13", [[8.6, 18.6]]), note("M9.2 18.4V5.6L20 3.4V16.4M9.2 7 20 4.8", [[5.6, 19], [16.4, 17]])] },
    dandelion: { k: "drift", box: [24, 28], gap: 36, vy: -0.3, g: -0.004, sway: 0.5, f: 0.045, rock: 16, size: [0.7, 1.05], ttl: 120, pair: ["#8a7568", "#fff4dc"], art: [
      l("M12 12V21", "currentColor", 1.2) + o("M12 19.6C13.5 21.8 13.3 24.4 12 26.4 10.7 24.4 10.5 21.8 12 19.6Z", "#a9713f", 1.2) +
      [-84, -63, -42, -21, 0, 21, 42, 63, 84].map(function (a) { return '<g transform="rotate(' + a + ' 12 12)">' + l("M12 12V3", "currentColor", 0.9) + '<circle cx="12" cy="2.6" r="1.1" fill="currentColor"/></g>'; }).join("")] },

    ducklings: { k: "follow", box: [32, 32], foot: 27, wait: 30, bob: 7, stride: 0.24, riders: [
      { back: 0, poses: [duck(l("M20.4 4.6Q20 1.8 22.6 1.6", INK, 1.8))] },
      { back: 31, poses: [duck(o("M20.2 4.8C16.4 4.8 14.6 2.8 14.6 1.2 18 .8 20 2.2 20.2 4.8ZM20.2 4.8C20.4 2 22.8.8 25.8 1.4 25.6 3.6 23.6 4.8 20.2 4.8Z", "#7cc25a", 1.4))] },
      { back: 62, poses: [duck(o("M13 9.6C13 3.6 16.4 1.4 20.4 1.4S27.8 3.6 27.8 9.6L25.2 7.4 22.8 9.8 20.4 7.4 18 9.8 15.6 7.4Z", "#fffaf0", 1.6))] }] },
    train: { k: "follow", box: [34, 30], foot: 27, wait: 32, tilt: 80, stride: 0.3, bob: 0, every: 46, drop: "puff", riders: [
      { back: 0, poses: [o("M22 11 21 4.4H28L27 11Z", "#5a4a42") + o("M12 11H28Q32 11 32 15V22.5H12Z", "#ef5f5a") + o("M3 5.4H14.6V22.5H3Z", "#ef5f5a") + o("M1.4 2.8H16.2V6H1.4Z", "#ffcb45") + o("M6 9H11.6V14H6Z", "#d8f1fb", 1.5) +
        c(9, 23.6, 3.6, 3.6, "#fff1dc", 1.8) + c(18.6, 24, 3.2, 3.2, "#fff1dc", 1.8) + c(26.8, 24, 3.2, 3.2, "#fff1dc", 1.8) + eye(20.4, 15) + eye(27.4, 15) + l("M22.8 17q1.1 1.3 2.2 0", INK, 1.2) + blush(18.2, 17.6) + blush(29.4, 17.6)] },
      { back: 31, poses: [wagon("#ffcb45", c(10, 9.6, 4, 4, "#ff9b3d", 1.7) + c(21, 9.6, 4, 4, "#ff9b3d", 1.7) + c(15.5, 7.6, 4.2, 4.2, "#ff9b3d", 1.7) + l("M15.5 3.6l1.6-1.8", "#4b7f22", 1.8))] },
      { back: 62, poses: [wagon("#6fb9e8", l("M15.5 13V6", INK, 2.6) + o("M15.5 7.4C10.6 8 7.4 5.4 7.2 2 11.8 1.6 15 3.8 15.5 7.4ZM15.5 7.4C15.6 3.6 18.6 1.4 23.6 1.8 23.6 5.6 20.4 8 15.5 7.4Z", "#8cc152", 1.6))] }] },
    kitten: { k: "follow", box: [40, 36], foot: 32, wait: 34, bob: 4, stride: 0.13, gait: 15, sleeps: true, pair: ["#8d7bb8", "#d3c6f5"], riders: [
      { back: 0, poses: [cat(["M10 24 4.6 28.4", "M23 26 31 29.6"]), cat(["M12 26 15.4 31", "M22 26 18.6 31"]),
        limb("M28 32C36 33 37 26 33.6 22.6", "#f8b45f", 2.6) + o("M10.6 33.4C9 25 13 19.4 20 19.4S31 25 29.4 33.4Z", "#f8b45f") + f("M15 32.4C15 27 17 24 20 24S25 27 25 32.4Z", "#fff1dc") + l("M17.6 33v-2.6M22.4 33v-2.6", INK, 1.4) +
          u(c(20, 13.6, 10, 8.6) + raw("M11.2 9.6 10.6 1.6 18 5.4Z") + raw("M22 5.4 29.4 1.6 28.8 9.6Z"), "#f8b45f") + l("M20 6.2v2.8M17.2 6.8v1.8M22.8 6.8v1.8", "#d98631", 1.5) + c(20, 18, 4.4, 2.8, "#fff1dc") + eye(16, 13.6) + eye(24, 13.6) + blush(13, 16.8) + blush(27, 16.8) + l("M18.4 17q.8 1.1 1.6 0 .8 1.1 1.6 0", INK, 1.1),
        u(c(21, 25.4, 14, 7.6) + c(13, 24.4, 8.6, 7.2) + raw("M5.8 21 5.6 13.6 12 17.6Z") + raw("M14.6 17.4 20.4 13.4 20.6 20.6Z"), "#f8b45f") + l("M24 18.6v3M27.6 19.4v3M31 21.4v2.4", "#d98631", 1.5) + limb("M34 27C34 32.4 25 33 18 31.6", "#f8b45f", 2.6) + c(13, 27.6, 3.8, 2.4, "#fff1dc") +
          l("M7.4 24.4q1.5 1.6 3 0M15.4 24.4q1.5 1.6 3 0", INK, 1.4) + l("M12.2 27q.8.9 1.6 0", INK, 1.1) + blush(6.8, 27.4) + blush(19.2, 27.4) + l("M27 10.6h4.4L27 15h4.4M34.4 3.6h3.4l-3.4 3.6h3.4", "currentColor", 1.7)] }] },
    plane: { k: "follow", box: [36, 28], wait: 30, turns: true, every: 13, drop: "dash", riders: [
      { back: 0, poses: [o("M33.6 13.4 14 17.2 18.6 25Z", "#d9e6f2", 1.8) + o("M33.6 13.4 10 15.4 11.4 24 16.4 17.6Z", "#a9bfd4", 1.8) + o("M33.6 13.4 2.6 3 10 15.4Z", "#fffdf8", 1.8)] }] },
    yarn: { k: "follow", box: [28, 28], foot: 25, wait: 30, rolls: 11.5, every: 15, drop: "thread", riders: [
      { back: 0, poses: [c(14, 14, 11.5, 11.5, "#f0727f", 2) + l("M5.4 9.4Q13 6 21.6 7.4M3.8 14Q12.6 9.6 24 11.4", "#b93f55", 1.6) + l("M9 24Q10.6 17 21 14.6M14.4 25Q16 20.4 24.2 17.6M5.4 20Q7.6 15.6 12.6 14", "#b93f55", 1.6) + l("M7.6 8.4Q9 6.4 11 5.6", "#ffd3d6", 1.8)] }] },
    ribbon: { k: "ribbon", box: [110, 52], tint: ["#ff8fb1"] }
  };
  // what a follower leaves behind it
  var DROPS = {
    dash: { k: "stay", box: [9, 4], ttl: 75, pair: ["#94857a", "#cfc6bd"], art: [l("M1.6 2H7.4", "currentColor", 2.2)] },
    thread: { k: "stay", box: [18, 10], ttl: 110, pair: ["#d24b60", "#ff97a3"], art: [l("M1.5 5Q5.2-1.4 9 5T16.5 5", "currentColor", 2.2)] },
    puff: { k: "stay", box: [18, 14], ttl: 60, rise: 0.45, art: [u(c(6, 8.6, 3.6, 3.4) + c(11.6, 8.8, 4, 3.4) + c(9, 5.6, 3.6, 3.4), "#fffaf2")] }
  };
  var BOW = o("M0 0C-3-7-11-9-13-5.5-14.6-2-13 4.5-10.5 5.5-7 6.5-2 3.5 0 0Z", "currentColor", 1.6) + o("M0 0C3-7 11-9 13-5.5 14.6-2 13 4.5 10.5 5.5 7 6.5 2 3.5 0 0Z", "currentColor", 1.6) +
    l("M-3.5-1.5Q-7-4-9.5-3M3.5-1.5Q7-4 9.5-3", "#a81f5b", 1.3) + '<circle r="3.1" fill="currentColor" stroke="' + INK + '" stroke-width="1.6"/>';
  function note(d, heads) {
    var h = heads.map(function (p) { return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="4" ry="3" transform="rotate(-20 ' + p[0] + " " + p[1] + ')"'; });
    return l(d, INK, 5) + h.map(function (e) { return e + ' fill="' + INK + '" stroke="' + INK + '" stroke-width="3"/>'; }).join("") + l(d, "currentColor", 2.2) + h.map(function (e) { return e + ' fill="currentColor"/>'; }).join("");
  }
  function has(t, k) { return Object.prototype.hasOwnProperty.call(t, k); } // "constructor" is an unknown name, not a trail
  var ds = document.documentElement.dataset, MAX = 80;
  function tokens() { var cs = getComputedStyle(document.documentElement), o = []; for (var i = 1; i <= 6; i++) { var v = cs.getPropertyValue("--stp-c" + i).trim(); if (v) o.push(v); } return o.length ? o : null; }

  var LIGHT_DUST = ["#e0a000", "#f2b705", "#d6458a", "#7b5cd6", "#1d9bd1"]; // deep enough to read on white
  var DARK_DUST  = ["#ffe08a", "#fff1bf", "#ffb8dc", "#cdbcff", "#a6e6ff"]; // pale, additive-looking on dark
  var STAR = "M0 -1Q.08 -.08 1 0Q.08 .08 0 1Q-.08 .08 -1 0Q-.08 -.08 0 -1Z";
  var layer = null, pool = [], gpool = [], live = [], palette, glow, dust = false, dark = false, probe = null;
  var art = null, drawn = false, head = null, step = 1;                                                       // drawn trails
  var riders = [], path = [], nodes = [], band = null, dist = 0, left = 0, lx = 0, ly = 0, hop = 0, nap = 0, asleep = true, loopLeft = 0, calm = 0, owed = 0, HOP = 42; // followers
  var raf = 0, last = 0, lastMove = 0, mx = 0, my = 0, sx = 0, sy = 0, moved = false, fresh = true;

  function spawn(x, y, n, spread) {
    for (var k = 0; k < n && pool.length; k++) {
      var el = pool.pop();
      var c = palette[(Math.random() * palette.length) | 0];
      el.style.color = c;
      el.style.filter = glow ? "drop-shadow(0 0 3px " + c + ")" : "none";
      var ang = Math.random() * Math.PI * 2, dist = Math.random() * spread;
      live.push({ el: el, x: x, y: y, vx: Math.cos(ang) * dist, vy: Math.sin(ang) * dist - 0.4, life: 0, ttl: 36 + Math.random() * 20, rot: art.grid ? 0 : Math.random() * 70 - 35, grid: art.grid });
      el.style.opacity = "1";
    }
  }
  // --- glints variant ---
  function rgba(css) { // any CSS colour -> [r,g,b,a] 0-255 (a canvas pixel resolves rgb(), hsl(), oklch(), named colours alike)
    if (!probe) { var cv = document.createElement("canvas"); cv.width = cv.height = 1; probe = cv.getContext("2d", { willReadFrequently: true }); }
    probe.clearRect(0, 0, 1, 1); probe.fillStyle = "rgba(0,0,0,0)"; probe.fillStyle = css; probe.fillRect(0, 0, 1, 1);
    return probe.getImageData(0, 0, 1, 1).data;
  }
  function pageIsDark() {
    var t = ds.theme; if (t === "dark") return true; if (t === "light") return false;
    var els = [document.body, document.documentElement];
    for (var i = 0; i < els.length; i++) {
      if (!els[i]) continue;
      var d = rgba(getComputedStyle(els[i]).backgroundColor);
      if (d[3] >= 128) return d[0] * 0.299 + d[1] * 0.587 + d[2] * 0.114 < 128;
    }
    // no opaque background anywhere: the canvas is white, unless the page asked for a dark colour-scheme and the system is dark
    return matchMedia("(prefers-color-scheme: dark)").matches && /\bdark\b/.test(getComputedStyle(document.documentElement).colorScheme);
  }
  function readDust() { dark = pageIsDark(); palette = tokens() || (dark ? DARK_DUST : LIGHT_DUST); }
  function spawnDust(x, y, n, burst) {
    for (var j = 0; j < n; j++) {
      var wantG = j % 2 === 0, el = (wantG ? gpool : pool).pop() || (wantG ? pool : gpool).pop(); // one glint, one mote per pair
      if (!el) return;
      var g = el.dataset.grain === "glint", c = palette[(Math.random() * palette.length) | 0], vx, vy;
      el.style.color = c;
      if (g) el.firstChild.lastChild.setAttribute("opacity", dark ? "1" : "0"); // the white core is a dark-page highlight; on light pages it would hollow the star out
      el.style.filter = dark ? "drop-shadow(0 0 2.5px " + c + ")" : "none"; // static glow, dark pages only; light pages stay crisp
      if (burst) { var a = j / n * 6.283 + Math.random() * 0.4, sp = 1.1 + Math.random() * 1.6; vx = Math.cos(a) * sp; vy = Math.sin(a) * sp - 0.5; }
      else { vx = (Math.random() - 0.5) * 0.6; vy = (Math.random() - 0.5) * 0.5 + 0.1; }
      live.push({ el: el, d: true, g: g, x: x, y: y, vx: vx, vy: vy, grav: 0.012 + Math.random() * 0.018, life: 0,
        ttl: g ? 50 + Math.random() * 36 : 34 + Math.random() * 26, s: g ? 4 + Math.random() * 5.5 : 1 + Math.random() * 1.2,
        rot: g && Math.random() < 0.5 ? 45 : 0, ph: Math.random() * 6.283, sw: Math.random() * 6.283 });
      el.style.opacity = "1";
    }
  }
  function stepDust(p, k) {
    var t = p.life / p.ttl, fade = Math.max(0, 1 - t), tw = 0.5 + 0.5 * Math.sin(p.life * 0.42 + p.ph); // period ~15 frames at 60 Hz
    p.x += (p.vx + Math.sin(p.life * 0.08 + p.sw) * 0.12) * k; p.y += p.vy * k; p.vy += p.grav * k; p.vx *= Math.pow(0.965, k);
    var scale, op;
    if (p.g) { scale = p.s / 10 * (0.7 + 0.3 * tw) * (1 - t * 0.3); op = fade * (0.4 + 0.6 * tw); }
    else { scale = p.s / 3 * (1 - t * 0.5); op = fade; }
    p.el.style.transform = "translate(" + p.x + "px," + p.y + "px) rotate(" + p.rot + "deg) scale(" + scale + ")";
    p.el.style.opacity = String(op);
  }

  // --- drawn trails (TRAILS entries with a k)
  function markup(t, art) { var v = t.view || t.box; return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + v[0] + " " + v[1] + '" width="' + t.box[0] + '" height="' + t.box[1] + '">' + art + "</svg>"; }
  function sprite(t, poses) { // one span, its svg centred on 0,0. Styles go through the CSSOM, so a strict CSP is fine
    var s = document.createElement("span"), i;
    s.dataset.piece = "";
    s.style.cssText = "position:absolute;left:0;top:0;opacity:0;will-change:transform,opacity;pointer-events:none;width:" + t.box[0] + "px;height:" + t.box[1] + "px;margin:" + -t.box[1] / 2 + "px 0 0 " + -t.box[0] / 2 + "px";
    s.innerHTML = poses.map(function (p) { return markup(t, p); }).join("");
    for (i = 0; i < s.children.length; i++) s.children[i].style.display = i ? "none" : "block";
    layer.appendChild(s);
    return s;
  }
  function place(el, x, y, more) { el.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)" + more; }
  function colour(t) { var cs = t.tint && (tokens() || t.tint); return cs ? cs[(Math.random() * cs.length) | 0] : t.pair ? t.pair[dark ? 1 : 0] : INK; }
  function put(t, p) { // take a pooled piece and bring it to life
    var el = pool.pop(); if (!el) return;
    el.style.color = colour(t); el.style.opacity = "1";
    p.el = el; p.t = t; p.life = 0; p.ph = Math.random() * 6.283; live.push(p);
  }
  function drift(x, y, push) {
    var a = Math.random() * 6.283, s = art.size[0] + Math.random() * (art.size[1] - art.size[0]);
    put(art, { x: x, y: y, vx: Math.cos(a) * push, vy: art.vy + Math.sin(a) * push, s: s, rot: art.spin ? Math.random() * 360 : 0, dir: Math.random() < 0.5 ? -1 : 1, ttl: art.ttl * (0.8 + Math.random() * 0.4) });
  }
  function print(x, y, s, rot) { put(art, { x: x, y: y, s: s, rot: rot, ttl: 95 }); }
  function scatter(gap) { // pieces every `gap` px along the way travelled, so a fast move leaves no holes; at most 8 a frame
    var dx = mx - sx, dy = my - sy, d = Math.hypot(dx, dy), n;
    if (fresh || d > 420) { sx = mx; sy = my; head = null; fresh = false; if (art.k === "drift") drift(mx, my, 0.4); return; }
    if (d < gap) return;
    var a = Math.atan2(dy, dx), turn = head === null ? 0 : Math.atan2(Math.sin(a - head), Math.cos(a - head));
    head = head === null || Math.abs(turn) > 1.6 ? a : head + turn * 0.6;
    for (n = 0; d >= gap && n < 8; n++) {
      sx += dx / Math.hypot(dx, dy) * gap; sy += dy / Math.hypot(dx, dy) * gap; d -= gap;
      if (art.k === "print") { step = -step; print(sx - Math.sin(head) * art.side * step, sy + Math.cos(head) * art.side * step, 1, head * 57.3 + 90); }
      else drift(sx, sy, 0.4);
    }
    if (d >= gap) { sx = mx; sy = my; }
  }
  function stepDrawn(p, k) {
    var a = p.t, t = p.life / p.ttl, grow = Math.min(1, 0.4 + p.life / 9), wave = p.life * (a.f || 0) + p.ph, op = t > 0.6 ? Math.max(0, (1 - t) / 0.4) : 1, turn = "";
    if (a.k === "drift") {
      p.x += (p.vx + Math.sin(wave) * a.sway) * k; p.y += p.vy * k; p.vy += a.g * k; p.vx *= Math.pow(0.95, k); p.vy += (a.vy - p.vy) * 0.03 * k;
      if (a.spin) { p.rot += a.spin * p.dir * k; turn = " rotate(" + p.rot.toFixed(1) + "deg) scaleX(" + (0.8 + 0.2 * Math.cos(wave * 1.3)).toFixed(2) + ")"; } // tumbles like paper
      else if (a.rock) turn = " rotate(" + (Math.cos(wave) * a.rock).toFixed(1) + "deg)"; // swings with its own sway
      if (a.pop) { op = 1; if (p.ttl - p.life < 7) { op = Math.max(0, (p.ttl - p.life) / 7); grow = 1.4 - op * 0.4; } } // a bubble does not fade, it pops
    } else {
      if (a.rise) { p.y -= a.rise * k; grow = 0.5 + t * 0.7; }
      if (p.rot) turn = " rotate(" + p.rot.toFixed(1) + "deg)";
    }
    place(p.el, p.x, p.y, turn + " scale(" + (p.s * grow).toFixed(3) + ")");
    p.el.style.opacity = op.toFixed(3);
  }

  // Followers: a lead point chases the pointer and stops `wait` px short; its way is stored, and each rider sits `back` px behind on that way.
  function hide() {
    (band ? [band] : riders).forEach(function (r) { r.el.style.transition = "opacity .35s"; r.el.style.opacity = "0"; });
    asleep = true;
  }
  function settle() { // called once, as the loop stops: timers from here on, no frames
    clearTimeout(nap);
    if (!art.sleeps) { nap = setTimeout(hide, 1500); return; }
    pose(riders[0], 2);
    nap = setTimeout(function () { pose(riders[0], 3); nap = setTimeout(hide, 3200); }, 900);
  }
  function pose(r, n) { if (r.pose === n) return; r.el.children[r.pose].style.display = "none"; r.el.children[n].style.display = "block"; r.pose = n; }
  function begin(x, y, run) { // start a new way; run > 0 = already standing in a row (a click with no move before it)
    path = [{ x: x - run, y: y, d: 0 }]; if (run) path.push({ x: x, y: y, d: run });
    dist = run; left = run; lx = x; ly = y; asleep = false;
    riders.forEach(function (r) { r.el.style.color = colour(art); r.el.style.transition = "none"; r.el.style.opacity = "0"; r.flip = 1; r.ang = 0; });
  }
  function at(d) { // the point `d` px along the stored way, and the direction there
    var i = path.length - 1;
    while (i > 1 && path[i - 1].d > d) i--;
    var b = path[i], a = path[i - 1] || b, w = b.d > a.d ? Math.max(0, Math.min(1, (d - a.d) / (b.d - a.d))) : 1;
    return { x: a.x + (b.x - a.x) * w, y: a.y + (b.y - a.y) * w, a: b === a ? 0 : Math.atan2(b.y - a.y, b.x - a.x) };
  }
  function follow(k) {
    if (asleep) begin(mx, my, 0);
    var dx = mx - lx, dy = my - ly, far = Math.hypot(dx, dy), go = Math.max(0, far - art.wait) * (1 - Math.pow(0.86, k)), last = riders[riders.length - 1].back, still = go < 0.2;
    if (!still) { lx += dx / far * go; ly += dy / far * go; dist += go; path.push({ x: lx, y: ly, d: dist }); }
    while (path.length > 3 && path[1].d < dist - last - 60) path.shift();
    var lively = Math.min(1, go / k / 1.6), drop = DROPS[art.drop];
    if (hop) hop = Math.max(0, hop - k);
    riders.forEach(function (r, i) {
      var d = dist - r.back; if (d < path[0].d + 6 && dist < last + 6) return; // not enough way yet: they step out one at a time
      var p = at(d), cos = Math.cos(p.a), up = 0, extra = 0, rot;
      if (cos > 0.25) r.flip = 1; else if (cos < -0.25) r.flip = -1; // near-vertical: keep facing the way it was
      var turnTo = Math.atan2(Math.sin(p.a - r.ang), Math.cos(p.a - r.ang)); r.ang += turnTo * (1 - Math.pow(0.7, k));
      if (hop) { var h = Math.max(0, Math.min(1, (HOP - hop - i * 7) / 26)); up = Math.sin(h * Math.PI) * 13; extra = h; }
      if (art.turns) { // the plane points where it flies, and a click loops it
        var th = extra * 6.283; r.x = p.x + Math.sin(th) * 24 * r.flip; r.y = p.y - (1 - Math.cos(th)) * 24;
        place(r.el, r.x, r.y, " rotate(" + ((r.ang - th * r.flip) * 57.3).toFixed(1) + "deg) scaleY(" + (r.flip) + ")");
        if (hop && extra < 1) { loopLeft += k; if (loopLeft > 4) { loopLeft = 0; put(drop, { x: r.x, y: r.y, s: 1, rot: (r.ang - th * r.flip) * 57.3, ttl: drop.ttl }); } }
      } else {
        if (art.rolls) rot = d / art.rolls * 57.3 * r.flip; // rolls exactly as far as it travels
        else {
          var tilt = Math.atan2(Math.sin(r.ang), Math.abs(Math.cos(r.ang))) * 57.3, most = art.tilt || 24;
          rot = Math.max(-most, Math.min(most, tilt)) * (art.tilt ? 1 : lively) + Math.sin(d * art.stride) * art.bob * lively;
          if (art.bob) up += Math.abs(Math.sin(d * art.stride)) * 2.4 * lively;
        }
        r.x = p.x; r.y = p.y - up;
        place(r.el, r.x, r.y, " scaleX(" + r.flip + ") rotate(" + (art.rolls ? rot * r.flip : rot).toFixed(1) + "deg)");
        if (art.gait) pose(r, still ? 2 : ((d / art.gait) | 0) % 2);
      }
      r.el.style.transition = "opacity .2s"; r.el.style.opacity = "1";
    });
    for (var n = 0; drop && dist - left >= art.every && n < 8; n++) {
      left += art.every; if (left < 16) continue;
      var q = at(left - (drop.rise ? 0 : 12)), rr = riders[0];
      if (drop.rise) put(drop, { x: q.x + 7 * rr.flip, y: q.y - 17, s: 1, rot: 0, ttl: drop.ttl });
      else put(drop, { x: q.x, y: q.y + (art.rolls ? art.rolls : 0), s: 1, rot: q.a * 57.3, ttl: drop.ttl });
    }
    if (dist - left >= art.every) left = dist;
    if (still && !hop && !asleep) { settle(); return false; }
    return true;
  }

  // The ribbon: a string of points hung from the pointer, drawn as a flat band. Where the band turns over, the darker back shows.
  var N = 16, SEG = 7;
  function bandPaths(pts) {
    var top = [], bot = [], side = [], front = "", back = "", i, n = pts.length;
    function s(p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }
    for (i = 0; i < n; i++) { // across the way it hangs, narrowing to nothing where it twists
      var p = pts[Math.max(0, i - 1)], q0 = pts[Math.min(n - 1, i + 1)], len = Math.hypot(q0.x - p.x, q0.y - p.y) || 1, tw = Math.cos(i * 0.6 - 0.2), w = 5.6 * (tw < 0 ? -1 : 1) * Math.pow(Math.abs(tw), 0.4);
      var nx = -(q0.y - p.y) / len * w, ny = (q0.x - p.x) / len * w;
      top.push([pts[i].x + nx, pts[i].y + ny]); bot.push([pts[i].x - nx, pts[i].y - ny]);
      side.push(tw);
    }
    var notch = [pts[n - 2].x, pts[n - 2].y]; // swallowtail
    for (i = 1; i < n; i++) {
      var q = "M" + s(top[i - 1]) + "L" + s(top[i]) + (i === n - 1 ? "L" + s(notch) : "") + "L" + s(bot[i]) + "L" + s(bot[i - 1]) + "Z";
      if (side[i] + side[i - 1] > 0) front += q; else back += q;
    }
    return { edge: "M" + top.map(s).join("L") + "L" + s(notch) + "L" + bot.slice().reverse().map(s).join("L") + "Z", front: front, back: back };
  }
  function bandArt(d) { return l(d.edge, INK, 3.2) + '<g stroke="currentColor" stroke-width=".7" stroke-linejoin="round" fill="currentColor"><path d="' + d.back + '"/><path d="' + d.front + '"/></g>' + f(d.back, "#a81f5b", ".5") + "<g>" + BOW + "</g>"; }
  function buildRibbon() {
    var el = document.createElement("span"); el.dataset.piece = "";
    el.style.cssText = "position:absolute;inset:0;opacity:0;pointer-events:none";
    el.innerHTML = '<svg width="100%" height="100%">' + bandArt({ edge: "", front: "", back: "" }) + "</svg>";
    layer.appendChild(el); band = { el: el, paths: el.querySelectorAll("path"), bow: el.querySelector("svg").lastChild };
  }
  function flutter(k) {
    var i, j, tx = mx + 5, ty = my + 26, most = 0;
    if (asleep) { nodes = []; for (i = 0; i < N; i++) nodes.push({ x: tx, y: ty + i * 0.5, px: tx, py: ty + i * 0.5 }); asleep = false; calm = 0; owed = 0; band.el.style.color = (tokens() || art.tint)[0]; }
    if (moved) calm = 0; else calm += k;
    if (hop) { nodes.forEach(function (n, i) { n.px -= Math.sin(i * 0.9) * 5; n.py += 5 * i / N; }); hop = 0; calm = 0; } // a click flicks it
    owed = Math.min(3, owed + k);
    for (; owed >= 1; owed--) {
      nodes[0].x += (tx - nodes[0].x) * 0.45; nodes[0].y += (ty - nodes[0].y) * 0.45;
      for (i = 1; i < N; i++) { var p = nodes[i], vx = (p.x - p.px) * 0.88, vy = (p.y - p.py) * 0.88; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + 0.28; }
      for (j = 0; j < 4; j++) for (i = 1; i < N; i++) {
        var a = nodes[i - 1], b = nodes[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
        if (d > SEG) { var m = (d - SEG) / d * (i === 1 ? 1 : 0.5); b.x -= dx * m; b.y -= dy * m; if (i > 1) { a.x += dx * m; a.y += dy * m; } }
      }
    }
    for (i = 1; i < N; i++) most = Math.max(most, Math.abs(nodes[i].x - nodes[i].px) + Math.abs(nodes[i].y - nodes[i].py));
    var b2 = bandPaths(nodes), ps = band.paths; ps[0].setAttribute("d", b2.edge); ps[1].setAttribute("d", b2.back); ps[2].setAttribute("d", b2.front); ps[3].setAttribute("d", b2.back);
    band.bow.setAttribute("transform", "translate(" + nodes[0].x.toFixed(1) + " " + nodes[0].y.toFixed(1) + ") rotate(" + Math.max(-28, Math.min(28, (nodes[0].x - nodes[2].x) * 2)).toFixed(1) + ")");
    band.el.style.transition = "opacity .2s"; band.el.style.opacity = "1";
    if ((calm > 20 && most < 0.6) || calm > 110) { settle(); return false; } // hangs still (or two seconds are up): rest
    return true;
  }
  function clickDrawn(x, y) {
    var i;
    if (art.k === "print") print(x, y, 1.7, 0); // one big print, straight up
    else if (art.k === "drift") for (i = 0; i < 6; i++) drift(x, y, 2.6);
    else { mx = x; my = y; if (art.k === "follow" && (asleep || dist < 6)) begin(x - art.wait, y, riders[riders.length - 1].back + 8); hop = HOP; }
  }
  function pieces(t) { // everything a trail draws: its pieces, or its riders (every pose of the first), then what they leave behind
    return t.riders ? t.riders[0].poses.concat(t.riders.slice(1).map(function (r) { return r.poses[0]; }), t.drop ? DROPS[t.drop].art : []) : t.art || [""];
  }
  function svg(name, isDark, i) { // piece i of a trail as a standalone still
    var t = has(TRAILS, name) ? TRAILS[name] : TRAILS.sparkle, cs = t.tint || (t.k ? null : name === "glints" ? (isDark ? DARK_DUST : LIGHT_DUST) : PALETTES.candy), n, pts = [];
    var all = pieces(t); i = (i || 0);
    if (t.drop && i % all.length === all.length - 1) t = DROPS[t.drop];
    var ink = cs ? cs[i % cs.length] : t.pair ? t.pair[isDark ? 1 : 0] : INK;
    if (t.k === "ribbon") { for (n = 0; n < N; n++) pts.push({ x: 94 - n * 5.6, y: 14 + n * 1.2 + Math.sin(n * 0.62) * 9 }); all = [bandArt(bandPaths(pts)).replace("<g><path", '<g transform="translate(94 14)"><path')]; }
    return markup(t, all[i % all.length]).replace("<svg ", '<svg color="' + ink + '" ');
  }

  function wake() { if (!raf) { if (dust) readDust(); else dark = pageIsDark(); clearTimeout(nap); last = 0; raf = requestAnimationFrame(tick); } }
  function onMove(e) { mx = e.clientX; my = e.clientY; moved = true; wake(); }
  function onClick(e) {
    if (!e.detail && !e.clientX && !e.clientY) return; // Enter or Space on a button: a click with no place
    wake();
    if (drawn) clickDrawn(e.clientX, e.clientY); else if (dust) spawnDust(e.clientX, e.clientY, 10, true); else spawn(e.clientX, e.clientY, 14, 6);
  }

  function tick(now) {
    raf = 0;
    if (!layer) return;
    var k = last ? Math.min((now - last) / 16.667, 3) : 1; last = now; // 1 = one 60 Hz frame
    var storm = ds.trailDensity === "storm", busy = false;
    if (art.k === "follow") { busy = follow(k); moved = false; }
    else if (art.k === "ribbon") { busy = flutter(k); moved = false; }
    else if (drawn) { if (moved) scatter(storm ? art.gap / 2 : art.gap); moved = false; }
    else if (moved) {
      if (storm ? now - lastMove > 16 : fresh || Math.hypot(mx - sx, my - sy) >= 24) { if (dust) spawnDust(mx, my, 2, false); else spawn(mx, my, 2, 2); lastMove = now; sx = mx; sy = my; fresh = false; moved = false; }
      else if (!storm) moved = false; // sparse: a short move spawns nothing and is dropped, so the loop can rest; the next mousemove adds to it
    }
    for (var i = live.length - 1; i >= 0; i--) {
      var p = live[i]; p.life += k;
      if (p.d) stepDust(p, k);
      else if (drawn) stepDrawn(p, k);
      else {
        p.x += p.vx * k; p.y += p.vy * k; p.vy += 0.12 * k; p.vx *= Math.pow(0.96, k);
        var t = p.life / p.ttl;
        p.el.style.transform = p.grid ? "translate(" + Math.round(p.x) + "px," + Math.round(p.y) + "px)" // pixels stay on whole pixels: no turning, no shrinking
          : "translate(" + p.x + "px," + p.y + "px) scale(" + (1 - t * t) + ") rotate(" + p.rot + "deg)"; // holds its size, then goes: a shape you can name for most of its life
        p.el.style.opacity = String(1 - t);
      }
      if (p.life >= p.ttl) { p.el.style.opacity = "0"; (p.g ? gpool : pool).push(p.el); live.splice(i, 1); }
    }
    if (live.length || moved || busy) raf = requestAnimationFrame(tick); // otherwise rest: zero frames until the next move or click
  }

  var motionPref = matchMedia("(prefers-reduced-motion: reduce)");
  function onPref() { if (motionPref.matches) stop(); else start(); }  // switched while the page is open
  function start() {
    if (layer) return;
    if (!matchMedia("(pointer: fine)").matches) return;
    if (motionPref.addEventListener) motionPref.addEventListener("change", onPref);
    if (motionPref.matches) return;
    if (!document.body) { document.addEventListener("DOMContentLoaded", start, { once: true }); return; } // script in <head>
    var variant = ds.trail || "sparkle", paletteName = ds.palette || "candy";
    if (!has(TRAILS, variant)) variant = "sparkle";
    art = TRAILS[variant]; dust = variant === "glints"; drawn = !!art.k;
    palette = tokens() || (has(PALETTES, paletteName) ? PALETTES[paletteName] : PALETTES.candy);
    if (dust) readDust();
    glow = paletteName === "neon" || variant === "fairydust";

    layer = document.createElement("div");
    layer.className = "stp-trail";
    layer.setAttribute("aria-hidden", "true");
    layer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2147483600;overflow:hidden";
    for (var i = 0; i < MAX && dust; i++) { // glints: 36 four-point glints + 44 motes = the same cap of 80, built once
      var d = document.createElement("span"), glint = i < 36;
      d.dataset.grain = glint ? "glint" : "mote";
      d.style.cssText = "position:absolute;left:0;top:0;opacity:0;will-change:transform,opacity;pointer-events:none;" + (glint ? "width:20px;height:20px;margin:-10px 0 0 -10px" : "width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;background:currentColor");
      if (glint) { d.innerHTML = '<svg viewBox="-10 -10 20 20" width="20" height="20"><path d="' + STAR.replace(/-?[\d.]+/g, function (n) { return +(n * 10).toFixed(2); }) + '" fill="currentColor"/><path d="' + STAR.replace(/-?[\d.]+/g, function (n) { return +(n * 3).toFixed(2); }) + '" fill="#fff"/></svg>'; d.firstChild.style.display = "block"; } // display via the CSSOM: an inline style="" in innerHTML is blocked by a strict style-src CSP (36 console errors)
      layer.appendChild(d); (glint ? gpool : pool).push(d);
    }
    var piece = art.art ? art : DROPS[art.drop]; // what the pool holds: the trail's own pieces, or what its follower leaves behind
    for (var i = 0; piece && !dust && i < (drawn ? 40 : MAX); i++) pool.push(sprite(piece, [piece.art[i % piece.art.length]]));
    if (art.k === "follow") riders = art.riders.map(function (r) { return { el: sprite(art, r.poses), back: r.back, pose: 0, flip: 1 }; });
    if (art.k === "ribbon") buildRibbon();
    document.body.appendChild(layer);
    fresh = true; moved = false; asleep = true; hop = 0;
    addEventListener("mousemove", onMove, { passive: true });
    addEventListener("click", onClick, { passive: true });
  }
  function destroy() { if (motionPref.removeEventListener) motionPref.removeEventListener("change", onPref); stop(); }
  function stop() {
    document.removeEventListener("DOMContentLoaded", start);
    if (!layer) return;
    cancelAnimationFrame(raf); raf = 0; clearTimeout(nap);
    removeEventListener("mousemove", onMove); removeEventListener("click", onClick);
    layer.remove(); layer = null; pool = []; gpool = []; live = []; moved = false; dust = false; drawn = false;
    riders = []; path = []; nodes = []; band = null;
  }

  window.SparkleThatPage = window.SparkleThatPage || {};
  if (window.SparkleThatPage.sparkleTrail) window.SparkleThatPage.sparkleTrail.destroy();  // loaded twice: stop the first copy
  window.SparkleThatPage.sparkleTrail = { start: start, destroy: destroy, variants: Object.keys(TRAILS).filter(function (n) { return n !== "fairydust"; }), retired: ["fairydust"], svg: svg, pieces: function (name) { return pieces(has(TRAILS, name) ? TRAILS[name] : TRAILS.sparkle).length; } };
  start();
})();
