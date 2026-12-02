#!/usr/bin/env node
// Refresh the machine-owned lines in STATE.md, in place.
//
// STATE.md is hand-maintained: owner/cadence header, Active Loops table,
// Watch List, Budget, Safety & Gates, Worktrees. The daily triage loop only
// owns three lines, so it must never rewrite the file wholesale - doing so
// silently deleted every human-maintained section.

import { readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf('--' + name);
  return i === -1 ? '' : args[i + 1];
};

const score = opt('score') || '0';
const level = opt('level') || 'L1';
const stamp = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
const path = 'STATE.md';

const edits = [
  {
    what: 'Last run',
    re: /^\*\*Last run:\*\* .*$/m,
    to: () => '**Last run:** ' + stamp + ' (automated daily-triage workflow)',
  },
  {
    what: 'High Priority readiness',
    re: /^- Maintain loop readiness score .*\(current: \*\*[^*]+\*\*, level \*\*[^*]+\*\*\)\.?$/m,
    to: (m) =>
      m
        .replace(/current: \*\*[^*]+\*\*/, 'current: **' + score + '**')
        .replace(/level \*\*[^*]+\*\*/, 'level **' + level + '**'),
  },
  {
    what: 'Budget readiness score',
    re: /^- Readiness score: \*\*[^*]+\*\*$/m,
    to: () => '- Readiness score: **' + score + '/100 (' + level + ')**',
  },
];

const before = readFileSync(path, 'utf8');
let after = before;
const applied = [];
const missing = [];

for (const edit of edits) {
  if (!edit.re.test(after)) {
    missing.push(edit.what);
    continue;
  }
  after = after.replace(edit.re, edit.to);
  applied.push(edit.what);
}

if (after !== before) {
  writeFileSync(path, after);
}

console.log('STATE.md updated: ' + (applied.join(', ') || 'nothing'));
if (missing.length) {
  console.log('::warning::STATE.md is missing expected line(s): ' + missing.join(', '));
}

const failing = Number(opt('failing') || 0);
if (failing > 0) {
  console.log('::warning::' + failing + ' dogfood workflow(s) failing - investigate CI');
}
