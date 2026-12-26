// Вытынанки на окна — site/shablony/{vytynanki,okna-pobedy,vytynanki-vesna}/. Запуск: node scripts/make-vytynanki.mjs [папка] [obzor <png>] (нужен Edge).
// Трафареты — scripts/risunki/vytynanki/*.svg: цельный силуэт одним путём (Gemini и наш код 21.12.2026, проверено, что всё держится одним куском).
// На листе силуэт белый с контуром, прорези серые: краска не тратится, и видно, что вырезать.
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { P, sheet, text } from './lib/listy.mjs';
import { writePdf, writeWebp, run, card, fillPics } from './lib/pechat.mjs';

/** Раздел: [файл, подпись, рисунки по листам]. Набор на нескольких листах — имя на «-nabor» (так его понимает razmer.js). */
const VSE = { vytynanki: {
  prostye: [
    ['varezhka', 'Варежка, без прорезей', ['varezhka']], ['valenki', 'Валенки, без прорезей', ['valenki']], ['snegovik', 'Снеговик', ['snegovik']], ['zayac', 'Зайчик', ['zayac']], ['belka', 'Белочка', ['belka']], ['kozlenok', 'Козлёнок', ['kozlenok']],
    ['elochka', 'Ёлочка', ['elochka']], ['shar-prostoy', 'Шар со звездой', ['shar-prostoy']], ['domik', 'Домик', ['domik']], ['kolokolchiki', 'Колокольчики', ['kolokolchiki']], ['sova', 'Сова в шапке', ['sova']], ['domiki', 'Зимняя улица', ['domiki']],
  ],
  geroi: [
    ['ded-moroz', 'Дед Мороз', ['ded-moroz']], ['snegurochka', 'Снегурочка', ['snegurochka']],
    ['koza', 'Коза, символ 2027 года', ['koza']], ['sani', 'Дед Мороз в санях', ['sani']], ['olen', 'Олень', ['olen']], ['kozochka-i-elka', 'Козочка и ёлка', ['kozochka-i-elka']], ['balerina', 'Балерина-снежинка', ['balerina']], ['snegir', 'Снегирь', ['snegir']], ['angel', 'Ангел', ['angel']],
  ],
  ukrasheniya: [
    ['elka', 'Новогодняя ёлка', ['elka']], ['shar', 'Ёлочный шар', ['shar']], ['izbushka', 'Избушка и ёлки', ['izbushka']], ['svecha', 'Свеча', ['svecha']],
    ['sugroby-nabor', 'Сугробы на нижний край: 2 листа', ['sugrob-1', 'sugrob-2']],
    ['2027-nabor', 'Цифры 2027: 4 листа', ['cifra-2', 'cifra-0', 'cifra-2', 'cifra-7']],
  ],
  snezhinki: [1, 2, 3, 4, 5, 6].map((n) => [`snezhinka-${n}`, `Снежинка ${n}`, [`snezhinka-${n}`]]),
}, 'okna-pobedy': {
  nadpis: [['pobeda-9-maya-nabor', 'Надпись «9 МАЯ»: 4 листа', ['pobeda-b9', 'pobeda-bm', 'pobeda-ba', 'pobeda-bya']], ['pobeda-1945-nabor', 'Цифры 1, 9, 4, 5: 4 листа', ['pobeda-c1', 'pobeda-b9', 'pobeda-c4', 'pobeda-c5']], ['pobeda-9-cvety', 'Девятка с гвоздиками', ['pobeda-9-cvety']]],
  prostye: [['pobeda-golub-prostoy', 'Голубь, простой', ['pobeda-golub-prostoy']], ['pobeda-tyulpan-prostoy', 'Тюльпан', ['pobeda-tyulpan-prostoy']], ['pobeda-zvezda-prostaya', 'Звезда с голубем', ['pobeda-zvezda-prostaya']], ['pobeda-salyut-prostoy', 'Залп салюта', ['pobeda-salyut-prostoy']]],
  golubi: [['pobeda-golub', 'Голубь с веткой', ['pobeda-golub']], ['pobeda-golub-solnce', 'Голубь и солнце', ['pobeda-golub-solnce']], ['pobeda-zhuravli', 'Журавли', ['pobeda-zhuravli']], ['pobeda-golubi-zemlya', 'Голуби вокруг Земли', ['pobeda-golubi-zemlya']], ['pobeda-gvozdiki', 'Гвоздики', ['pobeda-gvozdiki']], ['pobeda-siren', 'Ветка сирени', ['pobeda-siren']], ['pobeda-landyshi', 'Ландыши', ['pobeda-landyshi']], ['pobeda-yablonya', 'Соловей на яблоне', ['pobeda-yablonya']]],
  salyut: [['pobeda-salyut', 'Салют над домами', ['pobeda-salyut']], ['pobeda-kreml', 'Салют над Кремлём', ['pobeda-kreml']], ['pobeda-zvezda', 'Звезда и лавровые ветви', ['pobeda-zvezda']], ['pobeda-ogon', 'Вечный огонь', ['pobeda-ogon']], ['pobeda-pismo', 'Письмо с фронта и гвоздика', ['pobeda-pismo']]],
  lyudi: [['pobeda-vstrecha', 'Прадедушка и правнук', ['pobeda-vstrecha']], ['pobeda-otec', 'Солдат вернулся домой', ['pobeda-otec']], ['pobeda-vals', 'Вальс Победы', ['pobeda-vals']], ['pobeda-garmonist', 'Гармонист', ['pobeda-garmonist']]],
}, 'vytynanki-vesna': {
  mart: [['mart-8-cvety', 'Восьмёрка с ромашками', ['mart-8-cvety']], ['mart-8-pticy', 'Восьмёрка с птичками', ['mart-8-pticy']], ['vesna-tyulpany', 'Букет тюльпанов', ['vesna-tyulpany']], ['vesna-babochka', 'Бабочка на цветке', ['vesna-babochka']], ['vesna-velosiped', 'Велосипед с цветами', ['vesna-velosiped']], ['vesna-zaychik', 'Зайчик с цветком', ['vesna-zaychik']]],
  vesna: [['vesna-lastochka', 'Ласточка на вишне', ['vesna-lastochka']], ['vesna-skvorechnik', 'Скворечник', ['vesna-skvorechnik']], ['vesna-podsnezhniki', 'Подснежники', ['vesna-podsnezhniki']], ['vesna-verba', 'Верба в вазе', ['vesna-verba']], ['vesna-korablik', 'Бумажный кораблик', ['vesna-korablik']], ['vesna-solnce', 'Солнышко и облачко', ['vesna-solnce']]],
} };
const args = process.argv.slice(2), PAPKA = VSE[args[0]] ? args.shift() : 'vytynanki', LIST = VSE[PAPKA], DIR = `site/shablony/${PAPKA}/`;
const CHTO = { vytynanki: 'Вытынанка', 'okna-pobedy': 'Окна Победы', 'vytynanki-vesna': 'Весенняя вытынанка' }[PAPKA];
const figure = (name, x, y, w, h) => {
  const svg = readFileSync(`scripts/risunki/vytynanki/${name}.svg`, 'utf8');
  const [vw, vh] = svg.match(/viewBox="0 0 (\d+) (\d+)"/).slice(1).map(Number);
  const d = svg.match(/ d="([^"]+)"/)[1];
  const k = Math.min(w / vw, h / vh);
  // Внешний контур — часть пути с самым большим размахом, остальное внутри него — прорези
  const span = (p) => { const v = p.match(/-?\d+/g).map(Number); let [a, b, c, e] = [1e9, 1e9, -1e9, -1e9]; v.forEach((n, i) => (i % 2 ? ((b = Math.min(b, n)), (e = Math.max(e, n))) : ((a = Math.min(a, n)), (c = Math.max(c, n))))); return (c - a) * (e - b); };
  const outer = d.split('M').slice(1).reduce((best, p) => (span(p) > span(best) ? p : best));
  return `<g transform="translate(${x + (w - vw * k) / 2} ${y + (h - vh * k) / 2}) scale(${k})"><path d="M${outer}" fill="#cfcfcf"/><path d="${d}" fill="#fff" fill-rule="evenodd" stroke="#333" stroke-width="${0.35 / k}" stroke-linejoin="round"/></g>`;
};
/** Широкая фигура ложится на лист боком — так она крупнее. */
const wide = (name) => { const [vw, vh] = readFileSync(`scripts/risunki/vytynanki/${name}.svg`, 'utf8').match(/viewBox="0 0 (\d+) (\d+)"/).slice(1).map(Number); return vw > vh * 1.2; };
/** Образец: как выглядит готовая фигура. */
const gotovo = (n) => readFileSync(`scripts/risunki/vytynanki/${n}.svg`, 'utf8').replace(/<svg[^>]*viewBox="([^"]+)"[^>]*>/, (_, v) => `<svg x="12" y="268" width="19" height="19" viewBox="${v}">`).replace('#111', '#777');
const list = (name) => sheet(P, (wide(name) ? `<g transform="translate(200 10) rotate(90)">${figure(name, 0, 0, 255, 190)}</g>` : /^pobeda-[bc]/.test(name) ? figure(name, 10, 40, 190, 195) : figure(name, 10, 10, 190, 255)) + gotovo(name) + (/M.*M/.test(readFileSync(`scripts/risunki/vytynanki/${name}.svg`, 'utf8')) ? ['Серое внутри вырежьте. Белое внутри контура оставьте.', 'Белое поле снаружи отрежьте последним, по внешней линии.', 'Слева — что должно получиться. Ножом режет взрослый.'] : ['Вырежьте по линии. Прорезей внутри нет,', 'справится и ребёнок. А узор можно нарисовать.', 'Слева — что должно получиться.']).map((t, i) => text(t, 34, 273.5 + i * 5, 3.8, 's l')).join(''));

