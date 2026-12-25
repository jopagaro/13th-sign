/* marks13.js · The 13th Sign · small things drawn in the world on the on-foot pages, plus a card and a chime (fun-extras, 24 Dec).
 *
 * The E prompt itself is fun-reactions' Interact13 (systems/interact13.js); this file only draws: marks stuck flat on a wall, a floor or the
 * underside of a seat, hidden behind walls the scene's own camera can't see through, fading with distance; and the card at the top.
 * It needs no hooks in the page's code: it reads the stage the page already has (the opening and Altair One: `active`, `eyeOf`, `cv`;
 * Siberia: `player`, `camera`, `inC`, `cv`), so a page only has to load this file. Drawn on its own canvas over the scene's, after the
 * page's frame, so it never touches the page's WebGL.
 *
 *   Marks13.add({ id, page, scene, at:[x,y,z], face:<heading>|'up'|'down', size:.26, far:9, clear:.3, draw(g, it, k, t){ ... } })
 *     clear: how far in front of the mark the wall test starts (more for a mark on something solid the camera test counts as wall)
 *     page 'opening' | 'altair' | 'siberia' (Marks13.page) · scene: the stage's scene name ('yard', 'hall', 'club', 'street'...; Siberia: 'siberia')
 *     face: the heading the mark faces (0 = +Y, PI/2 = +X), or 'up' (on a floor) / 'down' (under a seat). draw: into a 1x1 box centred on
 *     0,0 (y down) that is `size` metres across in the world; k = how visible (0..1), t = seconds.
 *   Marks13.toast({ title, sub, line, icon(g, size), ms }) · Marks13.chime() · Marks13.remove(id) · Marks13.here() → { page, scene, x, y, z }
 */
