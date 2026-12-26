// Готовые листы шести математических страниц, собранные из их движков.
// naborSchet(slug) возвращает LISTY, svgGlavnaya, svgKarty.

async function nabor_stolbik() {
const {NABORY_STOLBIK,gotovyeListyStolbik,pamyatkaStolbik} = await import('../../site/js/engine/stolbik-list.js');
const {vSvg} = await import('../../site/js/engine/list.js');
const {P,sheet,text} = await import('./listy.mjs');
const {naStole,vpisat} = await import('./listy-teksta.mjs');
const {tekst} = await import('./rebusy-listy.mjs');
const {karandash,stol} = await import('./stol.mjs');
const list=parts=>parts.map(p=>sheet(P,tekst(vSvg(p))));
const LISTY=[
 {id:'stolbik-pamyatka',r:'pamyatki',n:'Как решать столбиком',alt:'четыре действия в клетках, цветная',t:'Памятка цветная',listy:()=>list(pamyatkaStolbik(true))},
 {id:'stolbik-pamyatka-chb',r:'pamyatki',n:'Как решать столбиком, чёрно-белая',alt:'четыре действия в клетках без цвета',t:'Памятка чёрно-белая',listy:()=>list(pamyatkaStolbik(false))},
 ...NABORY_STOLBIK.map(q=>({id:'stolbik-'+q.id,r:q.section,n:q.nazvanie,alt:'восемь примеров, задания и решения в клетках',t:q.nazvanie+' · 8 примеров',listy:()=>list(gotovyeListyStolbik(q.id))}))
];
const memo=()=>LISTY[0].listy()[0];
const svgGlavnaya=()=>stol(naStole(100,196,188,-6,LISTY[2].listy()[0])+naStole(446,196,188,6,LISTY[5].listy()[0])+naStole(272,188,226,1,memo())+karandash(18,336,-14,'#c2185b'));
const svgKarty=()=>`<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="9" y="9" width="102" height="102" rx="3" fill="#fff" stroke="#222"/><svg x="15" y="12" width="90" height="77" viewBox="12 38 186 119">${tekst(vSvg(pamyatkaStolbik(true)[0]))}</svg>${vpisat('Столбик',60,99,12,94)}${text('4 действия',60,108,6.6,'s')}</svg>`;


return {LISTY,svgGlavnaya,svgKarty};
}

async function nabor_procenty() {
const {listyProcenty,pamyatkaProcenty,gotovyeProcenty} = await import('../../site/js/engine/procenty-list.js');
const {vSvg} = await import('../../site/js/engine/list.js');
const {P,sheet,text} = await import('./listy.mjs');
const {naStole,vpisat} = await import('./listy-teksta.mjs');
const {tekst} = await import('./rebusy-listy.mjs');
const {karandash,stol} = await import('./stol.mjs');
const pages=f=>()=>f().map(l=>sheet(P,tekst(vSvg(l))));
const LISTY=[
 {id:'procenty-pamyatka',r:'pamyatki',n:'Проценты: три вида задач',alt:'памятка с примерами, цветная',t:'Памятка цветная',listy:pages(()=>pamyatkaProcenty())},
 {id:'procenty-pamyatka-chb',r:'pamyatki',n:'Проценты: памятка чёрно-белая',alt:'три вида задач, без цвета',t:'Памятка чёрно-белая',listy:pages(()=>pamyatkaProcenty(false))},
 {id:'procenty-tablica',r:'pamyatki',n:'Таблица процентов и дробей',alt:'20 значений на одном листе',t:'Таблица процентов',listy:pages(()=>listyProcenty({vid:'tablica'}))},
 ...[['nayti-procent','Найди процент от числа'],['nayti-chislo','Найди число по проценту'],['izmenenie','На сколько процентов изменилось']].map(([id,n],i)=>({id:'procenty-'+id,r:'zadaniya',n,alt:'8 упражнений и отдельный лист ответов',t:n,listy:pages(()=>gotovyeProcenty(i,{cvet:false}))}))
];
const svgGlavnaya=()=>stol(naStole(446,196,188,6,LISTY[2].listy()[0])+naStole(100,196,188,-6,LISTY[3].listy()[0])+naStole(272,188,226,1,LISTY[0].listy()[0])+karandash(18,336,-14,'#c2185b'));
const svgKarty=()=>'<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="9" y="9" width="102" height="102" rx="3" fill="#fff" stroke="#222"/>'+text('15 % от 80',60,33,11)+text('80 : 100 · 15',60,52,10)+text('= 12',60,70,12)+vpisat('Проценты',60,94,12,92)+'</svg>';

return {LISTY,svgGlavnaya,svgKarty};
}

