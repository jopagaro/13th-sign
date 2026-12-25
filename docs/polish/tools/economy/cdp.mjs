// economy, 24 Dec: a small headless-Chrome runner for the checks and the pictures. Run through docs/polish/tools/slot.sh.
//   node cdp.mjs <outdir> <steps.json>
// steps: [["go", url], ["ready", maxSeconds], ["eval", js, label?], ["wait", ms], ["key", code], ["shot", name], ["until", js, maxSeconds]]
import { spawn } from 'node:child_process'; import { writeFileSync, mkdirSync, rmSync, readFileSync } from 'node:fs'; import path from 'node:path';
const [outd, stepsF] = process.argv.slice(2); const steps = JSON.parse(readFileSync(stepsF, 'utf8')); const OUT = path.resolve(outd); mkdirSync(OUT, { recursive: true });
const exe = process.env.HOME + '/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof = '/private/tmp/claude-501/s/722965113166/scratchpad/.profile-eco' + process.pid;
const proc = spawn(exe, ['--headless', '--mute-audio', '--no-first-run', '--disable-background-networking', '--remote-debugging-pipe', '--user-data-dir=' + prof, '--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu', '--use-gl=angle', '--autoplay-policy=no-user-gesture-required', '--allow-file-access-from-files', 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
let n = 0, buf = '', sid, wait = new Map(), errs = [];
proc.stdio[4].on('data', b => { buf += b; let i; while ((i = buf.indexOf('\0')) >= 0) { const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1); if (m.id && wait.has(m.id)) { wait.get(m.id)(m.result || m.error); wait.delete(m.id); }
  else if (m.method === 'Runtime.consoleAPICalled' && /error/.test(m.params.type)) errs.push(m.params.type + ': ' + m.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 300));
  else if (m.method === 'Runtime.exceptionThrown') errs.push('exception: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).slice(0, 500)); } });
const c = (method, params = {}) => new Promise(r => { wait.set(++n, r); proc.stdio[3].write(JSON.stringify({ id: n, sessionId: sid, method, params }) + '\0'); });
const e = async x => { const r = await c('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true, userGesture: true, timeout: 20000 }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result?.value; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const KEYS = { Tab: [9, 'Tab'], Enter: [13, 'Enter'], Escape: [27, 'Escape'], ArrowUp: [38, 'ArrowUp'], ArrowDown: [40, 'ArrowDown'], ArrowLeft: [37, 'ArrowLeft'], ArrowRight: [39, 'ArrowRight'], KeyE: [69, 'e'], KeyS: [83, 's'], KeyW: [87, 'w'], KeyD: [68, 'd'] };
try {
  const { targetId } = await c('Target.createTarget', { url: 'about:blank' }); sid = (await c('Target.attachToTarget', { targetId, flatten: true })).sessionId;
  await c('Page.enable'); await c('Runtime.enable'); await c('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  for (const [k, a, b] of steps) {
    if (k === 'go') { await c('Page.navigate', { url: a }); await sleep(800); console.log('go', a.slice(0, 140)); }
    else if (k === 'ready') { const t0 = Date.now(); let ok = false; for (let i = 0; i < (a || 120) * 3; i++) { if (await e('window.ready===true').catch(() => 0)) { ok = true; break; } await sleep(330); } console.log('ready', ok, (Date.now() - t0) / 1000 + 's'); }
    else if (k === 'until') { const t0 = Date.now(); let ok = false; for (let i = 0; i < (b || 30) * 4; i++) { if (await e(a).catch(() => 0)) { ok = true; break; } await sleep(250); } console.log('until', ok, (Date.now() - t0) / 1000 + 's', a.slice(0, 80)); }
    else if (k === 'eval') { const v = await e(a).catch(x => 'ERR ' + String(x).slice(0, 300)); console.log(b || 'eval', JSON.stringify(v)); }
    else if (k === 'wait') await sleep(a);
    else if (k === 'key') { const [kc, key] = KEYS[a] || [0, a]; for (const type of ['keyDown', 'keyUp']) await c('Input.dispatchKeyEvent', { type, code: a, key, windowsVirtualKeyCode: kc, nativeVirtualKeyCode: kc }); await sleep(b || 180); }
    else if (k === 'shot') { const r = await c('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); writeFileSync(path.join(OUT, a + '.jpg'), Buffer.from(r.data, 'base64')); console.log('shot', a); }
  }
  console.log(errs.length ? 'ERRORS\n' + [...new Set(errs)].slice(0, 15).join('\n') : 'no errors');
} finally { proc.kill(); await sleep(400); rmSync(prof, { recursive: true, force: true }); }
