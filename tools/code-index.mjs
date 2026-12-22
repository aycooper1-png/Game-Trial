// Writes docs/code-index.md: for every part of the game's code (in the order index.html loads them), its sections and
// every top-level name (function, const, let, class) with its line. Made from the code itself, so it is never wrong.
//   node tools/code-index.mjs          write docs/code-index.md
//   node tools/code-index.mjs --check  only say whether docs/code-index.md is up to date (tests/check.mjs uses this)
// Re-run it whenever you add, move, rename or remove a top-level name or a section banner.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'docs', 'code-index.md');

export function buildIndex() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const files = [...html.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]).filter(f => f !== 'peerjs.min.js');
  files.push('game.js');
  let md = '# Code index (generated)\n\nMade by `node tools/code-index.mjs` from the code itself: do not edit by hand. Search this page for a name to '
    + 'find its file and line, or for a subject to find its section. Files are listed in the order `index.html` loads them; '
    + 'they all share one global scope. What each system does, and the rules around it, are in `docs/code-map.md`.\n\n';
  md += '| # | File | Lines | What it holds |\n|---|---|---|---|\n';
  const body = [];
  files.forEach((f, k) => {
    const lines = fs.readFileSync(path.join(ROOT, f), 'utf8').split('\n');
    const what = ((lines[1] || '').match(/^\/\/ Game Trial · \S+ · (.*)$/) || [])[1] || '';
    md += `| ${k + 1} | \`${f}\` | ${lines.length} | ${what.replace(/\|/g, '\\|')} |\n`;
    let sec = [], names = [];
    let depth = 0;
    lines.forEach((l, i) => {
      // section banners: "// ---------- title ----------" and the "// ====" blocks' title lines
      const m = l.match(/^\/\/ -{6,} (.*?) ?-*$/);
      if (m) sec.push(`- line ${i + 1}: ${m[1]}`);
      else if (/^\/\/ ={20,}$/.test(lines[i - 1] || '') && /^\/\/ \S/.test(l) && !/^\/\/ =/.test(l)) sec.push(`- line ${i + 1}: ${l.slice(3)}`);
      if (depth === 0) {
        const d = l.match(/^(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)/) || l.match(/^(?:const|let|var|class)\s+([A-Za-z_$][\w$]*)/);
        if (d) names.push(`\`${d[1]}\` ${i + 1}`);
        const multi = l.match(/^(?:const|let|var)\s+[A-Za-z_$][\w$]*\s*=[^;]*?,\s*([A-Za-z_$][\w$]*)\s*=/);
        if (multi) names.push(`\`${multi[1]}\` ${i + 1}`);
      }
      // rough brace depth, ignoring strings and comments well enough for top-level names
      const code = l.replace(/\/\/.*$/, '').replace(/(['"`])(?:\\.|(?!\1).)*\1/g, '');
      for (const ch of code) { if (ch === '{') depth++; else if (ch === '}') depth = Math.max(0, depth - 1); }
    });
    body.push(`## ${k + 1}. \`${f}\`\n\n${what}\n\n**Sections**\n\n${sec.join('\n') || '- (none)'}\n\n**Top-level names** (name, line; each list on one line, so a search shows the file):\n\n\`${f}\`: ${names.join(' · ')}\n`);
  });
  return md + '\n' + body.join('\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const md = buildIndex();
  if (process.argv.includes('--check')) {
    const same = fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8') === md;
    console.log(same ? 'docs/code-index.md is up to date' : 'docs/code-index.md is out of date: run node tools/code-index.mjs');
    process.exit(same ? 0 : 1);
  }
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, md);
  console.log('wrote', path.relative(ROOT, OUT), (md.length / 1024).toFixed(0) + ' KB');
}
