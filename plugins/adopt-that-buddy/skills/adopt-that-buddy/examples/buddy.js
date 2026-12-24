/* buddy.js - adopt-that-buddy: little characters with moods, clothes and small jobs on a page. One file, nothing to load, no build.
 *   <span data-buddy="fox"></span>                       a live buddy: it blinks, looks at the pointer, and a click is a pat
 *     data-mood="wow"   data-wear="crown, gift"   data-sign="Hi" (words on the sign prop)   data-say="No messages yet" (a speech bubble)
 *     data-size="96"    data-walk (walks on the spot)     change any of these later and it changes too
 *   <span data-buddy="cat" data-spot="empty"></span>     a ready-made mood and prop for a moment: see SPOTS below for the names
 *   <div class="card" data-buddy-peek="bunny">           hides behind the card and peeks over its top edge on hover or keyboard focus
 *   <form data-buddy-guard="panda">                      sits on the form: reads along as you type, covers its eyes for passwords,
 *                                                        worries about a field that will not validate
 * API: AdoptThatBuddy.start() (also picks up elements added later) / .destroy() / .toast('Saved', { buddy, mood, wear, sign, ms })
 *   .picker(element, { name, value, only: 'animal food plant sky thing', key: 'localStorage key' }) a radio group to choose one; fires "change"
 *   .make(name): a loose one, { el, mood(), wear(), walk(), stand(), look(), hop(), poke(), destroy() }
 *   .still(name, { mood, wear, says, edge, size }): one still SVG string     .buddies / .moods / .wear / .hold / .spots: the names
 * A buddy is decoration: it is hidden from screen readers, so keep the message itself in the page's own text (data-say and toasts are real text).
 * Reduced motion: faces change, nothing moves. Works with a strict style-src 'self'. */