if (args[0] === 'obzor') {
  const { chromium } = await import('@playwright/test');
  const { CSS } = await import('./lib/listy.mjs');
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1540, height: 800 } });
  await p.setContent(`<style>${CSS}body{display:flex;flex-wrap:wrap;gap:6px;background:#888}</style>${Object.values(LIST).flat().flatMap((x) => x[2]).map((n) => list(n).replace(/width="210mm" height="297mm"/, 'width="250" height="354"')).join('')}`);
  await p.screenshot({ path: args[1], fullPage: true });
  await b.close();
  process.exit(0);
}
mkdirSync(DIR, { recursive: true });
/** Буквы и цифры в ряд, все одной высоты. */
const ryad = (names, pic) => { const k = names.map((n) => { const [w, h] = readFileSync(`scripts/risunki/vytynanki/${n}.svg`, 'utf8').match(/viewBox="0 0 (\d+) (\d+)"/).slice(1).map(Number); return w / h; }), h = (94 - (names.length - 1) * 2) / k.reduce((a, b) => a + b); let x = 3; return names.map((n, i) => { const r = pic(n, x, 50 - h / 2, k[i] * h, h); x += k[i] * h + 2; return r; }).join(''); };
const jobs = [];
const cards = {};
for (const [g, items] of Object.entries(LIST)) {
  for (const [f, label, names] of items) {
    const alt = `${CHTO}: ${label[0].toLowerCase()}${label.slice(1)}`;
    jobs.push(async (p) => {
      await writePdf(p, `${DIR}vytynanka-${f}.pdf`, alt, names.map(list));
      // На картинке — чёрный силуэт: так видно, как это смотрится на окне
      const pic = (n, x, y, w, h) => readFileSync(`scripts/risunki/vytynanki/${n}.svg`, 'utf8').replace(/<svg[^>]*viewBox="([^"]+)"[^>]*>/, (_, v) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${v}">`);
      await writeWebp(p, `${DIR}vytynanka-${f}.webp`, names.length > 1 ? names.length > 2 ? ryad(names, pic) : names.map((n, i) => pic(n, 4, 12 + i * 42, 92, 36)).join('') : pic(names[0], 4, 4, 92, 92));
    });
    (cards[g] ??= []).push(card(`vytynanka-${f}`, label, alt));
  }
}
jobs.push((p) => writePdf(p, `${DIR}${PAPKA}-vse.pdf`, { vytynanki: 'Вытынанки на окна', 'okna-pobedy': 'Трафареты «Окна Победы»', 'vytynanki-vesna': 'Весенние вытынанки на окна' }[PAPKA], Object.values(LIST).flat().flatMap((x) => x[2]).map(list)));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
