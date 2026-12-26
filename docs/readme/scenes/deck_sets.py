#!/usr/bin/env python3
"""Film the three sets of inspire-that-deck's gallery, every piece moving, as docs/readme/deck-<set>.gif.

    python docs/readme/scenes/deck_sets.py [scrapbook quest buddies]      # needs playwright, and ffmpeg on PATH

It opens a copy of the gallery that shows one set, replays each piece in turn, and clicks the ones that answer a click.
"""
import pathlib, subprocess, sys, tempfile
ROOT = pathlib.Path(__file__).resolve().parents[3]
GALLERY = ROOT / 'plugins/inspire-that-deck/skills/inspire-that-deck/examples/gallery.html'
REC = ROOT / 'plugins/pop-that-readme/skills/pop-that-readme/examples/record_gif.py'
SETS = {'scrapbook': (0, 1262), 'quest': (1, 640), 'buddies': (2, 950)}          # which grid, how tall it is
CLICK = ['#s-check li:nth-child(2) button', '#s-check li:nth-child(3) button', '.fold button', '.ribs button:nth-child(2)', '.ribs button:nth-child(3)',
         '#s-xp .qbtn', '#s-xp .qbtn', '#s-xp .qbtn', '.chest-btn', '#s-path .softbtn', '#s-path .softbtn', '.hands button:nth-child(2)', '.hands button:nth-child(4)']

for name in sys.argv[1:] or SETS:
    i, h = SETS[name]
    extra = f'''<style>header,footer,h2,h2+p{{display:none!important}}.wrap{{padding:16px!important;max-width:none}}.grid{{display:none;margin:0}}.grid.film{{display:grid;grid-template-columns:repeat(3,1fr)}}
.replay,summary::after{{display:none!important}}.body summary{{min-height:40px}}</style><script>addEventListener('load',()=>{{const g=document.querySelectorAll('.grid')[{i}];g.classList.add('film');
const r=[...g.querySelectorAll('.spec:not(#s-loot) .replay')],c={CLICK!r}.map(q=>[...g.querySelectorAll(q)][0]).filter(Boolean);
setTimeout(()=>{{r.forEach((b,k)=>setTimeout(()=>b.click(),k*260));c.forEach((b,k)=>setTimeout(()=>b.click(),900+k*620))}},1200)}})</script>'''
    with tempfile.TemporaryDirectory() as d:
        page = pathlib.Path(d) / 'set.html'; page.write_text(GALLERY.read_text(encoding='utf-8').replace('</body>', extra + '</body>'), encoding='utf-8')
        subprocess.run([sys.executable, str(REC), str(page), str(ROOT / f'docs/readme/deck-{name}.gif'), '--size', f'1160x{h}', '--width', '838', '--fps', '12', '--flat',
                        '--lead', '0.4', '--keys', 'wait:6.6', '--tail', '0.6', '--max-mb', '2.2'], check=True)
