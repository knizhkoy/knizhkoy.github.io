// Образцы титульных листов: Word, PDF и картинка на каждый, бланки для ручки и рисунок «поля и шрифт».
// node scripts/make-titul.mjs [только] — «только»: часть имени файла. Карточки на страницах обновляются всегда.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { run, writePdf, writeScene } from './lib/pechat.mjs';
import { docx } from '../site/js/engine/docx.js';
import { titulPdf } from '../site/js/engine/titul-pdf.js';
import { CVETA, ramka, razlozhit } from '../site/js/engine/titul.js';

const S = 'site/shablony/';
const GOD = '2027';
const SHKOLA = 'Муниципальное бюджетное общеобразовательное учреждение\n«Средняя общеобразовательная школа № 5»';
const KOLLEDZH = 'Государственное бюджетное профессиональное образовательное учреждение\n«Городской колледж»';
const VUZ = 'Министерство науки и высшего образования Российской Федерации\nФедеральное государственное бюджетное образовательное учреждение высшего образования\n«НАЗВАНИЕ УНИВЕРСИТЕТА»\nФакультет истории\nКафедра истории России';
const uch = { gde: 'shkola', shkola: SHKOLA, rod: 'm', kto: 'Иванов Иван', uchitel: 'Петрова Анна Сергеевна', gorod: 'Москва', god: GOD };
const stud = { ...uch, gde: 'kolledzh', shkola: KOLLEDZH, kto: 'Иванов Иван Иванович', klass: 'ИС-21' };

