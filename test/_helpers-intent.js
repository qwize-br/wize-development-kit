/*
 * Reads the intent routing table in wize-help/skill.md and resolves a sentence
 * by the rule written above it: whole words; case, accents and small words
 * ignored; longest phrase wins, then the first one in the sentence. It checks
 * the table, not the model that reads it. Verb forms are left to the model, so
 * the table lists the ones people use most. A "(mentoring mode)" row yields to
 * any other route.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const HELP = path.resolve(__dirname, '../src/orchestrator-skills/wize-help/skill.md');

const SMALL = new Set('o a os as um uma uns umas esse essa este esta isso do da dos das de no na the an this that of'.split(' '));

const fold = (s) => {
  const words = s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}/]+/gu, ' ').trim().split(' ');
  return ` ${words.filter(w => !SMALL.has(w)).join(' ')} `;
};

// -> [{ phrases, target, yields }] where target is a wize-* code, or null for a row
// that answers directly instead of dispatching a skill.
function readTable(file = HELP) {
  const text = fs.readFileSync(file, 'utf-8');
  const section = text.split('### Intent routing table')[1].split(/\n## /)[0];
  return section.split('\n').filter(l => l.startsWith('| "')).map((l) => {
    const cells = l.split(/(?<!\\)\|/).map(c => c.trim());
    return {
      phrases: [...cells[1].matchAll(/"([^"]+)"/g)].map(m => m[1]),
      target: (cells[2].match(/`(wize-[a-z0-9-]+)`/) || [])[1] || null,
      yields: cells[2].includes('(mentoring mode)')
    };
  });
}

// -> { target, phrase } or null when nothing matches.
function resolve(sentence, table) {
  const s = fold(sentence);
  const hits = table.flatMap(r => r.phrases.map(phrase => ({ target: r.target, yields: r.yields, phrase, key: fold(phrase), at: s.indexOf(fold(phrase)) })))
    .filter(h => h.at !== -1)
    .sort((x, y) => x.yields - y.yields || y.key.length - x.key.length || x.at - y.at);
  return hits.length ? { target: hits[0].target, phrase: hits[0].phrase } : null;
}

module.exports = { readTable, resolve, fold };
