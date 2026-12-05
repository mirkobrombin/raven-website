// Copies the documentation pages from a Raven checkout into the site. The pages live in Raven's docs/ folder, next to the code they
// describe, so a change and its page land in one commit. It reads one commit through git, so uncommitted work never reaches the site,
// and it gives each page the layout and the commit it was taken from.
//
//   RAVEN_SOURCE=/path/to/raven [RAVEN_REF=origin/main] npm run sync:docs

import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = process.env.RAVEN_SOURCE;
const ref = process.env.RAVEN_REF ?? 'origin/main';
if (!source) {
  console.error('Set RAVEN_SOURCE to a Raven checkout.');
  process.exit(1);
}

const sections = ['get-started', 'run-apps', 'port-and-ship', 'how-it-works', 'reference', 'contribute'];
const languages = { en: '', it: 'it/', es: 'es/' };
const site = fileURLToPath(new URL('../src/pages/', import.meta.url));
const layouts = fileURLToPath(new URL('../src/layouts/LearnDocs.astro', import.meta.url));

const git = (...args) => execFileSync('git', ['-C', source, ...args], { encoding: 'utf8', maxBuffer: 1 << 28 });
const commit = git('rev-parse', `${ref}^{commit}`).trim();
const files = git('ls-tree', '-r', '--name-only', commit, 'docs/').split('\n').filter(Boolean);

// A page is docs/<section>/... in English, or docs/<language>/<section>/... translated.
const pageOf = path => {
  const parts = path.replace(/^docs\//, '').split('/');
  const language = parts[0] in languages && parts[0] !== 'en' ? parts.shift() : 'en';
  if (!path.endsWith('.md') || !sections.includes(parts[0])) return null;
  return { language, target: join(site, languages[language], 'docs', ...parts) };
};

// The pages copied last time go first, so a page removed from Raven leaves the site too.
const generated = target => {
  const found = [];
  const walk = folder => {
    let entries = [];
    try { entries = readdirSync(folder, { withFileTypes: true }); } catch { return; }
    for (const entry of entries) {
      const path = join(folder, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.name.endsWith('.md')) found.push(path);
    }
  };
  walk(target);
  return found;
};
for (const prefix of Object.values(languages))
  for (const section of sections)
    for (const path of generated(join(site, prefix, 'docs', section))) rmSync(path);

const pages = files.map(path => ({ path, page: pageOf(path) })).filter(item => item.page);
const output = execFileSync('git', ['-C', source, 'cat-file', '--batch'], { input: pages.map(item => `${commit}:${item.path}\n`).join(''), maxBuffer: 1 << 28 });
let offset = 0;
for (const { path, page } of pages) {
  const end = output.indexOf(10, offset);
  const size = Number(output.subarray(offset, end).toString().split(' ')[2]);
  const text = output.subarray(end + 1, end + 1 + size).toString('utf8');
  offset = end + 1 + size + 1;
  if (!text.startsWith('---\n')) throw new Error(`${path}: a page starts with its front matter`);
  // A page shows the last commit that changed it, and when.
  const [changed, updated] = git('log', '-1', '--format=%H %cs', commit, '--', path).trim().split(' ');
  const layout = relative(dirname(page.target), layouts);
  mkdirSync(dirname(page.target), { recursive: true });
  writeFileSync(page.target, `---\nlayout: ${layout}\nsource: ${path}\ncommit: "${changed}"\nupdated: "${updated}"\n${text.slice(4)}`);
}

console.log(`Docs from ${commit.slice(0, 10)}: ${pages.length} pages.`);
