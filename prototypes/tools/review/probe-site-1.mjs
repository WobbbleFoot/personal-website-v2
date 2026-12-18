// Review probes on the built site, 1 of 4 (written for UL-18 and UL-19): head, skip link, nav bar,
// touch hit area, scramble, reveals, page-transition rules, media, contents block, the hero's
// pointer, tap and idle behaviour, reduced motion.
// usage: node prototypes/tools/review/probe-site-1.mjs <base url of a served build>
//        for example http://127.0.0.1:4399/personal-website-v2 (see the handoff entry in the UI Lead log)
// Prints one line a check: ok, FAIL or note. Takes about 80s: it watches the idle hops for 30s.
import { chromium, firefox } from 'playwright';
const U = process.argv[2].replace(/\/$/, '');
const out = (ok, what, detail = '') => console.log(`${ok === null ? 'note' : ok ? 'ok  ' : 'FAIL'}  ${what}${detail ? ': ' + detail : ''}`);
const b = await chromium.launch();
const open = async (path, opts = {}) => { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark', ...opts }); const p = await ctx.newPage(); await p.goto(U + path); await p.evaluate(() => document.fonts.ready); return [ctx, p]; };

// ---- head, titles, favicon, skip link (4.10, 4.12, 7)
{ const [ctx, p] = await open('/');
  const h = await p.evaluate(() => ({ title: document.title, scheme: document.querySelector('meta[name="color-scheme"]')?.content, icons: [...document.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"]')].map((l) => l.rel + ' ' + (l.type || '') + ' ' + (l.sizes?.value || '') + ' ' + l.getAttribute('href')), lang: document.documentElement.lang, h1: [...document.querySelectorAll('h1')].map((e) => e.textContent.trim() + (e.classList.contains('vh') ? ' (visually hidden)' : '')), offOrigin: [...document.querySelectorAll('[src],[href]')].map((e) => e.src || e.href).filter((u) => /^https?:/.test(u) && !u.startsWith(location.origin)) }));
  out(h.title === 'WobbbleFoot' && h.scheme === 'dark' && h.lang === 'en', 'head of the home page', JSON.stringify(h));
  await p.keyboard.press('Tab');
  const s = await p.evaluate(() => { const a = document.activeElement, r = a.getBoundingClientRect(), c = getComputedStyle(a); return { text: a.textContent.trim(), cls: a.className, x: r.x - document.body.getBoundingClientRect().x, y: r.y, w: r.width, h: r.height, bg: c.backgroundColor, color: c.color, href: a.getAttribute('href') }; });
  out(s.cls === 'skip-link' && s.y === 0 && s.h === 22 && s.bg === 'rgb(255, 127, 110)', 'skip link is the first stop, in row 0, 22px tall, on the accent', JSON.stringify(s));
  await p.keyboard.press('Enter'); await p.waitForTimeout(100);
  out(await p.evaluate(() => location.hash === '#main' && !!document.getElementById('main')), 'skip link goes to #main');
  await ctx.close(); }
for (const [path, title] of [['/about/', 'About · WobbbleFoot'], ['/blog/', 'Blog · WobbbleFoot'], ['/blog/sample-post/', 'Notes on a character grid · WobbbleFoot'], ['/404.html', 'Page not found · WobbbleFoot'], ['/styleguide/', 'Styleguide · WobbbleFoot']]) {
  const [ctx, p] = await open(path); const t = await p.title(); const cur = await p.evaluate(() => [...document.querySelectorAll('.nav a[aria-current="page"]')].map((a) => a.textContent.trim()).join(','));
  out(t === title, `title of ${path}`, `${t}; current nav item: ${cur || 'none'}`); await ctx.close(); }

// ---- nav bar forms (4.3) and the coarse-pointer hit area (4.11)
for (const [w, rows] of [[320, 7], [359, 7], [360, 5], [519, 5], [520, 3], [1440, 3]]) { const [ctx, p] = await open('/about/', { viewport: { width: w, height: 800 } }); const h = await p.evaluate(() => document.querySelector('.nav').getBoundingClientRect().height / 22); out(h === rows, `nav bar at ${w}px`, `${h} rows, expected ${rows}`); await ctx.close(); }
{ const [ctx, p] = await open('/about/', { viewport: { width: 360, height: 800 }, hasTouch: true, isMobile: true });
  const r = await p.evaluate(() => { const coarse = matchMedia('(pointer: coarse)').matches; const a = [...document.querySelectorAll('.nav a')].filter((x) => !x.hasAttribute('aria-current')).map((x) => { const c = getComputedStyle(x, '::after'); const b = x.getBoundingClientRect(); return { t: x.textContent.trim(), h: b.height, top: c.top, bottom: c.bottom, pos: c.position }; }); return { coarse, a }; });
  out(r.coarse && r.a.every((x) => x.pos === 'absolute' && x.top === '-11px' && x.bottom === '-11px'), 'nav links on a touch screen: hit area 11px taller each side (44px)', JSON.stringify(r.a.slice(0, 2)));
  await ctx.close(); }

// ---- scramble on hover (5.4)
{ const [ctx, p] = await open('/about/');
  const link = p.locator('.nav-links a').nth(1); await link.hover(); await p.waitForTimeout(30);
  const a = await p.evaluate(() => document.getAnimations().map((x) => ({ name: x.animationName, dur: x.effect.getTiming().duration, easing: x.effect.getTiming().easing, props: [...new Set(x.effect.getKeyframes().flatMap((k) => Object.keys(k).filter((q) => !['offset', 'computedOffset', 'easing', 'composite'].includes(q))))].join('+') })).filter((x) => x.name.startsWith('sc-')));
  out(a.length === 3 && a.every((x) => x.dur === 240 && x.props === 'opacity'), 'scramble on hover: three animations of 240ms, opacity only (their steps: probe 2)', JSON.stringify(a));
  await ctx.close();
  const [c2, p2] = await open('/about/', { reducedMotion: 'reduce' }); await p2.locator('.nav-links a').nth(1).hover(); await p2.waitForTimeout(30);
  out((await p2.evaluate(() => document.getAnimations().length)) === 0, 'scramble with reduced motion: no animation'); await c2.close(); }

// ---- scroll reveals (5.5)
{ const [ctx, p] = await open('/styleguide/'); await p.waitForTimeout(300);
  const before = await p.evaluate(() => [...document.querySelectorAll('.reveal')].map((e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return { top: Math.round(r.top), wait: e.classList.contains('is-waiting'), op: c.opacity, inView: r.top < innerHeight && r.bottom > 0 }; }));
  out(before.filter((x) => x.inView).every((x) => !x.wait && x.op === '1') && before.some((x) => x.wait), 'reveal at load: nothing in the viewport is hidden; sections wholly below wait', `${before.filter((x) => x.inView).length} in view, ${before.filter((x) => x.wait).length} of ${before.length} waiting`);
  await p.evaluate(() => scrollBy(0, 900)); await p.waitForTimeout(40);
  const anim = await p.evaluate(() => document.getAnimations().filter((x) => x.animationName === 'reveal').map((x) => ({ dur: x.effect.getTiming().duration, easing: x.effect.getTiming().easing, fill: x.effect.getTiming().fill, props: [...new Set(x.effect.getKeyframes().flatMap((k) => Object.keys(k).filter((q) => !['offset', 'computedOffset', 'easing', 'composite'].includes(q))))].sort().join('+') })));
  out(anim.length > 0 && anim.every((x) => x.dur === 240 && x.props === 'opacity+transform'), 'reveal on entering: 240ms, opacity and transform (its curve: probe 2)', JSON.stringify(anim[0] || null) + ` x${anim.length}`);
  await p.waitForTimeout(500);
  const rest = await p.evaluate(() => [...document.querySelectorAll('.reveal')].filter((e) => { const r = e.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }).map((e) => ({ op: getComputedStyle(e).opacity, tf: getComputedStyle(e).transform })));
  out(rest.every((x) => x.op === '1' && x.tf === 'none'), 'reveal at rest after scrolling: full opacity, no transform', `${rest.length} sections in view`);
  await ctx.close();
  const [c2, p2] = await open('/styleguide/', { reducedMotion: 'reduce' }); await p2.waitForTimeout(200);
  out((await p2.evaluate(() => document.querySelectorAll('.reveal.is-waiting').length)) === 0, 'reveal with reduced motion: no section waits'); await c2.close(); }

// ---- page transitions (5.1): the rules the page carries
{ const [ctx, p] = await open('/about/');
  const r = await p.evaluate(() => { const txt = [...document.styleSheets].flatMap((s) => { try { return [...s.cssRules]; } catch (e) { return []; } }).map((x) => x.cssText).join('\n'); const g = (re) => (txt.match(re) || [null])[0]; return { vt: g(/@view-transition\s*{[^}]*}/), reduce: g(/@media \(prefers-reduced-motion: reduce\)\s*{\s*@view-transition\s*{[^}]*}/), old: g(/::view-transition-old\(root\)\s*{[^}]*}/), neu: g(/::view-transition-new\(root\)\s*{[^}]*}/), nav: g(/::view-transition-group\(site-nav\)[^{]*{[^}]*}/), name: getComputedStyle(document.querySelector('.nav')).viewTransitionName }; });
  out(/navigation: auto/.test(r.vt || '') && /navigation: none/.test(r.reduce || '') && /(\.12s|120ms)/.test(r.old || '') && /(\.24s|240ms)/.test(r.neu || '') && /(60ms|\.06s)/.test(r.neu || '') && /none/.test(r.nav || '') && r.name === 'site-nav', 'page transition rules: old page out in 120ms, new page in over 240ms after 60ms, nav bar not animated, none with reduced motion', JSON.stringify(r).slice(0, 420));
  await ctx.close(); }

// ---- media (1.6) and the contents block (4.13) on the post
for (const w of [360, 1440, 1920]) { const [ctx, p] = await open('/blog/sample-post/', { viewport: { width: w, height: 900 } });
  const r = await p.evaluate(() => { const imgs = [...document.querySelectorAll('.media img')].map((i) => { const q = i.getBoundingClientRect(); return [q.width, q.height]; }); const toc = document.querySelector('.toc'); const links = toc ? [...toc.querySelectorAll('a')].map((a) => a.getBoundingClientRect().top) : []; return { imgs, toc: toc ? getComputedStyle(toc).display : 'absent', gaps: [...new Set(links.slice(1).map((t, i) => t - links[i]))] }; });
  out(r.imgs.every(([iw, ih]) => iw % 10 === 0 && ih % 22 === 0) && (w >= 1500 ? r.toc === 'block' && r.gaps.join() === '44' : r.toc === 'none'), `post at ${w}px: images on whole cells; contents block ${w >= 1500 ? 'shown, links 44px apart' : 'hidden'}`, JSON.stringify(r)); await ctx.close(); }

// ---- hero: pointer (6.5), tap (6.6), idle hops (6.7), reduced motion and no script (6.8)
const heroText = (p) => p.evaluate(() => { const e = [...document.querySelectorAll('pre[data-hero]')].find((x) => getComputedStyle(x).display !== 'none'); return e.textContent; });
const diff = (a, b) => { const A = a.split('\n'), B = b.split('\n'); const d = []; for (let r = 0; r < A.length; r++) for (let c = 0; c < Math.max(A[r].length, (B[r] || '').length); c++) if (A[r][c] !== (B[r] || '')[c]) d.push([r, c]); return d; };
for (const [w, h, name, scale] of [[1440, 900, 'wide', 1], [1920, 1080, 'double-size', 2], [360, 800, 'narrow', 1]]) {
  const [ctx, p] = await open('/', { viewport: { width: w, height: h }, hasTouch: name === 'narrow' });
  await p.waitForTimeout(1500); const rest = await heroText(p);
  const box = await p.evaluate(() => { const e = [...document.querySelectorAll('pre[data-hero]')].find((x) => getComputedStyle(x).display !== 'none'); const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, live: e.getAttribute('data-live'), hidden: e.getAttribute('aria-hidden'), kids: e.children.length }; });
  out(box.hidden === 'true' && box.kids === 0, `${name} wordmark: one pre, aria-hidden, text only (T2)`, JSON.stringify(box));
  if (name !== 'narrow') {
    const px = box.x + box.w * 0.3, py = box.y + box.h * 0.5; await p.mouse.move(px, py); await p.waitForTimeout(90);
    const hot = await heroText(p); const d = diff(rest, hot); const col = 10, row = 22; const far = Math.max(0, ...d.map(([r, c]) => Math.hypot((box.x + (c + 0.5) * col - px) / col, (box.y + (r + 0.5) * row - py) / col)));
    await p.mouse.move(5, 5); await p.waitForTimeout(700); const cool = await heroText(p);
    out(d.length > 0 && far <= 4 * scale + 1 && cool === rest, `${name} wordmark under the pointer: cells thin within ${4 * scale} columns and are whole again`, `${d.length} cells changed, the farthest ${far.toFixed(1)} columns away; back at rest after 700ms: ${cool === rest}`);
    const lost = d.filter(([r, c]) => { const Q = ' ▗▖▄▝▐▞▟▘▚▌▙▀▜▛█'; const a = Q.indexOf(rest.split('\n')[r][c]), z = Q.indexOf(hot.split('\n')[r][c]); return a < 0 || z < 0 || (z & ~a) !== 0; });
    out(lost.length === 0, `${name} wordmark under the pointer: quarters are taken away and never added`, `${lost.length} cells gained ink`);
  } else {
    const px = box.x + box.w * 0.4, py = box.y + box.h * 0.3; await p.touchscreen.tap(px, py);
    let most = 0, farthest = 0; const t0 = Date.now(); let back = -1;
    while (Date.now() - t0 < 1100) { const t = await heroText(p); const d = diff(rest, t); if (d.length) { most = Math.max(most, d.length); farthest = Math.max(farthest, ...d.map(([r, c]) => Math.hypot((box.x + (c + 0.5) * 10 - px) / 10, (box.y + (r + 0.5) * 22 - py) / 10))); back = -1; } else if (most && back < 0) back = Date.now() - t0; await p.waitForTimeout(16); }
    out(most > 0 && farthest <= 8 + 2 + 1 && back > 0 && back <= 900, 'narrow wordmark after a tap: a ring that grows to 8 columns and is gone', `at most ${most} cells changed at once, the farthest ${farthest.toFixed(1)} columns from the tap; at rest again ${back}ms after the tap`);
  }
  await ctx.close(); }
{ const [ctx, p] = await open('/'); await p.waitForTimeout(1200); const rest = await heroText(p); let hops = 0, inHop = false, last = 0; const t0 = Date.now(); const times = [];
  while (Date.now() - t0 < 30500) { const t = await heroText(p); const d = diff(rest, t); if (d.length && !inHop) { inHop = true; hops++; times.push(Date.now() - t0); const cols = [...new Set(d.map(([, c]) => c))].sort((x, y) => x - y); last = [cols[0], cols[cols.length - 1]]; } else if (!d.length) inHop = false; await p.waitForTimeout(25); }
  out(hops === 3, 'idle: three hops in a page view and then none (watched 30.5s)', `${hops} hops, starting ${times.map((t) => (t / 1000).toFixed(1) + 's').join(', ')} after the wordmark was at rest; columns of the last one seen ${last}`);
  await ctx.close(); }
{ const [ctx, p] = await open('/', { reducedMotion: 'reduce' }); const first = await heroText(p); const live = await p.evaluate(() => document.querySelector('pre[data-hero]').getAttribute('data-live'));
  const box = await p.evaluate(() => { const e = [...document.querySelectorAll('pre[data-hero]')].find((x) => getComputedStyle(x).display !== 'none'); const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, op: getComputedStyle(e).opacity }; });
  await p.mouse.move(box.x + box.w * 0.3, box.y + box.h * 0.5); await p.waitForTimeout(120); const moved = await heroText(p); await p.waitForTimeout(7000); const later = await heroText(p);
  const running = await p.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
  out(live === 'reduced' && box.op === '1' && moved === first && later === first && running === 0, 'reduced motion on the home page: the resting frame at once, no reaction, no hop in 7s, nothing running', `data-live=${live}, running animations ${running}`);
  const tw = await p.evaluate(() => { const c = getComputedStyle(document.querySelector('.cursor')); return { cursorOpacity: c.opacity, cover: getComputedStyle(document.querySelector('.typewriter'), '::after').content }; });
  out(tw.cursorOpacity === '1' && (tw.cover === 'none' || tw.cover === 'normal'), 'reduced motion: the tagline is whole and the cursor solid from the first paint', JSON.stringify(tw)); await ctx.close(); }
await b.close();
