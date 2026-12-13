// Tiny static build: src/pages/*.html + src/script.txt -> docs/
// Run: node build.mjs
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

const TABS = [
  ['index', 'Shoot'],
  ['slate', 'Slate'],
  ['gear', 'Gear'],
  ['hooks', 'Hooks'],
  ['voice', 'Voice'],
  ['rules', 'Rules'],
];
const href = (id) => (id === 'index' ? './' : id); // Cloudflare Pages serves gear.html at /gear
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// --- Reading script -------------------------------------------------------
const WPM = 130; // relaxed read-aloud pace
const GAP = 2; // seconds between paragraphs
const SETS = {
  main: 'Main clone',
  stream: 'Separate file: stream',
  whisper: 'Separate file: whisper',
};
const blocks = readFileSync('src/script.txt', 'utf8')
  .split(/^## /m)
  .slice(1)
  .map((raw) => {
    const [head, ...lines] = raw.replace(/\r/g, '').trim().split('\n');
    const [title, set, direction] = head.split('|').map((s) => s.trim());
    const paras = lines.map((l) => l.trim()).filter(Boolean);
    const words = paras.join(' ').split(/\s+/).length;
    return { title, set, direction, paras, secs: (words / WPM) * 60 + paras.length * GAP };
  });
const mins = (list) => Math.round(list.reduce((t, b) => t + b.secs, 0) / 60);

const vars = {
  SCRIPT_TOTAL: mins(blocks),
  SCRIPT_MAIN: mins(blocks.filter((b) => b.set === 'main')),
  SCRIPT_INDEX: blocks
    .map((b, i) => `<li><a href="#b${i + 1}">${esc(b.title)}</a> <span>${mins([b])} min</span></li>`)
    .join('\n'),
  SCRIPT_BLOCKS: blocks
    .map(
      (b, i) => `<section class="read" id="b${i + 1}">
<p class="set ${b.set}">${SETS[b.set]}, about ${mins([b])} min</p>
<h2>${esc(b.title)}</h2>
<p class="direction">${esc(b.direction)}</p>
${b.paras.map((p) => `<p>${esc(p)}</p>`).join('\n')}
<label class="check done"><input type="checkbox" data-k="read-${i + 1}"><span>Recorded: ${esc(b.title)}</span></label>
</section>`,
    )
    .join('\n'),
};

// --- Pages ----------------------------------------------------------------
mkdirSync('docs', { recursive: true });
const layout = readFileSync('src/layout.html', 'utf8');
const out = {};
for (const file of readdirSync('src/pages')) {
  const id = file.replace('.html', '');
  const src = readFileSync(`src/pages/${file}`, 'utf8');
  const [, title, tab, desc] = src.match(/^<!--(.*?)\|(.*?)\|(.*?)-->/);
  const nav = TABS.map(
    ([t, name]) =>
      `<a class="t-${t}" href="${href(t)}"${t === tab.trim() ? ` aria-current="${t === id ? 'page' : 'true'}"` : ''}>${name}</a>`,
  ).join('');
  const body = src.replace(/^<!--.*?-->\s*/, '');
  out[file] = layout
    .replace('{{BODY}}', () => body)
    .replaceAll('{{TITLE}}', title.trim())
    .replaceAll('{{DESC}}', desc.trim())
    .replaceAll('{{TAB}}', tab.trim())
    .replace('{{NAV}}', nav)
    .replace(/\{\{(SCRIPT_\w+)\}\}/g, (_, k) => vars[k]);
}
for (const f of ['style.css', 'app.js', 'icon.svg', 'manifest.webmanifest']) out[f] = readFileSync(`src/${f}`, 'utf8');
for (const [f, text] of Object.entries(out)) writeFileSync(`docs/${f}`, text);

// Offline cache: the version changes whenever any file changes.
const version = createHash('sha1').update(Object.values(out).join('')).digest('hex').slice(0, 10);
const files = ['./', ...Object.keys(out).filter((f) => f !== 'index.html').map((f) => f.replace('.html', ''))];
writeFileSync(
  'docs/sw.js',
  readFileSync('src/sw.js', 'utf8').replace('{{VERSION}}', version).replace('{{FILES}}', JSON.stringify(files)),
);
writeFileSync('docs/.nojekyll', '');

console.log(`built ${files.length} files, script ${vars.SCRIPT_TOTAL} min (${vars.SCRIPT_MAIN} main), cache ${version}`);