/** Папка → [имя файла, подпись, описание картинки, поля, оформление]. */
export const OBRAZCY = {
  'titulnyy-list-referata': [
    ['titulnyy-list-referata-shkola', 'Реферат для школы', 'для школы, по истории', { ...uch, vid: 'referat', predmet: 'История', tema: 'Крещение Руси', klass: '8 А' }],
    ['titulnyy-list-referata-s-ramkoy', 'Реферат с рамкой', 'с рамкой, по биологии', { ...uch, vid: 'referat', predmet: 'Биология', tema: 'Перелётные птицы средней полосы', rod: 'zh', kto: 'Смирнова Дарья', klass: '6 Б' }, { oform: 'dvoynaya' }],
    ['titulnyy-list-referata-kolledzh', 'Реферат для колледжа', 'для колледжа', { ...stud, vid: 'referat', predmet: 'Экология', tema: 'Охрана рек и озёр' }],
    ['titulnyy-list-referata-vuz', 'Реферат для вуза', 'для вуза', { ...stud, vid: 'referat', shkola: VUZ, predmet: 'История России', tema: 'Реформы Петра\u00a0I', rod: 'zh', kto: 'Смирнова Дарья Олеговна', klass: '1 курса, группы И-11', uchitel: 'канд. ист. наук, доцент\nПетрова А. С.' }],
    ['shablon-referata', 'Реферат целиком, 7 страниц', 'весь реферат целиком: титульный лист, содержание, введение, главы, заключение, источники', { ...uch, vid: 'referat', predmet: 'География', tema: 'Вулканы нашей планеты', klass: '7 В' }, { rabota: true }],
  ],
  'titulnyy-list-proekta': [
    ['titulnyy-list-proekta-nachalnaya-shkola', 'Проект, 1–4 класс', 'для начальной школы, по окружающему миру', { ...uch, vid: 'proekt', predmet: 'Окружающий мир', tema: 'Красная книга', rod: 'zh', kto: 'Смирнова Дарья', klass: '2 Б' }, { oform: 'dvoynaya', cvet: 'zelyonyy' }],
    ['titulnyy-list-proekta-5-8-klass', 'Проект, 5–8 класс', 'для школы, 5–8 класс', { ...uch, vid: 'proekt', predmet: 'Биология', tema: 'Как вырастить лук на подоконнике', klass: '6 А' }],
    ['titulnyy-list-individualnogo-proekta-9-klass', 'Индивидуальный проект, 9 класс', 'индивидуальный проект, 9 класс', { ...uch, vid: 'ind-proekt', predmet: 'Информатика', tema: 'Как защитить свои данные в интернете', klass: '9 В' }],
    ['titulnyy-list-individualnogo-proekta-10-klass', 'Индивидуальный проект, 10–11 класс', 'индивидуальный проект, 10 и 11 класс', { ...uch, vid: 'ind-proekt', predmet: 'Физика', tema: 'Солнечные батареи: можно ли осветить ими школьный двор', rod: 'zh', kto: 'Смирнова Дарья', klass: '10 А' }, { oform: 'tonkaya' }],
    ['titulnyy-list-gruppovogo-proekta', 'Проект на несколько человек', 'несколько авторов', { ...uch, vid: 'proekt', predmet: 'Технология', tema: 'Кормушка для птиц', rod: 'mn', kto: 'Иванов Иван\nСмирнова Дарья\nКузнецов Олег', klass: '4 А' }, { oform: 'tolstaya', cvet: 'siniy' }],
    ['titulnyy-list-proekta-kolledzh', 'Проект в колледже', 'для колледжа', { ...stud, vid: 'ind-proekt', predmet: 'Математика', tema: 'Геометрия в архитектуре города' }],
    ['titulnyy-list-issledovatelskoy-raboty', 'Исследовательская работа', 'исследовательская работа', { ...uch, vid: 'issledovanie', predmet: 'Химия', tema: 'Сколько сахара в газировке', klass: '8 Б' }],
    ['shablon-proekta', 'Проект целиком, 7 страниц', 'весь проект целиком: титульный лист, содержание, цель и задачи, теория, практика, выводы', { ...uch, vid: 'ind-proekt', predmet: 'Обществознание', tema: 'Карманные деньги: на что их тратят школьники', klass: '9 Б' }, { rabota: true }],
  ],
  'titulnyy-list-doklada': [
    ['titulnyy-list-doklada-shkola', 'Доклад для школы', 'для школы, по биологии', { ...uch, vid: 'doklad', predmet: 'Биология', tema: 'Как пчёлы делают мёд', klass: '5 А' }],
    ['titulnyy-list-soobshcheniya', 'Сообщение', 'сообщение по литературе', { ...uch, vid: 'soobshchenie', predmet: 'Литература', tema: 'Детство Александра Пушкина', rod: 'zh', kto: 'Смирнова Дарья', klass: '5 Б' }],
    ['titulnyy-list-doklada-s-ramkoy', 'Доклад с рамкой', 'с рамкой, по географии', { ...uch, vid: 'doklad', predmet: 'География', tema: 'Озеро Байкал', klass: '7 Б' }, { oform: 'dvoynaya', cvet: 'siniy' }],
    ['titulnyy-list-doklada-kolledzh', 'Доклад для колледжа', 'для колледжа', { ...stud, vid: 'doklad', predmet: 'Охрана труда', tema: 'Как безопасно работать на высоте' }],
  ],
  'titulnyy-list': [
    ['titulnyy-list-kursovoy-raboty', 'Курсовая работа', 'курсовая работа', { ...stud, vid: 'kursovaya', predmet: 'Экономика организации', tema: 'Как небольшому магазину увеличить прибыль', rod: 'zh', kto: 'Смирнова Дарья Олеговна', klass: 'ЭК-31' }],
    ['titulnyy-list-kontrolnoy-raboty', 'Контрольная работа', 'контрольная работа', { ...stud, vid: 'kontrolnaya', predmet: 'Математика', tema: '', klass: 'ТМ-12' }],
    ['titulnyy-list-otcheta-po-praktike', 'Отчёт по практике', 'отчёт по практике', { ...stud, vid: 'svoy', svoyVid: 'Отчёт по учебной практике', podpis: 'Руководитель практики', predmet: '', tema: '', klass: '2 курса, группы ПК-21' }],
    ['titulnyy-list-tvorcheskoy-raboty', 'Творческая работа', 'творческая работа', { ...uch, vid: 'tvorcheskaya', predmet: 'Музыка', tema: 'Мой любимый инструмент', klass: '5 В' }, { oform: 'tolstaya', cvet: 'bordovyy' }],
  ],
};
/** Что ещё показать на общей странице: образцы с соседних. */
const NA_OBSHCHUYU = ['titulnyy-list-referata-shkola', 'titulnyy-list-proekta-nachalnaya-shkola', 'titulnyy-list-individualnogo-proekta-10-klass', 'titulnyy-list-doklada-shkola', 'titulnyy-list-soobshcheniya', 'titulnyy-list-referata-kolledzh', 'titulnyy-list-referata-vuz', 'titulnyy-list-issledovatelskoy-raboty'];
/** Бланки: вписать ручкой. */
const BLANKI = [['titulnyy-list-referata', 'referat', 'Реферат'], ['titulnyy-list-proekta', 'proekt', 'Проект'], ['titulnyy-list-doklada', 'doklad', 'Доклад'], ['titulnyy-list', 'pustoy', '']];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
// Стили общих листов (lib/listy.mjs) сильнее атрибутов, поэтому всё — через style
const st = (a = 'start', eshche = '') => `style="font-family:'Liberation Serif','Times New Roman',serif;text-anchor:${a};${eshche}"`;
const strokaSvg = (q) => `<text x="${q.x.toFixed(2)}" y="${q.y.toFixed(2)}" ${st('start', q.b ? 'font-weight:700' : '')} font-size="${q.size.toFixed(3)}" textLength="${q.w.toFixed(2)}">${esc(q.t)}</text>`;
const linii = ({ oform = 'strogiy', cvet = 'chyornyy' } = {}) => ramka(oform).map((r) => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="none" stroke="#${CVETA[cvet]}" stroke-width="${r.tolshchina}"/>`).join('');
const kartinka = (d, o = {}) => `<svg xmlns="http://www.w3.org/2000/svg" width="632" height="894" viewBox="0 0 210 297"><rect width="210" height="297" fill="#fff"/>${linii(o)}${razlozhit(d, o.oform).map(strokaSvg).join('')}</svg>`;

// ——— бланк для ручки: линии через 9–10 мм, мелкие подсказки под ними
const tx = (t, x, y, s, a = 'middle', eshche = '') => `<text x="${x}" y="${y}" ${st(a, eshche)} font-size="${s}">${t}</text>`;
const lin = (x1, x2, y) => `<path d="M${x1} ${y}H${x2}" stroke="#555" stroke-width=".3"/>`;
const podskazka = (t, x, y) => tx(t, x, y + 3.6, 3, 'middle', 'fill:#777');
const blank = (imya) => `<svg class="sheet" xmlns="http://www.w3.org/2000/svg" width="210mm" height="297mm" viewBox="0 0 210 297"><rect width="210" height="297" fill="#fff"/>
${lin(35, 190, 34)}${lin(35, 190, 45)}${podskazka('название школы, колледжа или вуза', 112.5, 45)}
${imya ? tx(imya.toUpperCase(), 112.5, 104, 9.2, 'middle', 'font-weight:700') : lin(62, 163, 104) + podskazka('вид работы: реферат, проект, доклад', 112.5, 104)}
${tx('по предмету', 62, 119, 5.6, 'start')}${lin(94, 163, 119.6)}
${tx('на тему:', 112.5, 132, 5.6)}${lin(35, 190, 144)}${lin(35, 190, 155)}${lin(35, 190, 166)}
${tx('Выполнил(а):', 108, 188, 5, 'start')}${lin(139, 190, 188.6)}${lin(108, 190, 198)}${podskazka('класс, фамилия и имя', 149, 198)}
${tx('Проверил(а):', 108, 213, 5, 'start')}${lin(139, 190, 213.6)}${lin(108, 190, 223)}${podskazka('должность, фамилия, имя и отчество', 149, 223)}
${lin(82, 124, 270)}${tx('20', 127, 270, 5, 'start')}${lin(132, 141, 270.6)}${tx('г.', 142.5, 270, 5, 'start')}${podskazka('город', 103, 270)}</svg>`;

// ——— рисунок «поля и шрифт»
const shema = () => {
  const d = OBRAZCY['titulnyy-list-referata'][0][3];
  const pole = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ffd9ec"/>`;
  const p = (t, x, y, ug) => `<text x="${x}" y="${y}" font-size="6.4" style="font-weight:700;fill:#b30062"${ug ? ` transform="rotate(${ug} ${x} ${y})"` : ''}>${t}</text>`;
  const vynoska = (y, y2, zag, chto) => `<path d="M${193} ${y}L226 ${y2}" stroke="#009fe3" stroke-width=".9" fill="none"/><circle cx="193" cy="${y}" r="1.5" fill="#009fe3"/><text x="229" y="${y2 + 0.4}" font-size="7" style="font-weight:700;text-anchor:start">${zag}</text><text x="229" y="${y2 + 8}" font-size="6" style="fill:#444;text-anchor:start">${chto}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1100" viewBox="0 0 338 310"><rect width="338" height="310" fill="#f5f3ec"/><g transform="translate(6 6.500)"><rect width="210" height="297" fill="#fff" stroke="#121212" stroke-width=".9"/>${pole(0, 0, 210, 20)}${pole(0, 277, 210, 20)}${pole(0, 20, 30, 257)}${pole(195, 20, 15, 257)}${p('20 мм', 105, 12.500)}${p('20 мм', 105, 289.500)}${p('30 мм', 17, 148, -90)}${p('15', 202.500, 62)}${p('мм', 202.500, 69)}${razlozhit(d).map(strokaSvg).join('')}</g><g transform="translate(6 6.500)">
${vynoska(25, 24, 'Название школы', '14 пунктов, по центру')}
${vynoska(116, 92, 'Вид работы', '22–26, заглавными, жирный')}
${vynoska(128, 122, 'Предмет', '16 пунктов')}
${vynoska(148, 152, 'Тема', '18–20, жирный, без точки')}
${vynoska(199, 190, 'Кто выполнил', '14 пунктов, справа')}
${vynoska(221, 222, 'Кто проверил', '14 пунктов, справа')}
${vynoska(273, 272, 'Город и год', '14, внизу, без точки')}</g></svg>`;
};

