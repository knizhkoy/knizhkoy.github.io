// Части людей для «Собери свою семью»: node scripts/make-lyudi.mjs. Описаны в scripts/lib/lyudi.mjs, собирает их site/js/engine/semya.js.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dannye } from './lib/lyudi.mjs';

const DIR = 'site/shablony/risunok-moya-semya/';
mkdirSync(DIR, { recursive: true });
const t = JSON.stringify(dannye());
writeFileSync(`${DIR}lyudi.json`, t);
console.log('lyudi.json', Math.round(t.length / 1024), 'КБ');
