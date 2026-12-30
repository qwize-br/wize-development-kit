#!/usr/bin/env node
// Regenerates skills/ and .claude-plugin/marketplace.json from src/.
'use strict';
const path = require('node:path');
const { buildPortable } = require('./installer/portable-skills.js');

const root = path.resolve(__dirname, '..');
console.log(`skills/: ${buildPortable(root, root)} skills written`);
