// Review probes on the built site, 3 of 4: every internal link answers, tab order and a visible
// focus on every stop, the post's images, scrolling regions and external links, the 404 page.
// usage: node prototypes/tools/review/probe-site-3.mjs <base url of a served build>
import { chromium } from 'playwright';
const U = process.argv[2].replace(/\/$/, '');
const out = (ok, what, detail = '') => console.log(`${ok ? 'ok  ' : 'FAIL'}  ${what}${detail ? ': ' + detail : ''}`);
const b = await chromium.launch();
const open = async (path, opts = {}) => { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark', reducedMotion: 'reduce', ...opts }); const p = await ctx.newPage(); const r = await p.goto(U + path); await p.evaluate(() => document.fonts.ready); return [ctx, p, r]; };
// every internal link on every page answers
const seen = new Set(), queue = ['/'], bad = []; let pages = 0;
while (queue.length) { const path = queue.shift(); if (seen.has(path)) continue; seen.add(path); const [ctx, p, r] = await open(path); pages++; if (!r || r.status() !== 200) bad.push(path + ' ' + (r && r.status()));
  const links = await p.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => ({ href: a.href, raw: a.getAttribute('href'), target: a.target, rel: a.rel, text: a.textContent.trim().slice(0, 30) })));
  for (const l of links) { if (l.href.startsWith(U)) { const q = l.href.slice(U.length).split('#')[0] || '/'; if (!seen.has(q) && !queue.includes(q)) queue.push(q); } else if (/^https?:/.test(l.href)) { if (l.target) bad.push('external link with a target: ' + l.href); } }
  await ctx.close(); }
out(bad.length === 0, `every internal link answers 200, and no external link has a target`, `${pages} pages reached: ${[...seen].join(' ')}` + (bad.length ? ' | ' + bad.join('; ') : ''));
// focus order and a visible focus style on the home page and the styleguide
for (const path of ['/', '/styleguide/', '/blog/sample-post/']) { const [ctx, p] = await open(path); const stops = [];
  for (let i = 0; i < 60; i++) { await p.keyboard.press('Tab'); const s = await p.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return null; /* a visually hidden checkbox shows its focus on the label text beside it (spec 4.5) */ const face = a.matches('input.vh') && a.nextElementSibling ? a.nextElementSibling : a; const c = getComputedStyle(face), sp = a.querySelector('span') ? getComputedStyle(a.querySelector('span')) : null; const r = face.getBoundingClientRect(); return { tag: a.tagName.toLowerCase() + (a.className ? '.' + String(a.className).split(' ')[0] : ''), text: (a.textContent || a.getAttribute('aria-label') || '').trim().slice(0, 22), bg: c.backgroundColor, bgi: c.backgroundImage !== 'none', outline: c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0, spanBg: sp ? sp.backgroundColor : '', visible: r.width > 1 && r.height > 1 }; }); if (!s) break; if (stops.length && s.tag === stops[0].tag && s.text === stops[0].text) break; stops.push(s); }
  const shown = (s) => s.bg === 'rgb(255, 127, 110)' || s.spanBg === 'rgb(255, 127, 110)' || s.bgi || s.outline;
  out(stops.length > 0 && stops.every((s) => s.visible && shown(s)), `${path}: every tab stop is visible and shows its focus (accent fill, frame or ring)`, `${stops.length} stops: ${stops.map((s) => s.text || s.tag).join(' > ').slice(0, 160)}` + (stops.filter((s) => !shown(s) || !s.visible).length ? ' | NOT SHOWN OR NOT VISIBLE: ' + JSON.stringify(stops.filter((s) => !shown(s) || !s.visible)) : ''));
  await ctx.close(); }
// the post: images, the scrolling regions, the external link
{ const [ctx, p] = await open('/blog/sample-post/'); const r = await p.evaluate(() => ({ imgs: [...document.querySelectorAll('img')].map((i) => ({ alt: i.alt, w: i.getAttribute('width'), h: i.getAttribute('height'), loading: i.loading, style: i.getAttribute('style') })), scroll: [...document.querySelectorAll('.scroll-x, pre.code.nowrap > code')].map((e) => ({ cls: e.className || e.tagName, tabindex: e.getAttribute('tabindex'), role: e.getAttribute('role'), label: e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') })), ext: [...document.querySelectorAll('article a[href^="http"]')].map((a) => ({ href: a.href, target: a.target, rel: a.rel, text: a.textContent })) }));
  out(r.imgs.every((i) => i.alt && i.w && i.h), 'post: every image has alt text and its size', JSON.stringify(r.imgs).slice(0, 300));
  out(r.scroll.every((s) => s.tabindex === '0' && s.role && s.label), 'post: every region that scrolls sideways can be reached by keyboard and has a name', JSON.stringify(r.scroll).slice(0, 300));
  out(r.ext.every((a) => !a.target), 'post: external links open in the same tab and are not marked', JSON.stringify(r.ext).slice(0, 200)); await ctx.close(); }
{ const [ctx, p] = await open('/404.html'); const r = await p.evaluate(() => ({ robots: document.querySelector('meta[name="robots"]')?.content, hero: document.querySelectorAll('pre[data-hero]').length, art: [...document.querySelectorAll('pre.art')].map((e) => e.getAttribute('aria-hidden')), h1: document.querySelector('h1').textContent, scripts: [...document.scripts].map((s) => (s.src ? 'src' : 'inline ' + s.textContent.length)) }));
  out(r.robots === 'noindex' && r.hero === 0 && r.art.join() === 'true', '404: noindex, no hero script target, the digits aria-hidden', JSON.stringify(r)); await ctx.close(); }
await b.close();