(() => {
  'use strict';
  /* ---- buddy core: the drawings, the moods and the way they move. It lives here, in adopt-that-buddy/examples/buddy.js;
     sparkle-that-page/examples/slider_buddy.js carries a copy. Change it here, then: node scripts/sync_core.mjs
     The swoosh-that-deck repo carries one too, in its kit/buddy.js: once this is on main, run node scripts/sync_core.mjs there as well. ---- */
  const NS = 'http://www.w3.org/2000/svg', INK = '#2b201b', calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HEART = 'M0 4.6C-5.6 1-5-4.4-2-4.4-.8-4.4 0-3.2 0-2.6 0-3.2.8-4.4 2-4.4 5-4.4 5.6 1 0 4.6Z', SPARK = 'M0-5Q.8-.8 5 0 .8.8 0 5-.8.8-5 0-.8-.8 0-5Z';
  const both = d => d + `<g transform="matrix(-1 0 0 1 64 0)">${d}</g>`;          // draw the left half, mirror it
  const BLOB = '<path class="by-o" d="M10 38C10 23 18 16 32 16S54 23 54 38C54 50 46 56 32 56S10 50 10 38Z"/>';
  // ---- the cast. c: main colour, p: feet, a: arms (else p), top: where a hat sits, eye: [half the gap between the eyes, y], mouth: y, back: drawn
  // behind the body, line: a track colour when c is too pale, feet: 0 for none, arm: 0 for none, float: bobs instead of walking, kind: for pickers
  const o = (d, fill, w = 2.6) => fill ? `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>` : `<path class="by-o" d="${d}"/>`;
  const f = (d, fill, more = '') => `<path d="${d}" fill="${fill}"${more}/>`, st = (d, col, w) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const e = (x, y, rx, ry, fill, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${more}/>`, eo = (x, y, rx, ry, fill, w = 2.6) => e(x, y, rx, ry, fill, ` stroke="${INK}" stroke-width="${w}"`);
  const limb = (d, col, w = 5) => st(d, INK, w + 4.8) + st(d, col, w);          // an outlined line: tails, handles, gills
  const puffs = (list, col) => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="${INK}" stroke-width="5.2"/>`).join('') + list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`).join('');
  const nose = (y, w = 2.6) => e(32, y, w, w * .72, INK);
  const LOOKS = {
    cat: { kind: 'animal', box: [5.5, 5.5, 66, 63], c: '#f8b45f', p: '#fff1dc', top: 17, eye: [9, 34], mouth: 40, back: `<g class="by-tail">${limb('M50 48C62 48 63 38 58 32', '#f8b45f', 3.8)}</g>`,
      body: both(o('M12 31 11.5 9.5Q12 7 14.5 8.5L28 18Z') + f('M15.5 21 15.3 14 21 18Z', '#f79a94')) + BLOB + st('M32 17.5v6M25.5 18.7l1.2 4.6M38.5 18.7l-1.2 4.6', '#d98631', 2.8) + f('M32 55C24 55 21 51 21 47.5S26 43 32 43 43 44 43 47.5 40 55 32 55Z', '#fff1dc') },
    bunny: { kind: 'animal', box: [5.5, -6.5, 61, 63], c: '#fffaf5', line: '#f79aa2', p: '#ffffff', top: 17, eye: [9, 34], mouth: 40, back: eo(53, 49, 5.5, 5.5, '#fffaf5'),
      body: `<g class="by-ears">${both(o('M17 21C11 6 14-4 19-4S28 6 27 20Z') + f('M19.5 16C16.5 7 17.5 1 19.5 1S24 8 23.5 15.5Z', '#f9b4b8'))}</g>` + BLOB },
    chick: { kind: 'animal', box: [5.5, 1, 63.5, 63], c: '#ffd95e', p: '#f29a3f', a: '#f7c43a', top: 16, eye: [10, 33], mouth: 38, beak: 1, back: o('M52 44 61 38 58 50Z'),
      body: o('M29 18C27 14 24 11 21 11.5 24 6 30 7 31.5 10 32 4 37 2 41 4.5 37 6.5 36 12 35 18Z') + BLOB },
    frog: { kind: 'animal', box: [5.5, 7, 58.5, 63], hatk: .68, c: '#93d46f', p: '#79bd57', top: 17, eye: [13, 19], mouth: 34, wide: 1, back: '',
      body: both('<circle class="by-o" cx="19" cy="19" r="9.5"/>') + BLOB + f('M13 27C16 20 22 17.5 32 17.5S48 20 51 27Z', '#93d46f') + both(e(19, 19, 6.6, 6.6, '#fffef8')) + e(32, 49, 11, 5.5, '#dff5c9') },
    bear: { kind: 'animal', box: [5.5, 8, 58.5, 63], c: '#c08a5e', cheek: [16.2, 38.5], p: '#a5714a', top: 17, eye: [10, 32], mouth: 41.5, back: '',
      body: both('<circle class="by-o" cx="16" cy="18" r="7.5"/>' + e(16, 18, 3.6, 3.6, '#efc59a')) + BLOB + e(32, 42, 9.5, 7, '#f6e2c8') + nose(38, 3) },
    panda: { kind: 'animal', box: [5.5, 7.5, 58.5, 63], c: '#fffaf5', line: '#8d8488', p: '#5a5156', top: 17, eye: [10, 34], mouth: 41.5, back: '',
      body: both(eo(16, 17, 7, 7, '#5a5156')) + BLOB + both('<g transform="rotate(20 22 34)">' + e(22, 34.5, 6.4, 8, '#b3aab0') + '</g>') + nose(39.2, 2.4) },
    fox: { kind: 'animal', box: [5.5, 3, 67.5, 63], c: '#f28d4f', p: '#6b4638', top: 17, eye: [10, 33], mouth: 43, back: `<g class="by-tail">${limb('M48 50C61 52 64 40 57 30', '#f28d4f', 7)}${st('M59.6 35C59 33 58 31.5 57 30', '#fff6ea', 6.4)}</g>`,
      body: both(o('M11 31 9.5 7Q10 4.5 12.5 6L29 18Z') + f('M14 20 13.5 12.5 20.5 17.5Z', '#6b4638')) + BLOB + f('M11.4 37C19 33 27 38 32 44C37 38 45 33 52.6 37C53 49 45.5 54.7 32 54.7S11 49 11.4 37Z', '#fff6ea') + nose(40.5, 2.8) },
    shiba: { kind: 'animal', box: [5.5, 6.5, 64.5, 63], c: '#e8a85f', p: '#fff3e0', top: 17, eye: [10, 32], mouth: 41.5, back: `<g class="by-tail">${limb('M50 45C60 45 62 34 55 32S49 38 54 39', '#e8a85f', 4.4)}</g>`,
      body: both(o('M12 29 14 10Q15 7.5 17.5 9.5L28 18Z') + f('M16 20 17 14 22 18Z', '#f7d3b0')) + BLOB + f('M12.5 40C17 35 24 36 32 37C40 36 47 35 51.5 40C52 50 45 54.7 32 54.7S12 50 12.5 40Z', '#fff6ea') + both(e(23, 24.5, 2.8, 1.9, '#fff6ea')) + nose(38.5, 2.8) },
    hamster: { kind: 'animal', box: [5.5, 10, 58.5, 63], c: '#f4c98a', p: '#fbb8a5', top: 17, eye: [10, 33], mouth: 39.5, back: '',
      body: both('<circle class="by-o" cx="16" cy="18" r="5.8"/>' + e(16, 18, 2.8, 2.8, '#fbb8a5')) + BLOB + f('M25 17C27 22 29 24 32 25C35 24 37 22 39 17Q32 15 25 17Z', '#d9964f') + both(e(19, 43, 6.8, 6, '#fffaf0')) + e(32, 48, 13, 6.6, '#fffaf0') + o('M32 46C35 48 35 52 32 53.5C29 52 29 48 32 46Z', '#8b6a4f', 1.5) },
    koala: { kind: 'animal', box: [1, 9.5, 63, 63], c: '#b7bccb', cheek: [16.5, 39], p: '#99a0b3', top: 17, eye: [11, 32], mouth: 44, back: '',
      body: both('<circle class="by-o" cx="12.5" cy="21" r="9"/>' + e(12.5, 21.5, 4.8, 4.8, '#f6cdd3')) + BLOB + e(32, 50, 10, 4.8, '#eef0f5') + e(32, 37, 3.8, 5.2, '#4a4350') + e(31, 34.6, 1.1, 1.5, '#fff', ' opacity=".6"') },
    pig: { kind: 'animal', box: [5.5, 7.5, 67.5, 63], c: '#fbb9c6', p: '#ef90a5', top: 17, eye: [12, 32], mouth: 46.5, back: limb('M52 46C57 47 60 44 58.5 41.5S54 42 56 45 62 47 63 43', '#fbb9c6', 2),
      body: both(o('M13 26C8 15 11 9 15 10C21 11 26 14 27 18Z') + f('M15.5 20C13.5 15 14 13 16 13.5C19 14.5 21 16 22 18Z', '#ef90a5')) + BLOB + eo(32, 39.5, 7.6, 5, '#f28fa6', 2.2) + both(e(29.2, 39.5, 1.2, 1.9, '#8d3a4e')) },
    capybara: { kind: 'animal', box: [5.5, 3, 58.5, 63], c: '#bd8f63', cheek: [17.5, 42], p: '#8f653f', top: 8, eye: [14, 31], mouth: 46, back: '',
      body: both('<circle class="by-o" cx="17" cy="20" r="4.6"/>') + o('M10 37C10 25 16 19 24 19H40C48 19 54 25 54 37C54 50 46 56 32 56S10 50 10 37Z') + f('M20 40Q20 33 27 33H37Q44 33 44 40V45Q44 51 37 51H27Q20 51 20 45Z', '#a5774d') + both(e(28, 38, 1.5, 2, '#4d3323')) + eo(32, 13, 6, 5.6, '#ffab3d', 2.4) + o('M32 8C34 4 38 4 40 5.5C38 9 35 9.5 32 8Z', '#7cc46b', 1.6) },
    penguin: { kind: 'animal', box: [5.5, 13.5, 58.5, 63], c: '#566787', p: '#f2a33f', a: '#566787', top: 16, eye: [8.5, 33], mouth: 38, beak: 1, back: '',
      body: BLOB + f('M32 27C28 21 15.5 22 15.5 36C15.5 48 22 54.7 32 54.7S48.5 48 48.5 36C48.5 22 36 21 32 27Z', '#fffaf5') },
    sheep: { kind: 'animal', box: [3, 9.5, 61, 63], c: '#fffaf0', cheek: [9.6, 42], line: '#e2b99b', p: '#8a6a58', top: 13, eye: [6.5, 36], mouth: 41, back: '',
      body: puffs([[17, 28, 8], [26, 21, 8], [38, 21, 8], [47, 28, 8], [50, 39, 7.5], [45, 49, 7.5], [32, 51, 7], [19, 49, 7.5], [14, 39, 7.5], [32, 37, 17]], '#fffaf0') + both(o('M19.5 33C12 31 10.5 36 13 38.5S19 39 21 37Z', '#f3cfb4', 2.2)) + eo(32, 38, 13, 11, '#f9dcc5', 2.2) + puffs([[25.5, 28, 3.6], [32, 26.5, 4.6], [38.5, 28, 3.6]], '#fffaf0') + f('M20 27Q21 21 32 20.5T44 27L40 28.5 32 29 24 28.5Z', '#fffaf0') },
    axolotl: { kind: 'animal', box: [-3.5, 13.5, 67.5, 63], c: '#fcbccf', p: '#f58fb0', top: 17, eye: [14, 34], mouth: 38, wide: 1, back: both(limb('M14 28C9 26 6 22 5 18M12 34C7 34 3 32 1 30M12 40C7 41 4 43 2 46', '#ef6f97', 2.4)),
      body: BLOB + e(32, 50, 11, 4.6, '#ffe3ea') },
    octopus: { kind: 'animal', box: [4.5, 8.5, 59.5, 58.5], c: '#c9a5ec', p: '#c9a5ec', feet: 0, arm: 0, top: 12, eye: [9, 32], mouth: 38, back: '',
      body: o('M10 38C8 20 18 11 32 11S56 20 54 38L57 50A5.7 5.7 0 0 1 46 52A5.3 5.3 0 0 1 36.5 53A4.8 4.8 0 0 1 27.5 53A5.3 5.3 0 0 1 18 52A5.7 5.7 0 0 1 7 50Z') + e(20, 19, 3.4, 2.2, '#e6d3f8', ' transform="rotate(-35 20 19)"') + both(e(12.5, 49, 1.7, 1.7, '#a77bd3') + e(22.5, 50.5, 1.5, 1.5, '#a77bd3')) },
    bee: { kind: 'animal', box: [-5.5, 2.5, 69.5, 63], c: '#ffd257', p: '#5b4636', top: 16, eye: [9, 31], mouth: 36.5, back: both('<g transform="rotate(-32 9 25)">' + eo(8, 25, 9, 6, '#e3f4fc', 2.4) + '</g>'),
      body: both(st('M26 17C25 11 22 8 19 7.5', INK, 4.6) + st('M26 17C25 11 22 8 19 7.5', '#ffd257', 1.5) + eo(18.5, 7.5, 3, 3, '#ff9f5a', 2)) + BLOB + f('M11.5 43Q32 51 52.5 43L50.5 48.5Q32 56 13.5 48.5Z', '#5b4636') },
    dino: { kind: 'animal', box: [5.5, 1.5, 67.5, 63], c: '#8fd2a8', p: '#6cb98a', top: 15, eye: [11, 32], mouth: 40, wide: 1, back: limb('M50 50C58 52 62 47 62 42', '#8fd2a8', 4.4) + [[20, 14, -22], [32, 9, 0], [44, 14, 22]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">${o('M-6 9 0-5 6 9Z', '#ffb45e')}</g>`).join(''),
      body: BLOB + e(32, 49.5, 12, 5.2, '#e2f6dd') + both(e(29.5, 36.5, .9, 1.2, INK)) },
    unicorn: { kind: 'animal', box: [5.5, -6.5, 65.5, 63], c: '#fffaff', line: '#c9a5ec', p: '#e9d8fb', top: 17, eye: [9.5, 34], mouth: 40, back: `<g class="by-tail">${limb('M51 48C60 50 62 43 59 37', '#f7a8c9', 4)}</g>`,
      body: both(o('M14 24 12 11Q13 8.5 15.5 10L25 18Z')) + BLOB + o('M26.5 18 31-3.5Q32-6 33-3.5L37.5 18Q32 20 26.5 18Z', '#ffd569', 2) + st('M28.8 13.5 34.8 11M29.8 8 33.8 6.3', '#e39a2e', 1.7) + o('M36 17C42 14 50 18 52 26C53.5 32 51 34 49.5 31C49 26 43 25 39 24.5S33 19 36 17Z', '#f7a8c9', 2.2) + st('M41 19.5C46 21 48.5 24 49.5 28', '#b9a5f5', 2.6) },
    strawberry: { kind: 'food', box: [5.5, 6, 58.5, 63], c: '#f25d72', brow: 1.6, p: '#f9a5b0', top: 11, eye: [9, 34], mouth: 40, back: '',
      body: o('M32 57.5C20 57.5 8 42 8 30 8 20 17 17 32 17S56 20 56 30C56 42 44 57.5 32 57.5Z') + [[16, 30], [22, 25.5], [42, 25.5], [48, 30], [20, 45], [44, 45], [27, 51], [37, 51]].map(([x, y]) => e(x, y, 1.2, 1.8, '#ffe08a')).join('') + o('M32 20C27 26 18 25 14 18C20 18.5 23 15 28 15L32 8 36 15C41 15 44 18.5 50 18C46 25 37 26 32 20Z', '#7cc46b', 2.4) },
    avocado: { kind: 'food', box: [5.5, 5.5, 58.5, 63], c: '#7fb657', cheek: [11.5, 33], p: '#5f9440', top: 9, eye: [7, 27], mouth: 32, back: '',
      body: o('M32 8C23 8 21 17 17 26C12 34 9 38 9 44C9 53 20 57.5 32 57.5S55 53 55 44C55 38 52 34 47 26C43 17 41 8 32 8Z') + f('M32 13C26 13 25 20 21.5 28C17 36 14 39 14 44C14 50 22 53.5 32 53.5S50 50 50 44C50 39 47 36 42.5 28C39 20 38 13 32 13Z', '#f5f2b8') + eo(32, 45, 7, 7, '#b0733f', 2.2) + e(29.8, 42.6, 1.8, 1.4, '#e0ab7a') },
    toast: { kind: 'food', box: [5.5, 10.5, 58.5, 63], c: '#dd9f57', cheek: [14.5, 41], p: '#c4833f', top: 12, eye: [9, 35], mouth: 41, back: '',
      body: o('M12 53V32C5 29 6 13 20 13H44C58 13 59 29 52 32V53Q52 56.5 48.5 56.5H15.5Q12 56.5 12 53Z') + f('M16 51V29.5C10.5 27 11 17 20.5 17H43.5C53 17 53.5 27 48 29.5V51Q48 52.5 46.5 52.5H17.5Q16 52.5 16 51Z', '#fff0cf') + `<g transform="rotate(-9 32 23)">${o('M26 20H38V26.5H26Z', '#ffdf6b', 1.8)}</g>` },
    onigiri: { kind: 'food', box: [5.5, 7, 58.5, 63], c: '#fffdf8', line: '#7b9a86', p: '#fffdf8', top: 11, eye: [8, 33], mouth: 38.5, back: '',
      body: o('M32 9.5Q37 9.5 40 15L55.5 45Q59 56.5 48 56.5H16Q5 56.5 8.5 45L24 15Q27 9.5 32 9.5Z') + o('M22.5 56V45.5H41.5V56Z', '#46584f', 2.2) },
    boba: { kind: 'food', box: [5.5, -9, 58.5, 63], c: '#f1cfa8', cheek: [13, 37], p: '#d9a878', top: 13, eye: [8, 31], mouth: 36.5, back: limb('M38 14 42-4', '#f58fb0', 3.2),
      body: o('M13 20H51L46 53Q45.5 56.5 42 56.5H22Q18.5 56.5 18 53Z') + [[23, 52.4], [29, 53], [35, 53], [41, 52.4], [26, 47.8], [32, 48.2], [38, 47.8]].map(([x, y]) => e(x, y, 2.7, 2.7, '#5b3a2e') + e(x - .8, y - .9, .8, .8, '#b98a70')).join('') + o('M13.5 14H50.5Q53.5 14 53.5 17.5T50.5 21H13.5Q10.5 21 10.5 17.5T13.5 14Z', '#fffaf5', 2.4) },
    egg: { kind: 'food', box: [4, 10.5, 61, 63], c: '#fffdf6', brow: 1.4, cheek: [10.2, 39], line: '#ffc53d', p: '#ffd66b', top: 15, eye: [6, 33], mouth: 37.5, back: '',
      body: o('M8 41C3 31 11 27 14 21C19 11 29 16 37 13.5C48 10 53 20 55 28C62 36 58 45 52 50C44 58.5 36 54 28 56.5C16 60 10 51 8 41Z') + eo(32, 35, 14, 13.4, '#ffc53d', 2.2) + st('M22.5 31C23.5 27.5 26 25.5 29 25', '#ffe9a8', 2.4) },
    mushroom: { kind: 'food', box: [2.5, 5, 61.5, 63], c: '#fff3df', brow: 2.6, cheek: [12, 48], line: '#ee6a5f', p: '#e9cfae', top: 9, eye: [7, 43], mouth: 47.5, back: '',
      body: o('M17 35H47C47 44 50 48 49 52Q48 57 42 57H22Q16 57 15 52C14 48 17 44 17 35Z') + o('M5 31C5 16 17 7.5 32 7.5S59 16 59 31Q59 37 52 37H12Q5 37 5 31Z', '#ee6a5f') + e(20, 21, 5, 4, '#fff6ea') + e(38, 16, 5.4, 3.8, '#fff6ea') + e(47.5, 28, 4, 3.4, '#fff6ea') + e(31, 29.5, 3, 2.4, '#fff6ea') + e(12, 31, 2.4, 2, '#fff6ea') },
    pudding: { kind: 'food', box: [5.5, -1, 58.5, 63], c: '#ffdd86', brow: 1.6, p: '#f3bf55', top: 14, eye: [9, 36], mouth: 41.5, back: '',
      body: o('M17 20H47L54 52Q55 56.5 50 56.5H14Q9 56.5 10 52Z') + o('M18 14H46Q49 14 49.5 18L51 27C49 31 45.5 30 45 27C44 32 38 32 37 27.5C35 31 30 31 29 27.5C27 33 21 32 20.5 27C19 30 14.5 30 13.5 26.5L14.5 18Q15 14 18 14Z', '#a9643b', 2.4) + eo(32, 11, 4.2, 4.2, '#f25d72', 2.2) + st('M33 7.5C34 4 36 2.5 38 2', INK, 4.2) + st('M33 7.5C34 4 36 2.5 38 2', '#7cc46b', 1.5) },
    ghost: { kind: 'thing', box: [5.5, 8.5, 58.5, 59.5], c: '#f6f2ff', line: '#a596d8', p: '#f6f2ff', feet: 0, top: 13, eye: [8, 31], mouth: 37, float: 1, back: '',
      body: o('M12 34C12 19 20 11 32 11S52 19 52 34V54Q52 58.5 48.5 56L44 52.5 39 56.5Q37.5 57.8 36 56.5L32 52.5 28 56.5Q26.5 57.8 25 56.5L20 52.5 15.5 56Q12 58.5 12 54Z') },
    calendar: { kind: 'thing', box: [5.5, 4.5, 58.5, 63], c: '#fffaf5', line: 'var(--accent,#d96a5b)', p: 'var(--accent,#d96a5b)', top: 13, eye: [9, 35], mouth: 41, back: '',
      body: '<rect class="by-o" x="10" y="13" width="44" height="42" rx="9"/>' + f('M11.3 26V22Q11.3 14.3 19 14.3H45Q52.7 14.3 52.7 22V26Z', 'var(--accent,#d96a5b)') + st('M11 26.5H53', INK, 2.4) + both(st('M21 9V18', INK, 7) + st('M21 9.5V17.5', '#fffaf5', 2.2)) },
    heart: { kind: 'thing', box: [4.5, 8.5, 59.5, 63], c: '#f08fa8', p: '#fbd0da', top: 19, eye: [9, 31], mouth: 37, back: '',
      body: o('M32 57C22 51 7 42 7 27 7 17 14 11 21 11 26 11 30 13.5 32 17.5 34 13.5 38 11 43 11 50 11 57 17 57 27 57 42 42 51 32 57Z') + `<path d="M13.5 26C13.5 21 16 18 19.5 17" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" opacity=".75"/>` },
    star: { kind: 'sky', box: [5.5, 4, 58.5, 63], c: '#ffd569', cheek: [12, 38], p: '#ffe9ae', top: 9, eye: [7, 32], mouth: 38, back: '',
      body: o('M28.7 9.5Q32 3.5 35.3 9.5L40.3 19.7 51.8 21.5Q58.5 23 54 28L46 36.3 47.8 47.8Q48.5 55 42 52L32 47 22 52Q15.5 55 16.2 47.8L18 36.3 10 28Q5.5 23 12.2 21.5L23.7 19.7Z') },
    cloud: { kind: 'sky', box: [3.5, 11, 62, 58.5], c: '#eef6ff', line: '#8fbbe6', p: '#d3e6fa', feet: 0, float: 1, top: 13, eye: [9, 37], mouth: 42.5, back: '',
      body: puffs([[17, 42, 10], [25, 27, 11], [40, 26, 11.5], [48, 41, 10.5], [32, 44, 11], [32, 34, 14]], '#eef6ff') },
    moon: { kind: 'sky', box: [5.5, 8.5, 58.5, 63], c: '#ffe596', p: '#f5cf6b', top: 11, eye: [10, 33], mouth: 39.5, back: '',
      body: '<circle class="by-o" cx="32" cy="34" r="23"/>' + e(20, 20.5, 3.6, 2.8, '#f2cc66') + e(45, 23, 2.4, 2, '#f2cc66') + e(44, 48.5, 3.8, 2.6, '#f2cc66') + e(22, 50, 2, 1.6, '#f2cc66') },
    sun: { kind: 'sky', box: [-0.5, 2, 64.5, 66], c: '#ffc94d', p: '#f7a93b', top: 11, eye: [8.5, 33], mouth: 39, back: Array.from({ length: 10 }, (_, i) => `<g transform="translate(32 34) rotate(${i * 36})">${o('M-5.5-19 0-29.5 5.5-19Z', '#ff9f5a')}</g>`).join(''),
      body: '<circle class="by-o" cx="32" cy="34" r="20"/>' },
    cactus: { kind: 'plant', box: [5.5, 3, 58.5, 63], c: '#7fc78d', brow: 1, cheek: [10.5, 34], p: '#d97e52', arm: 0, top: 13, eye: [6.5, 28], mouth: 33.5, back: limb('M22 40H11.5V30', '#7fc78d', 5) + limb('M42 36H52.5V25', '#7fc78d', 5),
      body: o('M18 52V26C18 16 24 11 32 11S46 16 46 26V52Z') + st('M24 18.5v2M40 18.5v2M32 15.5v2M22.5 40v2M41.5 40v2', '#d9f2d3', 2) + o('M14 44H50L46.5 56Q46 57.5 44 57.5H20Q18 57.5 17.5 56Z', '#e8946a', 2.4) + [0, 72, 144, 216, 288].map(a => `<g transform="translate(40 11) rotate(${a})">${e(0, -3.4, 2.4, 3, '#f7a8c9', ` stroke="${INK}" stroke-width="1.2"`)}</g>`).join('') + e(40, 11, 2, 2, '#ffd569') },
    sprout: { kind: 'plant', box: [5.5, 0, 58.5, 63], c: '#e8946a', brow: 2.2, cheek: [14, 46.5], p: '#c9744b', top: 22, eye: [9, 41], mouth: 46.5, back: st('M32 26V14', INK, 6) + st('M32 26V14', '#7cc46b', 2.4) + o('M32 15C31 5 23 1 13 3C15 12 22 17 32 15Z', '#8fd46f') + o('M32 17C33 8 41 4 51 7C48 16 42 20 32 17Z', '#7cc46b'),
      body: o('M12 32H52L47.5 53Q46.8 56.5 43 56.5H21Q17.2 56.5 16.5 53Z') + o('M12 24.5H52Q55 24.5 55 28.5T52 33H12Q9 33 9 28.5T12 24.5Z', '#f3ab84') },
    mug: { kind: 'thing', box: [5.5, 2, 63.5, 63], c: '#93cadb', brow: 2, p: '#6aa9bd', top: 18, eye: [8.5, 36], mouth: 41.5, back: limb('M50 30C61 27 62 46 49 45', '#93cadb', 3.4),
      body: o('M12 22H52V44Q52 56.5 39.5 56.5H24.5Q12 56.5 12 44Z') + eo(32, 22, 20, 4.8, '#fffaf5', 2.4) + e(32, 22.6, 15.6, 2.9, '#a9704a') + st('M26 13C23.5 10 28.5 8 26 4M37 13C34.5 10 39.5 8 37 4', 'currentColor', 2.2).replace('/>', ' opacity=".45"/>') },
    letter: { kind: 'thing', box: [3.5, 15, 60.5, 63], c: '#fff3e0', brow: 1.6, cheek: [17.5, 47.5], line: '#ee7f8d', p: '#ee9aa5', top: 16, eye: [10, 42], mouth: 47, back: '',
      body: o('M11 17.5H53Q58 17.5 58 22V51Q58 55.5 53 55.5H11Q6 55.5 6 51V22Q6 17.5 11 17.5Z') + o('M7.5 19.5 28.5 34Q32 36.5 35.5 34L56.5 19.5Q55 17.5 53 17.5H11Q9 17.5 7.5 19.5Z', '#ffe3c2', 2.2) + `<path d="${HEART}" transform="translate(32 28.5) scale(1.15)" fill="#ee6c8a" stroke="${INK}" stroke-width="1.5"/>` },
    bulb: { kind: 'thing', box: [7.5, 4, 56.5, 63], c: '#ffe384', cheek: [14, 33.5], p: '#b4bac8', arm: 0, top: 8, eye: [8.5, 27], mouth: 33, back: '',
      body: o('M20.5 44H43.5V52Q43.5 57 38.5 57H25.5Q20.5 57 20.5 52Z', '#c3c9d6') + st('M22 49.5H42', INK, 1.8) + o('M32 6.5C18.5 6.5 10 16 10 27C10 36 16.5 39.5 19.5 46H44.5C47.5 39.5 54 36 54 27C54 16 45.5 6.5 32 6.5Z') + st('M16 25C16.5 19 20 15 25 13', '#fff', 3) },
    robot: { kind: 'thing', box: [2, 1, 62, 63], c: '#b5d6e8', cheek: [13.2, 40], p: '#7ea6bf', top: 17, eye: [8, 34], mouth: 39.5, back: limb('M32 18V9', '#7ea6bf', 1.6) + eo(32, 7, 4, 4, '#ff8f7a', 2.4) + both(o('M12 30H6Q4 30 4 33V38Q4 41 6 41H12Z', '#7ea6bf', 2.4)),
      body: o('M20 17H44Q54 17 54 27V45Q54 55.5 44 55.5H20Q10 55.5 10 45V27Q10 17 20 17Z') + o('M21 23.5H43Q49 23.5 49 29.5V40Q49 46 43 46H21Q15 46 15 40V29.5Q15 23.5 21 23.5Z', '#fffdf8', 2.2) + [26, 32, 38].map((x, i) => e(x, 51, 1.6, 1.6, ['#ff8f7a', '#ffd569', '#8fd46f'][i])).join('') }
  };
  // ---- things to wear and hold. at: 'head' sits on top, 'eyes' on the face, 'neck' under the mouth, 'side' beside one ear. 0,0 is where it touches.
  const w2 = (d, fill, w = 2.2) => o(d, fill, w);
  const WEAR = {
    bow: { at: 'side', d: w2('M0 0C-5-7-12-6-11 0S-5 7 0 0Z', '#ee6c8a') + w2('M0 0C5-7 12-6 11 0S5 7 0 0Z', '#ee6c8a') + eo(0, 0, 2.8, 3.2, '#f9a5b0', 2) },
    flower: { at: 'side', d: [0, 72, 144, 216, 288].map(a => `<g transform="rotate(${a})">${eo(0, -4.6, 3.3, 4, '#fffaf5', 1.8)}</g>`).join('') + eo(0, 0, 2.8, 2.8, '#ffd15c', 1.8) },
    crown: { at: 'head', d: w2('M-11 1-13-11-6-6 0-14 6-6 13-11 11 1Q0 4-11 1Z', '#ffd15c') + eo(0, -3.4, 1.8, 2.2, '#ee6c8a', 1.3) + e(-6.5, -2.6, 1.3, 1.3, '#7cc7e8') + e(6.5, -2.6, 1.3, 1.3, '#7cc7e8') },
    party: { at: 'head', d: w2('M-8 0 0-17 8 0Q0 3.5-8 0Z', '#b79af0') + st('M-5-6.5 3.5-9.5M-7-1.5 6.5-4.5', '#ffd15c', 2.2) + eo(0, -17.5, 3.2, 3.2, '#ffd15c', 1.8) },
    beanie: { at: 'head', d: eo(0, -14.5, 4, 4, '#fffaf5', 2) + w2('M-13 0C-13-10-7-13 0-13S13-10 13 0Z', '#7cb7d8') + w2('M-14-3.5Q0-6.5 14-3.5L14 1Q0-2-14 1Z', '#fffaf5') },
    beret: { at: 'head', d: st('M1-9 2-13', INK, 3.4) + w2('M-14-2C-17-9-6-12 2-11S17-5 12-1Q0 3-14-2Z', '#d9534f') },
    straw: { at: 'head', d: w2('M-20 1Q0-6 20 1Q0 7-20 1Z', '#f3d591') + w2('M-10-1C-10-10-6-12 0-12S10-10 10-1Q0 2-10-1Z', '#f3d591') + st('M-9.5-3Q0-.5 9.5-3', '#ee6c8a', 3) },
    chef: { at: 'head', d: w2('M-9-3C-17-5-14-15-7-13C-5-19 5-19 7-13C14-15 17-5 9-3Z', '#ffffff') + w2('M-9.5-5Q0-2.5 9.5-5V1Q0 3.5-9.5 1Z', '#ffffff') },
    grad: { at: 'head', d: w2('M-9-6V0Q0 4 9 0V-6Z', '#4a5677') + w2('M-17-7 0-13 17-7 0-1Z', '#5b6b94') + st('M0-7 12-4V2', '#ffd15c', 1.8) + eo(12, 3.5, 1.8, 2.4, '#ffd15c', 1.3) },
    wizard: { at: 'head', d: w2('M-10 0C-6-8-4-15 6-21C5-14 8-7 11 0Z', '#7a6bd6') + w2('M-17 1Q0-4 17 1Q0 7-17 1Z', '#7a6bd6') + `<path d="${SPARK}" transform="translate(1-8) scale(.75)" fill="#ffd15c"/>` },
    santa: { at: 'head', d: w2('M-12-1C-9-13 0-18 9-15C15-13 17-8 16-4C12-8 11-7 12-1Z', '#e4575f') + eo(16.5, -3, 3.4, 3.4, '#ffffff', 2) + w2('M-14-2.5Q0-6 14-2.5Q16 0 14 2Q0-1.5-14 2Q-16 0-14-2.5Z', '#ffffff') },
    antlers: { at: 'head', d: [-1, 1].map(s => `<g transform="scale(${s} 1)">${limb('M6 0C7-6 11-8 11-15M8.5-6.5 4-11M10.5-10 16-12', '#b0733f', 1.9)}</g>`).join('') },
    halo: { at: 'head', d: `<ellipse cx="0" cy="-10" rx="11" ry="3.6" fill="none" stroke="${INK}" stroke-width="5.4"/><ellipse cx="0" cy="-10" rx="11" ry="3.6" fill="none" stroke="#ffd15c" stroke-width="2.6"/>` },
    leaf: { at: 'head', d: w2('M0 0C-8-2-9-11-3-16C5-13 7-5 0 0Z', '#7cc46b') + st('M0 0-2-10', '#4f9b45', 1.6) },
    glasses: { at: 'eyes' }, shades: { at: 'eyes' }, hearts: { at: 'eyes' },
    scarf: { at: 'neck', d: w2('M8 1 15 13 8.5 15 3 3Z', '#e4575f') + w2('M-17-3Q0 4 17-3L18 2.5Q0 9.5-18 2.5Z', '#e4575f') + st('M-10 .5-11 5.5M0 2.5V7.5M10 .5 11 5.5', '#fff6ea', 2) },
    bowtie: { at: 'neck', d: w2('M0 2-9-3V7ZM0 2 9-3V7Z', '#5b6b94') + eo(0, 2, 2.4, 2.8, '#7cb7d8', 1.8) },
    bell: { at: 'neck', d: st('M-17-1Q0 6 17-1', INK, 5.4) + st('M-17-1Q0 6 17-1', '#ee6c8a', 2.6) + eo(0, 5, 3.8, 3.8, '#ffd15c', 2) + st('M-2 5.5H2', INK, 1.3) },
    headphones: { at: 'ears' }
  };
  // HOLD: 0,0 is the paw
  const HOLD = {
    balloon: st('M0 0C3-9-2-14 2-22', INK, 1.8) + w2('M3-22C-7-27-8-44 3-44S13-27 3-22Z', '#ee6c8a') + w2('M3-22 .5-19H5.5Z', '#ee6c8a', 1.8) + st('M-1-37C-.5-39 .5-40 2-40.5', '#fff', 2),
    flag: limb('M0 6V-24', '#d9a878', 1.8) + w2('M1-25C7-28 11-21 18-24V-12C11-9 7-16 1-13Z', '#ee6c8a'),
    coffee: st('M0-13C-2-16 2-17 0-20', 'currentColor', 1.8).replace('/>', ' opacity=".5"/>') + w2('M-5-9H7L5.5 5H-3.5Z', '#fffaf5') + f('M-4.3-4H6.3L5.8 1H-3.8Z', '#c98d5b') + w2('M-6-10H8V-7H-6Z', '#8b5a3c', 1.8),
    magnifier: limb('M-1 4 4-5', '#d9a878', 2.4) + `<circle cx="8" cy="-12" r="7.5" fill="#dff3fc" fill-opacity=".85" stroke="${INK}" stroke-width="2.8"/>` + st('M4.5-14C5.5-16 7-17 9-17', '#fff', 1.8),
    pencil: `<g transform="rotate(24)">${w2('M-3 6V-14H3V6Z', '#ffd15c')}${w2('M-3-14 0-21 3-14Z', '#fff1dc')}${f('M-1.2-18.2 0-21 1.2-18.2Z', INK)}${w2('M-3 6V10H3V6Z', '#f9a5b0')}</g>`,
    umbrella: limb('M0 6V-22', '#d9a878', 1.6) + w2('M-17-18C-15-33 15-33 17-18Q11.5-22 6-18Q0-22-6-18Q-11.5-22-17-18Z', '#7cb7d8') + st('M-6-18C-5-25-2-28 0-29C2-28 5-25 6-18', INK, 1.6),
    gift: w2('M-7-8H9V5H-7Z', '#b79af0') + f('M-1-7H3V4H-1Z', '#ffd15c') + w2('M-8.5-12H10.5V-7H-8.5Z', '#cbb5f7') + w2('M1-12C-5-19-9-13 1-12C11-13 7-19 1-12Z', '#ffd15c', 1.8),
    daisy: st('M0 5C1-3 1-8 0-13', INK, 4.6) + st('M0 5C1-3 1-8 0-13', '#7cc46b', 1.8) + `<g transform="translate(0-16)">${WEAR.flower.d.replaceAll('#fffaf5', '#f7a8c9')}</g>`,
    wand: limb('M-2 5 5-9', '#b79af0', 2) + `<g transform="translate(8-15) scale(.36) translate(-32-31)">${o('M28.7 9.5Q32 3.5 35.3 9.5L40.3 19.7 51.8 21.5Q58.5 23 54 28L46 36.3 47.8 47.8Q48.5 55 42 52L32 47 22 52Q15.5 55 16.2 47.8L18 36.3 10 28Q5.5 23 12.2 21.5L23.7 19.7Z', '#ffd15c', 6)}</g>`,
    mail: w2('M-7-9H11V4H-7Z', '#fffaf5') + st('M-6-8 2-2 10-8', INK, 1.8) + `<path d="${HEART}" transform="translate(2 -1) scale(.55)" fill="#ee6c8a"/>`,
    sign: limb('M0 5 11-8', '#d9a878', 2) + w2('M5.5-22H34.5Q36.5-22 36.5-20V-8Q36.5-6 34.5-6H5.5Q3.5-6 3.5-8V-20Q3.5-22 5.5-22Z', '#fffaf5')          // held out to the side, clear of the widest eyes even when the face turns that way
  };
  const words = says => { const t = String(says).slice(0, 6), wide = [...t].reduce((n, c) => n + (/[MWmw@%]|[^\x00-\u024f]/.test(c) ? 8.6 : /[A-Z\d&]/.test(c) ? 6.8 : /[iltfjrI1.,!':;| ]/.test(c) ? 3.4 : 5.6), 0);          // about how wide it comes out: long words are squeezed to stay on the board
    return `<text x="20" y="-10.8" text-anchor="middle" font-family="ui-rounded,Nunito,system-ui,sans-serif" font-weight="800" font-size="9"${wide > 29 ? ' textLength="28" lengthAdjust="spacingAndGlyphs"' : ''} fill="${INK}">${t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</text>`; };
  function wearing(L, list, says) {
    const [gap, y] = L.eye, put = (x, yy, d, c = '') => `<g transform="translate(${x} ${yy})"><g class="by-wear ${c}">${d}</g></g>`; let front = '', hold = '', back = '', low = 0, far = 74;
    for (const n of list) {
      if (Object.hasOwn(HOLD, n)) {
        if (n === 'sign') far = 92; hold += put(L.arm === 0 ? 50 : 54, 45, HOLD[n] + (n === 'sign' && says ? words(says) : ''), 'by-hold'); continue; }
      const W = Object.hasOwn(WEAR, n) && WEAR[n]; if (!W) continue;
      if (W.at === 'head') front += put(32, (L.hat || L.top) + 2, L.hatk ? `<g transform="scale(${L.hatk})">${W.d}</g>` : W.d, 'by-hat');
      if (W.at === 'side') front += put(32 + (L.side || 13), (L.hat || L.top) + 4, `<g transform="rotate(16)">${W.d}</g>`);
      if (n === 'scarf' || n === 'bell') low = Math.max(low, Math.min(50, L.mouth + 8.5) + (n === 'bell' ? 10.5 : 17));          // these hang below the feet
      if (W.at === 'neck') front += put(32, Math.min(50, L.mouth + 8.5), `<g transform="scale(${L.neck || 1} 1)">${W.d}</g>`);
      if (n === 'glasses') front += [-1, 1].map(s => `<circle cx="${32 + s * gap}" cy="${y}" r="${Math.min(7, gap - 1)}" fill="#fff" fill-opacity=".12" stroke="${INK}" stroke-width="2.2"/>`).join('') + st(`M${32 - Math.max(1, gap - 7)} ${y - 1}Q32 ${y - 3} ${32 + Math.max(1, gap - 7)} ${y - 1}`, INK, 2.2);
      if (n === 'shades') front += shades(L);
      if (n === 'hearts') front += [-1, 1].map(s => `<path d="${HEART}" transform="translate(${32 + s * gap} ${y}) scale(1.75)" fill="#ee6c8a" fill-opacity=".9" stroke="${INK}" stroke-width="1.2"/>`).join('') + st(`M${32 - gap + 7} ${y - 3}H${32 + gap - 7}`, INK, 2);
      if (W.at === 'ears') { const h = L.half || 22, t = L.hat || L.top; back += st(`M${32 - h} ${y}C${32 - h} ${t - 12} ${32 + h} ${t - 12} ${32 + h} ${y}`, INK, 6.4) + st(`M${32 - h} ${y}C${32 - h} ${t - 12} ${32 + h} ${t - 12} ${32 + h} ${y}`, '#ee6c8a', 2.8); front += [-1, 1].map(s => eo(32 + s * h, y, 4.6, 7.4, '#ee6c8a', 2.4)).join(''); }
    }
    return { front, hold, back, low, far };
  }
  const shades = L => { const [g, y] = L.eye, w = Math.min(7.5, g - .5); return [-1, 1].map(s => o(`M${32 + s * g - w} ${y - 4}H${32 + s * g + w}V${y}Q${32 + s * g + w} ${y + 5.5} ${32 + s * g} ${y + 5.5}T${32 + s * g - w} ${y}Z`, '#3a3040', 2)).join('') + st(`M${32 - g} ${y - 3.6}H${32 + g}`, INK, 2.4) + [-1, 1].map(s => st(`M${32 + s * g - 3} ${y - 1}l2.5-1.5`, '#fff', 1.6)).join(''); };
  const MOODS = ['sleepy', 'happy', 'focus', 'hmm', 'worried', 'sad', 'wow', 'love', 'party', 'whee', 'dizzy', 'wink', 'shy', 'grumpy', 'cool'];
  const line = (d, w = 2.6) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  function face(L, m) {          // eyes, brows, cheeks and mouth for one mood
    const [gap, y] = L.eye, l = 32 - gap, r = 32 + gap, my = L.mouth, at = f => f(l, -1) + f(r, 1), frog = L.wide, bw = L.brow || 0, ck = L.cheek || (frog ? [16, 34 + (y > 25 ? 6 : 0)] : [gap + 7, y + 6]);
    const dot = (dx = 0, dy = 0, k = 1) => at(x => `<ellipse cx="${x + dx}" cy="${y + dy}" rx="${3.1 * k}" ry="${3.9 * k}" fill="${INK}"/><circle cx="${x + dx + 1}" cy="${y + dy - 1.5}" r="${1.2 * k}" fill="#fff"/>`);
    const arc = up => at(x => line(up ? `M${x - 4} ${y + 1.5}Q${x} ${y - 4.5} ${x + 4} ${y + 1.5}` : `M${x - 4} ${y}Q${x} ${y + 4.5} ${x + 4} ${y}`));
    const brow = (inner, outer) => at((x, s) => line(`M${x - s * 4} ${y - 7 + bw + inner}L${x + s * 4} ${y - 7 + bw + outer}`, 2.3));
    const open = (w = 5, h = 7) => L.beak ? beak(1) : `<path d="M${32 - w} ${my}Q32 ${my - 1} ${32 + w} ${my}Q${32 + w - .5} ${my + h} 32 ${my + h}T${32 - w} ${my}Z" fill="#8d2f3c" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M${32 - w / 2} ${my + h - 1.7}Q32 ${my + h - 4} ${32 + w / 2} ${my + h - 1.7}Q32 ${my + h} ${32 - w / 2} ${my + h - 1.7}Z" fill="#f79a94"/>`;
    const beak = o => o ? `<path d="M26.5 ${my}Q32 ${my - 5} 37.5 ${my}L32 ${my + 2}Z" fill="#f29a3f" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M27.5 ${my + 2.5}L32 ${my + 3.5} 36.5 ${my + 2.5}Q32 ${my + 11} 27.5 ${my + 2.5}Z" fill="#d9772a" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`
      : `<path d="M26.5 ${my + 1}Q32 ${my - 4.5} 37.5 ${my + 1}Q32 ${my + 7} 26.5 ${my + 1}Z" fill="#f29a3f" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
    const mouth = d => L.beak ? beak(0) : line(d, 2.4), w = frog ? 9 : 4.5;
    const smile = mouth(`M${32 - w} ${my}Q32 ${my + (frog ? 8 : 5.5)} ${32 + w} ${my}`), wave = mouth(`M26 ${my + 2.5}Q28 ${my - .5} 30 ${my + 2}T34 ${my + 2}T38 ${my + 1.5}`), frown = mouth(`M27.5 ${my + 4}Q32 ${my - 1} 36.5 ${my + 4}`);
    const F = {
      sleepy: () => arc(0) + (L.beak ? beak(0) : `<ellipse cx="32" cy="${my + 2}" rx="2.3" ry="2" fill="${INK}"/>`),
      happy: () => dot() + smile,
      focus: () => dot() + brow(.6, -.2) + mouth(`M${32 - w + 1} ${my + 1.5}Q32 ${my + 4} ${32 + w - 1} ${my + .5}`),
      hmm: () => dot(1.2, -1) + line(`M${r - 4} ${y - 8.5 + bw}Q${r} ${y - 11 + bw} ${r + 4} ${y - 8 + bw}`, 2.3) + mouth(`M28.5 ${my + 2.5}L36 ${my + 1}`),
      worried: () => dot() + brow(-1.8, 1.4) + wave,
      sad: () => dot(0, .8) + brow(-2.2, 1.6) + frown,
      wow: () => at(x => `<circle cx="${x}" cy="${y}" r="5.2" fill="#fff" stroke="${INK}" stroke-width="2.2"/><circle cx="${x}" cy="${y}" r="2.3" fill="${INK}"/>`) + (L.beak ? beak(1) : `<ellipse cx="32" cy="${my + 4}" rx="2.9" ry="3.7" fill="#8d2f3c" stroke="${INK}" stroke-width="2"/>`),
      love: () => at(x => `<path d="${HEART}" transform="translate(${x} ${y}) scale(1.15)" fill="#e8476a" stroke="${INK}" stroke-width="1.3"/>`) + open(),
      party: () => arc(1) + open(5.5, 7.5),
      whee: () => at((x, s) => line(`M${x + s * 3.5} ${y - 3.5}L${x - s * 3} ${y}L${x + s * 3.5} ${y + 3.5}`)) + open(5.5, 6.5),
      dizzy: () => at(x => line(`M${x} ${y}q1.5-1.5 1.5 .5t-3 .8q-1.5-4 2-4.3 4.5 .5 3.5 4.5-2 4-6.5 2.5`, 1.7)) + wave,
      wink: () => `<ellipse cx="${l}" cy="${y}" rx="3.1" ry="3.9" fill="${INK}"/><circle cx="${l + 1}" cy="${y - 1.5}" r="1.2" fill="#fff"/>` + line(`M${r - 4} ${y + 1.5}Q${r} ${y - 4.5} ${r + 4} ${y + 1.5}`) + smile,
      shy: () => mouth(`M${32 - 3} ${my + 1}Q32 ${my + 4} ${32 + 3} ${my + 1}`) + at((x, s) => { const d = `M${x + s * 8} ${y + 14}Q${x + s * 7} ${y + 5} ${x + s * .5} ${y}`; return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="13.6" stroke-linecap="round"/><path d="${d}" fill="none" stroke="var(--bd-a)" stroke-width="8.8" stroke-linecap="round"/>` + line(`M${x - 1.8} ${y - 3.6}v2.2M${x + 1.8} ${y - 3.6}v2.2`, 1.5); }),
      grumpy: () => dot(0, .6) + brow(1.8, -1.6) + mouth(`M${32 - 4} ${my + 3.5}Q32 ${my - .5} ${32 + 4} ${my + 3.5}`),
      cool: () => shades(L) + mouth(`M${32 - 4} ${my + 1.5}Q32 ${my + 5} ${32 + 5} ${my}`)
    };
    const blush = m === 'worried' || m === 'dizzy' || m === 'wow' ? '' : at((x, s) => `<ellipse cx="${32 + s * ck[0]}" cy="${ck[1]}" rx="3.4" ry="2.1" fill="#f2797c" opacity=".55"/>`);
    return blush + `<g class="by-eyes">${F[m]()}</g>`;
  }
  function extras(L, m) {          // what floats around the head
    const t = L.top, pop = (x, y, c, s) => `<g transform="translate(${x} ${y})"><g class="${c}">${s}</g></g>`;
    const z = k => `<path d="M${-k} ${-k}H${k}L${-k} ${k}H${k}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    const drop = c => `<path d="M0-5Q4.5 1 3.2 3.2A3.7 3.7 0 0 1-3.2 3.2Q-4.5 1 0-5Z" fill="${c}" stroke="${INK}" stroke-width="1.5"/>`;
    const bits = [['#ee6c8a', -26, -20], ['#ffd15c', -14, -30], ['#7cc7e8', 4, -33], ['#93d46f', 18, -28], ['#b79af0', 29, -17], ['#ff9f5a', -33, -6], ['#ee6c8a', 34, -4]];
    return { sleepy: pop(54, 14, 'by-z by-z1', z(2.6)) + pop(61, 4, 'by-z by-z2', z(3.6)),
      hmm: pop(57, 8, 'by-pop', line('M-3.5-3.5C-3.5-8 4-8 4-3.5 4-.5 0-.5 0 3M0 7.5V7.6', 3.8).replace(INK, 'currentColor')),
      worried: pop(55, 20, 'by-pop', drop('#8fd3f2')), sad: pop(32 + L.eye[0] + 5, L.eye[1] + 8, 'by-pop', drop('#8fd3f2')),
      grumpy: pop(56, 12, 'by-pop', line('M-5-1.5Q-1.5-1.5-1.5-5M1.5-5Q1.5-1.5 5-1.5M5 1.5Q1.5 1.5 1.5 5M-1.5 5Q-1.5 1.5-5 1.5', 2.4).replace(INK, '#e4575f')),
      wow: pop(57, 6, 'by-pop', '<path d="M0-7V2M0 7.5V7.6" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>'),
      love: pop(57, 12, 'by-float by-f1', `<path d="${HEART}" fill="#e8476a"/>`) + pop(6, 8, 'by-float by-f2', `<path d="${HEART}" transform="scale(.8)" fill="#e8476a"/>`),
      party: `<g transform="translate(32 ${t + 2})"><g class="by-pop by-hat">${WEAR.party.d}</g></g>` +
        bits.map(([c, x, y], i) => `<g transform="translate(${32 + x} ${28 + y})"><rect class="by-bit" x="-2" y="-1.5" width="4.5" height="3" rx=".8" fill="${c}"/></g>`).join(''),
      dizzy: `<g transform="translate(32 ${t - 5})">${[0, 1, 2].map(i => `<g class="by-orbit by-o${i}"><path d="${SPARK}" fill="#ffd15c" stroke="${INK}" stroke-width="1.2"/></g>`).join('')}</g>` }[m] || '';
  }
  const CSS = `.buddy{position:absolute;display:block;width:64px;height:64px;pointer-events:none;color:inherit}
.buddy svg{display:block;width:100%;height:100%;overflow:visible}
.buddy .by-o{fill:var(--bd-c);stroke:${INK};stroke-width:2.6px;stroke-linejoin:round}
.buddy g{transform-box:view-box}
.buddy .by-lift{transition:transform .22s cubic-bezier(.23,1,.32,1)}.buddy.by-held .by-lift{transform:translateY(-14px)}
.buddy .by-look{transition:transform .25s cubic-bezier(.23,1,.32,1)}
.buddy .by-hop{transform-origin:32px 60px}
.buddy .by-leg,.buddy .by-arm{transition:transform .22s cubic-bezier(.23,1,.32,1)}
.buddy .by-leg ellipse,.buddy .by-arm ellipse{fill:var(--bd-p);stroke:${INK};stroke-width:2.4px}.buddy .by-arm ellipse{fill:var(--bd-a)}
.buddy .by-leg.by-l{transform-origin:24px 52px}.buddy .by-leg.by-r{transform-origin:40px 52px}.buddy .by-arm.by-l{transform-origin:13px 42px}.buddy .by-arm.by-r{transform-origin:51px 42px}
.buddy.by-hatted .by-fx .by-hat{display:none}.buddy[data-face=shy] .by-arm{visibility:hidden}
.buddy.by-held .by-leg{transform:translateY(5px)}
.buddy.by-held .by-arm.by-l,.buddy[data-face=party] .by-arm.by-l,.buddy[data-face=love] .by-arm.by-l{transform:rotate(125deg)}.buddy.by-held .by-arm.by-r,.buddy[data-face=party] .by-arm.by-r,.buddy[data-face=love] .by-arm.by-r{transform:rotate(-125deg)}
.buddy.by-blink .by-eyes{transform:scaleY(.12)}.buddy .by-eyes{transform-origin:32px var(--bd-ey)}
.buddy .by-ears{transform-origin:32px 20px;transition:transform .3s cubic-bezier(.23,1,.32,1)}.buddy[data-face=sad] .by-ears,.buddy[data-face=worried] .by-ears,.buddy[data-face=sleepy] .by-ears{transform:scaleY(.72)}
@media (prefers-reduced-motion:no-preference){
.buddy.by-walk .by-leg.by-l{animation:bd-step .3s linear infinite}.buddy.by-walk .by-leg.by-r{animation:bd-step .3s linear -.15s infinite}
.buddy.by-walk .by-bob{animation:bd-bob .15s ease-in-out infinite alternate}.buddy.by-walk .by-arm.by-l{animation:bd-arm .3s ease-in-out infinite alternate}.buddy.by-walk .by-arm.by-r{animation:bd-arm .3s ease-in-out -.3s infinite alternate}
.buddy.by-held .by-leg.by-l{animation:bd-kick .42s ease-in-out infinite alternate}.buddy.by-held .by-leg.by-r{animation:bd-kick .42s ease-in-out -.42s infinite alternate}
.buddy .by-pop{animation:bd-pop .32s cubic-bezier(.34,1.56,.64,1) both}
.buddy .by-z{animation:bd-z 3.2s ease-out infinite both}.buddy .by-z2{animation-delay:.9s}
.buddy .by-float{animation:bd-float 1.5s ease-out both}.buddy .by-f2{animation-delay:.3s}
.buddy .by-bit{animation:bd-bit 1.3s cubic-bezier(.23,1,.32,1) both}
.buddy .by-orbit{animation:bd-orbit 1.2s linear infinite}.buddy .by-o1{animation-delay:-.4s}.buddy .by-o2{animation-delay:-.8s}}
@media (prefers-reduced-motion:reduce){.buddy.by-held .by-lift,.buddy.by-held .by-leg,.buddy.by-held .by-arm{transform:none}.buddy .by-orbit{transform:translate(-17px,0)}.buddy .by-o1{transform:translate(0,-5px)}.buddy .by-o2{transform:translate(17px,0)}.buddy .by-bit{opacity:1}.buddy .by-lift,.buddy .by-leg,.buddy .by-arm,.buddy .by-look,.buddy .by-ears{transition:none!important}}
@keyframes bd-step{0%{transform:translate(4px,0)}50%{transform:translate(-4px,0)}75%{transform:translate(0,-5px)}100%{transform:translate(4px,0)}}
@keyframes bd-bob{from{transform:translateY(0)}to{transform:translateY(-2.5px)}}
@keyframes bd-arm{from{transform:rotate(-14deg)}to{transform:rotate(22deg)}}
@keyframes bd-kick{from{transform:translate(-1px,6px) rotate(16deg)}to{transform:translate(1px,4px) rotate(-16deg)}}
@keyframes bd-pop{from{opacity:0;transform:scale(.4)}}
@keyframes bd-z{0%{opacity:0;transform:translate(-5px,7px) scale(.6)}30%,60%{opacity:1}100%{opacity:0;transform:translate(4px,-9px)}}
@keyframes bd-float{0%{opacity:0;transform:translateY(8px) scale(.5)}35%{opacity:1}100%{transform:none}}
@keyframes bd-bit{0%{opacity:0;transform:translateY(24px) scale(.5)}25%{opacity:1}70%{opacity:1}100%{opacity:0;transform:translateY(16px) rotate(200deg)}}
@keyframes bd-orbit{0%,100%{transform:translate(19px,0)}12.5%{transform:translate(13.4px,4.6px)}25%{transform:translate(0,6.5px)}37.5%{transform:translate(-13.4px,4.6px)}50%{transform:translate(-19px,0)}62.5%{transform:translate(-13.4px,-4.6px)}75%{transform:translate(0,-6.5px)}87.5%{transform:translate(13.4px,-4.6px)}}`;
  function addCSS(css) {          // a constructed sheet, so a strict style-src allows it; a <style> where that is missing
    try { const s = new CSSStyleSheet(); s.replaceSync(css); document.adoptedStyleSheets = [...document.adoptedStyleSheets, s]; }
    catch { const s = document.createElement('style'); s.textContent = css; document.head.append(s); } }
  const TPL = L => { const leg = c => L.feet === 0 ? '' : `<g class="by-leg by-${c}"><ellipse cx="${c === 'l' ? 24 : 40}" cy="57" rx="5.6" ry="4"/></g>`, arm = c => L.arm === 0 ? '' : `<g class="by-arm by-${c}"><ellipse cx="${c === 'l' ? 11.5 : 52.5}" cy="46" rx="3.7" ry="5.5"/></g>`;
    return `<svg viewBox="0 0 64 64" xmlns="${NS}" aria-hidden="true"><g class="by-lift"><g class="by-lean"><g class="by-hop">${leg('l')}${leg('r')}<g class="by-bob"><g class="by-behind"></g>${L.back}${arm('l')}${arm('r')}${L.body}<g class="by-look"><g class="by-face"></g></g><g class="by-front"></g><g class="by-fx"></g></g></g></g></g></svg>`; };

  /* one buddy. mood(name): its face when nobody touches it. walk(dir) / stand(), look(x, y) from -1 to 1, grab() / drag(px) / drop(), hop(), poke() */
  function buddy(name) {
    const id = Object.hasOwn(LOOKS, name) ? name : 'cat', L = LOOKS[id], el = document.createElement('span'), $ = q => el.querySelector(q); let mood = 'happy', over = null, shown = '', timer = 0, blinkT = 0;
    el.className = 'buddy'; el.dataset.char = id; el.innerHTML = TPL(L); el.setAttribute('aria-hidden', 'true');
    for (const [k, v] of [['--bd-c', L.c], ['--bd-p', L.p], ['--bd-a', L.a || L.p], ['--bd-ey', L.eye[1] + 'px']]) el.style.setProperty(k, v);
    const F = $('.by-face'), X = $('.by-fx'), lean = $('.by-lean'), hopper = $('.by-hop'), look = $('.by-look');
    const paint = () => { const m = over || mood; if (m === shown) return; shown = el.dataset.face = m; F.innerHTML = face(L, m); X.innerHTML = extras(L, m); };
    const say = (m, ms) => { clearTimeout(timer); over = m; paint(); if (ms) timer = setTimeout(() => { over = null; paint(); }, ms); };
    const jump = frames => { if (!calm()) hopper.animate(frames, { duration: 460, easing: 'cubic-bezier(.23,1,.32,1)' }); };
    const blink = () => { blinkT = setTimeout(() => { if (!calm() && !el.classList.contains('by-held') && !document.hidden) { el.classList.add('by-blink'); setTimeout(() => el.classList.remove('by-blink'), 120); } blink(); }, 3500 + Math.random() * 4000); };
    // held: it hangs from the pointer and swings on a spring, so it trails behind a fast hand
    let held = false, x = 0, px = 0, pt = 0, v = 0, a = 0, w = 0, raf = 0, dir = 0, far = 0, turns = [], fast = 0;
    const swing = t => { const dt = Math.max(.008, Math.min(.032, (t - pt) / 1000)), nv = (x - px) / (dt * 1000); pt = t; px = x; v += (nv - v) * .3;
      if (held) {
        if (Math.abs(v) > 1.5) fast = t; const m = over === 'dizzy' ? 'dizzy' : t - fast < 380 && fast ? 'whee' : null;
        if (m !== 'dizzy' && (m === 'whee' || over === 'whee')) { over = m; clearTimeout(timer); paint(); }
        if (Math.abs(v) > .08) look.style.transform = `translateX(${v > 0 ? 3.5 : -3.5}px)`;
      }
      const to = held ? Math.max(-42, Math.min(42, v * 26)) : 0; w += ((to - a) * 190 - w * 13) * dt; a += w * dt;
      lean.style.transform = `rotate(${a.toFixed(2)}deg)`;
      if (held || Math.abs(a) > .2 || Math.abs(w) > 2) raf = requestAnimationFrame(swing); else { raf = 0; lean.style.transform = ''; } };
    const api = { el, name: el.dataset.char,
      mood(m) { mood = MOODS.includes(m) ? m : 'happy'; paint(); return api; }, get face() { return shown; },
      wear(list, says) { const W = wearing(L, String(list || '').split(/[\s,]+/).filter(Boolean), says); $('.by-front').innerHTML = W.front + W.hold; $('.by-behind').innerHTML = W.back; el.classList.toggle('by-hatted', /by-hat/.test(W.front)); return api; },
      walk(d) { look.style.transform = `translateX(${d < 0 ? -4 : 4}px)`; el.classList.add('by-walk'); return api; },
      stand() { el.classList.remove('by-walk'); look.style.transform = ''; return api; },
      look(lx, ly = 0) { if (!held && !el.classList.contains('by-walk')) look.style.transform = `translate(${lx * 3.5}px,${ly * 2.5}px)`; },
      grab(at) { held = true; x = px = at; v = 0; dir = 0; turns = []; fast = 0; el.classList.remove('by-walk'); el.classList.add('by-held'); say('wow', 420); lean.style.transformOrigin = '32px 6px'; if (!raf && !calm()) { pt = performance.now(); raf = requestAnimationFrame(swing); } },
      drag(at) { const d = Math.sign(at - x); if (d && d !== dir) { if (Math.abs(x - far) > 24) { const t = performance.now(); turns = turns.filter(o => t - o < 1300); turns.push(t); if (turns.length > 4) say('dizzy'); } dir = d; far = x; } x = at; },
      drop() { if (!held) return; held = false; el.classList.remove('by-held'); look.style.transform = ''; const was = over; over = null; if (was === 'dizzy') say('dizzy', 1500); else paint();
        jump([{ transform: 'translateY(-6px) scale(.94,1.06)' }, { transform: 'scale(1.16,.82)', offset: .35 }, { transform: 'scale(.96,1.05)', offset: .7 }, { transform: 'none' }]); },
      hop() { jump([{ transform: 'none' }, { transform: 'scale(1.1,.88)', offset: .2 }, { transform: 'translateY(-13px) scale(.95,1.06)', offset: .5 }, { transform: 'scale(1.08,.92)', offset: .82 }, { transform: 'none' }]); },
      poke() { say('love', 1300); api.hop(); },
      destroy() { clearTimeout(timer); clearTimeout(blinkT); cancelAnimationFrame(raf); el.remove(); } };
    paint(); blink(); return api;
  }
  /* one still picture as an SVG string, for tab icons, decks, READMEs and pages without JavaScript.
     still('cat', { mood, wear: 'crown gift', says, edge: '#fff' (a sticker edge), fx: false (no Zs, hearts or hat from the mood), feet: false, size }) */
  function still(name, { mood = 'happy', wear = '', says = '', edge = '', fx = true, feet = true, size = 128, title = '' } = {}) {
    edge = String(edge).replace(/[^\w#(),.% -]/g, ''); title = String(title).replace(/[<>&"]/g, c => `&#${c.charCodeAt()};`);
    const id = Object.hasOwn(LOOKS, name) ? name : 'cat', L = LOOKS[id], m = MOODS.includes(mood) ? mood : 'happy', W = wearing(L, String(wear).split(/[\s,]+/).filter(Boolean), says);
    const up = m === 'party' || m === 'love', paw = (x, y, rx, ry, c, t = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${INK}" stroke-width="2.4"${t}/>`;
    const legs = L.feet === 0 || !feet ? '' : paw(24, 57, 5.6, 4, L.p) + paw(40, 57, 5.6, 4, L.p);
    const arms = L.arm === 0 || !feet || m === 'shy' ? '' : paw(11.5, 46, 3.7, 5.5, L.a || L.p, up ? ' transform="rotate(125 13 42)"' : '') + paw(52.5, 46, 3.7, 5.5, L.a || L.p, up ? ' transform="rotate(-125 51 42)"' : '');
    let bits = fx ? extras(L, m) : ''; if (/by-hat/.test(W.front)) bits = bits.replace(/<g class="by-pop by-hat">.*?<\/g>/, '');
    const stars = [[-17, 0], [0, -5], [17, 0]]; bits = bits.replace(/<g class="by-orbit by-o(\d)">/g, (_, i) => `<g transform="translate(${stars[i]})">`);
    const clean = s => s.replace(/class="by-o"/g, `fill="${L.c}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"`).replace(/ class="[^"]*"/g, '').replaceAll('var(--bd-a)', L.a || L.p).replace(/var\(--accent,(#\w+)\)/g, '$1').replaceAll('currentColor', INK);
    const main = clean(legs + W.back + L.back + arms + L.body + face(L, m) + W.front + W.hold), all = main + clean(bits);
    const rim = edge ? `<g stroke-linejoin="round" stroke-linecap="round">${main.replace(/ (?:fill-)?opacity="[^"]*"/g, '').replace(/ stroke(?:-width)?="[^"]*"/g, '').replace(/fill="none"/g, `fill="none" stroke="${edge}" stroke-width="13"`).replace(/fill="(?!none)[^"]*"/g, `fill="${edge}" stroke="${edge}" stroke-width="8"`)}</g>` : '';
    const box = still.box(L, m, W, fx, !!edge, feet);
    return `<svg xmlns="${NS}" viewBox="${box.join(' ')}" width="${size}" height="${size}"${title ? ` role="img" aria-label="${title}"` : ''}>${rim}${all}</svg>`;
  }
  // a square that holds the whole drawing: tall ears, hats, props and what floats around the head
  still.box = (L, m, W, fx, edge, feet) => { let [l, t, r, b] = L.box; if (!feet && b <= 63 && m !== 'shy') b = Math.min(b, 60.5); b = Math.max(b, W.low);
    if (/by-hat/.test(W.front) || (fx && m === 'party')) t = Math.min(t, (L.hat || L.top) - 22); if (/<g/.test(W.front)) t = Math.min(t, L.top - 9); if (W.hold) { r = Math.max(r, W.far); t = Math.min(t, -1); } if (W.back) { t = Math.min(t, L.top - 11); l -= 1; r += 1; }
    if (fx && !['happy', 'focus', 'whee', 'wink', 'shy', 'cool'].includes(m)) { r = Math.max(r, 67); l = Math.min(l, 0); t = Math.min(t, m === 'dizzy' ? L.top - 17 : -3); } if (fx && m === 'party') { l = Math.min(l, -4); r = Math.max(r, 69); t = Math.min(t, -8); }
    if (edge) { t -= 4; l -= 4; r += 4; b += 4; } const s = Math.max(r - l, b - t); return [(l + r - s) / 2, b - s, s, s].map(n => +n.toFixed(1)); };
  /* ---- end of buddy core ---- */

  // a mood and a prop for the moments every app has. [mood, wear, walk]
  const SPOTS = { empty: ['hmm', 'magnifier'], loading: ['focus', '', 1], error: ['worried', 'umbrella'], offline: ['sleepy', ''], done: ['party', 'flag'], saved: ['happy', 'mail'], welcome: ['happy', 'sign'], locked: ['shy', ''],
    denied: ['grumpy', ''], thanks: ['love', 'gift'], upgrade: ['wow', 'crown'], learn: ['focus', 'grad pencil'], music: ['party', 'headphones'], coffee: ['sleepy', 'coffee'], magic: ['wink', 'wizard wand'], birthday: ['party', 'balloon'], winter: ['happy', 'santa scarf'] };
  const SHEET = CSS + `
[data-buddy-live]{display:inline-flex;align-items:flex-end;gap:18px;vertical-align:bottom}[data-buddy-live][hidden]{display:none}
[data-buddy-live]>.buddy,.atb-face>.buddy{position:relative;flex:none}[data-buddy-live]>.buddy{pointer-events:auto}
.atb-say{position:relative;max-width:26ch;margin-bottom:calc(var(--atb-size,96px)*.42);padding:9px 14px;border:2.5px solid ${INK};border-radius:16px 16px 16px 4px;background:#fffdf8;color:${INK};font:600 15px/1.35 ui-rounded,"Nunito",system-ui,sans-serif}
.atb-peek{position:absolute;z-index:-1;overflow:hidden;pointer-events:none}.atb-peek>.buddy{left:0;top:0;transform:translateY(102%);transition:transform .26s cubic-bezier(.23,1,.32,1)}
.atb-peek.up>.buddy{transform:none}
.atb-guard{position:absolute;pointer-events:none}.atb-guard>.buddy{left:0;top:0}
.atb-toasts{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:2147483000;display:grid;gap:10px;justify-items:end;pointer-events:none}
.atb-toast{display:flex;align-items:center;gap:12px;max-width:min(360px,calc(100vw - 32px));padding:10px 18px 10px 12px;border:2.5px solid ${INK};border-radius:20px;background:#fffdf8;color:${INK};font:600 15px/1.35 ui-rounded,"Nunito",system-ui,sans-serif;transition:transform .22s cubic-bezier(.23,1,.32,1),opacity .22s cubic-bezier(.23,1,.32,1)}
.atb-toast.off{opacity:0;transform:translateY(12px)}
.atb-pick{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;border:0}.atb-pick label{position:relative;display:grid;place-items:center;width:72px;height:72px;border-radius:18px;cursor:pointer}
.atb-pick input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}.atb-pick svg{width:56px;height:56px;pointer-events:none}
.atb-pick label:has(:checked){background:color-mix(in srgb,currentColor 12%,transparent);box-shadow:inset 0 0 0 2.5px currentColor}.atb-pick label:has(:focus-visible){outline:3px solid currentColor;outline-offset:2px}
@media (prefers-reduced-motion:reduce){.atb-peek>.buddy,.atb-toast{transition:none}}`;
  let styled = false, watch = null, toasts = null, ac = null, due = 0, picks = 0; const live = new Map(), peeks = new Map(), guards = new Map(), bread = new Set();          // one element can have a buddy, a peek and a guard
  const style = () => { if (!styled) { styled = true; addCSS(SHEET); } }, own = (o, k) => Object.hasOwn(o, k) ? o[k] : null;
  const room = (b, z) => { b.el.style.marginRight = b.el.querySelector('.by-hold text') ? z * .43 + 'px' : ''; };          // a sign reaches past the buddy: keep the words next to it clear
  function dress(el, o) {          // read the attributes, every time one changes
    const d = el.dataset, s = own(SPOTS, d.spot) || ['happy', ''], size = +d.size || 96;
    if (o.name !== d.buddy) { const old = o.b; o.name = d.buddy; o.b = buddy(d.buddy); old ? (old.el.replaceWith(o.b.el), old.destroy()) : el.prepend(o.b.el); }
    o.b.mood(d.mood || s[0]).wear(d.wear ?? s[1], d.sign || 'Hi'); o.b.el.style.width = o.b.el.style.height = size + 'px'; el.style.setProperty('--atb-size', size + 'px'); room(o.b, size);
    if ('walk' in d || (s[2] && d.walk !== 'off')) o.b.walk(1); else o.b.stand();
    if (d.say) { if (!o.say) { o.say = document.createElement('span'); o.say.className = 'atb-say'; el.append(o.say); } if (o.say.textContent !== d.say) o.say.textContent = d.say; } else { o.say?.remove(); o.say = null; }
  }
  function place(el) {
    const o = { b: null, name: null, say: null, look: 1 }; el.dataset.buddyLive = ''; live.set(el, o); dress(el, o);
    const pat = e => { if (o.b.el.contains(e.target)) o.b.poke(); }; el.addEventListener('click', pat);
    o.off = () => { el.removeEventListener('click', pat); o.b.destroy(); o.say?.remove(); delete el.dataset.buddyLive; el.style.removeProperty('--atb-size'); };
  }
  const hosts = new Map();          // a peek and a guard on one element share its inline style: the last one to go gives it back
  const hold = (el, cls) => { const box = document.createElement('span'); box.className = cls; box.setAttribute('aria-hidden', 'true'); const h = hosts.get(el) || { n: 0, was: el.style.position }; if (!h.n++) hosts.set(el, h); if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; return { box, back: () => { if (!--h.n) { el.style.position = h.was; hosts.delete(el); } } }; };
  function peek(el) {
    const b = buddy(el.dataset.buddyPeek), z = +el.dataset.size || 72, { box, back } = hold(el, 'atb-peek'), on = new AbortController(), up = v => () => { box.classList.toggle('up', v); b.mood(v ? 'happy' : 'sleepy'); };
    box.append(b.el); b.el.style.width = b.el.style.height = z + 'px'; b.wear(el.dataset.wear || '', el.dataset.sign || 'Hi'); el.prepend(box);
    // it stands behind the top edge, so only the part above the card shows: the box ends exactly at the edge
    const edge = parseFloat(getComputedStyle(el).borderTopWidth) || 0; b.el.style.top = z * .3 + 'px'; Object.assign(box.style, { width: z * (b.el.querySelector('.by-hold text') ? 1.6 : 1.3) + 'px', height: z * .92 + 'px', right: '14px', top: -z * .92 - edge + 'px', zIndex: 0 }); b.el.style.left = z * .15 + 'px';          // headroom for ears and hats, and room beside it for a sign
    for (const [t, v] of [['pointerenter', 1], ['focusin', 1], ['pointerleave', 0], ['focusout', 0]]) el.addEventListener(t, up(!!v), { signal: on.signal });
    peeks.set(el, { b, off() { on.abort(); b.destroy(); box.remove(); back(); } });
  }
  function guard(el) {
    const b = buddy(el.dataset.buddyGuard), z = +el.dataset.size || 84, { box, back } = hold(el, 'atb-guard'), on = new AbortController(), ear = (t, f) => el.addEventListener(t, f, { signal: on.signal, capture: true });
    box.append(b.el); b.el.style.width = b.el.style.height = box.style.width = box.style.height = z + 'px'; b.wear(el.dataset.wear || '', el.dataset.sign || 'Hi'); el.prepend(box);
    Object.assign(box.style, { left: `calc(50% - ${z / 2}px)`, top: -z * .955 + 'px' });
    const text = t => t.matches?.('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=submit]):not([type=button]),textarea'), secret = t => t.matches?.('input[type=password]');
    const see = t => { if (!text(t)) return; if (secret(t)) return b.mood('shy'); b.mood('focus'); const f = Math.min(1, (t.selectionStart ?? t.value.length) / Math.max(12, t.size || 20)); b.look(f * 2 - 1, .8); };
    ear('focusin', e => see(e.target)); ear('input', e => see(e.target)); ear('focusout', e => { b.look(0); b.mood(e.target.value && e.target.matches?.(':user-invalid') ? 'worried' : 'happy'); });
    ear('invalid', () => b.mood('worried')); ear('submit', () => { b.mood('happy'); b.hop(); });
    const mo = new MutationObserver(() => { const a = document.activeElement; if (el.contains(a)) see(a); }); mo.observe(el, { subtree: true, attributes: true, attributeFilter: ['type'] });          // "show password" turns the field into text: it looks again
    guards.set(el, { b, off() { on.abort(); mo.disconnect(); b.destroy(); box.remove(); back(); } });
  }
  const kinds = [['[data-buddy]:not(input,progress)', place, live], ['[data-buddy-peek]', peek, peeks], ['[data-buddy-guard]', guard, guards]];
  const scan = () => { for (const [q, , m] of kinds) for (const [el, o] of m) if (!el.isConnected || !el.matches(q)) { o.off(); m.delete(el); } for (const [q, f, m] of kinds) document.querySelectorAll(q).forEach(el => m.has(el) || f(el)); };
  const api = {
    start() { if (ac) return; style(); ac = new AbortController(); scan();
      watch = new MutationObserver(list => { for (const m of list) if (m.type === 'attributes' && 'buddy' in m.target.dataset && live.has(m.target)) dress(m.target, live.get(m.target)); if (list.some(m => m.type === 'childList' || /^data-buddy/.test(m.attributeName)) && !due) due = requestAnimationFrame(() => { due = 0; scan(); }); });
      watch.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-buddy', 'data-buddy-peek', 'data-buddy-guard', 'data-mood', 'data-wear', 'data-sign', 'data-say', 'data-size', 'data-walk', 'data-spot'] });
      let q = 0, ev = null; addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || calm()) return; ev = e; q ||= requestAnimationFrame(() => { q = 0; for (const o of live.values()) if (o.look) { const r = o.b.el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue; const c = v => Math.max(-1, Math.min(1, v / 220)); o.b.look(c(ev.clientX - r.left - r.width / 2), c(ev.clientY - r.top - r.height / 2)); } }); }, { signal: ac.signal, passive: true }); },
    destroy() { document.removeEventListener('DOMContentLoaded', api.start); cancelAnimationFrame(due); due = 0; ac?.abort(); ac = null; watch?.disconnect(); for (const [, , m] of kinds) { for (const o of m.values()) o.off(); m.clear(); } for (const eat of bread) eat(); toasts?.remove(); toasts = null; },
    toast(text, { buddy: n = 'star', mood = 'happy', wear = '', sign = 'Hi', ms = 3200 } = {}) { style(); if (!toasts?.isConnected) { toasts = document.createElement('div'); toasts.className = 'atb-toasts'; toasts.setAttribute('role', 'status'); document.body.append(toasts); }
      const t = document.createElement('div'), f = document.createElement('span'), w = document.createElement('span'), b = buddy(n); f.className = 'atb-face'; b.mood(mood).wear(wear, sign); b.el.style.width = b.el.style.height = '52px'; room(b, 52); f.append(b.el); w.textContent = text; t.className = 'atb-toast off'; t.append(f, w); toasts.append(t);
      t.offsetWidth; t.classList.remove('off'); const wait = [setTimeout(() => b.hop(), 160)], eat = () => { wait.forEach(clearTimeout); b.destroy(); t.remove(); bread.delete(eat); }, end = () => { t.classList.add('off'); wait.push(setTimeout(eat, 240)); }; bread.add(eat); if (ms) wait.push(setTimeout(end, ms)); return end; },
    picker(el, { name = '', value = '', only = '', key = '' } = {}) { style(); let was = value; try { was = (key && localStorage.getItem(key)) || value; } catch { /* storage is off */ }
      const set = document.createElement('fieldset'), want = only.split(/[\s,]+/).filter(Boolean); set.className = 'atb-pick'; set.innerHTML = Object.keys(LOOKS).filter(n => !want.length || want.includes(LOOKS[n].kind) || want.includes(n)).map(n => `<label title="${n}"><input type="radio" value="${n}" aria-label="${n}"${n === was ? ' checked' : ''}>${still(n, { size: 56 })}</label>`).join('');
      picks++; for (const i of set.querySelectorAll('input')) i.name = name || (picks > 1 ? 'buddy-' + picks : 'buddy');          // two pickers on a page must not share a name
      set.addEventListener('change', e => { try { key && localStorage.setItem(key, e.target.value); } catch { /* storage is off */ } }); el.append(set); return set; },
    make(name) { style(); return buddy(name); }, still, spots: Object.keys(SPOTS), buddies: Object.keys(LOOKS), kinds: Object.fromEntries(Object.entries(LOOKS).map(([k, v]) => [k, v.kind])), moods: MOODS, wear: Object.keys(WEAR), hold: Object.keys(HOLD)
  };
  if (typeof window === 'undefined') { globalThis.AdoptThatBuddy = api; return; }          // node: only still() and the name lists
  window.AdoptThatBuddy?.destroy();          // loaded twice: stop the first copy
  window.AdoptThatBuddy = api;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', api.start, { once: true }); else api.start();
})();
