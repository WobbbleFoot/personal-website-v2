#!/usr/bin/env python3
"""Screenshot prototypes/font-test.html in the system WebKitGTK, headless, and record geometry.

usage: font-test-webkit.py <prototypes dir> <output dir>

Needs WebKitGTK 6 (MiniBrowser and WebKitWebDriver) and gtk4-broadwayd. Playwright's own WebKit
build does not start on Arch (it wants Ubuntu's libicu and libxml2), so this drives the installed
engine over WebDriver on a GTK broadway display, which needs no screen.

Three runs:
  1x    device pixel ratio 1, the only ratio this setup can produce (GDK_SCALE=2 is ignored on
        the broadway display: the page still reports a ratio of 1).
  1.5x and 2x are NOT real device pixel ratios. The page is laid out with CSS zoom 1.5 or 2 at
        ratio 1. That gives the same glyph size and the same cell geometry in device pixels as
        a 1.5x or 2x screen (15 x 33 and 20 x 44 px), through a different code path.
WebDriver has no full-page screenshot and the headless window is fixed at 1024 x 768, so each
test block is scrolled into view and shot by itself, twice if it is wider than the window.
"""
import base64, json, os, subprocess, sys, time, urllib.request

proto, out = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
PORT = 4577
COLLECT = """const done = arguments[arguments.length - 1], index = arguments[0], zoom = arguments[1], right = arguments[2];
document.fonts.ready.then(() => { document.documentElement.style.zoom = zoom === 1 ? '' : zoom;
  const pre = document.querySelectorAll('pre[data-test="lattice"], pre[data-test="art"]')[index];
  if (!pre) return done(null);
  pre.scrollIntoView({ block: 'start', inline: 'start' });
  if (right) scrollBy(pre.getBoundingClientRect().right - innerWidth + 20, 0);
  requestAnimationFrame(() => requestAnimationFrame(() => {
  const probe = document.createElement('span'); probe.textContent = '0'.repeat(20); probe.style.cssText = 'position:absolute;visibility:hidden';
  document.body.append(probe); const cw = probe.getBoundingClientRect().width / 20; probe.remove();
  const lh = parseFloat(getComputedStyle(document.body).lineHeight) * cw / 10, b = pre.getBoundingClientRect(), sec = pre.closest('section');
  done({ dpr: devicePixelRatio, wider: b.right > innerWidth,
         block: { test: pre.dataset.test, name: pre.dataset.name || '', variant: (sec.dataset.variant || ''),
                  cols: +pre.dataset.cols || 0, rows: +pre.dataset.rows || 0, text: pre.textContent, x: b.x, y: b.y, cw, lh } }); })); });"""


def call(method, path, body=None):
    req = urllib.request.Request(f"http://127.0.0.1:{PORT}{path}", method=method,
                                 data=None if body is None else json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)["value"]


def run(label, zoom):
    env = dict(os.environ, GDK_BACKEND="broadway", BROADWAY_DISPLAY=":7",
               WEBKIT_DISABLE_COMPOSITING_MODE="1", WEBKIT_DISABLE_DMABUF_RENDERER="1")
    display = subprocess.Popen(["gtk4-broadwayd", ":7"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    driver = subprocess.Popen(["WebKitWebDriver", f"--port={PORT}", "--host=127.0.0.1"], env=env,
                              stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1.5)
    rows = []
    try:
        session = call("POST", "/session", {"capabilities": {"alwaysMatch": {
            "browserName": "MiniBrowser",
            "webkitgtk:browserOptions": {"binary": "/usr/lib/webkitgtk-6.0/MiniBrowser", "args": ["--automation"]}}}})
        sid = session["sessionId"]
        version = "WebKitGTK " + session["capabilities"].get("browserVersion", "?")
        call("POST", f"/session/{sid}/window/rect", {"width": 1300, "height": 1250, "x": 0, "y": 0})
        call("POST", f"/session/{sid}/url", {"url": "file://" + os.path.join(proto, "font-test.html")})
        index = 0
        while True:
            shots = [False]
            for right in shots:
                part = call("POST", f"/session/{sid}/execute/async", {"script": COLLECT, "args": [index, zoom, right]})
                if part is None:
                    break
                if part["wider"] and not right:
                    shots.append(True)  # the block is wider than the window: shoot its right end too
                r = part["block"]
                png = os.path.join(out, f"font-test.webkit.{label}.{index}{'b' if right else ''}.png")
                with open(png, "wb") as f:
                    f.write(base64.b64decode(call("GET", f"/session/{sid}/screenshot")))
                # scale: screenshot pixels per unit of the reported geometry
                r.update(engine="webkit", version=version, dpr=part["dpr"], label=label,
                         scale=10 * part["dpr"] * zoom / r["cw"], png=os.path.basename(png))
                rows.append(r)
            if part is None:
                break
            index += 1
        call("DELETE", f"/session/{sid}")
        print(f"{label}: {index} blocks in {len(rows)} shots, {version}, devicePixelRatio {rows[0]['dpr']}, zoom {zoom}")
    finally:
        driver.terminate()
        display.terminate()
        time.sleep(0.5)
    return rows


if __name__ == "__main__":
    allrows = run("1x", 1) + run("1.5x-zoom", 1.5) + run("2x-zoom", 2)
    with open(os.path.join(out, "font-test.geometry.webkit.json"), "w") as f:
        json.dump(allrows, f, indent=1)
