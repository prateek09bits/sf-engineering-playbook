#!/usr/bin/env node
// Builds and checks the knowledge/clouds index from each cloud's README.md frontmatter.
// Usage: node tools/sf-clouds-index.js --write | --check
// No dependencies, no network, no AI: the same input always gives the same output.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DIR = path.join(ROOT, 'knowledge', 'clouds');
const INDEX = path.join(DIR, 'README.md');
const BEGIN = '<!-- BEGIN GENERATED CLOUDS INDEX -->';
const END = '<!-- END GENERATED CLOUDS INDEX -->';
const FILES = [
  'README.md', 'architecture.md', 'configuration.md', 'security-and-permissions.md',
  'objects-and-fields.md', 'integrations-and-automation.md', 'discovery-and-audit.md'
];
const REQUIRED = ['id', 'title', 'variant', 'products', 'keywords', 'org-signals', 'confidence', 'last-reviewed'];
const VARIANTS = ['native', 'managed-package', 'both', 'generic'];
const CONFIDENCE = ['high', 'medium', 'low'];

function frontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return null;
  const out = {};
  for (const line of m[1].split(/\r?\n/)) {
    const k = line.match(/^([\w-]+):\s*(.*)$/);
    if (k) out[k[1]] = k[2].trim();
  }
  return out;
}
const list = (v) => (v || '').replace(/^\[|\]$/g, '').split(',').map((s) => s.trim()).filter(Boolean);

const errors = [];
const rows = [];
const folders = fs.existsSync(DIR)
  ? fs.readdirSync(DIR, { withFileTypes: true })
      .filter((e) => e.isDirectory() && !e.name.startsWith('_'))
      .map((e) => e.name).sort()
  : [];

for (const id of folders) {
  const base = path.join(DIR, id);
  for (const f of FILES) {
    if (!fs.existsSync(path.join(base, f))) errors.push(`${id}: missing file ${f}`);
  }
  const readme = path.join(base, 'README.md');
  if (!fs.existsSync(readme)) continue;
  const text = fs.readFileSync(readme, 'utf8');
  const fm = frontmatter(text);
  if (!fm) { errors.push(`${id}: README.md has no frontmatter`); continue; }
  for (const k of REQUIRED) if (!fm[k]) errors.push(`${id}: frontmatter missing "${k}"`);
  if (fm.id && fm.id !== id) errors.push(`${id}: frontmatter id "${fm.id}" does not match folder`);
  if (fm.variant && !VARIANTS.includes(fm.variant)) errors.push(`${id}: variant "${fm.variant}" not one of ${VARIANTS.join(', ')}`);
  if (fm.confidence && !CONFIDENCE.includes(fm.confidence)) errors.push(`${id}: confidence "${fm.confidence}" not one of ${CONFIDENCE.join(', ')}`);
  if (/[<>]/.test(text.split('\n').slice(0, 14).join('\n'))) errors.push(`${id}: README frontmatter still has template placeholders`);
  for (const f of FILES.slice(1)) {
    const p = path.join(base, f);
    if (fs.existsSync(p) && !frontmatter(fs.readFileSync(p, 'utf8'))) errors.push(`${id}: ${f} has no frontmatter`);
  }
  rows.push({ id, fm });
}

const cell = (s) => s.replace(/\|/g, '\\|');
let table;
if (rows.length === 0) {
  table = '_No clouds built yet._';
} else {
  const head = '| Cloud | Variant | Products | Requirement keywords | Org signals | Confidence | Folder |\n|---|---|---|---|---|---|---|';
  const body = rows.map(({ id, fm }) =>
    `| ${cell(fm.title || id)} | ${cell(fm.variant || '')} | ${cell(list(fm.products).join(', '))} | ` +
    `${cell(list(fm.keywords).join(', '))} | ${cell(list(fm['org-signals']).join(', '))} | ${cell(fm.confidence || '')} | ` +
    `[\`${id}/\`](${id}/README.md) |`).join('\n');
  table = `${head}\n${body}`;
}

const current = fs.readFileSync(INDEX, 'utf8');
const crlf = /\r\n/.test(current);
const i = current.indexOf(BEGIN), j = current.indexOf(END);
if (i < 0 || j < 0) { console.error('knowledge/clouds/README.md is missing the generated-index markers'); process.exit(2); }
let next = current.slice(0, i + BEGIN.length) + '\n' + table + '\n' + current.slice(j);
if (crlf) next = next.replace(/\r?\n/g, '\r\n');

const mode = process.argv[2];
if (mode === '--write') {
  if (errors.length) { console.error(errors.map((e) => 'ERROR ' + e).join('\n')); process.exit(1); }
  if (next !== current) fs.writeFileSync(INDEX, next);
  console.log(`clouds index written: ${rows.length} cloud(s)`);
} else if (mode === '--check') {
  if (next !== current) errors.push('knowledge/clouds/README.md index is out of date (run: npm run clouds:index)');
  if (errors.length) { console.error(errors.map((e) => 'ERROR ' + e).join('\n')); process.exit(1); }
  console.log(`clouds OK: ${rows.length} cloud(s), index up to date`);
} else {
  console.error('Usage: node tools/sf-clouds-index.js --write | --check');
  process.exit(2);
}
