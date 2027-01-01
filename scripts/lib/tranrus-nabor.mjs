import {nabor} from './shkola-listy.mjs';
import {listy} from './chasti-lista.mjs';
import {pool} from '../../site/js/engine/tranrus.js';
import {printPage,choose} from '../../site/js/engine/tranrus-print.js';
const groups=[
 ['glasnye','Безударные гласные в корне',['glas']],
 ['cheredovanie','Чередование гласных в корне',['cher']],
 ['soglasnye','Парные и непроизносимые согласные',['par','neproiz']],
 ['zhi-shi','ЖИ–ШИ, ЧА–ЩА, ЧУ–ЩУ',['zhi']],
 ['znaki','Разделительные Ь и Ъ, Ь после шипящих',['div','shyp']],
 ['pristavki','Приставки на З и С, ПРЕ- и ПРИ-',['pref','prepri']],
 ['shipyashchie','О и Ё после шипящих',['ozh']],
 ['n-nn','Н и НН',['nn']],
 ['ne','НЕ с частями речи',['ne']],
 ['glagoly','Глаголы: -ТСЯ и -ТЬСЯ, окончания',['tsya','verb']],
 ['okonchaniya','Окончания существительных и прилагательных',['noun','adj']],
 ['slitno','Слитно, раздельно, через дефис',['join']],
 ['slovar-1-4','Словарные слова 1–4 класс',['dictlow']],
 ['slovar-5-9','Словарные слова 5–9 класс',['dicthigh']],
 ['odnorodnye','Запятые при однородных членах',['odno']],
 ['zapyatye','Запятые: сложное предложение, обращения',['slozh','obr']]
];
const sets=[];
for(const [i,[id,name,topics]] of groups.entries()){const a=choose(await pool(9,topics),2027+i);sets.push({id,n:'Тренажёр по русскому: '+name,alt:a.length+' заданий с ответами: '+name,t:name,listy:listy(()=>printPage(a,name),()=>printPage(a,name,true))});}
export const NABORY={tranrus:nabor('trenazher-po-russkomu-yazyku',sets,[2,1,0,'#234c71'],['Тренажёр по русскому','слова и предложения','<rect x="24" y="18" width="72" height="64" rx="3" stroke="#222" fill="#e5efff"/><g fill="#234c71" font-size="14" font-weight="bold"><text x="31" y="42">жи – ши</text><text x="31" y="66">ча – ща</text></g><path d="M28 50h64" stroke="#444" stroke-width="1"/>'])};