async function nabor_desyatichnye() {
const { listPamyatka,listRazryady,listyDesyatichnye,PECHAT_NABORY } = await import('../../site/js/engine/desyatichnye-list.js');
const { vSvg } = await import('../../site/js/engine/list.js');
const { P, sheet, text } = await import('./listy.mjs');
const { naStole, vpisat } = await import('./listy-teksta.mjs');
const { tekst } = await import('./rebusy-listy.mjs');
const { karandash, stol } = await import('./stol.mjs');
const pages=fn=>()=>fn().map(p=>sheet(P,tekst(vSvg(p))));
const I='desyatichnye-drobi';
const ids=['sravnenie-okruglenie','slozhenie-vychitanie','umnozhenie-delenie','povtorenie'];
const LISTY=[
 {id:I+'-razryady',r:'pamyatki',n:'Разряды десятичных дробей',alt:'цветная таблица с примерами и местом для цифр',t:'Разрядная таблица, цветная',listy:pages(()=>listRazryady(true))},
 {id:I+'-razryady-chb',r:'pamyatki',n:'Разряды десятичных дробей, чёрно-белая',alt:'таблица разрядов и упражнение',t:'Разрядная таблица, чёрно-белая',listy:pages(()=>listRazryady(false))},
 {id:I+'-pamyatka',r:'pamyatki',n:'Действия с десятичными дробями',alt:'четыре действия с решениями столбиком, в цвете',t:'Памятка «Действия», цветная',listy:pages(()=>listPamyatka(true))},
 {id:I+'-pamyatka-chb',r:'pamyatki',n:'Действия с десятичными дробями, чёрно-белая',alt:'четыре действия с решениями столбиком',t:'Памятка «Действия», чёрно-белая',listy:pages(()=>listPamyatka(false))},
 ...PECHAT_NABORY.map((q,i)=>({id:I+'-'+ids[i],r:'zadaniya',n:q.nazvanie+' – десятичные дроби',alt:'8 заданий в клетку, второй лист с решениями',t:q.nazvanie+', 2 листа',listy:pages(()=>listyDesyatichnye(q))}))
];
const svgGlavnaya=()=>stol(`${naStole(440,196,188,6,LISTY[6].listy()[0])}${naStole(100,196,188,-6,LISTY[0].listy()[0])}${naStole(272,188,226,1,LISTY[2].listy()[0])}${karandash(18,336,-14,'#c2185b')}`);
const svgKarty=()=>{
 const s=tekst(vSvg(listRazryady()[0]));
 return `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="9" y="9" width="102" height="102" rx="3" fill="#fff" stroke="#222" stroke-width="1"/><svg x="9" y="9" width="102" height="78" viewBox="0 36 210 160">${s}</svg><rect x="10" y="87" width="100" height="23" fill="#fff"/>${vpisat('Десятичные дроби',60,97,9.3,94)}${text('правила и задания',60,105,6.2,'s')}</svg>`;
};
for(const k of ['id','n','t'])if(new Set(LISTY.map(q=>q[k])).size!==LISTY.length)throw Error('Повтор '+k);


return {LISTY,svgGlavnaya,svgKarty};
}

