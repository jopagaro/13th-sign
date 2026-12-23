// Stills of the built world map in headless Chrome. Run it inside the slot limiter, from the repo root:
//   bash docs/polish/tools/slot.sh node map3d/tools/shoot.mjs [--dpr 2] [--out docs/polish/map] 'name|hash|js' ...
// name: the file (name.png); hash: the page's hash (still&view=sw&night=1 ...); js: optional, run once the map is ready (MAP.*).
import {spawn} from 'node:child_process'; import {writeFileSync, mkdirSync, rmSync} from 'node:fs'; import {fileURLToPath} from 'node:url'; import path from 'node:path';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const args = process.argv.slice(2), opt = k => { const i = args.indexOf(k); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const DPR = +(opt('--dpr') || 2), OUT = path.resolve(ROOT, opt('--out') || 'docs/polish/map'), W = +(opt('--w') || 1200), H = +(opt('--h') || 700), JPG = opt('--jpg');
mkdirSync(OUT, {recursive: true});
const PAGE = 'file://' + encodeURI(path.join(ROOT, 'map3d', 'The-13th-Sign-World-Map.html'));
const exe = process.env.CHROME_HEADLESS_SHELL || process.env.HOME + '/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof = path.join('/private/tmp/claude-501/s/722965113166/scratchpad', '.profile-map3d-' + process.pid);
const proc = spawn(exe, ['--headless', '--mute-audio', '--no-first-run', '--disable-background-networking', '--remote-debugging-pipe', '--user-data-dir=' + prof, '--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu', '--use-gl=angle', 'about:blank'], {stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe']});
let n = 0, buf = '', sid; const wait = new Map, logs = [];
proc.stdio[4].on('data', b => { buf += b; let i; while ((i = buf.indexOf('\0')) >= 0) { const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1);
  if (m.id && wait.has(m.id)) { wait.get(m.id)(m.result || m.error); wait.delete(m.id); }
  if (m.method === 'Runtime.consoleAPICalled' && /error|warn/.test(m.params.type)) logs.push(m.params.type + ': ' + m.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 600));
  if (m.method === 'Runtime.exceptionThrown') logs.push('exception: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text)); } });
const c = (method, params = {}) => new Promise(r => { wait.set(++n, r); proc.stdio[3].write(JSON.stringify({id: n, sessionId: sid, method, params}) + '\0'); });
const e = async x => { const r = await c('Runtime.evaluate', {expression: x, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description); return r.result?.value; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
try {
  const {targetId} = await c('Target.createTarget', {url: 'about:blank'}); sid = (await c('Target.attachToTarget', {targetId, flatten: true})).sessionId;
  await c('Page.enable'); await c('Runtime.enable'); await c('Emulation.setDeviceMetricsOverride', {width: W, height: H, deviceScaleFactor: DPR, mobile: false});
  for (const job of args) {
    const [name, hash = '', js = ''] = job.split('|');
    await c('Page.navigate', {url: PAGE + '#' + hash}); await sleep(500); await c('Page.reload', {ignoreCache: false});
    let ok = false; for (let i = 0; i < 200 && !(ok = await e('!!(window.MAP&&MAP.ready)').catch(() => false)); i++) await sleep(250);
    if (!ok) { console.log('not ready:', name, logs.join('\n')); const t = await e('document.querySelector("#loading small")?.textContent').catch(() => ''); console.log(t); continue; }
    if (js) { const v = await e(js); if (js.startsWith('/*?*/')) { console.log(name, JSON.stringify(v)); continue; } }
    await sleep(js ? 3500 : 1200);
    const r = await c('Page.captureScreenshot', JPG ? {format: 'jpeg', quality: +JPG} : {format: 'png'});
    const f = path.join(OUT, name + (JPG ? '.jpg' : '.png')); writeFileSync(f, Buffer.from(r.data, 'base64')); console.log('shot', path.relative(ROOT, f));
  }
  if (logs.length) console.log(logs.slice(0, 30).join('\n'));
} finally { proc.kill(); await sleep(300); rmSync(prof, {recursive: true, force: true}); }
