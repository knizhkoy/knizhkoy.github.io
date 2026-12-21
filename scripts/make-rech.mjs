// «Развитие речи» — site/shablony/razvitie-rechi/. Запуск: node scripts/make-rech.mjs [obzor <png>] (нужен Edge).
// Слова и ответы — в lib/rech.mjs, рисунки — из общей библиотеки и из раскрасок.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { P, sheet, text, pic, fit } from './lib/listy.mjs';
import { writePdf, writeWebp, topOf, run, card, fillPics } from './lib/pechat.mjs';
import { MNOGO, LASKOVO, SCHET, DELO, ZVUKI, ISTORII, GDE, NAOBOROT, RISUNOK } from './lib/rech.mjs';

const DIR = 'site/shablony/razvitie-rechi/';
mkdirSync(DIR, { recursive: true });
const jobs = [];
const cards = {};
const title = (t, sub) => text(t, 105, 18, 9) + text(sub, 105, 26, fit(sub, 5, 184), '');
const box = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="none" stroke="#999" stroke-width=".4"/>`;
/** Раскраска в прямоугольнике; crop — показать только её часть: [x, y, ширина, высота] в долях. */
const draw = (name, x, y, w, h, crop) => {
  const svg = RISUNOK[name] ? `<svg viewBox="0 0 100 100"><g fill="#fff" stroke="#111" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${RISUNOK[name]}</g></svg>` : readFileSync(`scripts/risunki/raskraski/${name}.svg`, 'utf8');
  const [vw, vh] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).slice(1).map(Number);
  const v = crop ? [crop[0] * vw, crop[1] * vh, crop[2] * vw, crop[3] * vh] : [0, 0, vw, vh];
  return svg.replace(/<svg[^>]*>/, `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${v.join(' ')}">`);
};
const add = (group, id, label, name, sheets) => {
  jobs.push(async (p) => {
    await writePdf(p, `${DIR}rech-${id}.pdf`, name, sheets);
    await writeWebp(p, `${DIR}rech-${id}.webp`, topOf(sheets[0]));
  });
  (cards[group] ??= []).push(card(`rech-${id}`, label, name));
  vse.push(sheets);
};
const vse = [];
/** По словам на строки не длиннее max знаков. */
const wrap = (t, max) => t.split(' ').reduce((a, w) => (a.length && `${a.at(-1)} ${w}`.length <= max ? [...a.slice(0, -1), `${a.at(-1)} ${w}`] : [...a, w]), []);
const HINT = 'Ответы для взрослого';
/** Пять рядов: слева один предмет, справа — остальное. */
const rows = (list, one) => list.map((r, i) => { const y = 32 + i * 50; return box(12, y, 186, 46) + one(r, y); }).join('');

