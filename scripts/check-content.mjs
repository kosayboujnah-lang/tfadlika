// يفحص data/content.json: IDs مكرّرة، حقول ناقصة، إجابة موش موجودة في الاختيارات.
// الاستعمال: npm run check
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const db = JSON.parse(readFileSync(join(root, 'data', 'content.json'), 'utf8'));
const errors = [];
const ids = new Set();
const required = { riddles: ['content', 'answer', 'options', 'hint'], jokes: ['content', 'answer'], proverbs: ['start', 'end', 'explanation'], words: ['content', 'answer', 'example'], culture: ['content', 'answer', 'options'] };

for (const [key, fields] of Object.entries(required)) {
  for (const it of db[key] || []) {
    if (!it.id) errors.push(`${key}: عنصر بلا id`);
    if (ids.has(it.id)) errors.push(`${key}: id مكرّر ${it.id}`);
    ids.add(it.id);
    if (!['easy', 'medium', 'hard'].includes(it.difficulty)) errors.push(`${it.id}: difficulty غالطة`);
    for (const f of fields) if (it[f] === undefined || it[f] === '') errors.push(`${it.id}: ناقص ${f}`);
    if (it.options && !it.options.includes(it.answer)) errors.push(`${it.id}: الإجابة موش في الاختيارات`);
    if (it.options && new Set(it.options).size !== it.options.length) errors.push(`${it.id}: اختيارات مكرّرة`);
    if (key === 'proverbs' && `${it.start} ${it.end}` !== it.content) errors.push(`${it.id}: start + end ≠ content`);
  }
  console.log(`${key}: ${(db[key] || []).length}`);
}
if (errors.length) { console.error('\n❌ أخطاء:\n' + errors.join('\n')); process.exit(1); }
console.log('\n✅ المحتوى سليم');
