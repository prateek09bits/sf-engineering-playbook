#!/usr/bin/env node
// Validates every skill under .claude/skills against our authoring rules.
// Usage: node tools/skills-check.js [skills-dir]
// No dependencies, no network, no AI. Exit 1 if any error; warnings do not fail.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const ARGS = process.argv.slice(2);
const LIST = ARGS.includes('--list');
const DIR = path.resolve(ARGS.find((a) => !a.startsWith('--')) || path.join(ROOT, '.claude', 'skills'));
const SCOPES = ['system', 'user'];
const SYSTEM_PREFIX = 'playbook-';
const info = [];
const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const RESERVED = ['anthropic', 'claude'];
const MAX_NAME = 64;
const MAX_DESC = 1024;
const MAX_BODY_LINES = 500;

const errors = [];
const warnings = [];
const err = (s, m) => errors.push(`${s}: ${m}`);
const warn = (s, m) => warnings.push(`${s}: ${m}`);

function parse(text) {
  const m = text.replace(/^\uFEFF/, '').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return null;
  const fm = {};
  let key = null;
  for (const line of m[1].split(/\r?\n/)) {
    const top = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (top) { key = top[1]; fm[key] = top[2].replace(/^(>|\|)[-+]?\s*$/, ''); }
    else if (key && /^\s+\S/.test(line)) fm[key] += (fm[key] ? ' ' : '') + line.trim();
  }
  return { fm, body: m[2] };
}

if (!fs.existsSync(DIR)) { console.log(`No skills directory at ${DIR}`); process.exit(0); }
const skills = fs.readdirSync(DIR, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort();

for (const s of skills) {
  const dir = path.join(DIR, s);
  const file = path.join(dir, 'SKILL.md');
  if (!fs.existsSync(file)) { err(s, 'folder has no SKILL.md (it will not load as a skill)'); continue; }
  const parsed = parse(fs.readFileSync(file, 'utf8'));
  if (!parsed) { err(s, 'SKILL.md has no frontmatter (or it does not start at the first line)'); continue; }
  const { fm, body } = parsed;

  if (!fm.name) err(s, 'frontmatter is missing "name"');
  else {
    const name = fm.name.replace(/^["']|["']$/g, '');
    if (name !== s) err(s, `name "${name}" does not match the folder "${s}"`);
    if (!NAME_RE.test(name)) err(s, 'name must be lowercase letters, digits and single hyphens');
    if (name.length > MAX_NAME) err(s, `name is longer than ${MAX_NAME} characters`);
    if (RESERVED.some((r) => name.includes(r))) err(s, 'name contains a reserved word');
  }

  const desc = (fm.description || '').replace(/^["']|["']$/g, '').trim();
  if (!desc) err(s, 'frontmatter is missing "description"');
  else {
    if (desc.length > MAX_DESC) err(s, `description is ${desc.length} characters (max ${MAX_DESC})`);
    if (/<\/?[A-Za-z][^>]*>/.test(desc)) err(s, 'description contains an angle-bracket tag');
    if (desc.length < 60) warn(s, 'description is very short; say what it does and when to use it');
    if (!/\b(use|start here|trigger|when)\b/i.test(desc)) warn(s, 'description does not say when to use the skill');
  }

  const sm = (fm.metadata || '').match(/scope:\s*([A-Za-z]+)/);
  const scope = sm ? sm[1].toLowerCase() : null;
  if (!scope) err(s, 'metadata.scope is missing (must be "system" or "user"; see docs/SKILLS.md)');
  else if (!SCOPES.includes(scope)) err(s, `metadata.scope "${scope}" must be system or user`);
  else if (scope === 'system' && !s.startsWith(SYSTEM_PREFIX)) err(s, `a system skill must be named "${SYSTEM_PREFIX}..."`);
  else if (scope === 'user' && s.startsWith(SYSTEM_PREFIX)) err(s, `a user skill must not use the "${SYSTEM_PREFIX}" prefix (it is reserved for system skills)`);

  const lines = body.split(/\r?\n/).length;
  info.push({ name: s, scope: scope || '?', lines });
  if (lines > MAX_BODY_LINES) warn(s, `body is ${lines} lines (aim under ${MAX_BODY_LINES}; move depth to references/)`);

  // referenced files must exist
  const seen = new Set();
  for (const m of body.matchAll(/`((?:references|scripts|assets)\/[^`\s]+)`/g)) {
    const rel = m[1].replace(/[.,;:)]+$/, '');
    if (/[<>*{}]/.test(rel) || seen.has(rel)) continue;
    seen.add(rel);
    const repoRoot = path.resolve(DIR, "..", "..");
    if (!fs.existsSync(path.join(dir, rel)) && !fs.existsSync(path.join(repoRoot, rel))) err(s, `references a missing file: ${rel}`);
  }
}

if (LIST) {
  for (const sc of ['system', 'user', '?']) {
    const g = info.filter((i) => i.scope === sc);
    if (!g.length) continue;
    console.log(`\n${sc === '?' ? 'NO SCOPE' : sc.toUpperCase() + ' SKILLS'} (${g.length})`);
    for (const i of g) console.log(`  ${i.name.padEnd(30)} ${i.lines} lines`);
  }
  console.log('');
}
for (const w of warnings) console.log('WARN  ' + w);
for (const e of errors) console.error('ERROR ' + e);
console.log(`skills checked: ${skills.length}, errors: ${errors.length}, warnings: ${warnings.length}`);
process.exit(errors.length ? 1 : 0);
