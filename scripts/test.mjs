// اختبارات قبل النشر: npm test
// 1) فحص المحتوى  2) فحص كتابة كل ملفات JS  3) فحص ملفات JSON  4) كل ملف في sw.js موجود
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let failed = 0;
const fail = (m) => { console.error('❌ ' + m); failed++; };

execFileSync(process.execPath, [join(root, 'scripts', 'check-content.mjs')], { stdio: 'inherit' });

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const jsFiles = [...walk(join(root, 'js')), ...walk(join(root, 'scripts')), join(root, 'sw.js')].filter((f) => /\.m?js$/.test(f));
for (const f of jsFiles) {
  try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); } catch (e) { fail(`${f}\n${e.stderr}`); }
}
console.log(`✅ ${jsFiles.length} ملف JS`);

for (const f of ['manifest.webmanifest', 'vercel.json', 'package.json']) {
  try { JSON.parse(readFileSync(join(root, f), 'utf8')); } catch { fail(`JSON غالط: ${f}`); }
}

const sw = readFileSync(join(root, 'sw.js'), 'utf8');
for (const [, p] of sw.matchAll(/'\.\/([^']+)'/g)) if (!existsSync(join(root, p))) fail(`sw.js يطلب ملف موش موجود: ${p}`);

const html = readFileSync(join(root, 'index.html'), 'utf8');
for (const [, p] of html.matchAll(/(?:href|src)="(?!https?:)([^"#]+)"/g)) if (!existsSync(join(root, p))) fail(`index.html يطلب ملف موش موجود: ${p}`);

// روابط Kosay Studio داخل اللعبة: لازم حقيقية وموش فارغة
const cfg = readFileSync(join(root, 'js', 'config.js'), 'utf8');
for (const k of ['site', 'youtube']) {
  const m = cfg.match(new RegExp(k + ": '([^']*)'"));
  if (!m || !/^https:\/\/[^\s']+$/.test(m[1])) fail(`config.js: CREATOR.${k} لازم رابط https حقيقي`);
}
const creator = readFileSync(join(root, 'js', 'screens', 'creator.js'), 'utf8');
if (!creator.includes('Developed by Kosay Studio') || !creator.includes('تعرّف على Kosay Studio')) fail('creator.js: ناقص Developed by Kosay Studio ولّا زر تعرّف على Kosay Studio');
for (const f of walk(join(root, 'js'))) {
  const src = readFileSync(f, 'utf8');
  if (/href="#"|href=""|javascript:void/.test(src)) fail(`${f}: رابط فارغ`);
  if (/Qusay|Kousay/i.test(src)) fail(`${f}: اسم الاستوديو مكتوب غالط`);
}
console.log('✅ روابط Kosay Studio');

if (failed) { console.error(`\n${failed} خطأ`); process.exit(1); }
console.log('\n✅ كل الاختبارات نجحت');
