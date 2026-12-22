import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = process.argv[2] || path.join(here, 'copy.json');
const read = file => fs.readFileSync(path.join(here, file), 'utf8');
const copy = JSON.parse(fs.readFileSync(src, 'utf8'));
const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const en = key => {
  if (!copy[key]?.en || !copy[key]?.zh) throw new Error('Missing translation: ' + key);
  return escape(copy[key].en);
};

// Ship the page with real text on first paint, even when opened directly from disk.
const html = read('template.html')
  .replace(/data-k="(\w+)"><\//g, (_, key) => `data-k="${key}">${en(key)}</`)
  .replace(/data-label="(\w+)"/g, (_, key) => `data-label="${key}" aria-label="${en(key)}"`)
  .replace('/*COPY*/{}', () => JSON.stringify(copy).replaceAll('<', '\\u003c'))
  .replace('/*STYLE*/', () => read('style.css'))
  .replace('/*SCRIPTS*/', () => read('kitchen.js') + '\n' + read('page.js'));
fs.writeFileSync(path.join(here, '..', 'index.html'), html);
console.log('built ai/index.html from', src);
