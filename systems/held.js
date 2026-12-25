/* The 13th Sign · the first thing a page does when another page has just handed over to it (#...j=<step>...).
 * The builders put this file at the very top of every packed page, before the megabytes of data, so it runs at once.
 *
 * The page we came from left its last picture in sessionStorage (Sign13.join, ../systems/sign13.js). It is shown here over everything,
 * in the same 16:9 box the scenes draw in, sharp (the canvas at full size), drifting at most 2% toward where the eye is going (a CSS
 * animation, so it keeps moving even while this page is busy loading); a bigger push enlarged it into a blur. If the wait is long, the
 * picture settles a little darker, a deliberate held frame. When this page draws its own real pictures, Sign13 lets them come up through
 * it in 0.3 s: no black between the two places.
 * In the Mac app the page we came from stays alive on top until this one is ready, so the box here starts black and the app crossfades.
 * transitions (24 Dec): in the app the next page is usually opened ahead of time and already drawn (../systems/preload13.js, inlined just
 * before this file); then the swap is a few frames and nothing here is seen. */
(function () {
  'use strict';
  var m = /[#&]j=([^&]*)/.exec(location.hash); if (!m) return;
  var d = null, page = '';
  try { page = decodeURIComponent(location.pathname.split('/').pop()); } catch (e) { /* keep '' */ }
  // a page opened ahead (../systems/preload13.js) never takes a picture meant for another page load: the app swaps the live views
  if (!window.S13PRE) try { d = JSON.parse(sessionStorage.getItem('s13.held') || 'null'); sessionStorage.removeItem('s13.held'); } catch (e) { d = null; }
  if (d && (d.to !== page || !(Date.now() - d.at < 60000))) d = null;
  var css = document.createElement('style');
  css.textContent = '#s13-held{position:fixed;inset:0;z-index:2147483000;background:#000;pointer-events:none;overflow:hidden;opacity:1}' +
    '#s13-held i{position:absolute;inset:0;margin:auto;width:min(100vw,177.78vh);height:min(56.25vw,100vh);background:center/100% 100% no-repeat;' +
    'will-change:transform;transform-origin:var(--ox,50%) var(--oy,52%);animation:s13held var(--hold,6s) cubic-bezier(.2,.6,.35,1) forwards}' +
    '#s13-held i:after{content:"";position:absolute;inset:0;background:#000;opacity:0;animation:s13dim 1.4s ease 2.5s forwards}' +
    '@keyframes s13held{from{transform:scale(1)}to{transform:scale(var(--to,1.015))}}@keyframes s13dim{to{opacity:.2}}';
  var el = document.createElement('div'); el.id = 's13-held';
  var pic = document.createElement('i'); el.appendChild(pic);
  if (d && d.img) {
    pic.style.backgroundImage = 'url(' + d.img + ')';
    // the page we left says where the eye is going (a door, the car ahead): the picture moves toward that point
    if (d.focus) { pic.style.setProperty('--ox', (d.focus[0] * 100) + '%'); pic.style.setProperty('--oy', (d.focus[1] * 100) + '%'); }
    if (d.push) pic.style.setProperty('--to', String(Math.min(+d.push || 1.015, 1.02)));   // Sign13.join.MAXPUSH
    if (d.secs) pic.style.setProperty('--hold', d.secs + 's');
  }
  (document.head || document.documentElement).appendChild(css);
  document.documentElement.appendChild(el);
  window.S13HELD = { el: el, from: decodeURIComponent(m[1]), picture: !!(d && d.img), look: d && d.look || null, t0: performance.now(), gone: false };
})();
