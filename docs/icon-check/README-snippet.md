<p align="center">
  <img src="docs/icon-check/icon-check.svg" width="830" alt="A pale ghost favicon fades into a grey browser tab and check-favicon.py fails it on light tabs; the same ghost in violet passes."/>
</p>

**A tab icon can look fine in your editor and fade away in the browser.** `check-favicon.py`, part of `cutify-that-tab`, compares an SVG
icon with four Chrome tab colours. The pale ghost above scores 10.6 and 10.2 on the two light tabs and fails (it needs 22.5). The
violet one scores 36.1 and 32.0 and passes. The pass mark was set from a handful of real cases, so treat a pass as a good sign, not proof.

The tabs in the picture are drawn with the checker's own colours. They are not browser screenshots.
Rebuild it with `python3 docs/icon-check/make_icon_check.py`; the full output is in [`docs/icon-check/output.txt`](docs/icon-check/output.txt).