(function () {
  'use strict';
  if (window.Marks13) return;
  const PI = Math.PI;
  const path = (location.pathname || '').toLowerCase();
  const PAGE = /\/opening\//.test(path) || /schoolwalk/.test(path) ? 'opening' : /\/altair-one\//.test(path) ? 'altair' : /\/siberia\//.test(path) ? 'siberia' : '';
  const items = [];
  const I = window.Marks13 = { page: PAGE, items, add, remove, toast, chime, here, debug: false };

  function add(it) { remove(it.id); it.vis = 0; it.los = 1; it.losT = 0; items.push(it); return it; }
  function remove(id) { const i = items.findIndex(o => o.id === id); if (i >= 0) items.splice(i, 1); }

  // ------------------------------------------------------------ the page's stage
  // Each returns null while there is no picture yet.
  function stage() {
    try {
      if (typeof active !== 'undefined' && active && active.scene && typeof eyeOf === 'function') {             // opening, Altair One
        const s = active.scene;
        return { scene: active.name, p: s.player, cam: () => eyeOf(active), free: !!s.free, state: s.state,
          see: (x, y, z) => { try { return typeof s.inC0 === 'function' ? !!s.inC0(x, y, z) : true; } catch (e) { return true; } } };
      }
      if (typeof camera === 'function' && typeof player !== 'undefined' && player) {                               // Siberia
        return { scene: PAGE || 'scene', p: player, cam: camera, free: typeof free !== 'undefined' && !!free, state: typeof state !== 'undefined' ? state : 'play',
          see: (x, y, z) => { try { return typeof inC === 'function' ? !!inC(x, y, z) : true; } catch (e) { return true; } } };
      }
    } catch (e) { /* not ready */ }
    return null;
  }
  function canvas() { try { if (typeof cv !== 'undefined' && cv) return cv; } catch (e) { /* none */ } return document.getElementById('scene'); }
  function here() { const s = stage(); return s && s.p ? { page: PAGE, scene: s.scene, x: s.p.x, y: s.p.y, z: s.p.z || 0 } : null; }

  const S13 = () => window.Sign13;

  // ------------------------------------------------------------ overlay: the marks
  let ov = null, g = null, toastEl = null, lastT = 0, started = false, drew = true;
  function mount() {
    const c = canvas(); if (!c || !c.parentNode) return false;
    ov = document.createElement('canvas'); ov.className = 'i13-marks';
    ov.style.cssText = 'position:absolute;pointer-events:none;z-index:2;left:0;top:0';
    c.parentNode.insertBefore(ov, c.nextSibling); g = ov.getContext('2d');
    const host = document.getElementById('stage') || c.parentNode;
    const css = document.createElement('style'); css.textContent = CSS; document.head.appendChild(css);
    toastEl = document.createElement('div'); toastEl.className = 'i13-toast'; toastEl.innerHTML = '<canvas width="64" height="64"></canvas><div><small></small><b></b><i></i></div>'; host.appendChild(toastEl);
    return true;
  }
  const CSS = `
.i13-toast{position:absolute;left:50%;top:6.5%;transform:translate(-50%,-14px);z-index:39;pointer-events:none;opacity:0;transition:opacity .35s,transform .35s;
 display:flex;align-items:center;gap:.9em;padding:.6em 1.2em .6em .7em;background:linear-gradient(180deg,rgba(8,12,28,.86),rgba(4,6,16,.86));
 border-top:1px solid rgba(243,217,138,.75);border-bottom:1px solid rgba(243,217,138,.35);font-family:Georgia,"Times New Roman",serif;color:#eee6d0;max-width:62%}
.i13-toast.on{opacity:1;transform:translate(-50%,0)}
.i13-toast canvas{width:clamp(34px,3.6vw,52px);height:clamp(34px,3.6vw,52px);flex:none}
.i13-toast small{display:block;font-size:clamp(9px,.8vw,12px);letter-spacing:.24em;text-transform:uppercase;color:#d2ab52}
.i13-toast b{display:block;font-size:clamp(15px,1.6vw,24px);letter-spacing:.08em;text-transform:uppercase;color:#f3d98a;font-weight:600;margin:.12em 0}
.i13-toast i{display:block;font-size:clamp(11px,1.05vw,15px);font-style:italic;color:#d9d2bd}
`;

  // ------------------------------------------------------------ projection (the scene's own camera: eye, at, fov; Z up)
  function basis(c, asp) {
    const e = c.eye; let f = [c.at[0] - e[0], c.at[1] - e[1], c.at[2] - e[2]]; const l = Math.hypot(f[0], f[1], f[2]) || 1; f = f.map(v => v / l);
    let r = [f[1], -f[0], 0]; const rl = Math.hypot(r[0], r[1]) || 1e-6; r = [r[0] / rl, r[1] / rl, 0];
    const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    return { e, f, r, u, T: 1 / Math.tan((c.fov || 1) / 2), asp };
  }
  function proj(B, p, W, H) {          // → [sx, sy, depth] in overlay pixels, or null behind the eye
    const d = [p[0] - B.e[0], p[1] - B.e[1], p[2] - B.e[2]], w = d[0] * B.f[0] + d[1] * B.f[1] + d[2] * B.f[2];
    if (w < 0.08) return null;
    const x = (d[0] * B.r[0] + d[1] * B.r[1] + d[2] * B.r[2]) * B.T / B.asp / w, y = (d[0] * B.u[0] + d[1] * B.u[1] + d[2] * B.u[2]) * B.T / w;
    return [(x * 0.5 + 0.5) * W, (0.5 - y * 0.5) * H, w];
  }
  function frameOf(m) {               // the mark's own right/up/normal in the world
    const f = m.face;
    if (f === 'up') return { R: [1, 0, 0], U: [0, 1, 0], N: [0, 0, 1] };
    if (f === 'down') return { R: [1, 0, 0], U: [0, -1, 0], N: [0, 0, -1] };
    const h = +f || 0; return { R: [Math.cos(h), -Math.sin(h), 0], U: [0, 0, 1], N: [Math.sin(h), Math.cos(h), 0] };
  }
  // can the camera see the mark: every point on the way, short of the mark itself, is air the scene's own camera may stand in
  function sees(st, eye, at, N, clear) {
    const c = clear || 0.3, tip = [at[0] + N[0] * c, at[1] + N[1] * c, at[2] + N[2] * c];       // clear: metres in front of the mark not tested (a plinth's own footprint)
    const d = [tip[0] - eye[0], tip[1] - eye[1], tip[2] - eye[2]], L = Math.hypot(d[0], d[1], d[2]);
    const n = Math.max(2, Math.ceil(L / 0.3));
    for (let i = 1; i < n; i++) { const k = i / n; if (!st.see(eye[0] + d[0] * k, eye[1] + d[1] * k, eye[2] + d[2] * k)) return false; }
    return true;
  }

  // ------------------------------------------------------------ every frame (after the page's own frame: started once the page is ready)
  function frame(t) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (t - lastT) / 1000 || 0); lastT = t;
    const st = stage(), c = canvas();
    if (!st || !c || !ov) return;
    // the overlay sits exactly over the scene's canvas
    const W = Math.round(c.clientWidth * Math.min(2, window.devicePixelRatio || 1)), H = Math.round(c.clientHeight * Math.min(2, window.devicePixelRatio || 1));
    if (ov.width !== W || ov.height !== H) { ov.width = W; ov.height = H; }
    const cs = ov.style, L = c.offsetLeft + 'px', T = c.offsetTop + 'px', CW = c.clientWidth + 'px', CH = c.clientHeight + 'px';
    if (cs.left !== L) cs.left = L; if (cs.top !== T) cs.top = T; if (cs.width !== CW) cs.width = CW; if (cs.height !== CH) cs.height = CH;
    g.setTransform(1, 0, 0, 1, 0, 0); if (drew) { g.clearRect(0, 0, W, H); drew = false; }
    const p = st.p; if (!p) return;
    const S = S13(), talk = !!(S && (S.busy || (S.dialogue && S.dialogue.active)));
    let cam = null; try { cam = st.cam(); } catch (e) { cam = null; }
    const B = cam && cam.eye ? basis(cam, c.width / Math.max(1, c.height)) : null;
    for (const it of items) {
      if (it.page && it.page !== PAGE) continue;
      if (it.scene && it.scene !== st.scene) { it.vis = 0; continue; }
      let ok = true; try { ok = !it.when || it.when(); } catch (e) { ok = false; }
      const m = it; if (!B || !ok) { it.vis = Math.max(0, it.vis - dt * 3); continue; }
      const F = frameOf(m), e = B.e, toEye = [e[0] - it.at[0], e[1] - it.at[1], e[2] - it.at[2]], dist = Math.hypot(toEye[0], toEye[1], toEye[2]);
      const facing = (toEye[0] * F.N[0] + toEye[1] * F.N[1] + toEye[2] * F.N[2]) / (dist || 1);
      it.losT -= dt; if (it.losT <= 0) { it.losT = 0.12 + Math.random() * 0.05; it.los = dist < (m.far || 9) && facing > 0.05 ? (sees(st, e, it.at, F.N, m.clear) ? 1 : 0) : 0; }
      const want = it.los * Math.max(0, Math.min(1, ((m.far || 9) - dist) / 3)) * Math.min(1, facing * 4) * (talk ? 0.6 : 1);
      it.vis += (want - it.vis) * (1 - Math.exp(-dt * 7));
      if (it.vis < 0.01) continue;
      const sz = m.size || 0.22, a = proj(B, it.at, W, H); if (!a) continue;
      const pr = proj(B, [it.at[0] + F.R[0] * sz, it.at[1] + F.R[1] * sz, it.at[2] + F.R[2] * sz], W, H), pu = proj(B, [it.at[0] - F.U[0] * sz, it.at[1] - F.U[1] * sz, it.at[2] - F.U[2] * sz], W, H);
      if (!pr || !pu) continue;
      drew = true; g.save(); g.setTransform(pr[0] - a[0], pr[1] - a[1], pu[0] - a[0], pu[1] - a[1], a[0], a[1]);
      try { m.draw(g, it, it.vis, t / 1000); } catch (err) { if (I.debug) console.error(err); }
      g.restore();
    }
  }

  // ------------------------------------------------------------ toast and chime
  let toastT = 0;
  function toast(o) {
    if (!toastEl && !mount()) return;
    toastEl.querySelector('small').textContent = o.title || '';
    toastEl.querySelector('b').textContent = o.sub || '';
    const it = toastEl.querySelector('i'); it.textContent = o.line || ''; it.style.display = o.line ? '' : 'none';
    const cv2 = toastEl.querySelector('canvas'), q = cv2.getContext('2d'); q.clearRect(0, 0, 64, 64);
    if (o.icon) { cv2.style.display = ''; try { o.icon(q, 64); } catch (e) { /* icon is optional */ } } else cv2.style.display = 'none';
    toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), o.ms || 3600);
  }
  let actx = null;
  function chime() {
    try {
      if (!actx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; actx = new AC(); }
      if (actx.state === 'suspended') actx.resume();
      const t0 = actx.currentTime;
      [[1318.5, 0], [1760, 0.09], [2637, 0.18]].forEach(([f, d]) => {
        const o = actx.createOscillator(), v = actx.createGain(); o.type = 'sine'; o.frequency.value = f;
        v.gain.setValueAtTime(0, t0 + d); v.gain.linearRampToValueAtTime(0.06, t0 + d + 0.01); v.gain.exponentialRampToValueAtTime(0.0001, t0 + d + 0.9);
        o.connect(v); v.connect(actx.destination); o.start(t0 + d); o.stop(t0 + d + 1);
      });
    } catch (e) { /* sound is optional */ }
  }

  // ------------------------------------------------------------ start once the page has its picture
  function start() {
    if (started) return; if (!PAGE) return;
    const go = () => {
      if (!window.ready || !stage() || !canvas()) { setTimeout(go, 400); return; }
      if (!ov && !mount()) { setTimeout(go, 400); return; }
      started = true; requestAnimationFrame(frame);
    };
    go();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
