// w3-farworld: stills of any page in headless Chrome. From the repo root, inside the slot limiter:
//   bash docs/polish/tools/slot.sh node docs/polish/tools/farworld/shoot.mjs --page <file> --ready '<js true when ready>' [--w 1280 --h 720] --out <dir> 'name|hash|js' ...
// js runs once ready; then waits --wait ms (default 1500) and shoots. A job whose js starts with /*?*/ prints its value instead.
import {spawn} from 'node:child_process'; import {writeFileSync, mkdirSync, rmSync} from 'node:fs'; import path from 'node:path';
const ROOT = process.cwd(); const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
const W = +opt('--w', 1280), H = +opt('--h', 720), OUT = path.resolve(ROOT, opt('--out', 'docs/polish/shots/farworld')), READY = opt('--ready', 'window.READY'), WAIT = +opt('--wait', 1500), PAGEF = opt('--page'), Q = opt('--query', '');
mkdirSync(OUT, {recursive: true});
const PAGE = 'file://' + encodeURI(path.resolve(ROOT, PAGEF)) + Q;
const exe = process.env.HOME + '/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof = path.join('/private/tmp/claude-501/s/722965113166/scratchpad', '.profile-fw-' + process.pid);
const proc = spawn(exe, ['--headless', '--mute-audio', '--no-first-run', '--disable-background-networking', '--remote-debugging-pipe', '--user-data-dir=' + prof, '--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu', '--use-gl=angle', '--autoplay-policy=no-user-gesture-required', 'about:blank'], {stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe']});
let n = 0, buf = '', sid; const wait = new Map, logs = [];
proc.stdio[4].on('data', b => { buf += b; let i; while ((i = buf.indexOf('\0')) >= 0) { const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1);
  if (m.id && wait.has(m.id)) { wait.get(m.id)(m.result || m.error); wait.delete(m.id); }
  if (m.method === 'Runtime.consoleAPICalled' && /error|warn/.test(m.params.type)) logs.push(m.params.type + ': ' + m.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 600));
  if (m.method === 'Runtime.exceptionThrown') logs.push('exception: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).slice(0, 800)); } });
const c = (method, params = {}) => new Promise(r => { wait.set(++n, r); proc.stdio[3].write(JSON.stringify({id: n, sessionId: sid, method, params}) + '\0'); });
const e = async x => { const r = await c('Runtime.evaluate', {expression: x, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result?.value; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
try {
  const {targetId} = await c('Target.createTarget', {url: 'about:blank'}); sid = (await c('Target.attachToTarget', {targetId, flatten: true})).sessionId;
  await c('Page.enable'); await c('Runtime.enable'); await c('Emulation.setDeviceMetricsOverride', {width: W, height: H, deviceScaleFactor: 1, mobile: false});
  let last = null;
  for (const job of args) {
    const [name, hash = '', js = ''] = job.split('|');
    const url = PAGE + (hash ? '#' + hash : '');
    if (url !== last) { await c('Page.navigate', {url}); await sleep(400); if (last && last.split('#')[0] === url.split('#')[0]) await c('Page.reload', {}); last = url;
      let ok = false; for (let i = 0; i < 480 && !(ok = await e('!!(' + READY + ')').catch(() => false)); i++) await sleep(250);
      if (!ok) { console.log('not ready:', name); console.log(logs.join('\n')); continue; } }
    if (js) { let v; try { v = await e(js); } catch (x) { console.log(name, 'js error', x.message); continue; } if (js.startsWith('/*?*/')) { console.log(name, JSON.stringify(v)); continue; } }
    await sleep(WAIT);
    const r = await c('Page.captureScreenshot', {format: 'jpeg', quality: 86});
    const f = path.join(OUT, name + '.jpg'); writeFileSync(f, Buffer.from(r.data, 'base64')); console.log('shot', path.relative(ROOT, f));
  }
  if (logs.length) console.log(logs.slice(0, 40).join('\n'));
} finally { proc.kill(); await sleep(300); rmSync(prof, {recursive: true, force: true}); }
