import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PDFDocument} from 'pdf-lib';
import {listyPdf} from '../site/js/engine/list-pdf.js';
import {shirina} from '../site/js/engine/shirina.js';
import {BANK,KLASSY,proizvedeniya,sdelat,proverit,know,think,answers,blankBook,universal,letters} from '../site/js/engine/rabcht.js';
// Контрольный ключ по содержанию произведений, отдельный от перестановок экрана.
const KEYS={
2:[
 ['Под крышей амбара','Пять','Щавель','Две собаки','Охотник'],
 ['За печкой','Чашку','Из дощечек','Для родителей','Стали заботиться о деде'],
 ['Он был ещё мал','Отца','Мужик','Красного','Костюшка'],
 ['Дорогую чашку','Нечаянно','Никто','Признался','За честный ответ'],
 ['Воз с грузом','В облака','Назад','В воду','Остался на месте'],
 ['Пела и резвилась','Зима','К Муравью','О пище и тепле','О работе летом'],
 ['В землянке','С третьего','Нового корыта','Царицей','Разбитое корыто'],
 ['Беречь братца','Гуси-лебеди','Печку','Мышка','Печка'],
 ['На побывку','Поскупилась','Под лавкой','Крупы','В ранец'],
 ['Лиса','Манной кашей','В тарелке','Окрошку','Узкое горлышко мешало'],
 ['На работу','Козьего','Козлёнком','За купца','Слуга'],
 ['Лён','Голубые','В речку','Отец','Рубашки']
],
3:[
 ['У Африки','Из паруса','Им стало тесно','Артиллеристом','Матросы'],
 ['Домой','Шляпу','На мачту','Капитаном','Матросы'],
 ['В зверинце','К льву','Поделился кормом','Год','Она заболела и умерла'],
 ['Ведёрко','Печку с пирожком','Три','Изо льда','Сосульку'],
 ['Осенью','На юг','Прутик','Захотела похвастаться','В деревенский пруд'],
 ['В лесу','Бояться','На пенёк','Испугался и подпрыгнул','В ямке под кустом'],
 ['На Светлом','Лебедь','Соболько','Не хотел увечить её','Улетел со стаей'],
 ['Родить богатыря','В бочке','Лебедя','Гвидон','Черномор'],
 ['Зрение','Об очках','Около шести','Она не знала, как их носить','Разбила очки'],
 ['Сыр','На ели','Запах сыра','Спеть','Сыр выпал'],
 ['Себя','Медведя','Своих знакомых','Посмотреть на себя','Нет, не приняла'],
 ['Трое','Читать у могилы','Младший брат','На волшебном коне','Узнала его'],
 ['Золотые яблоки','Серый волк','Золотую клетку','Златогривого','Серый волк'],
 ['Надя','Живого слона','Заводную игрушку','В столовой','Стала бодрее']
],
4:[
 ['Кокованя','Мурёнка','На правой передней','За лошадью','Снег'],
 ['Динь-динь','Мальчик-колокольчик','Они были разной величины','Пружинка','Он видел сон'],
 ['Купцом','Аленький цветочек','Перстня','Перевели часы назад','Заколдованным принцем'],
 ['В майское утро','Съесть','Острые шипы','Больному мальчику','Сестра мальчика'],
 ['Кобылица','Два','Перо Жар-птицы','Царь-девицу','Конёк-Горбунок'],
 ['Зеркальцу','Пожалела её','Семь богатырей','Яблоко','Ветер'],
 ['Зимой','С Чечевицыным','В Америку','Жалел маму','В Гостином дворе'],
 ['Тарас','Лебедя','Соболько','Остался без родителей','Отпустил к другим лебедям'],
 ['Из Карачарова','В Чернигове','Там был разбойник','В Киев','Владимир'],
 ['Отходила в сторону','Вечером','Жулька','В дровяной сарай','Дети']
]};
test('36 произведений, по 5 вопросов, источники и эпизоды для каждого ответа',()=>{
 let n=0;for(const g of KLASSY){const books=proizvedeniya(g);assert.ok(books.length>=10);assert.equal(new Set(books.map(x=>x.id)).size,books.length);
 for(const b of books){n++;assert.ok(b.id&&b.title&&b.author&&b.genre&&b.about&&b.drawing);assert.ok(b.source?.length&&b.source.every(x=>/^https:\/\//u.test(x)));assert.equal(b.questions.length,5);assert.ok(b.events.length>=5&&b.events.length<=6);assert.ok(b.pairs.length>=2&&b.pairs.length<=4);assert.equal(b.words.length,4);
 for(const q of b.questions){assert.ok(q.q&&q.fakt);assert.equal(q.options.length,4);assert.equal(new Set(q.options.map(x=>x.toLowerCase())).size,4);assert.ok(q.answer>=0&&q.answer<4);}
 for(const arr of [b.events,b.pairs,b.words])for(const a of arr)assert.ok(a.fakt&&String(a.fakt).trim());
 for(const obj of [b.hero,b.proverb,b.write])assert.ok(obj.fakt&&String(obj.fakt).trim());
 assert.equal(b.hero.traits.length,2);assert.equal(b.hero.other.length,2);assert.equal(b.proverb.options.length,3);
 assert.equal(new Set(b.pairs.map(x=>x.hero)).size,b.pairs.length);assert.equal(new Set(b.pairs.map(x=>x.action)).size,b.pairs.length);assert.equal(new Set(b.words.map(x=>x.word)).size,4);assert.equal(new Set(b.words.map(x=>x.meaning)).size,4);
 assert.ok(!JSON.stringify(b).includes('\u2014'),b.title);
 }
 }assert.equal(n,36);
});
test('Независимый сверочный ключ 180 вопросов после перемешивания',()=>{
 for(const g of KLASSY){assert.equal(BANK[g].length,KEYS[g].length);for(let i=0;i<BANK[g].length;i++){const s=sdelat(g,BANK[g][i].id);assert.deepEqual(s.questions.map(q=>q.options[q.answer]),KEYS[g][i],s.book.title);assert.equal(new Set(s.questions.slice(0,4).map(q=>q.answer)).size,4);}}
});
test('Порядок, герои, толкования и пословицы остаются правильными после перестановок',()=>{
 for(const g of KLASSY)for(const b of BANK[g]){const s=sdelat(g,b.id);const order=[...s.eventAnswer].map(c=>s.events[letters.indexOf(c)].text);assert.deepEqual(order,b.events.map(x=>x.text));
 assert.notEqual(s.eventAnswer,letters.slice(0,b.events.length));
 s.pairs.forEach((p,i)=>{assert.equal(s.acts[p.answer],b.pairs[i].action);assert.notEqual(p.answer,i);});s.words.forEach((p,i)=>{assert.equal(s.meanings[p.answer],b.words[i].meaning);assert.notEqual(p.answer,i);});
 assert.deepEqual(s.traitAnswer.map(i=>s.traits[i]).sort(),[...b.hero.traits].sort());assert.equal(s.proverb.options[s.proverb.answer],b.proverb.options[b.proverb.answer]);}
});
test('Проверка всех ответов, пустые и неверные значения, свободные тексты не оцениваются автоматически',()=>{
 for(const g of KLASSY)for(const b of BANK[g]){
 const s=sdelat(g,b.id),a={author:s.author,genre:s.genre,questions:s.questions.map(q=>q.answer),order:s.eventAnswer.split('').join(', '),pairs:s.pairs.map(x=>x.answer),words:s.words.map(x=>x.answer),traits:s.traitAnswer,proverb:s.proverb.answer};
 const r=proverit(s,a);assert.equal(r.correct,r.total,b.title);assert.equal(proverit(s,{}).correct,0);assert.equal(proverit(s,{...a,questions:a.questions.map(x=>(x+1)%4)}).correct,r.total-5);
 assert.equal(proverit(s,{...a,order:'Я'+s.eventAnswer}).order,false);assert.equal(proverit(s,{...a,traits:[0,1,2,3]}).hero,false);
 }
 assert.equal(sdelat(1,'none').ok,false);assert.equal(proverit(sdelat(1,'none'),{}).ok,false);
});
function checkPage(parts){
 const boxes=[];for(const q of parts)if(q.t){const w=shirina(q.t,q.size,q.zhirno)*1.08;
 assert.ok(q.x>=12&&q.x+w<=198.01&&q.y>=8&&q.y<=280,[q.t,q.x+w,q.y].join(' / '));assert.ok(q.size>=5,q.t);
 const b=[q.x,q.y-q.size*.78,q.x+w,q.y+q.size*.2,q.t];
 for(const o of boxes)assert.ok(Math.min(o[2],b[2])-Math.max(o[0],b[0])<.5||Math.min(o[3],b[3])-Math.max(o[1],b[1])<.5,'Пересечение: '+b[4]+' / '+o[4]);boxes.push(b);
 }else assert.ok(q.d&&q.m.every(Number.isFinite));
}
test('Два листа А4, отдельные ключи, ширина строк с запасом 8%, без пересечения текста',()=>{
 for(const g of KLASSY)for(const b of BANK[g]){const s=sdelat(g,b.id);const first=know(s),second=think(s),key=answers(s);assert.ok(key.length>=1&&key.length<=2);[first,second,...key].forEach(checkPage);const frame=second.find(x=>x.d?.includes('h182v'));assert.ok(frame);assert.ok(Number(/h182v([\d.]+)/u.exec(frame.d)[1])>=40,b.title);}
});
test('Лист по любой книге: пустые поля, длинное название, безопасный текст',()=>{
 assert.deepEqual(blankBook(),{title:'',author:'',heroes:''});assert.equal(blankBook('<script>Книга</script>','','').title,'scriptКнигаscript');
 for(const g of KLASSY){for(const info of [blankBook(),blankBook('Книга про лес','Автор','Коля, Лена'),blankBook('Ш'.repeat(100),'Ш'.repeat(60),'Ш'.repeat(120))])universal(info,g).forEach(checkPage);}
});
test('PDF с реальными шрифтами: 36 произведений, отдельные ответы и три шаблона',async()=>{
 const fonts=['Regular','Bold'].map(x=>new Uint8Array(readFileSync(new URL('../site/fonts/PTSans-'+x+'.ttf',import.meta.url))));
 for(const g of KLASSY){
  for(const b of BANK[g]){const s=sdelat(g,b.id);for(const p of [[know(s),think(s)],answers(s)]){const pdf=await listyPdf(p,fonts,b.title);assert.ok(pdf.length>4000,b.title);assert.equal((await PDFDocument.load(pdf)).getPageCount(),p.length);}}
  const pdf=await listyPdf(universal(blankBook(),g),fonts,'Лист по любой книге');assert.ok(pdf.length>4000);assert.equal((await PDFDocument.load(pdf)).getPageCount(),1);
 }
});
