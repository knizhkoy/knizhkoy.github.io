// Вытынанки на окна — site/shablony/vytynanki/. Запуск: node scripts/make-vytynanki.mjs [obzor <png>] (нужен Edge).
// Трафареты — scripts/risunki/vytynanki/*.svg: цельный силуэт одним путём (Gemini и наш код 21.12.2026, проверено, что всё держится одним куском).
// На листе силуэт белый с контуром, прорези серые: краска не тратится, и видно, что вырезать.
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { P, sheet, text } from './lib/listy.mjs';
import { writePdf, writeWebp, run, card, fillPics } from './lib/pechat.mjs';

const DIR = 'site/shablony/vytynanki/';
/** Раздел: [файл, подпись, рисунки по листам]. Набор на нескольких листах — имя на «-nabor» (так его понимает razmer.js). */
const LIST = {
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
};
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
const list = (name) => sheet(P, (wide(name) ? `<g transform="translate(200 10) rotate(90)">${figure(name, 0, 0, 255, 190)}</g>` : figure(name, 10, 10, 190, 255)) + gotovo(name) + (/M.*M/.test(readFileSync(`scripts/risunki/vytynanki/${name}.svg`, 'utf8')) ? ['Серое внутри вырежьте. Белое внутри контура оставьте.', 'Белое поле снаружи отрежьте последним, по внешней линии.', 'Слева — что должно получиться. Ножом режет взрослый.'] : ['Вырежьте по линии. Прорезей внутри нет,', 'справится и ребёнок. А узор можно нарисовать.', 'Слева — что должно получиться.']).map((t, i) => text(t, 34, 273.5 + i * 5, 3.8, 's l')).join(''));

if (process.argv[2] === 'obzor') {
  const { chromium } = await import('@playwright/test');
  const { CSS } = await import('./lib/listy.mjs');
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1540, height: 800 } });
  await p.setContent(`<style>${CSS}body{display:flex;flex-wrap:wrap;gap:6px;background:#888}</style>${Object.values(LIST).flat().flatMap((x) => x[2]).map((n) => list(n).replace(/width="210mm" height="297mm"/, 'width="250" height="354"')).join('')}`);
  await p.screenshot({ path: process.argv[3], fullPage: true });
  await b.close();
  process.exit(0);
}
mkdirSync(DIR, { recursive: true });
const jobs = [];
const cards = {};
for (const [g, items] of Object.entries(LIST)) {
  for (const [f, label, names] of items) {
    const alt = `Вытынанка: ${label[0].toLowerCase()}${label.slice(1)}`;
    jobs.push(async (p) => {
      await writePdf(p, `${DIR}vytynanka-${f}.pdf`, alt, names.map(list));
      // На картинке — чёрный силуэт: так видно, как это смотрится на окне
      const pic = (n, x, y, w, h) => readFileSync(`scripts/risunki/vytynanki/${n}.svg`, 'utf8').replace(/<svg[^>]*viewBox="([^"]+)"[^>]*>/, (_, v) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${v}">`);
      await writeWebp(p, `${DIR}vytynanka-${f}.webp`, names.length > 1 ? names.map((n, i) => (names.length > 2 ? pic(n, 3 + i * 24, 26, 22, 48) : pic(n, 4, 12 + i * 42, 92, 36))).join('') : pic(names[0], 4, 4, 92, 92));
    });
    (cards[g] ??= []).push(card(`vytynanka-${f}`, label, alt));
  }
}
jobs.push((p) => writePdf(p, `${DIR}vytynanki-vse.pdf`, 'Вытынанки на окна', Object.values(LIST).flat().flatMap((x) => x[2]).map(list)));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
