// node scripts/make-gram.mjs [listy|vid|karty] [папка] – готовые листы английской грамматики
import { sobrat } from './lib/azbuka-sborka.mjs';
import { nabor } from './lib/gram-listy.mjs';
import { PAGES } from '../site/js/engine/gram-dannye.js';

const [, , cmd, slug] = process.argv;
for (const id of Object.keys(PAGES)) {
  if (slug && slug !== id) continue;
  const n = await nabor(id);
  for (const c of cmd ? [cmd] : ['listy', 'vid', 'karty']) await sobrat(id, id, c, n);
}