const tolko = process.argv[2];
const nado = (f) => !tolko || f.includes(tolko);
const shrifty = ['Regular', 'Bold'].map((n) => new Uint8Array(readFileSync(`site/fonts/LiberationSerif-${n}.ttf`)));
const jobs = [];
for (const [papka, ryad] of Object.entries(OBRAZCY)) {
  mkdirSync(S + papka, { recursive: true });
  for (const [f, podpis, , d, o] of ryad.filter(([x]) => nado(x))) {
    writeFileSync(`${S}${papka}/${f}.docx`, docx(d, o));
    writeFileSync(`${S}${papka}/${f}.pdf`, await titulPdf(d, o, shrifty, `Титульный лист: ${podpis}`));
    jobs.push((page) => writeScene(page, `${S}${papka}/${f}.webp`, kartinka(d, o), 632, 894));
  }
}
for (const [papka, f, imya] of BLANKI.filter(([p, f]) => nado(`${p}-blank-${f}`))) {
  jobs.push(async (page) => {
    await writePdf(page, `${S}${papka}/titulnyy-list-blank-${f}.pdf`, `Титульный лист, бланк${imya ? `: ${imya.toLowerCase()}` : ''}`, [blank(imya)]);
    await writeScene(page, `${S}${papka}/titulnyy-list-blank-${f}.webp`, blank(imya).replace('width="210mm" height="297mm"', 'width="632" height="894"'), 632, 894);
  });
}
// Карточка раздела: середина листа крупно, чтобы слово «реферат» читалось и в маленькой картинке
const KARTA = { 'titulnyy-list': ['#ffd200', ['', '', '', { ...uch, vid: 'svoy', svoyVid: 'Титульный лист', predmet: 'по вашему предмету', tema: 'Тема вашей работы', klass: '5 А' }]], 'titulnyy-list-referata': ['#009fe3', OBRAZCY['titulnyy-list-referata'][0]], 'titulnyy-list-proekta': ['#7ac29a', OBRAZCY['titulnyy-list-proekta'][0]], 'titulnyy-list-doklada': ['#f29ac2', OBRAZCY['titulnyy-list-doklada'][0]] };
const karta640 = (papka) => {
  const [fon, [, , , d, o = {}]] = KARTA[papka];
  const list = `<rect width="210" height="297" fill="#fff" stroke="#121212" stroke-width=".8"/>${linii(o)}${razlozhit(d, o.oform).map(strokaSvg).join('')}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="448" viewBox="0 0 250 175"><rect width="250" height="175" fill="${fon}"/><g transform="translate(125 78) rotate(-4) translate(-108 -124)">${list}</g></svg>`;
};
for (const papka of Object.keys(KARTA).filter((p) => nado(`karta-${p}`))) jobs.push((page) => writeScene(page, `${S}${papka}/karta-${papka}.webp`, karta640(papka), 640, 448));
if (nado('kak-oformit')) jobs.push((page) => writeScene(page, `${S}titulnyy-list/kak-oformit-titulnyy-list.webp`, shema(), 1200, 1100));
await run(jobs);

