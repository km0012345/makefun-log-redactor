import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

// Fastest Log Secret Redactor: mask API keys, emails and card numbers in
// exactly the brief's order, leaving every other byte untouched.
//
// The input is handled as a latin1 string (one char per byte): every
// character the three patterns name is ASCII, and bytes >= 0x80 are
// non-word characters for \b either way, so the result is byte-identical
// to working on the decoded UTF-8 text, with no decode/encode cost and
// no risk of cutting a multi-byte character.
//
// Keys and cards use the brief's regexes (V8's search skips most of the
// text). The email regex is the slow pass -- its local-part `+` retries
// at almost every position -- so emails are found by scanning for '@'
// instead: a match must start at the beginning of the local-character
// run before an '@' (clamped to the end of the previous match, where
// the global search resumes), and its domain ends at the rightmost dot
// in the domain-character run that is followed by at least two letters,
// exactly where the greedy regex with backtracking lands. Each '@'
// scans only the runs beside it, so the pass is linear.
const LOCAL = new Uint8Array(256);
const DOMAIN = new Uint8Array(256);
const LETTER = new Uint8Array(256);
for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789._%+-') LOCAL[c.charCodeAt(0)] = 1;
for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.-') DOMAIN[c.charCodeAt(0)] = 1;
for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz') LETTER[c.charCodeAt(0)] = 1;

function maskEmails(s) {
  const n = s.length;
  let parts = null;
  let last = 0;
  let pos = 0;
  let at;
  while ((at = s.indexOf('@', pos)) !== -1) {
    let start = at;
    while (start > last && LOCAL[s.charCodeAt(start - 1)]) start--;
    if (start === at) { pos = at + 1; continue; }
    let i = at + 1;
    let dot = -1;
    while (i < n) {
      const c = s.charCodeAt(i);
      if (!DOMAIN[c]) break;
      if (c === 46 && i > at + 1 && i + 2 < n &&
          LETTER[s.charCodeAt(i + 1)] && LETTER[s.charCodeAt(i + 2)]) dot = i;
      i++;
    }
    if (dot === -1) { pos = at + 1; continue; }
    let end = dot + 1;
    while (end < n && LETTER[s.charCodeAt(end)]) end++;
    if (parts === null) parts = [];
    parts.push(s.slice(last, start), '[EMAIL]');
    last = end;
    pos = end;
  }
  if (parts === null) return s;
  parts.push(s.slice(last));
  return parts.join('');
}

// Input/output dirs come from the grader env, falling back to /input, /output.
const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir)[0];
const text = readFileSync(inDir + '/' + name, 'latin1');
const out = maskEmails(
  text.replace(/(?:sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, '[KEY]')
).replace(/\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/g, '[CARD]');
writeFileSync(outDir + '/' + (name.endsWith('.in') ? name.slice(0, -3) + '.out' : name + '.out'), out, 'latin1');