MNOGO.forEach(([level, list], k) => {
  const make = (ans) => sheet(P, title('ОДИН — МНОГО', ans ? HINT : 'Назови: один мяч, а тут много чего? Мячей!') + rows(list, ([p, odin, mnogo], y) => {
    const S = ans ? 13 : 15;
    const spots = [[0, 0], [1, 0], [2, 0], [3, 0], [0.5, 1], [1.5, 1], [2.5, 1]];
    return pic(p, 20, y + (ans ? 2 : 6), 34) + `<path d="M66 ${y + 5}V${y + 41}" stroke="#ccc" stroke-width=".5"/>` + spots.map(([a, b]) => pic(p, 82 + a * 27, y + (ans ? 2 : 6) + b * (S + 3), S + 2)).join('') + (ans ? text(odin, 38, y + 42.5, 5) + text(`много ${mnogo}`, 131, y + 42.5, 5) : '');
  }));
  add('mnogo', `mnogo-${k + 1}`, `Один — много: ${level}`, `Один — много: ${level}`, [make(false), make(true)]);
});
LASKOVO.forEach((list, k) => {
  const make = (ans) => sheet(P, title('НАЗОВИ ЛАСКОВО', ans ? HINT : 'Большой — мяч, а маленький — мячик. Как назвать остальных малышей?') + rows(list, ([p, big, small], y) => pic(p, 32, y + 1.5, ans ? 37 : 43) + `<path d="M92 ${y + 23}h20m-5 -4l5 4l-5 4" fill="none" stroke="#999" stroke-width="1"/>` + pic(p, 144, y + (ans ? 13 : 18), 20) + (ans ? text(big, 50.5, y + 43.5, 5) + text(small, 154, y + 43.5, 5) : '')));
  add('mnogo', `laskovo-${k + 1}`, `Назови ласково: лист ${k + 1}`, `Назови ласково: лист ${k + 1}`, [make(false), make(true)]);
});
SCHET.forEach((list, k) => {
  const make = (ans) => sheet(P, title('ОДИН, ДВА, ПЯТЬ', ans ? HINT : `Считай вслух: ${list[0].slice(1).join(', ')}.`) + rows(list, ([p, ...words], y) => {
    const S = 15;
    const g = [[[18, 11]], [[62, 11], [80, 11]], [[116, 2], [135, 2], [154, 2], [125.5, 19], [144.5, 19]]];
    return [55, 109].map((x) => `<path d="M${x} ${y + 5}V${y + 41}" stroke="#ccc" stroke-width=".5"/>`).join('') + g.map((s, i) => s.map(([x, dy]) => pic(p, x + (i === 0 ? 0 : i === 2 ? 8 : 0), y + dy + (ans ? 0 : 3), i === 0 ? S + 10 : S + 2)).join('')).join('') + (ans ? words.map((w, i) => text(w, [33, 82, 153][i], y + 43, 4.6)).join('') : '');
  }));
  add('schet', `schet-${k + 1}`, `Один, два, пять: лист ${k + 1}`, `Один, два, пять: считаем предметы, лист ${k + 1}`, [make(false), make(true)]);
});
DELO.forEach(([id, name, list]) => {
  const make = (ans) => sheet(P, title('КТО ЧТО ДЕЛАЕТ?', ans ? 'Примерные ответы. Ребёнок может сказать по-своему.' : 'Расскажи про каждую картинку. Кто это? Что он делает? А потом раскрась.') + list.map(([d, phrase, crop], i) => {
    const [x, y] = [12 + (i % 2) * 95, 32 + Math.floor(i / 2) * 83];
    return box(x, y, 91, 79) + draw(d, x + 3, y + 3, 85, ans ? 64 : 73, crop) + (ans ? text(phrase, x + 45.5, y + 74, fit(phrase, 4.8, 84)) : '');
  }).join(''));
  add('delo', `delo-${id}`, `Кто что делает: ${name}`, `Кто что делает: ${name}`, [make(false), make(true)]);
});
{
  const all = ZVUKI.flatMap(([v, list]) => list.map((q) => [v, ...q]));
  const order = [3, 7, 0, 8, 1, 5, 2, 6, 4]; // вперемешку: рядом не стоят два слова на один звук
  const korzina = (v, x, y) => `<g transform="translate(${x} ${y})" fill="#fff" stroke="#222" stroke-width=".9" stroke-linejoin="round"><path d="M6 14C6 -10 44 -10 44 14" fill="none"/><path d="M0 14H50L43 44H7Z"/></g>` + text(v, x + 25, y + 37, 19, 'b', ' style="fill:#d32f2f"');
  const make = (ans) => sheet(P, title('КАКОЙ ЗВУК В НАЧАЛЕ?', ans ? HINT : 'Взрослый называет картинку. Какой звук слышно первым? Проведи линию к его корзинке.') + order.map((n, i) => {
    const [v, d, word, crop] = all[n];
    const [x, y] = [12 + (i % 3) * 63, 33 + Math.floor(i / 3) * 65];
    return box(x, y, 60, 62) + draw(d, x + 4, y + 4, 52, ans ? 44 : 54, crop) + (ans ? `<text class="b" x="${x + 30}" y="${y + 57}" font-size="6"><tspan style="fill:#d32f2f">${word[0]}</tspan>${word.slice(1)}</text>` : '');
  }).join('') + (ans ? order.map((n, i) => `<path d="M${42 + (i % 3) * 63} ${95 + Math.floor(i / 3) * 65}L${42 + 'АОУ'.indexOf(all[n][0]) * 63} 250" stroke="#f48fb1" stroke-width="1.4" stroke-linecap="round"/>`).join('') : text(`Для взрослого, слева направо: ${order.map((n) => all[n][2]).join(', ')}.`, 105, 231, 3.9, 's')) + ['А', 'О', 'У'].map((v, i) => korzina(v, 17 + i * 63, 240)).join(''));
  add('zvuki', 'zvuki-a-o-u', 'Какой звук в начале: А, О, У', 'Какой звук в начале слова: А, О, У', [make(false), make(true)]);
}
// Предлоги: где мяч
{
  const O = 'fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
  const stol = `<g ${O}><path d="M22 40H26V84H22ZM74 40H78V84H74Z"/><path d="M12 32H88V40H12Z"/></g>`;
  const korobka = (x, y, w = 40, h = 32) => `<g ${O}><path d="M${x} ${y}h${w}v${h}h${-w}z"/><path d="M${x} ${y + h * 0.3}h${w}" stroke-width="1"/></g>`;
  const myach = (x, y, s = 24) => pic('myach', x, y, s);
  const SCENA = {
    na: stol + myach(38, 11.9), pod: stol + myach(38, 61),
    v: `<g ${O}><path d="M26 44L34 34H74L66 44Z"/></g>` + myach(36, 24, 28) + korobka(26, 44) + `<path d="M26 44L16 38M66 44L74 34" ${O}/>`,
    za: myach(52, 26, 30) + korobka(24, 44), mezhdu: korobka(4, 48, 30, 28) + myach(37, 51, 26) + korobka(66, 48, 30, 28), pered: korobka(30, 34) + myach(38, 56, 26),
  };
  const setka = (ans, inner) => GDE.map((g, i) => {
    const [x, y] = [12 + (i % 2) * 95, 32 + Math.floor(i / 2) * 83];
    return box(x, y, 91, 79) + `<svg x="${x + 9}" y="${y + 1}" width="73" height="73" viewBox="0 4 100 92">${inner(g[0])}</svg>` + (ans ? text(g[1], x + 45.5, y + 74, 5.4, '') : '');
  }).join('');
  const gde = (ans) => sheet(P, title('ГДЕ МЯЧ?', ans ? HINT : 'На столе? Под столом? Отвечай целиком: «Мяч на столе».') + setka(ans, (k) => SCENA[k]));
  add('gde', 'gde-myach', 'Где мяч?', 'Где мяч: на, под, в, за, между, перед', [gde(false), gde(true)]);
  // Обратное задание: взрослый говорит, ребёнок рисует. Те же места, но без мяча
  const pusto = { na: stol, pod: stol, v: `<g ${O}><path d="M26 44L34 34H74L66 44Z"/></g>` + korobka(26, 44) + `<path d="M26 44L16 38M66 44L74 34" ${O}/>`, za: '<circle cx="67" cy="41" r="11.5" fill="none" stroke="#aaa" stroke-width=".9" stroke-dasharray="2.4 2.4"/>' + korobka(24, 44), mezhdu: korobka(4, 48, 30, 28) + korobka(66, 48, 30, 28), pered: korobka(30, 34) };
  const ris = (ans) => (ans ? gde(true).replace('ГДЕ МЯЧ?', 'НАРИСУЙ МЯЧ') : sheet(P, title('НАРИСУЙ МЯЧ', 'Взрослый читает, ребёнок рисует мяч на нужном месте.') + setka(false, (k) => pusto[k]) + GDE.map(([, t], i) => text(['На столе', 'Под столом', 'В коробке', 'За коробкой', 'Между коробками', 'Перед коробкой'][i], 57.5 + (i % 2) * 95, 106 + Math.floor(i / 2) * 83, 4.6, 's')).join('')));
  add('gde', 'gde-narisuy', 'Нарисуй мяч', 'Нарисуй мяч: на, под, в, за, между, перед', [ris(false), ris(true)]);
}
// Антонимы: слева и справа одно и то же, отличие одно
{
  const g = (s) => `<g fill="#fff" stroke="#222" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${s}</g>`;
  const sharf = (w) => g(`<path d="M${50 - w} 40H${50 + w}V60H${50 - w}Z" fill="#e53950"/>${Array.from({ length: Math.floor(w / 7) }, (_, i) => `<path d="M${50 - w + 7 + i * 14} 40v20" stroke="#fff" stroke-width="4"/>`).join('')}<path d="M${50 - w} 40H${50 + w}V60H${50 - w}Z" fill="none"/>${[-1, 1].map((q) => [42, 47, 53, 58].map((y) => `<path d="M${50 + q * w} ${y}h${q * 6}"/>`).join('')).join('')}`);
  const stakan = (v) => g(`${v ? '<path d="M27 21H73L67 87H33Z" fill="#8fd0f5" stroke="none"/>' : ''}<path d="M26 16H74L67 88H33Z" fill="none"/>${v ? '<path d="M27 21H73"/>' : ''}`);
  const lico = (v) => g(`<circle cx="50" cy="52" r="36" fill="#ffe0bd"/><path d="M16 42C18 8 82 8 84 42C70 30 34 30 16 42Z" fill="#8d5a2b"/><circle cx="37" cy="50" r="3" fill="#222"/><circle cx="63" cy="50" r="3" fill="#222"/><path d="${v ? 'M34 64C40 78 60 78 66 64' : 'M36 74C42 64 58 64 64 74'}" fill="none" stroke-width="3"/>${v ? '' : '<path d="M31 42L41 39M69 42L59 39" fill="none"/><path d="M65 56c4 5 4 9 0 9s-4 -4 0 -9z" fill="#8fd0f5" stroke-width="1"/>'}`);
  const karandash = (h) => g(`<path d="M18 ${50 - h}H72L92 50L72 ${50 + h}H18Z" fill="#ffd95a"/><path d="M8 ${50 - h}H20V${50 + h}H8Z" fill="#f48fb1"/><path d="M72 ${50 - h}L92 50L72 ${50 + h}Z" fill="#ffe9c7"/><path d="M85 ${50 - h * 0.35}L92 50L85 ${50 + h * 0.35}Z" fill="#222"/>`);
  const doroga = (w) => g(`<path d="M4 90V44H96V90Z" fill="#a8d98a" stroke="none"/><path d="M${50 - w} 90L${50 - w * 0.35} 44H${50 + w * 0.35}L${50 + w} 90Z" fill="#c9c9c9"/><path d="M50 88V80M50 73V66M50 60V55" stroke="#fff" stroke-width="${w > 20 ? 3 : 1.5}"/><path d="M4 44H96"/>`);
  const dver = (v) => g(v ? '<path d="M22 6H78V90H22Z" fill="#fff"/><path d="M26 10H74V90H26Z" fill="#5b5b5b"/><path d="M26 10L54 17V97L26 90Z" fill="#c98f56"/><path d="M31 19L49 23.5V48L31 44ZM31 54L49 58V88L31 83Z" fill="none"/><circle cx="50.5" cy="54" r="2.2" fill="#ffd95a"/>' : '<path d="M22 6H78V90H22Z" fill="#fff"/><path d="M26 10H74V90H26Z" fill="#c98f56"/><path d="M34 18H66V44H34ZM34 54H66V82H34Z" fill="none"/><circle cx="69" cy="50" r="2.4" fill="#ffd95a"/>');
  const futbolka = (v) => g(`<path d="M34 16L10 32L20 50L30 44V88H70V44L80 50L90 32L66 16C60 26 40 26 34 16Z" fill="#8fd0f5"/>${v ? '' : '<g fill="#7a5230" stroke="none"><path d="M40 46c8 -6 14 2 10 8s-14 4 -10 -8z"/><path d="M56 66c8 -4 12 4 6 9s-12 -2 -6 -9z"/><circle cx="38" cy="74" r="4"/><circle cx="60" cy="50" r="2.6"/><circle cx="20" cy="38" r="3"/></g>'}`);
  const PARA = {
    myach: [pic('myach', 5, 5, 90), pic('myach', 32, 52, 36)], elka: [pic('elka', 0, 0, 100), pic('elka', 26, 52, 48)],
    sharf: [sharf(42), sharf(14)], stakan: [stakan(1), stakan(0)], lico: [lico(1), lico(0)], karandash: [karandash(17), karandash(5)], doroga: [doroga(40), doroga(9)], dver: [dver(1), dver(0)], futbolka: [futbolka(1), futbolka(0)],
    yabloki: [[[4, 4], [36, 4], [68, 4], [4, 36], [36, 36], [68, 36], [20, 68], [52, 68]].map(([x, y]) => pic('yabloko', x, y, 29)).join(''), pic('yabloko', 35, 36, 29)],
  };
  NAOBOROT.forEach((list, k) => {
    const make = (ans) => sheet(P, title('СКАЖИ НАОБОРОТ', ans ? HINT : `Чем отличаются картинки? ${list[0][1][0].toUpperCase()}${list[0][1].slice(1)}, а этот какой? Покажи и назови.`) + rows(list, ([p, a, b], y) => {
      const S = ans ? 36 : 42;
      return [0, 1].map((i) => `<svg x="${32 + i * 104 - (S - 42) / 2}" y="${y + 2}" width="${S}" height="${S}" viewBox="0 0 100 100">${PARA[p][i]}</svg>`).join('') + `<path d="M105 ${y + 6}V${y + 40}" stroke="#ccc" stroke-width=".5"/>` + (ans ? text(a, 53, y + 43.5, 5) + text(b, 157, y + 43.5, 5) : '');
    }));
    add('naoborot', `naoborot-${k + 1}`, `Скажи наоборот: лист ${k + 1}`, `Скажи наоборот: лист ${k + 1}`, [make(false), make(true)]);
  });
}
// Рассказ по картинкам: 1 — кадры по порядку, 2 — те же вперемешку под разрезание, 3 — примерный рассказ
ISTORII.forEach(([id, name, frazy, vopros, order, zametka = '']) => {
  const kadr = (n, x, y, w, h) => {
    const svg = readFileSync(`scripts/risunki/istorii/${id}-${n + 1}.svg`, 'utf8');
    return svg.replace(/<svg[^>]*viewBox="([^"]+)"[^>]*>/, (_, v) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${v}">`);
  };
  const at = (i, W, H, y0) => [12 + (i % 2) * (W + 6), y0 + Math.floor(i / 2) * (H + 6)];
  const po = sheet(P, title('СОСТАВЬ РАССКАЗ', 'Что случилось сначала? А потом? Чем всё закончилось?') + frazy.map((_, i) => {
    const [x, y] = at(i, 90, 118, 32);
    return `<rect x="${x}" y="${y}" width="90" height="118" rx="3" fill="none" stroke="#222" stroke-width=".6"/>` + kadr(i, x + 3, y + 3, 84, 112) + `<circle cx="${x + 9}" cy="${y + 9}" r="5.5" fill="#fff" stroke="#222" stroke-width=".5"/>` + text(i + 1, x + 9, y + 11.6, 7);
  }).join(''));
  const vr = sheet(P, title('ЧТО СНАЧАЛА, ЧТО ПОТОМ?', 'Разрежь по пунктиру, разложи картинки по порядку и расскажи историю.') + `<rect class="cut" x="10" y="31" width="190" height="244"/><path class="cut" d="M105 31V275M10 153H200"/>` + order.map((n, i) => kadr(n, 13 + (i % 2) * 95, 34 + Math.floor(i / 2) * 122, 89, 116)).join(''));
  const otv = sheet(P, title(`${name.toUpperCase()}: ПРИМЕРНЫЙ РАССКАЗ`, 'Для взрослого. Ребёнок может рассказать по-своему.') + frazy.map((f, i) => {
    const y = 34 + i * 52;
    return kadr(i, 14, y, 36, 48) + text(i + 1, 62, y + 27, 10) + wrap(f, 34).map((v, j, all) => text(v, 72, y + 27 + (j - (all.length - 1) / 2) * 8.5, 6.2, 'l')).join('');
  }).join('') + text('Спросите ещё:', 14, 254, 5, 's l') + text(vopros, 14, 263, fit(vopros, 6.4, 182), 'l') + (zametka ? text(zametka, 14, 273, fit(zametka, 5, 182), 's l') : ''));
  add('istorii', `istoriya-${id}`, `Рассказ «${name}»`, `Составь рассказ по картинкам: ${name.toLowerCase()}`, [po, vr, otv]);
});
if (process.argv[2] === 'obzor') {
  const { chromium } = await import('@playwright/test');
  const { CSS } = await import('./lib/listy.mjs');
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1500, height: 800 } });
  await p.setContent(`<style>${CSS}body{display:flex;flex-wrap:wrap;gap:6px;background:#888}</style>${vse.flat().map((s) => s.replace(/width="210mm" height="297mm"/, 'width="290" height="410"')).join('')}`);
  await p.screenshot({ path: process.argv[3], fullPage: true });
  await b.close();
  process.exit(0);
}
jobs.push((p) => writePdf(p, `${DIR}rech-vse.pdf`, 'Развитие речи: задания в картинках', [...vse.flatMap((s) => (s.length > 2 ? s.slice(0, 2) : [s[0]])), ...vse.map((s) => s.at(-1))]));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
// Под кнопкой «Скачать всё»: где в сборнике задания, а где ответы
{
  const zadaniy = vse.reduce((n, s) => n + (s.length > 2 ? 2 : 1), 0);
  const f = `${DIR}index.html`;
  const h = readFileSync(f, 'utf8');
  const n = h.replace(/<!-- stranicy -->.*?<!-- \/stranicy -->/, `<!-- stranicy -->В сборнике задания на страницах 1–${zadaniy}, ответы на ${zadaniy + 1}–${zadaniy + vse.length}.<!-- /stranicy -->`);
  if (n === h && !h.includes(`1–${zadaniy},`)) throw new Error('нет метки stranicy');
  writeFileSync(f, n);
}
