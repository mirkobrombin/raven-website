// Builds the API reference from a Raven checkout: every library a program can import from Raven, the functions each one exports,
// which of them Raven answers, and the tests in Raven's source that call each function. It reads one commit through git, so
// uncommitted work never reaches the site, and it labels only what the source proves.
//
// A function is answered as Raven's own issue triage counts it: the host registers a handler under its name, or one of Raven's
// own libraries exports it. Handlers registered under computed names are not seen here, so an unlabelled function is unknown,
// not missing.
//
//   git -C /path/to/raven fetch origin
//   RAVEN_SOURCE=/path/to/raven [RAVEN_REF=origin/main] npm run sync:reference

import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';

const source = process.env.RAVEN_SOURCE;
const ref = process.env.RAVEN_REF ?? 'origin/main';
if (!source) {
  console.error('Set RAVEN_SOURCE to a Raven checkout.');
  process.exit(1);
}

const git = (...args) => execFileSync('git', ['-C', source, ...args], { encoding: 'utf8', maxBuffer: 1 << 28 });
const commit = git('rev-parse', `${ref}^{commit}`).trim();
const date = git('show', '-s', '--format=%cs', commit).trim();
const files = git('ls-tree', '-r', '--name-only', commit).split('\n').filter(Boolean);

// Reads many files of the commit in one git process.
const read = paths => {
  const output = execFileSync('git', ['-C', source, 'cat-file', '--batch'], { input: paths.map(path => `${commit}:${path}\n`).join(''), maxBuffer: 1 << 30 });
  const contents = new Map();
  let offset = 0;
  for (const path of paths) {
    const end = output.indexOf(10, offset);
    const size = Number(output.subarray(offset, end).toString().split(' ')[2]);
    contents.set(path, output.subarray(end + 1, end + 1 + size).toString('utf8'));
    offset = end + 1 + size + 1;
  }
  return contents;
};

const libraries = [];

// Names the host answers, from every handler registered under a literal name.
const native = files.filter(path => /^native\/.*\.(cpp|h|inc)$/.test(path));
const answered = new Set();
for (const text of read(native).values())
  for (const [, name] of text.matchAll(/registry\.add\("([A-Za-z_][A-Za-z0-9_]*)"/g)) answered.add(name);

// The file name each of Raven's own libraries is built as, from the provisioning scripts that build them.
const scripts = files.filter(path => /^scripts\/provision-[\w-]+\.py$/.test(path));
const built = new Map();
for (const text of read(scripts).values()) {
  const folders = new Map([...text.matchAll(/own_(\w+) = repo \/ "native\/guest\/(raven-[\w-]+)"/g)].map(([, variable, folder]) => [variable, folder]));
  for (const match of text.matchAll(/own_(\w+) \/ "exports\.txt"/g)) {
    const named = /(?:LIBRARY|NAME) ([\w.-]+\.dll)/.exec(text.slice(match.index - 200, match.index + 600));
    const folder = folders.get(match[1]);
    if (named && folder && !built.has(folder)) built.set(folder, named[1]);
  }
}

// The system libraries: Raven answers their functions itself, under the names and numbers Windows gives them.
const system = read(['native/nt/system_exports.inc']).get('native/nt/system_exports.inc');
const arrays = new Map([...system.matchAll(/static constexpr std::string_view (\w+)\[\]\{([^}]*)\}/g)].map(([, name, body]) => [name, [...body.matchAll(/"([^"]+)"/g)].map(match => match[1])]));
for (const [, dll, array] of system.matchAll(/\{"([\w.-]+\.dll)", (\w+)\}/g))
  libraries.push({ name: dll, kind: 'system', source: 'native/nt/', exports: (arrays.get(array) ?? []).map(name => ({ name, ...(answered.has(name) ? { answered: true } : {}) })) });

// Raven's own libraries, built from native/guest: each one's export list is in its folder.
const guest = files.filter(path => /^native\/guest\/raven-[\w-]+\/(exports\.txt|[\w-]+\.def)$/.test(path));
for (const [path, text] of read(guest)) {
  const folder = path.split('/')[2];
  const file = path.split('/')[3];
  const stem = file === 'exports.txt' ? folder.replace(/^raven-/, '') : file.replace(/\.def$/, '').replace(/(32|64)$/, '');
  // Helper libraries that only Raven itself loads are not part of what programs see.
  if (stem === 'ravenhost' || stem === 'raven-rtl') continue;
  const exports = [];
  for (const line of text.split('\n')) {
    const entry = line.trim();
    if (!entry || /^(EXPORTS|LIBRARY|;)/.test(entry)) continue;
    const name = entry.split(/[\s=@]/)[0];
    if (name && !exports.some(item => item.name === name)) exports.push({ name, answered: true, ...(/\bDATA\b/.test(entry) ? { data: true } : {}) });
  }
  const name = file === 'exports.txt' ? (built.get(folder) ?? `${stem}.dll`) : `${stem}.dll`;
  const known = libraries.find(library => library.name === name && library.kind === 'raven');
  if (known) for (const item of exports) { if (!known.exports.some(other => other.name === item.name)) known.exports.push(item); }
  else libraries.push({ name, kind: 'raven', source: `native/guest/${folder}/`, exports });
}

// A function counts as tested when a test program in Raven's source calls it by name.
const tests = files.filter(path => /^testdata\/.*\.(c|cc|cpp|h)$/.test(path));
const callers = new Map();
for (const [path, text] of read(tests))
  for (const word of new Set(text.match(/[A-Za-z_][A-Za-z0-9_]{2,}/g) ?? [])) {
    if (!callers.has(word)) callers.set(word, []);
    callers.get(word).push(path);
  }
for (const library of libraries)
  for (const item of library.exports) {
    const found = callers.get(item.name);
    if (found) item.tests = found.slice(0, 5);
  }

// A library Raven both answers in the host and builds as its own DLL is one library to a program: its functions are the union.
const merged = new Map();
for (const library of libraries) {
  const known = merged.get(library.name);
  if (!known) {
    merged.set(library.name, { ...library, sources: [library.source] });
    continue;
  }
  known.kind = known.kind === 'raven' || library.kind === 'raven' ? 'raven' : 'system';
  known.sources.push(library.source);
  for (const item of library.exports) {
    const same = known.exports.find(other => other.name === item.name);
    if (!same) known.exports.push(item);
    else if (item.answered) same.answered = true;
  }
}
libraries.splice(0, libraries.length, ...[...merged.values()].map(({ source, ...library }) => library));
for (const library of libraries) library.exports.sort((a, b) => a.name.localeCompare(b.name, 'en'));
libraries.sort((a, b) => a.name.localeCompare(b.name, 'en'));

mkdirSync(new URL('../src/data/', import.meta.url), { recursive: true });
writeFileSync(new URL('../src/data/reference.json', import.meta.url), `${JSON.stringify({ commit, date, libraries })}\n`);
const total = libraries.reduce((sum, library) => sum + library.exports.length, 0);
const count = key => libraries.reduce((sum, library) => sum + library.exports.filter(item => item[key]).length, 0);
console.log(`Reference from ${commit.slice(0, 10)} (${date}): ${libraries.length} libraries, ${total} exports, ${count('answered')} answered, ${count('tests')} called by tests.`);
