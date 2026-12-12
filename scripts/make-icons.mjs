// يصنع icons/icon-192.png و icon-512.png من icons/icon.svg باستعمال Edge/Chrome (headless).
// الاستعمال: npm run icons
import { execFileSync } from 'node:child_process';
import { existsSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const browsers = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
];
const exe = browsers.find(existsSync);
if (!exe) { console.error('ما لقيتش Edge ولا Chrome'); process.exit(1); }

const svgUrl = pathToFileURL(join(root, 'icons', 'icon.svg')).href;
for (const size of [192, 512]) {
  const html = join(tmpdir(), `tfadlika-icon-${size}.html`);
  writeFileSync(html, `<html><body style="margin:0;background:transparent"><img src="${svgUrl}" style="width:${size}px;height:${size}px;display:block"></body></html>`);
  const out = join(root, 'icons', `icon-${size}.png`);
  execFileSync(exe, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--default-background-color=00000000', `--window-size=${size},${size}`, `--screenshot=${out}`, pathToFileURL(html).href], { stdio: 'ignore' });
  rmSync(html, { force: true });
  console.log('✓', out);
}
