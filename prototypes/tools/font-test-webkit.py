#!/usr/bin/env python3
"""Screenshot prototypes/font-test.html in the system WebKitGTK, headless, and record geometry.

usage: font-test-webkit.py <prototypes dir> <output dir>

Needs WebKitGTK 6 (MiniBrowser and WebKitWebDriver) and gtk4-broadwayd. Playwright's own WebKit
build does not start on Arch (it wants Ubuntu's libicu and libxml2), so this drives the installed
engine over WebDriver on a GTK broadway display, which needs no screen.
"""
import base64, json, os, subprocess, sys, time, urllib.request

proto, out = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
PORT = 4577
COLLECT = """const done = arguments[arguments.length - 1], want = arguments[0];
document.fonts.ready.then(() => { const sec = document.querySelector('.ft[data-font="' + want + '"]');
  sec.scrollIntoView(); requestAnimationFrame(() => requestAnimationFrame(() => {
  const probe = document.createElement('span'); probe.textContent = '0'.repeat(20); probe.style.cssText = 'position:absolute;visibility:hidden';
  sec.append(probe); const cw = probe.getBoundingClientRect().width / 20; probe.remove();
  const lh = parseFloat(getComputedStyle(sec).lineHeight);
  done([...sec.querySelectorAll('pre[data-cols]')].map(pre => { const b = pre.getBoundingClientRect();
    return { font: sec.dataset.font, test: pre.dataset.test, cols: +pre.dataset.cols, rows: +pre.dataset.rows, x: b.x, y: b.y, cw, lh }; })); })); });"""

env = dict(os.environ, GDK_BACKEND="broadway", BROADWAY_DISPLAY=":7",
           WEBKIT_DISABLE_COMPOSITING_MODE="1", WEBKIT_DISABLE_DMABUF_RENDERER="1")
display = subprocess.Popen(["gtk4-broadwayd", ":7"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
driver = subprocess.Popen(["WebKitWebDriver", f"--port={PORT}", "--host=127.0.0.1"], env=env,
                          stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1.5)


def call(method, path, body=None):
    req = urllib.request.Request(f"http://127.0.0.1:{PORT}{path}", method=method,
                                 data=None if body is None else json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)["value"]


try:
    session = call("POST", "/session", {"capabilities": {"alwaysMatch": {
        "browserName": "MiniBrowser",
        "webkitgtk:browserOptions": {"binary": "/usr/lib/webkitgtk-6.0/MiniBrowser", "args": ["--automation"]}}}})
    sid = session["sessionId"]
    version = session["capabilities"].get("browserVersion", "?")
    call("POST", f"/session/{sid}/window/rect", {"width": 760, "height": 1500, "x": 0, "y": 0})
    call("POST", f"/session/{sid}/url", {"url": "file://" + os.path.join(proto, "font-test.html")})
    dpr = call("POST", f"/session/{sid}/execute/sync", {"script": "return window.devicePixelRatio", "args": []})
    rows = []
    for font in ("font-inc", "font-jbm", "font-one"):  # one viewport shot per font: WebDriver has no full-page shot
        part = call("POST", f"/session/{sid}/execute/async", {"script": COLLECT, "args": [font]})
        png = os.path.join(out, f"font-test.webkit.{font}.1x.png")
        with open(png, "wb") as f:
            f.write(base64.b64decode(call("GET", f"/session/{sid}/screenshot")))
        for r in part:
            r.update(engine="webkit", version="WebKitGTK " + version, dpr=dpr, png=os.path.basename(png))
        rows += part
    call("DELETE", f"/session/{sid}")
    with open(os.path.join(out, "font-test.geometry.webkit.json"), "w") as f:
        json.dump(rows, f, indent=1)
    print(f"{len(rows)} test blocks recorded, WebKitGTK {version}, dpr {dpr}")
finally:
    driver.terminate()
    display.terminate()