async function nabor_perimetr() {
// Готовые листы страницы «Периметр и площадь». Те же части, что в решателе.
const { listyPerimetr } = await import('../../site/js/engine/perimetr-list.js');
const { vSvg } = await import('../../site/js/engine/list.js');
const { P, sheet, text } = await import('./listy.mjs');
const { naStole, vpisat } = await import('./listy-teksta.mjs');
const { tekst } = await import('./rebusy-listy.mjs');
const { karandash, stol } = await import('./stol.mjs');
const listy = o => () => listyPerimetr({...o,podpis:false}).map(q=>sheet(P,tekst(vSvg(q))));
const I='perimetr-i-ploshchad';
const level=[
 ['Периметр по клеткам','Квадраты и прямоугольники'],
 ['Площадь по клеткам','Площадь квадратов и прямоугольников'],
 ['Периметр и площадь по клеткам','Квадраты, прямоугольники и уголки'],
 ['Сложные фигуры','Уголки и треугольники']
];
const LISTY=[
 {id:I+'-formuly',r:'pamyatki',n:'Памятка с формулами',alt:'шесть фигур и формулы',t:'Формулы, цветная',listy:listy({vid:'pamyatka',cvet:true})},
 {id:I+'-formuly-chb',r:'pamyatki',n:'Памятка с формулами чёрно-белая',alt:'формулы и рисунки без цвета',t:'Формулы, чёрно-белая',listy:listy({vid:'pamyatka',cvet:false})},
 ...level.map(([n,alt],i)=>({id:I+'-kletki-'+(i+1),r:'zadaniya',n,alt:alt+', задания и ответы',t:'Уровень '+(i+1)+': '+n,listy:listy({vid:'uroven',uroven:i+1,otvety:true})})),
 {id:I+'-zadachi',r:'zadaniya',n:'Задачи словами',alt:'пять задач с местом для решения, отдельный лист ответов',t:'Задачи из жизни и ответы',listy:listy({vid:'slova',otvety:true})}
];
const odin=o=>listy(o)()[0];
const svgGlavnaya=()=>stol(naStole(420,200,180,8,odin({vid:'uroven',uroven:4}))+naStole(116,195,180,-8,odin({vid:'slova'}))+naStole(270,178,218,0,odin({vid:'pamyatka'}))+karandash(28,336,-14,'#c2185b'));
const svgKarty=()=>'<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="9" y="9" width="102" height="102" rx="3" fill="#fff" stroke="#222" stroke-width="1"/><rect x="24" y="22" width="70" height="37" fill="#fff3c9" stroke="#c2185b" stroke-width="1.6"/>'+text('a',59,68,7)+text('b',102,44,7)+text('P = 2 · (a + b)',60,79,7)+text('S = a · b',60,88,7)+vpisat('Периметр и площадь',60,102,8,96)+'</svg>';

return {LISTY,svgGlavnaya,svgKarty};
}

async function nabor_edinicy() {
// Готовые листы страницы «Единицы измерения». Сборщик make-schet.mjs использует этот модуль.
const {plakatEdinicy,KARTOCHKI_EDINICY,kartochkiEdinicy} = await import('../../site/js/engine/edinicy-list.js');
const {vSvg} = await import('../../site/js/engine/list.js');
const {P,sheet,text} = await import('./listy.mjs');
const {naStole,vpisat} = await import('./listy-teksta.mjs');
const {tekst} = await import('./rebusy-listy.mjs');
const {karandash,stol} = await import('./stol.mjs');
const s=l=>sheet(P,tekst(vSvg(l)));
const LISTY=[
 {id:'tablica-mer-cvet',r:'tablicy',n:'Таблица единиц измерения: цветная',alt:'цветной плакат А4',t:'Таблица всех мер, цветная',listy:()=>[s(plakatEdinicy(true))]},
 {id:'tablica-mer-chb',r:'tablicy',n:'Таблица единиц измерения: чёрно-белая',alt:'чёрно-белый плакат А4',t:'Таблица всех мер, чёрно-белая',listy:()=>[s(plakatEdinicy(false))]},
 ...KARTOCHKI_EDINICY.map(q=>({id:'perevedi-'+q.id,r:'zadaniya',n:'Переведи: '+q.nazvanie,alt:'12 заданий и отдельный лист ответов',t:q.nazvanie,listy:()=>[s(kartochkiEdinicy(q.id)),s(kartochkiEdinicy(q.id,true))]}))
];
const svgGlavnaya=()=>stol(naStole(110,172,180,-7,LISTY[2].listy()[0])+naStole(431,178,180,7,LISTY[3].listy()[0])+naStole(273,164,220,1,LISTY[0].listy()[0])+karandash(18,336,-14,'#c2185b'));
const svgKarty=()=>'<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="8" y="8" width="104" height="104" rx="3" fill="#fff" stroke="#222"/><rect x="15" y="17" width="90" height="18" fill="#e2f3fc" stroke="#222"/><rect x="15" y="39" width="90" height="18" fill="#fde4f1" stroke="#222"/><rect x="15" y="61" width="90" height="18" fill="#fff5c2" stroke="#222"/>'+text('1 м = 100 см',60,29,8)+text('1 кг = 1000 г',60,51,8)+text('1 ч = 60 мин',60,73,8)+vpisat('Таблица мер',60,97,10,95)+text('единицы измерения',60,106,6.5,'s')+'</svg>';
for(const k of ['id','n','t'])if(new Set(LISTY.map(q=>q[k])).size!==LISTY.length)throw Error('Повтор листа: '+k);


return {LISTY,svgGlavnaya,svgKarty};
}

