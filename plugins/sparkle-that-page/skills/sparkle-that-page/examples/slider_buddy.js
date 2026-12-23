/* slider_buddy.js - sparkle-that-page: a little character instead of the thumb of a slider, or walking along a progress bar.
 *   <input type="range" data-buddy="cat">      cat (default) | bunny | chick | frog | ghost | calendar | heart | star
 *   <progress data-buddy="chick" max="100">    set .value as usual; it walks there, and parties at 100%
 *   data-buddy-moods="sad,hmm,happy,party"     its faces from the low end to the high end (default: sleepy,happy,focus,love,party):
 *                                              the first only at the very start, the last only at the very end, the others share the middle.
 *                                              sleepy | happy | focus | hmm | worried | sad | wow | love | party | whee | dizzy
 * Pick it up and it dangles and swings behind your hand; pull fast and it whees, shake it and it gets dizzy, let go and it lands. A click on
 * it is a pat; the arrow keys make it walk. The input stays the real one: keyboard, screen readers, forms and your own listeners are untouched.
 * Style with CSS on the element: --buddy-size (64px), --buddy-line (the empty track), --buddy-fill (the filled part).
 * API: SparkleThatPage.sliderBuddy.start() (attaches to new elements too) / .destroy() / .refresh(input) after you set input.value in code
 * (that fires no event) / .buddies, .moods / .make(name): a loose one, { el, mood(), walk(), stand(), hop(), poke(), destroy() }.
 * Reduced motion: the faces change, nothing moves. Horizontal only; right-to-left pages are mirrored. Strict CSP (style-src 'self') is fine. */
