// Каталог всех листов для поиска на /shablony/: site/shablony/katalog.json. Запуск: node scripts/make-katalog.mjs после правки карточек.
// Берёт карточки прямо со страниц, поэтому вручную ничего вписывать не надо.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { posix } from 'node:path';
import { DIKTANTY } from './lib/kletochki.mjs';

const ROOT = new URL('../site/shablony/', import.meta.url);
// Слова, по которым лист должен находиться, хотя на карточке их нет
const TAGS = {
  'beregite-rasteniya/': 'книжка-малышка школа 3 класс окружающий мир',
  'beregite-zhivotnyh/': 'книжка-малышка школа 3 класс окружающий мир',
  'knizhki-malyshki/': 'книжка-малышка шаблон школа школьнику сложить из одного листа',
  'krasnaya-kniga/': 'книжка-малышка школа окружающий мир животные',
  'detskiy-sad/': 'детский сад воспитателю дошкольнику группа малышам',
  'gramoty/': 'грамота диплом награда конкурс школа детский сад',
  'graficheskiy-diktant/': 'графический диктант по клеточкам под диктовку стрелки дошкольнику 5 лет 6 лет 7 лет подготовка к школе детский сад школа 1 класс',
  'risunki-po-kletochkam/': 'рисунок рисунки по клеточкам клетка тетрадь схема по номерам пиксель школа',
  'zadaniya/': 'занятия занятие задания для дошкольников детей 4 года 5 лет 6 лет 7 лет комплект занималка книжка подготовка к школе детский сад развивающие логика',
  'foto-po-kletochkam/': 'фото рисунок по клеточкам из фото по номерам раскраска своё фото пиксели сделать онлайн подарок',
  'raskraski-po-nomeram/': 'раскраска по номерам цифрам номера цвета для детей картина',
  'bumazhnaya-kukla/': 'бумажная кукла куклы с одеждой одежда для вырезания вырезать наряды платья раскраска девочкам мальчикам',
  'soedini-po-tochkam/': 'соедини по точкам точки цифры числа по порядку счёт рисунок дошкольнику подготовка к школе занятия',
  'raskraski-bukvy/': 'раскраска буквы буква азбука алфавит учим буквы звуки дошкольнику подготовка к школе логопед',
  'raskraski-cifry/': 'раскраска цифры цифра числа счет до 10 учим цифры дошкольнику подготовка к школе',
  'shtrihovka/': 'штриховка штриховки штрихи линии подготовка руки к письму мелкая моторика дошкольнику подготовка к школе занятия',
  'razvitie-rechi/': 'развитие речи предлоги на под за между антонимы противоположности скажи наоборот составь рассказ по картинкам серия картинок что сначала что потом один много назови ласково кто что делает рассказ по картинке звуки логопед логопедические занятия воспитателю дошкольнику детский сад 4 года 5 лет 6 лет',
  'slogi/': 'слоги слоговая таблица читаем по слогам чтение учимся читать буквы карточки азбука букварь дошкольнику подготовка к школе 1 класс школа',
  'naydi-lishnee/': 'найди лишнее лишний предмет четвёртый лишний продолжи ряд логика внимание дошкольнику малышам 4 года 5 лет 6 лет детский сад',
  'lishnee-slovo/': 'найди лишнее слово лишнее слово 1 класс 2 класс русский язык логика чтение однокоренные слова части речи слоги буквы с ответами школа',
  'sostav-chisla/': 'состав числа домики карточки математика счёт дошкольнику подготовка к школе 1 класс школа',
  'primery-1-klass/': 'примеры сложение вычитание математика счёт 1 класс 2 класс школа школьнику карточки',
  'labirinty/': 'лабиринт лабиринты найди дорогу дошкольнику логика внимание детский сад',
  'list-v-lineyku/': 'лист в линейку разлинованный тетрадный линованный бумага пустой бланк школа',
  'list-v-kletku/': 'лист в клетку тетрадный разлинованный клетчатый бумага пустой бланк школа',
  'matematicheskie-raskraski/': 'раскраска математическая математика с примерами реши и раскрась школа школьнику',
  'kalendari-2027/': 'календарь 2027 год праздники выходные',
  'maski/': 'маска зверя карнавал утренник сказка театр вырезать детский сад',
  'novyy-god/': 'новый год зима праздник ёлка дед мороз снежинка окно утренник',
  'otkrytka-23-fevralya/': 'открытка праздник папе дедушке 23 февраля подарок',
  'otkrytki-raskraski/': 'открытка открытки раскраска поздравление с новым годом с днем рождения маме папе бабушке дедушке солдату учителю воспитателю своими руками',
  'otkrytka-8-marta/': 'открытка праздник маме бабушке 8 марта весна подарок',
  'papki-peredvizhki/': 'папка-передвижка детский сад воспитателю родителям уголок стенд',
  'pismo-dedu-morozu/': 'новый год зима праздник письмо дед мороз конверт',
  'propisi/': 'прописи буквы цифры азбука обводить пунктир дошкольнику подготовка к школе',
  'raskraski/': 'раскраска раскрасить картинка детям детский сад',
  'raspisanie-urokov/': 'расписание уроков школа школьнику',
  'tablica-umnozheniya/': 'таблица умножения математика примеры школа школьнику 2 класс 3 класс',
  'vyrezalki/': 'вырезать вырезалки ножницы из бумаги поделка шаблон',
};
// Не файлы, а страницы, где лист делают под себя
const TOOLS = [
  ['primery-1-klass/', 'Примеры до 10, до 20 и до 100', 'каждый раз новые, с ответами', 'primery-1-klass/list-primery-do-10.webp', 'примеры сложение вычитание математика 1 класс 2 класс школа генератор варианты'],
  ['labirinty/', 'Свой лабиринт', 'выберите сложность и героя', 'labirinty/labirint-srednie-1.webp', 'лабиринт лабиринты дошкольнику логика детский сад'],
  ['propisi/', 'Пропись с именем ребёнка', 'впишите имя', 'propisi/propisi-bukvy.webp', 'прописи буквы имя обводить дошкольнику'],
  ['maski/', 'Маски зверей: набор для группы', 'выберите зверей и крепление', 'maski/maska-lisa.webp', 'маска утренник сказка теремок колобок репка вырезать детский сад'],
  ['gramoty/', 'Грамота с именем', 'впишите имя и за что', 'gramoty/gramota-klassicheskaya.webp', 'грамота диплом благодарность сертификат награда'],
  ['tablica-umnozheniya/', 'Примеры на умножение и деление', 'каждый раз новые, с ответами', 'tablica-umnozheniya/tablica-umnozheniya.webp', 'математика тренажёр школа'],
  ['../kalendar-2027/', 'Календарь со своими фото', 'на год или по месяцам', 'kalendari-2027/kalendar-2027-s-kartinkami.webp', 'календарь 2027 фото фотографии'],
  ['../knizhka-iz-lista/', 'Книжка-малышка из своих картинок', 'своё название и имя', 'knizhka-malyshka-novyy-god-v-moey-seme.webp', 'книжка фото рисунки'],
  ['../kartinka-na-neskolko-listov-a4/', 'Плакат из листов А4', 'любая картинка крупно', 'raskraski/raskraska-lev.webp', 'плакат большой на стену'],
];
const THEME = { pasha: 'пасха пасхальные светлая пасха христос воскрес весна праздник', may9: '9 мая день победы парад ветеран праздник весна', vesna: 'весна весенняя март апрель май тема недели времена года', kotiki: 'котики кошки котята кошечка животные', eda: 'еда продукты овощи фрукты ягоды грибы сладости осень огород тема недели', loshadi: 'лошадь лошади лошадка конь кони пони жеребёнок животные ферма', rusalki: 'русалка русалки русалочка море сказка девочкам волшебство', nasekomye: 'насекомое насекомые жук жуки букашки лето весна окружающий мир тема недели', doma: 'дом дома домик город деревня комнаты мебель тема недели мой дом', fei: 'фея феи волшебница волшебство крылья девочкам', dedmoroz: 'дед мороз снегурочка новый год новогодняя подарки зима', elka: 'ёлка елка новый год новогодняя игрушка игрушки шар шарик украсить', kozochki: 'коза козочка козлёнок козлята символ года 2027 год козы новый год новогодняя', snegoviki: 'снеговик снеговики зима новый год новогодний', mandaly: 'мандала мандалы узор узоры круг антистресс для взрослых успокоиться', derevya: 'дерево деревья лес природа листья осень тема недели', poezda: 'поезд поезда паровоз вагон железная дорога транспорт мальчикам', samolety: 'самолет самолеты авиация небо транспорт мальчикам', goda67: '6 лет 7 лет шесть семь подготовительная группа первоклассник', denrozhdeniya: 'день рождения с днем рождения поздравление праздник торт шарики подарок открытка', roboty: 'робот роботы мальчикам техника будущее', edinorogi: 'единорог единороги девочкам волшебство', sobaki: 'собака собаки щенок щенки пёс животные питомцы', princessy: 'принцесса принцессы сказка девочкам', cvetochki: 'цветы цветок цветочки весна лето', fev23: '23 февраля день защитника отечества папе дедушке военные', mart8: '8 марта женский день маме бабушке весна', maslenica: 'масленица блины проводы зимы народный праздник', goda34: '3 года 4 года 3-4 года младшая группа', goda45: '4 года 5 лет 4-5 лет средняя группа', goda78: '7 лет 8 лет 7-8 лет 1 класс 2 класс', devochkam: 'для девочек девочкам', malchikam: 'для мальчиков мальчикам', sport: 'спорт спортсмен тема недели физкультура', zima: 'зима зимняя тема недели снег зимние забавы', kosmos: 'космос тема недели день космонавтики 12 апреля', podvodnyy: 'море морские жители рыба тема недели лето', piraty: 'пираты тема недели праздник море сокровища', novyygod: 'новый год 2027 новогодняя новогодние зима праздник ёлка дед мороз символ года козочка коза', goda: 'времена года', malysham: 'малышам 2 года 3 года простая крупная', starshim: '5 лет 6 лет 7 лет дошкольникам старшая подготовительная группа', uzory: 'антистресс для взрослых взрослым подросткам узоры сложная сложные подробная релакс', lesnye: 'животные звери лес', ferma: 'животные ферма домашние', pitomcy: 'животные питомцы', dikie: 'животные звери африка зоопарк', more: 'животные море морские рыба', dinozavry: 'динозавр', mashiny: 'машина техника транспорт мальчикам', skazki: 'сказка сказки русские народные чтение', pushkin: 'сказка сказки пушкин царь салтан рыбак и рыбка', volshebstvo: 'сказка волшебство девочкам', professii: 'профессии', prazdniki: 'праздник открытка 8 марта 23 февраля 9 мая 1 сентября масленица пасха маме папе', zimptitsy: 'животные птицы зимующие зима окружающий мир тема недели', pticy: 'животные птицы перелётные весна окружающий мир', sever: 'животные звери север антарктида', cvety: 'цветы насекомые весна лето' };
const KIND = { 'knizhki-malyshki/': 'книжка-малышка', 'papki-peredvizhki/': 'папка-передвижка' }; // иначе «Безопасная зима» встречается дважды без различия
const LEVEL = { 'do-10': 'примеры до 10', 'do-20': 'примеры до 20', umnozhenie: 'таблица умножения' };
const MAZE = { prostye: 'простой, 4–5 лет', srednie: 'средний, 5–6 лет', slozhnye: 'сложный, 6–7 лет', trudnye: 'трудный, от 8 лет', figura: 'фигура, от 6 лет' };
const plain = (s = '') => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const pick = (s, re) => (s.match(re) || [])[1];