const karta = (put, [f, podpis, alt]) => `    <li><a href="${put}${f}.pdf" download><img src="${put}${f}.webp" width="632" height="894" alt="Титульный лист: ${alt}, образец" loading="lazy"><span>${podpis}</span></a><a class="word" href="${put}${f}.docx" download>Скачать Word</a></li>`;
const kartaBlank = ([, f, imya]) => `    <li><a href="titulnyy-list-blank-${f}.pdf" download><img src="titulnyy-list-blank-${f}.webp" width="632" height="894" alt="Титульный лист${imya ? ` (${imya.toLowerCase()})` : ''}: пустой бланк, вписать ручкой" loading="lazy"><span>Пустой бланк: вписать ручкой</span></a></li>`;
for (const [papka, ryad] of Object.entries(OBRAZCY)) {
  const chuzhie = papka === 'titulnyy-list' ? NA_OBSHCHUYU.map((f) => Object.entries(OBRAZCY).flatMap(([p, r]) => r.filter(([x]) => x === f).map((x) => karta(`../${p}/`, x)))[0]) : [];
  const cards = [...chuzhie, ...ryad.map((x) => karta('', x)), ...BLANKI.filter(([p]) => p === papka).map(kartaBlank)];
  const file = `${S}${papka}/index.html`;
  writeFileSync(`${file}.tmp`, readFileSync(file, 'utf8').replace(/<!-- kletki:obrazcy -->[\s\S]*?<!-- \/kletki:obrazcy -->/, () => `<!-- kletki:obrazcy -->\n  <ul class="pics tituly">\n${cards.join('\n')}\n  </ul>\n  <!-- /kletki:obrazcy -->`));
  renameSync(`${file}.tmp`, file);
}
