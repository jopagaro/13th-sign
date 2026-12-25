/* The 13th Sign · walk-and-talk (fun-walktalk, 24 Dec 2026).
 * A conversation that plays while he walks: the player keeps control, whoever is with him keeps pace (the page moves them), the lines go
 * on by themselves. Bully and GTA: nobody stops to talk on the way somewhere. Same dialogue ids and words as before.
 *
 *   WalkTalk.play(id, {
 *     near:    () => bool        whoever talks is within earshot. Apart, the talk waits at the end of the line it is on
 *     gate:    { cue: () => bool } that beat (or line number) waits for this: a place he must have reached ('aria-looks-in' at the car)
 *     catchup: [{ who, text }]   said once he has kept them waiting about 3 s (one per wait, two at most), then the talk goes on
 *     onLine(who, line, i, info) as Sign13.dialogue.play (cue beats too; info.skipped on a skip)
 *     drop:    15                seconds kept waiting (after any catch-up line) before the rest is dropped, as if skipped
 *     gait:    'walk'            Sign13.gait while it plays (walking pace by default, Shift runs); null leaves it alone
 *   })  -> Promise { skipped }, like Sign13.dialogue.play
 *   WalkTalk.active               the talk going on, or null; .on(id) true while that one plays
 *
 * Needs systems/sign13.js's walk option (dialogue.play(id, { walk: true, hold })): Sign13.busy stays false, the scene keeps WASD, E, Space,
 * Shift and Tab; Enter hurries a line, Esc or X skips the talk (the named flag dlg.<id> is set as usual). Without it, it plays as a plain talk.
 */
(function (root) {
  'use strict';
  const now = () => (root.performance ? root.performance.now() : Date.now());
  const W = root.WalkTalk = {
    active: null,
    on(id) { return !!W.active && (!id || W.active.id === id); },
    play(id, o) {
      o = o || {};
      const S = root.Sign13;
      if (!S || !S.dialogue) return Promise.resolve({ skipped: true });
      const script = typeof id === 'string' ? ((root.Sign13Data || {}).dialogue || {})[id] : id;
      // gates go by the line itself (a catch-up line put in moves the numbers on): a key is a cue's name, or a line's number
      const gates = new Map();
      if (o.gate && Array.isArray(script)) for (const k in o.gate) { const L = /^\d+$/.test(k) ? script[k] : script.find(l => l.cue === k); if (L) gates.set(L, o.gate[k]); }
      const st = { id, o, wait: 0, said: 0, spoke: false, last: now(), gait: S.gait };
      if (o.gait !== null) S.gait = o.gait || 'walk';
      W.active = st;
      const hold = () => {
        const t = now(), dt = Math.min(0.1, (t - st.last) / 1000); st.last = t;
        const r = S.dialogue.runner; if (!r) return false;
        const L = r.line(), next = r.i + 1, g = gates.get(r.lines[next]);
        const held = (o.near && !o.near()) || (g && !g());
        if (!held) { st.wait = 0; st.spoke = false; return false; }
        // a catch-up line gets said in full, and then stays up while they still wait for him
        if (L && L.catchup) return r.state === 'wait' && r.t >= (L.auto || 0) - 60;
        st.wait += dt;
        // left behind for good (he went somewhere else): the rest is dropped, as if skipped
        if (st.wait > (o.drop || 15) + (st.spoke ? 3 : 0)) { S.dialogue.skip(); return true; }
        // kept waiting: one short line from them, put in after this one (Sign13's walk copy of the script is its own)
        if (st.wait > 3 && !st.spoke && st.said < 2 && o.catchup && o.catchup.length && r.state === 'wait') {
          const c = o.catchup[st.said % o.catchup.length]; st.spoke = true; st.said++;
          r.lines.splice(next, 0, { who: c.who, text: c.text, catchup: true, auto: 1400 });
          return false;
        }
        return true;
      };
      const end = res => {
        if (W.active === st) W.active = null;
        if (o.gait !== null && S.gait === (o.gait || 'walk')) S.gait = st.gait;
        return res;
      };
      let p;
      try { p = S.dialogue.play(id, { walk: true, hold, onLine: o.onLine }); }
      catch (err) { end(); return Promise.reject(err); }
      return p.then(end, e => { end(); throw e; });
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
