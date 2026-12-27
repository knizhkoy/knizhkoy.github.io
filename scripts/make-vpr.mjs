import {sobrat} from './lib/azbuka-sborka.mjs';
import {PAGES,OVERVIEW} from '../site/js/engine/vpr-dannye.js';
import {bundle} from './lib/vpr-listy.mjs';
const ids=[OVERVIEW,...Object.keys(PAGES)], modes=['listy','vid','karty'];
const args=process.argv.slice(2),onlyMode=args.find(x=>modes.includes(x)),onlyPage=args.find(x=>ids.includes(x));
if(args.some(x=>!modes.includes(x)&&!ids.includes(x)))throw Error('Укажите listy, vid или karty и, при необходимости, папку ВПР.');
// Общий сборщик одновременно создаёт вид листа, главную картинку и картинку каталога.
const stages=onlyMode?[onlyMode==='karty'?'vid':onlyMode]:['listy','vid'];
for(const id of ids){if(onlyPage&&id!==onlyPage)continue;for(const c of stages)await sobrat(id,id,c,bundle(id));}