export function buildCatalog() {
  const out = TOOLS.map(([u, t, w, i, g]) => ({ u, t, w, i, g, p: 1 }));
  const last = 'knizhki-malyshki/'; // пустые бланки — в конце: сначала готовые задания
  const dirs = readdirSync(ROOT, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(new URL(`${d.name}/index.html`, ROOT))).map((d) => `${d.name}/`).sort((a, b) => (a === last) - (b === last) || (a < b ? -1 : 1));
  // Сами разделы: название — из заголовка страницы, подпись и картинка — с карточки раздела
  const library = readFileSync(new URL('index.html', ROOT), 'utf8');
  const nameOf = (html) => plain(pick(html, /<h1>([\s\S]*?)<\/h1>/)).split(':')[0];
  for (const dir of dirs) {
    const html = readFileSync(new URL(`${dir}index.html`, ROOT), 'utf8');
    const [, i, w] = library.match(new RegExp(`<a href="${dir}"><img src="([^"]+)"[^>]*><b>[^<]*</b><span>([^<]*)</span>`)) ?? [];
    if (i) out.push({ u: dir, t: nameOf(html), w, i, g: TAGS[dir], p: 2 });
    if (dir !== 'raskraski/') continue;
    for (const d of readdirSync(new URL(dir, ROOT), { withFileTypes: true }).filter((x) => x.isDirectory())) {
      const page = readFileSync(new URL(`${dir}${d.name}/index.html`, ROOT), 'utf8');
      const themes = [...page.matchAll(/<!-- raskraski:(\w+)/g)].map((m) => THEME[m[1]]).join(' ');
      out.push({ u: `${dir}${d.name}/`, t: nameOf(page), w: 'все листы на одной странице', i: posix.normalize(`${dir}${d.name}/${pick(page, /<img src="([^"]+\.webp)"/)}`), g: `раскраска ${themes}`, p: 2 });
    }
  }
  for (const dir of dirs) {
    if (!(dir in TAGS)) throw new Error(`впишите слова для поиска: TAGS['${dir}'] в scripts/make-katalog.mjs`);
    const html = readFileSync(new URL(`${dir}index.html`, ROOT), 'utf8');
    const add = (u0, t, w, i, g) => {
      const u = posix.normalize(dir + u0); // «novyy-god/../detskiy-sad/x.pdf» — тот же лист, что «detskiy-sad/x.pdf»
      const old = out.find((x) => x.u === u);
      if (old) old.g = [...new Set(`${old.g} ${g}`.split(' '))].join(' ');
      else out.push({ u, t, w, i: i && posix.normalize(dir + i), g });
    };
    for (const card of html.split('<div class="tpl"').slice(1)) {
      const u = pick(card, /href="([^"]+\.pdf)"/);
      if (u) add(u, plain(pick(card, /<h3>([\s\S]*?)<\/h3>/)), [KIND[dir], plain(pick(card, /class="who">([\s\S]*?)<\/p>/))].filter(Boolean).join(', '), pick(card, /<img src="([^"]+)"/), `${TAGS[dir]} ${plain(pick(card, /class="pages">([\s\S]*?)<\/p>/))}`);
    }
    for (const [, theme, block] of html.matchAll(/<!-- raskraski:(\w+)(?: \d+)? -->([\s\S]*?)<!-- \/raskraski/g)) {
      for (const [, u, i, t] of block.matchAll(/<a href="([^"]+\.pdf)" download><img src="([^"]+)"[^>]*><span>([^<]+)</g)) add(u, t, 'раскраска', i, `${TAGS[dir]} ${THEME[theme]}`);
    }
    // Подборки лежат на своих страницах, но слова из них («для девочек», «4 года») нужны и в поиске
    if (dir === 'raskraski/') {
      for (const d of readdirSync(new URL(dir, ROOT), { withFileTypes: true }).filter((x) => x.isDirectory())) {
        const page = readFileSync(new URL(`${dir}${d.name}/index.html`, ROOT), 'utf8');
        for (const [, theme, block] of page.matchAll(/<!-- raskraski:(\w+)(?: \d+)? -->([\s\S]*?)<!-- \/raskraski/g)) {
          for (const [, u, i, t] of block.matchAll(/<a href="\.\.\/([^"]+\.pdf)" download><img src="\.\.\/([^"]+)"[^>]*><span>([^<]+)</g)) add(u, t, 'раскраска', i, `${TAGS[dir]} ${THEME[theme]}`);
        }
      }
    }
    for (const [, u, i, t] of html.matchAll(/<li><a href="(maska-[^"]+\.pdf)" download><img src="([^"]+)"[^>]*><span>([^<]+)</g)) add(u, `Маска: ${t.toLowerCase()}`, 'большая, с ободком и ушками', i, TAGS[dir]);
    for (const [, u, kind, rest, i, alt, t] of html.matchAll(/<li><a href="((diktant|kletochki|primery|sostav|labirint|slogi|lishnee|ryad|slovo|nomera|kukla|rech|otkrytka|tochki|bukva|cifra|shtrih|list)-([^"]+)\.pdf)" download><img src="([^"]+)"[^>]* alt="([^"]*)"[^>]*><span>([^<]+)</g)) {
      if (kind === 'list' && dir === 'risunki-po-kletochkam/') continue; // те же листы есть на своей странице
      const level = LEVEL[rest.replace(/-[a-z]+$/, '')] ?? '';
      const [name, about] = { diktant: [`Графический диктант: ${t.toLowerCase()}`, DIKTANTY.naiskosok.some((d) => d.id === rest) ? 'посложнее, есть ходы наискосок' : 'простой: вправо, влево, вверх, вниз'], kletochki: [`По клеточкам: ${t.toLowerCase()}`, rest.startsWith('mini-') ? 'маленький рисунок' : rest.startsWith('ng-') ? 'новогодний рисунок' : 'образец и лист с номерами'], primery: [`Реши и раскрась: ${t.toLowerCase()}`, level], list: [alt, dir.startsWith('list-v-') ? 'чистый лист А4' : '4 варианта и ответы'], sostav: [alt, 'лист и ответы'], slogi: [alt, 'чтение по слогам'], lishnee: [alt, 'лист и ответы'], slovo: [alt, 'лист и ответы'], nomera: [alt, 'лист и цветной образец'], kukla: [alt, rest.endsWith('bolshaya') ? 'рост 24 см, одежда крупная' : 'кукла и одежда, 3 листа'], otkrytka: [alt, 'раскрасить и сложить вчетверо'], rech: [alt, rest.startsWith('istoriya-') ? '4 картинки, по порядку и под разрезание' : 'лист и ответы'], tochki: [alt, 'лист и ответ'], shtrih: [alt, 'рука учится письму'], bukva: [alt, 'буква, слово и рисунок'], cifra: [alt, 'цифра и предметы для счёта'], ryad: [alt, 'лист и ответы'], labirint: [alt, MAZE[rest.replace(/-.*$/, '')]] }[kind];
      add(u, name, about, i, `${TAGS[dir]} ${level === 'таблица умножения' ? '2 класс 3 класс' : kind === 'primery' ? '1 класс сложение вычитание' : ''}`.replace(kind === 'slovo' ? (name.includes('1 класс') ? '2 класс' : '1 класс') : '', '').replace(/\s+/g, ' ').trim());
    }
    for (const [, u, t] of html.matchAll(/<li><a href="(kalendar-[a-z]+-2027\.pdf)" download>([^<]+)</g)) add(u, t, 'один месяц, лист А4', u.replace('.pdf', '.webp'), `${TAGS[dir]} месяц`);
  }
  return out;
}

if (process.argv[1]?.endsWith('make-katalog.mjs')) {
  const list = buildCatalog();
  writeFileSync(new URL('katalog.json', ROOT), `[\n${list.map((x) => JSON.stringify(x)).join(',\n')}\n]\n`);
  console.log('В каталоге', list.length, 'листов и страниц');
}