(() => {
  'use strict';
  /* ---- buddy core: the drawings, the moods and the way they move. The same block is in swoosh-that-deck (kit/buddy.js)
     and sparkle-that-page (examples/slider_buddy.js): change one, copy it to the other. ---- */
  const NS = 'http://www.w3.org/2000/svg', INK = '#2b201b', calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HEART = 'M0 4.6C-5.6 1-5-4.4-2-4.4-.8-4.4 0-3.2 0-2.6 0-3.2.8-4.4 2-4.4 5-4.4 5.6 1 0 4.6Z', SPARK = 'M0-5Q.8-.8 5 0 .8.8 0 5-.8.8-5 0-.8-.8 0-5Z';
  const both = d => d + `<g transform="matrix(-1 0 0 1 64 0)">${d}</g>`;          // draw the left half, mirror it
  const BLOB = '<path class="by-o" d="M10 38C10 23 18 16 32 16S54 23 54 38C54 50 46 56 32 56S10 50 10 38Z"/>';
  // c: main colour, p: paws, top: where a party hat sits, eye: [half the gap between the eyes, y], mouth: y, back: drawn behind the body, line: a track colour when c is too pale
  const LOOKS = {
    cat: { c: '#f8b45f', p: '#fff1dc', top: 17, eye: [9, 34], mouth: 40, back: '<path class="by-tail" d="M50 48C62 48 63 38 58 32" fill="none" stroke="#2b201b" stroke-width="8.6" stroke-linecap="round"/><path class="by-tail" d="M50 48C62 48 63 38 58 32" fill="none" stroke="#f8b45f" stroke-width="3.8" stroke-linecap="round"/>',
      body: both('<path class="by-o" d="M12 31 11.5 9.5Q12 7 14.5 8.5L28 18Z"/><path d="M15.5 21 15.3 14 21 18Z" fill="#f79a94"/>') + BLOB + '<path d="M32 17.5v6M25.5 18.7l1.2 4.6M38.5 18.7l-1.2 4.6" stroke="#d98631" stroke-width="2.8" stroke-linecap="round"/><path d="M32 55C24 55 21 51 21 47.5S26 43 32 43 43 44 43 47.5 40 55 32 55Z" fill="#fff1dc"/>' },
    bunny: { c: '#fffaf5', line: '#f79aa2', p: '#ffffff', top: 17, eye: [9, 34], mouth: 40, back: '<circle class="by-o" cx="53" cy="49" r="5.5"/>',
      body: '<g class="by-ears">' + both('<path class="by-o" d="M17 21C11 6 14-4 19-4S28 6 27 20Z"/><path d="M19.5 16C16.5 7 17.5 1 19.5 1S24 8 23.5 15.5Z" fill="#f9b4b8"/>') + '</g>' + BLOB },
    chick: { c: '#ffd95e', p: '#f29a3f', top: 16, eye: [10, 33], mouth: 38, beak: 1, wing: '#f7c43a', back: '<path class="by-o" d="M52 44 61 38 58 50Z"/>',
      body: '<path class="by-o" d="M29 18C27 14 24 11 21 11.5 24 6 30 7 31.5 10 32 4 37 2 41 4.5 37 6.5 36 12 35 18Z"/>' + BLOB },
    frog: { c: '#93d46f', p: '#79bd57', top: 17, eye: [13, 19], mouth: 34, wide: 1, back: '',
      body: both('<circle class="by-o" cx="19" cy="19" r="9.5"/>') + BLOB + '<path d="M13 27C16 20 22 17.5 32 17.5S48 20 51 27Z" fill="#93d46f"/>' + both('<circle cx="19" cy="19" r="6.6" fill="#fffef8"/>') + '<ellipse cx="32" cy="49" rx="11" ry="5.5" fill="#dff5c9"/>' },
    ghost: { c: '#f6f2ff', line: '#a596d8', p: '#f6f2ff', top: 13, eye: [8, 31], mouth: 37, float: 1, back: '',
      body: '<path class="by-o" d="M12 34C12 19 20 11 32 11S52 19 52 34V54Q52 58.5 48.5 56L44 52.5 39 56.5Q37.5 57.8 36 56.5L32 52.5 28 56.5Q26.5 57.8 25 56.5L20 52.5 15.5 56Q12 58.5 12 54Z"/>' },
    calendar: { c: '#fffaf5', line: 'var(--accent,#d96a5b)', p: 'var(--accent,#d96a5b)', top: 13, eye: [9, 35], mouth: 41, back: '',
      body: '<rect class="by-o" x="10" y="13" width="44" height="42" rx="9"/><path d="M11.3 26V22Q11.3 14.3 19 14.3H45Q52.7 14.3 52.7 22V26Z" fill="var(--accent,#d96a5b)"/><path d="M11 26.5H53" stroke="#2b201b" stroke-width="2.4"/>' + both('<path d="M21 9V18" stroke="#2b201b" stroke-width="7" stroke-linecap="round"/><path d="M21 9.5V17.5" stroke="#fffaf5" stroke-width="2.2" stroke-linecap="round"/>') },
    heart: { c: '#f08fa8', p: '#fbd0da', top: 19, eye: [9, 31], mouth: 37, back: '',
      body: '<path class="by-o" d="M32 57C22 51 7 42 7 27 7 17 14 11 21 11 26 11 30 13.5 32 17.5 34 13.5 38 11 43 11 50 11 57 17 57 27 57 42 42 51 32 57Z"/><path d="M13.5 26C13.5 21 16 18 19.5 17" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" opacity=".75"/>' },
    star: { c: '#ffd569', p: '#ffe9ae', top: 9, eye: [7, 32], mouth: 38, back: '',
      body: '<path class="by-o" d="M28.7 9.5Q32 3.5 35.3 9.5L40.3 19.7 51.8 21.5Q58.5 23 54 28L46 36.3 47.8 47.8Q48.5 55 42 52L32 47 22 52Q15.5 55 16.2 47.8L18 36.3 10 28Q5.5 23 12.2 21.5L23.7 19.7Z"/>' }
  };
  const MOODS = ['sleepy', 'happy', 'focus', 'hmm', 'worried', 'sad', 'wow', 'love', 'party', 'whee', 'dizzy'];
  const line = (d, w = 2.6) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  function face(L, m) {          // eyes, brows, cheeks and mouth for one mood
    const [gap, y] = L.eye, l = 32 - gap, r = 32 + gap, my = L.mouth, at = f => f(l, -1) + f(r, 1), frog = L.wide;
    const dot = (dx = 0, dy = 0, k = 1) => at(x => `<ellipse cx="${x + dx}" cy="${y + dy}" rx="${3.1 * k}" ry="${3.9 * k}" fill="${INK}"/><circle cx="${x + dx + 1}" cy="${y + dy - 1.5}" r="${1.2 * k}" fill="#fff"/>`);
    const arc = up => at(x => line(up ? `M${x - 4} ${y + 1.5}Q${x} ${y - 4.5} ${x + 4} ${y + 1.5}` : `M${x - 4} ${y}Q${x} ${y + 4.5} ${x + 4} ${y}`));
    const brow = (inner, outer) => at((x, s) => line(`M${x - s * 4} ${y - 7 + inner}L${x + s * 4} ${y - 7 + outer}`, 2.3));
    const open = (w = 5, h = 7) => L.beak ? beak(1) : `<path d="M${32 - w} ${my}Q32 ${my - 1} ${32 + w} ${my}Q${32 + w - .5} ${my + h} 32 ${my + h}T${32 - w} ${my}Z" fill="#8d2f3c" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M${32 - w / 2} ${my + h - 1.7}Q32 ${my + h - 4} ${32 + w / 2} ${my + h - 1.7}Q32 ${my + h} ${32 - w / 2} ${my + h - 1.7}Z" fill="#f79a94"/>`;
    const beak = o => o ? `<path d="M26.5 ${my}Q32 ${my - 5} 37.5 ${my}L32 ${my + 2}Z" fill="#f29a3f" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M27.5 ${my + 2.5}L32 ${my + 3.5} 36.5 ${my + 2.5}Q32 ${my + 11} 27.5 ${my + 2.5}Z" fill="#d9772a" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`
      : `<path d="M26.5 ${my + 1}Q32 ${my - 4.5} 37.5 ${my + 1}Q32 ${my + 7} 26.5 ${my + 1}Z" fill="#f29a3f" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
    const mouth = d => L.beak ? beak(0) : line(d, 2.4), w = frog ? 9 : 4.5;
    const smile = mouth(`M${32 - w} ${my}Q32 ${my + (frog ? 8 : 5.5)} ${32 + w} ${my}`), wave = mouth(`M26 ${my + 2.5}Q28 ${my - .5} 30 ${my + 2}T34 ${my + 2}T38 ${my + 1.5}`), frown = mouth(`M27.5 ${my + 4}Q32 ${my - 1} 36.5 ${my + 4}`);
    const F = {
      sleepy: () => arc(0) + (L.beak ? beak(0) : `<ellipse cx="32" cy="${my + 2}" rx="2.3" ry="2" fill="${INK}"/>`),
      happy: () => dot() + smile,
      focus: () => dot() + brow(.6, -.2) + mouth(`M${32 - w + 1} ${my + 1.5}Q32 ${my + 4} ${32 + w - 1} ${my + .5}`),
      hmm: () => dot(1.2, -1) + line(`M${r - 4} ${y - 8.5}Q${r} ${y - 11} ${r + 4} ${y - 8}`, 2.3) + mouth(`M28.5 ${my + 2.5}L36 ${my + 1}`),
      worried: () => dot() + brow(-1.8, 1.4) + wave,
      sad: () => dot(0, .8) + brow(-2.2, 1.6) + frown,
      wow: () => at(x => `<circle cx="${x}" cy="${y}" r="5.2" fill="#fff" stroke="${INK}" stroke-width="2.2"/><circle cx="${x}" cy="${y}" r="2.3" fill="${INK}"/>`) + (L.beak ? beak(1) : `<ellipse cx="32" cy="${my + 4}" rx="2.9" ry="3.7" fill="#8d2f3c" stroke="${INK}" stroke-width="2"/>`),
      love: () => at(x => `<path d="${HEART}" transform="translate(${x} ${y}) scale(1.15)" fill="#e8476a" stroke="${INK}" stroke-width="1.3"/>`) + open(),
      party: () => arc(1) + open(5.5, 7.5),
      whee: () => at((x, s) => line(`M${x + s * 3.5} ${y - 3.5}L${x - s * 3} ${y}L${x + s * 3.5} ${y + 3.5}`)) + open(5.5, 6.5),
      dizzy: () => at(x => line(`M${x} ${y}q1.5-1.5 1.5 .5t-3 .8q-1.5-4 2-4.3 4.5 .5 3.5 4.5-2 4-6.5 2.5`, 1.7)) + wave
    };
    const blush = m === 'worried' || m === 'dizzy' || m === 'wow' ? '' : at((x, s) => `<ellipse cx="${32 + s * (frog ? 16 : gap + 7)}" cy="${frog ? 34 : y + 6}" rx="3.4" ry="2.1" fill="#f2797c" opacity=".55"/>`);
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
      wow: pop(57, 6, 'by-pop', '<path d="M0-7V2M0 7.5V7.6" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>'),
      love: pop(57, 12, 'by-float by-f1', `<path d="${HEART}" fill="#e8476a"/>`) + pop(6, 8, 'by-float by-f2', `<path d="${HEART}" transform="scale(.8)" fill="#e8476a"/>`),
      party: `<g transform="translate(32 ${t + 2})"><g class="by-pop by-hat"><path d="M-8 0 0-17 8 0Q0 3.5-8 0Z" fill="#b79af0" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M-5-6.5 3.5-9.5M-7-1.5 6.5-4.5" stroke="#ffd15c" stroke-width="2.2"/><circle cy="-17.5" r="3.2" fill="#ffd15c" stroke="${INK}" stroke-width="1.8"/></g></g>` +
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
.buddy .by-leg ellipse,.buddy .by-arm ellipse{fill:var(--bd-p);stroke:${INK};stroke-width:2.4px}
.buddy .by-leg.by-l{transform-origin:24px 52px}.buddy .by-leg.by-r{transform-origin:40px 52px}.buddy .by-arm.by-l{transform-origin:13px 42px}.buddy .by-arm.by-r{transform-origin:51px 42px}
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
  const TPL = L => { const leg = c => L.float ? '' : `<g class="by-leg by-${c}"><ellipse cx="${c === 'l' ? 24 : 40}" cy="57" rx="5.6" ry="4"/></g>`, arm = c => `<g class="by-arm by-${c}"><ellipse cx="${c === 'l' ? 11.5 : 52.5}" cy="46" rx="3.7" ry="5.5"/></g>`;
    return `<svg viewBox="0 0 64 64" xmlns="${NS}" aria-hidden="true"><g class="by-lift"><g class="by-lean"><g class="by-hop">${leg('l')}${leg('r')}<g class="by-bob">${L.back}${arm('l')}${arm('r')}${L.body}<g class="by-look"><g class="by-face"></g></g><g class="by-fx"></g></g></g></g></g></svg>`; };

  /* one buddy. mood(name): its face when nobody touches it. walk(dir) / stand(), look(x, y) from -1 to 1, grab() / drag(px) / drop(), hop(), poke() */
  function buddy(name) {
    const id = Object.hasOwn(LOOKS, name) ? name : 'cat', L = LOOKS[id], el = document.createElement('span'), $ = q => el.querySelector(q); let mood = 'happy', over = null, shown = '', timer = 0, blinkT = 0;
    el.className = 'buddy'; el.dataset.char = id; el.innerHTML = TPL(L); el.setAttribute('aria-hidden', 'true');
    for (const [k, v] of [['--bd-c', L.c], ['--bd-p', L.p], ['--bd-ey', L.eye[1] + 'px']]) el.style.setProperty(k, v);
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
  /* ---- end of buddy core ---- */

  const SHEET = CSS + `
input[type=range][data-buddy-on],progress[data-buddy-on]{--s:var(--buddy-size,64px);appearance:none;-webkit-appearance:none;display:inline-block;height:calc(var(--s) + 12px);min-width:calc(var(--s)*2);padding:0;border:0;border-radius:12px;color:inherit;
background:linear-gradient(var(--buddy-fill,var(--bd-line)) 0 0) calc(var(--s)/2) calc(100% - 5px)/calc((100% - var(--s))*var(--bd-p1,0)) 6px no-repeat,linear-gradient(var(--buddy-line,color-mix(in srgb,currentColor 20%,transparent)) 0 0) center calc(100% - 5px)/calc(100% - var(--s)) 6px no-repeat}
input[data-buddy-on][hidden],progress[data-buddy-on][hidden]{display:none}
input[type=range][data-buddy-on]{cursor:grab;touch-action:pan-y}input[type=range][data-buddy-on]:active{cursor:grabbing}input[type=range][data-buddy-on]:disabled{cursor:not-allowed;opacity:.5}
input[data-buddy-on]:dir(rtl),progress[data-buddy-on]:dir(rtl){background-position:calc(100% - var(--s)/2) calc(100% - 5px),center calc(100% - 5px)}
input[data-buddy-on]::-webkit-slider-runnable-track{appearance:none;-webkit-appearance:none;height:100%;background:none;border:0}
input[data-buddy-on]::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;width:var(--s);height:100%;margin:0;background:none;border:0;box-shadow:none}
input[data-buddy-on]::-moz-range-track,input[data-buddy-on]::-moz-range-progress{height:100%;background:none;border:0}
input[data-buddy-on]::-moz-range-thumb{width:var(--s);height:100%;background:none;border:0;border-radius:0}
progress[data-buddy-on]::-webkit-progress-bar,progress[data-buddy-on]::-webkit-progress-value{background:none}progress[data-buddy-on]::-moz-progress-bar{background:none}
input[data-buddy-on]:focus-visible{outline:3px solid currentColor;outline-offset:2px}
.stp-buddy{position:absolute;pointer-events:none;z-index:1}.stp-buddy>.buddy{left:0;top:0;width:100%;height:100%}
@media (prefers-reduced-motion:no-preference){.stp-buddy.glide{transition:transform .6s cubic-bezier(.77,0,.175,1)}}`;
  const all = new Map(), DEFAULT = ['sleepy', 'happy', 'focus', 'love', 'party']; let styled = false, ro = null;
  function attach(el) {
    const range = el.matches('input[type=range]'); if (all.has(el) || !(range || el.matches('progress'))) return;
    const b = buddy(el.dataset.buddy || 'cat'), box = document.createElement('span'), ac = new AbortController(), on = (t, f) => el.addEventListener(t, f, { signal: ac.signal });
    const given = (el.dataset.buddyMoods || '').split(',').map(s => s.trim()).filter(s => MOODS.includes(s)), moods = given.length ? given : DEFAULT;
    let p = 0, w = 0, size = 0, down = false, held = false, x0 = 0, px = 0, rest = 0;
    box.className = 'stp-buddy'; box.setAttribute('aria-hidden', 'true'); box.append(b.el); el.after(box); el.dataset.buddyOn = ''; el.style.setProperty('--bd-line', LOOKS[b.name].line || LOOKS[b.name].c);
    const rtl = () => el.matches(':dir(rtl)'), where = () => { const lo = range ? +(el.min || 0) : 0, hi = range ? +(el.max || 100) : el.max, v = range ? +el.value : Math.max(0, el.position * hi || 0); return hi > lo ? Math.min(1, Math.max(0, (v - lo) / (hi - lo))) : 0; };
    const mood = () => { const n = moods.length; return n === 1 ? moods[0] : p <= 0 ? moods[0] : p >= 1 ? moods[n - 1] : n === 2 ? moods[p < .5 ? 0 : 1] : moods[1 + Math.min(n - 3, Math.floor(p * (n - 2)))]; };
    const place = () => { w = el.offsetWidth; box.style.display = w ? '' : 'none'; if (!w) return; size = el.offsetHeight - 12;
      box.classList.remove('glide'); Object.assign(box.style, { left: '0px', top: '0px', transform: 'none', width: size + 'px', height: size + 'px' });          // measured, so any positioned parent or table cell is fine
      const a = el.getBoundingClientRect(), o = box.getBoundingClientRect(); box.style.left = a.left - o.left + 'px'; box.style.top = a.bottom - o.top - size - 4 + 'px'; put(); if (!range) { box.offsetWidth; box.classList.add('glide'); } };
    const put = () => { const q = rtl() ? 1 - p : p; box.style.transform = `translateX(${(q * (w - size)).toFixed(1)}px)`; el.style.setProperty('--bd-p1', p.toFixed(4)); };
    const move = walk => { const was = p; p = where(); if (el.offsetWidth !== w) place(); put(); b.mood(mood());
      if (walk && p !== was) { b.walk((p > was) === !rtl() ? 1 : -1); clearTimeout(rest); rest = setTimeout(() => { b.stand(); if (p >= 1) b.hop(); }, range ? 260 : 620); } };
    if (range) {
      on('input', () => move(!held)); on('change', () => move(!held));
      on('pointerdown', e => { if (e.button || el.matches(':disabled')) return; const r = box.getBoundingClientRect(); down = e.clientX >= r.left && e.clientX <= r.right ? 'on' : 'track'; x0 = px = e.clientX; });
      on('pointermove', e => { if (down && !held && Math.abs(e.clientX - x0) > 3) { held = true; clearTimeout(rest); b.stand(); b.grab(x0); } if (held) b.drag(e.clientX); else if (!down && e.pointerType === 'mouse') { const r = box.getBoundingClientRect(); b.look(Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / 120)), 0); } });
      const up = e => { if (held) { b.drop(); b.mood(mood()); } else if (down === 'on' && e.type === 'pointerup') b.poke(); down = held = false; };
      for (const t of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) on(t, up); addEventListener('pointerup', up, { signal: ac.signal }); on('pointerleave', () => down || b.look(0));
      el.form?.addEventListener('reset', () => setTimeout(() => move(true)), { signal: ac.signal });
    } else { const mo = new MutationObserver(() => move(true)); mo.observe(el, { attributes: true, attributeFilter: ['value', 'max'] }); ac.signal.addEventListener('abort', () => mo.disconnect()); }
    p = where(); b.mood(mood()); all.set(el, { b, place, move, off() { ac.abort(); clearTimeout(rest); b.destroy(); box.remove(); ro.unobserve(el); el.removeAttribute('data-buddy-on'); for (const v of ['--bd-line', '--bd-p1']) el.style.removeProperty(v); all.delete(el); } });
    place(); ro.observe(el);
  }
  const placeAll = () => all.forEach((o, el) => el.isConnected ? o.place() : o.off());
  const api = {
    start() { if (!styled) { styled = true; addCSS(SHEET); } ro ||= new ResizeObserver(placeAll); ro.observe(document.body); addEventListener('resize', placeAll); document.querySelectorAll('input[type=range][data-buddy],progress[data-buddy]').forEach(attach); },
    destroy() { [...all.values()].forEach(o => o.off()); ro?.disconnect(); ro = null; removeEventListener('resize', placeAll); },
    refresh(el) { (el ? [all.get(el)] : [...all.values()]).forEach(o => o?.move(true)); },
    make(name) { if (!styled) { styled = true; addCSS(SHEET); } return buddy(name); }, buddies: Object.keys(LOOKS), moods: MOODS
  };
  (window.SparkleThatPage ||= {}).sliderBuddy = api;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', api.start, { once: true }); else api.start();
})();
