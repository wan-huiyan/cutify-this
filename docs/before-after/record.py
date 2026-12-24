#!/usr/bin/env python3
"""Records docs/before-after/before-after.gif: TodoMVC as published, and the same app with change.diff, side by side.

    git clone https://github.com/tastejs/todomvc.git /tmp/todomvc && git -C /tmp/todomvc checkout ff43b02
    python3 docs/before-after/record.py /tmp/todomvc        # needs playwright (with chromium), ffmpeg and patch

The tab strip above each app is drawn by this script (a headless browser has none). The icon in the "after" tab is the
real favicon.svg; the grey globe stands for what a browser shows when a page has no icon. Time is stepped by
playwright's clock, so the GIF does not depend on how fast the machine is."""
import pathlib, shutil, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
CONFETTI = HERE.parents[1] / 'plugins/sparkle-that-page/skills/sparkle-that-page/examples/click_confetti.js'
FPS = 10
if len(sys.argv) != 2: sys.exit(__doc__)
app = pathlib.Path(sys.argv[1]) / 'examples/javascript-es5/dist'
if not (app / 'index.html').is_file(): sys.exit(f'could not record: no TodoMVC app at {app}')

work = pathlib.Path(tempfile.mkdtemp())
for side in ('before', 'after'): shutil.copytree(app, work / side)
subprocess.run(['patch', '-p1', '-s', '-i', str(HERE / 'change.diff')], cwd=work / 'after', check=True)
shutil.copy(HERE / 'favicon.svg', work / 'after'); shutil.copy(CONFETTI, work / 'after')

GLOBE = ('<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#5f6368" stroke-width="1.3">'
         '<circle cx="8" cy="8" r="6.2"/><ellipse cx="8" cy="8" rx="2.8" ry="6.2"/><path d="M2 8h12"/></svg>')
def panel(side, label, icon):
    return f'''<section><p class="label">{label}</p><div class="strip"><div class="tab">{icon}<span>TodoMVC: JavaScript Es5</span></div></div>
<iframe name="{side}" src="{side}/index.html"></iframe><div class="ptr" id="ptr-{side}"></div></section>'''
(work / 'page.html').write_text('''<!doctype html><meta charset="utf-8"><style>
body{margin:0;width:960px;background:#fff;font:14px system-ui,sans-serif;color:#222;display:flex;flex-wrap:wrap}
section{position:relative;width:480px;box-sizing:border-box;border-right:1px solid #ccc}
section:nth-of-type(2){border:0}
.label{margin:0;padding:8px 12px;font-weight:700;font-size:17px}
.strip{background:#dee1e6;padding:8px 8px 0;height:36px;box-sizing:content-box}
.tab{width:250px;height:36px;background:#fff;border-radius:10px 10px 0 0;display:flex;align-items:center;gap:8px;padding:0 12px;box-sizing:border-box;white-space:nowrap;overflow:hidden;font-size:12px}
iframe{width:100%;height:620px;border:0;display:block}   /* tall enough that the app never has to scroll */
.ptr{position:absolute;width:14px;height:14px;margin:-7px;border-radius:50%;background:rgba(30,30,30,.55);border:2px solid #fff;left:420px;top:660px;z-index:5;pointer-events:none}
footer{width:100%;padding:6px 12px;font-size:12px;color:#555;border-top:1px solid #ccc}
</style>''' + panel('before', 'Before', GLOBE) + panel('after', 'After: a tab icon and confetti on a ticked box',
    '<img src="after/favicon.svg" width="16" height="16" alt="">') +
    '<footer>TodoMVC (MIT), javascript-es5. Tab strips are drawn; the icon on the right is the app\'s real favicon.svg.</footer>', encoding='utf-8')

frames = work / 'frames'; frames.mkdir()
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={'width': 960, 'height': 730})
    errors = []; page.on('pageerror', lambda e: errors.append(str(e)))
    page.clock.install()
    page.goto((work / 'page.html').as_uri()); page.wait_for_load_state('load')
    sides = {s: page.frame(name=s) for s in ('before', 'after')}
    n = 0
    def shoot(count=1):
        global n
        for _ in range(count):
            page.clock.run_for(1000 // FPS)
            page.screenshot(path=str(frames / f'{n:04d}.png')); n += 1
    pos = {s: (420.0, 660.0) for s in sides}
    def move(selector, steps=6):
        goal = {}
        for s, f in sides.items():
            b = f.locator(selector).bounding_box()   # in page coordinates; the pointer is placed inside its own panel
            goal[s] = (b['x'] + b['width'] / 2 - (480 if s == 'after' else 0), b['y'] + b['height'] / 2)
        start = dict(pos)
        for i in range(1, steps + 1):
            for s in sides:
                x = start[s][0] + (goal[s][0] - start[s][0]) * i / steps; y = start[s][1] + (goal[s][1] - start[s][1]) * i / steps
                page.evaluate('([id,x,y])=>{const p=document.getElementById(id);p.style.left=x+"px";p.style.top=y+"px"}', [f'ptr-{s}', x, y])
            shoot()
        pos.update(goal)

    shoot(15)
    move('.new-todo')
    # The app adds a todo on the input's "change" event, which also fires when focus jumps to the other panel. So the
    # text is written into the box without focusing it, and the event is sent once, when the line is complete.
    for text in ('Water the plants', 'Post the parcel', 'Call Sam'):
        for i in range(2, len(text) + 2, 2):
            for f in sides.values(): f.eval_on_selector('.new-todo', '(e, v) => { e.value = v }', text[:i])
            shoot()
        for f in sides.values(): f.eval_on_selector('.new-todo', "e => e.dispatchEvent(new Event('change'))")
        shoot(4)
    for k in (1, 2, 3):
        move(f'.todo-list li:nth-child({k}) .toggle')
        for s, f in sides.items():   # a real mouse click exactly where the drawn pointer is
            x, y = pos[s]; page.mouse.click(x + (480 if s == 'after' else 0), y)
        shoot(17 if k < 3 else 30)
    if n < 200: shoot(200 - n)
    ticked = {s: (f.locator('.todo-list li').count(), f.locator('.todo-list li.completed').count()) for s, f in sides.items()}
    browser.close()

if errors or ticked != {'before': (3, 3), 'after': (3, 3)}: sys.exit(f'recording is wrong: ticked {ticked}, page errors {errors}')
out = HERE / 'before-after.gif'
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-framerate', str(FPS), '-i', str(frames / '%04d.png'), '-vf',
    'split[a][b];[a]palettegen=max_colors=128:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', str(out)], check=True)
print(f'{out.name}: {n} frames, {n / FPS:.0f} s, {out.stat().st_size // 1024} KB')
shutil.rmtree(work)
