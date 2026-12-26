// node scripts/make-schet.mjs [listy|vid|karty] [адрес страницы]; без аргументов – все готовые страницы.
import {sobrat} from './lib/azbuka-sborka.mjs';
import {STRANICY,naborSchet} from './lib/schet-listy.mjs';
const args=process.argv.slice(2),cmd=args.find(x=>['listy','vid','karty'].includes(x)),slug=args.find(x=>!['listy','vid','karty'].includes(x));
if(slug&&!STRANICY.includes(slug))throw Error('Нет страницы '+slug+'. Есть: '+STRANICY.join(', '));
for(const p of slug?[slug]:STRANICY){const set=await naborSchet(p);for(const c of cmd?[cmd]:['listy','vid','karty'])await sobrat(p,p,c,set);}