async function nabor_nod_nok() {
const {gotovyeListyNodNok} = await import('../../site/js/engine/nod-nok-list.js');
const {vSvg} = await import('../../site/js/engine/list.js');
const {P,sheet,text} = await import('./listy.mjs');
const {naStole,vpisat} = await import('./listy-teksta.mjs');
const {tekst} = await import('./rebusy-listy.mjs');
const {karandash,stol} = await import('./stol.mjs');
const build=vid=>()=>gotovyeListyNodNok(vid).map(p=>sheet(P,tekst(vSvg(p))));
const def=[
 ['primes','tablicy','prostye-chisla-do-1000','Простые числа до 1000','168 чисел, цветная таблица','Простые числа до 1000'],
 ['primes-bw','tablicy','prostye-chisla-do-1000-chb','Таблица простых чисел до 1000, чёрно-белая','168 чисел без цвета','Простые числа, чёрно-белая'],
 ['memo','tablicy','nod-nok-pamyatka','Признаки делимости, НОД и НОК','цветная памятка, два способа','Памятка: делимость, НОД и НОК'],
 ['memo-bw','tablicy','nod-nok-pamyatka-chb','Памятка НОД и НОК чёрно-белая','делимость и два способа без цвета','Памятка, чёрно-белая'],
 ['divisibility','zadaniya','zadaniya-na-delimost','Задания на делимость и делители','12 заданий, второй лист с ответами','Делимость и делители: 12 заданий'],
 ['factor','zadaniya','zadaniya-prostye-mnozhiteli','Разложение на простые множители','8 заданий в клетку, второй лист с решениями','Простые множители: 8 заданий'],
 ['gcdlcm','zadaniya','zadaniya-nod-nok','НОД и НОК: задания','8 заданий на НОД и НОК, второй лист с решениями','НОД и НОК: 8 заданий']
];
const LISTY=def.map(([vid,r,id,n,alt,t])=>({id,r,n,alt,t,listy:build(vid)}));
const one=v=>build(v)()[0];
const svgGlavnaya=()=>stol(`${naStole(448,196,188,7,one('gcdlcm'))}${naStole(100,196,188,-6,one('primes'))}${naStole(275,191,228,1,one('memo'))}${karandash(20,336,-14,'#c2185b')}`);
const svgKarty=()=>{
 const q=tekst(vSvg(gotovyeListyNodNok('memo')[0].filter(p=>p.t&&p.y>=170&&p.y<=208)));
 return `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="9" y="10" width="102" height="100" rx="3" fill="#fff" stroke="#222" stroke-width="1"/><g transform="translate(9 -65) scale(.48)">${q}</g>${vpisat('НОД и НОК',60,93,10.5,94)}${text('Делимость и задания',60,103,6,'s')}</svg>`;
};

return {LISTY,svgGlavnaya,svgKarty};
}

const NABORY = {
  "stolbik": nabor_stolbik,
  "procenty": nabor_procenty,
  "desyatichnye-drobi": nabor_desyatichnye,
  "perimetr-i-ploshchad": nabor_perimetr,
  "edinicy-izmereniya": nabor_edinicy,
  "nod-i-nok": nabor_nod_nok,
};
export const STRANICY=Object.keys(NABORY);
export async function naborSchet(slug){if(!Object.prototype.hasOwnProperty.call(NABORY,slug))throw Error("Нет набора: "+slug);return NABORY[slug]();}
