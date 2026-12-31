// Движок онлайн-тестов для 6 класса: загрузка предметов, проверка ответов, отметка, сборка контрольной для класса.
export const PREDMETY = [
  { id: 'istoriya-sv', nazv: 'История Средних веков', korotko: 'Средние века', fayl: './test6-istoriya-sv.js', temy: [
    ['rannee', 'Раннее Средневековье'],
    ['vizantiya', 'Византия и арабы'],
    ['feodaly', 'Феодалы и города'],
    ['krestovye', 'Крестовые походы'],
    ['stoletnyaya', 'Столетняя война'],
  ] },
  { id: 'istoriya-rf', nazv: 'История России (до начала XVI века)', korotko: 'История России', fayl: './test6-istoriya-rf.js', temy: [
    ['slavyane', 'Восточные славяне'],
    ['rus', 'Русь в IX–XII веках'],
    ['razdroblennost', 'Раздробленность'],
    ['orda', 'Нашествие и Орда'],
    ['moskva', 'Собирание земель вокруг Москвы'],
  ] },
  { id: 'russkiy', nazv: 'Русский язык', korotko: 'Русский язык', fayl: './test6-russkiy.js', temy: [
    ['leksika', 'Лексика'],
    ['slovoobrazovanie', 'Словообразование'],
    ['prilagatelnoe', 'Прилагательное'],
    ['chislitelnoe', 'Числительное и местоимение'],
    ['glagol', 'Глагол'],
  ] },
  { id: 'biologiya', nazv: 'Биология', korotko: 'Биология', fayl: './test6-biologiya.js', temy: [
    ['kletka', 'Клетка и ткани растений'],
    ['koren', 'Корень и побег'],
    ['cvetok', 'Цветок и плод'],
    ['pitanie', 'Питание и дыхание растений'],
  ] },
  { id: 'geografiya', nazv: 'География', korotko: 'География', fayl: './test6-geografiya.js', temy: [
    ['litosfera', 'Литосфера'],
    ['gidrosfera', 'Гидросфера'],
    ['atmosfera', 'Атмосфера'],
    ['biosfera', 'Биосфера'],
  ] },
  { id: 'matematika', nazv: 'Математика', korotko: 'Математика', fayl: './test6-matematika.js', temy: [
    ['delimost', 'Делимость'],
    ['drobi', 'Дроби'],
    ['procenty', 'Отношения и проценты'],
    ['otricatelnye', 'Отрицательные числа'],
    ['uravneniya', 'Уравнения'],
  ] },
  { id: 'obshchestvo', nazv: 'Обществознание', korotko: 'Обществознание', fayl: './test6-obshchestvo.js', temy: [
    ['obshchestvo', 'Человек и общество'],
  ] },
  { id: 'angliyskiy', nazv: 'Английский язык', korotko: 'Английский язык', fayl: './test6-angliyskiy.js', temy: [
    ['angliyskiy', 'Грамматика и лексика'],
  ] },
];

const kesh = new Map();
const zagruzchiki = {
  'istoriya-sv': () => import('./test6-istoriya-sv.js'),
  'istoriya-rf': () => import('./test6-istoriya-rf.js'),
  russkiy: () => import('./test6-russkiy.js'),
  biologiya: () => import('./test6-biologiya.js'),
  geografiya: () => import('./test6-geografiya.js'),
  matematika: () => import('./test6-matematika.js'),
  obshchestvo: () => import('./test6-obshchestvo.js'),
  angliyskiy: () => import('./test6-angliyskiy.js'),
};

export async function zagruzitPredmet(id) {
  if (kesh.has(id)) return kesh.get(id);
  const f = zagruzchiki[id];
  if (!f) throw new Error(`Неизвестный предмет: ${id}`);
  const mod = await f();
  const spisok = mod.VOPROSY ?? [];
  kesh.set(id, spisok);
  return spisok;
}

export function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function sklonyat(n, a, b, c) {
  const m = Math.abs(Math.trunc(n)) % 100;
  const k = m % 10;
  if (m >= 11 && m <= 19) return c;
  if (k === 1) return a;
  if (k >= 2 && k <= 4) return b;
  return c;
}

export const slovaVoprosov = (n) => `${n} ${sklonyat(n, 'вопрос', 'вопроса', 'вопросов')}`;
export const slovaVernyh = (n) => `${n} ${sklonyat(n, 'верный ответ', 'верных ответа', 'верных ответов')}`;
export const slovaOshibok = (n) => `${n} ${sklonyat(n, 'ошибка', 'ошибки', 'ошибок')}`;

export function generator(nomer) {
  let x = (Number(nomer) || 1) >>> 0;
  return () => {
    x = (x * 1664525 + 1013904223) >>> 0;
    return x / 4294967296;
  };
}

export function peremeshat(arr, rand = Math.random) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function vybratVoprosy(vse, tema, n, rand = Math.random) {
  const baze = !tema || tema === 'vse' ? vse : vse.filter((q) => q.tema === tema);
  const perem = peremeshat(baze, rand);
  return perem.slice(0, Math.min(n, perem.length));
}

export function otmetka(verno, vsego) {
  if (!vsego || vsego <= 0) return { ball: 2, slovo: 'Нет ответов' };
  const dolya = verno / vsego;
  if (dolya >= 0.85) return { ball: 5, slovo: 'Отлично' };
  if (dolya >= 0.7) return { ball: 4, slovo: 'Хорошо' };
  if (dolya >= 0.5) return { ball: 3, slovo: 'Удовлетворительно' };
  return { ball: 2, slovo: 'Нужно повторить тему' };
}

export function vernyeIndeksy(q) {
  if (q.tip === 'dva') return [...q.otv].sort((a, b) => a - b);
  return [q.otv];
}

export function proveritOtvet(q, vybrano) {
  const nuzhno = vernyeIndeksy(q);
  const dan = Array.isArray(vybrano) ? [...new Set(vybrano)].sort((a, b) => a - b) : [Number(vybrano)];
  if (dan.length !== nuzhno.length) return false;
  return nuzhno.every((v, i) => v === dan[i]);
}

const BUKVY = ['А', 'Б', 'В', 'Г'];
export const bukvaOtvet = (q) => vernyeIndeksy(q).map((i) => BUKVY[i]).join(', ');

/** Строка без HTML-тегов для PDF и печати. */
export function chistyyTekst(s) {
  return String(s).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
}

/** Собрать листы контрольной работы в формате, который понимает listyPdf (массив массивов примитивов list.js). */
export function razbitStroki(tekst, maxSimvolov) {
  const slova = String(tekst).split(' ');
  const out = [''];
  for (const s of slova) {
    const p = `${out[out.length - 1]} ${s}`.trim();
    if (out[out.length - 1] && p.length > maxSimvolov) out.push(s);
    else out[out.length - 1] = p;
  }
  return out;
}

export function sostavitKontrolnuyu(baza, { nazvPredmeta, nazvTemy, kolVoprosov = 10, variantov = 2, nomerPartii = 1 }) {
  const nVar = Math.max(1, Math.min(4, Number(variantov) || 1));
  const rand = generator(nomerPartii * 997 + nVar * 31 + kolVoprosov);
  const T = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, ...o });
  const levo = (t, x, y, size, o = {}) => T(t, x, y, size, { sleva: true, ...o });
  const lin = (x1, y1, x2, y2, lw = 0.25, c = '#444') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
  const ram = (x, y, w, h, fill = 'none', lw = 0.3) => ({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], fill, stroke: '#222', lw });
  const OTV = '#b30062';

  const vybrannye = [];
  const puly = peremeshat(baza, rand);
  for (let v = 0; v < nVar; v++) {
    const start = (v * kolVoprosov) % Math.max(1, puly.length);
    const listV = [];
    for (let i = 0; i < Math.min(kolVoprosov, puly.length); i++) {
      listV.push(puly[(start + i) % puly.length]);
    }
    vybrannye.push(listV);
  }

  const stranicy = [];
  // Листы вариантов (до 10 вопросов на страницу, чтобы не вылезло за 283 мм)
  vybrannye.forEach((spisok, vIdx) => {
    const shagLista = 10;
    for (let off = 0; off < spisok.length; off += shagLista) {
      const ch = spisok.slice(off, off + shagLista);
      const out = [
        T(`Контрольная: ${nazvPredmeta} (вариант ${vIdx + 1})`, 105, 16, 6.2),
        T(`Тема: ${nazvTemy}. Фамилия, имя: ___________________  Класс: ____`, 105, 24, 3.8, { c: '#444' }),
      ];
      let y = 33;
      ch.forEach((q, k) => {
        const nom = off + k + 1;
        const pometka = q.tip === 'dva' ? ' (выбери два)' : '';
        const qLines = razbitStroki(`${nom}. ${chistyyTekst(q.vopros)}${pometka}`, 80);
        qLines.forEach((line) => { out.push(levo(line, 12, y, 4.0, { zhirno: true })); y += 5.1; });
        for (let j = 0; j < q.varianty.length; j += 2) {
          const para = [0, 1].map((n) => (j + n < q.varianty.length ? razbitStroki(`${BUKVY[j + n]}) ${chistyyTekst(q.varianty[j + n])}`, 42) : []));
          para.forEach((stroki, n) => stroki.forEach((line, r) => out.push(levo(line, 16 + n * 90, y + r * 4.7, 4.0))));
          y += Math.max(para[0].length, para[1].length) * 4.7;
        }
        y += 2.6;
      });
      if (off + shagLista >= spisok.length) {
        y = Math.max(y + 4, 248);
        if (y <= 278) {
          out.push(levo('Ответы: ' + spisok.map((_, i) => `${i + 1} – ___`).join('   '), 12, y, 3.8, { zhirno: true }));
        }
      }
      stranicy.push(out);
    }
  });

  // Отдельный лист ответов
  const otvOut = [
    T(`Ответы: ${nazvPredmeta}`, 105, 16, 6.6),
    T(`Тема: ${nazvTemy}. Номер партии: ${nomerPartii}`, 105, 24, 4.0, { c: '#444' }),
  ];
  const colW = Math.min(44, 184 / nVar);
  vybrannye.forEach((spisok, vIdx) => {
    const x = 13 + vIdx * (colW + 2);
    otvOut.push(ram(x, 32, colW, 9, '#ffe27a', 0.35), T(`Вариант ${vIdx + 1}`, x + colW / 2, 38, 4.2));
    spisok.forEach((q, i) => {
      const y = 41 + i * 10;
      if (y + 10 > 280) return;
      otvOut.push(lin(x, y + 10, x + colW, y + 10, 0.2, '#bbb'), levo(`${i + 1}.`, x + 2, y + 6.5, 4.0), T(bukvaOtvet(q), x + colW * 0.65, y + 6.5, 4.4, { c: OTV }));
    });
  });
  otvOut.push(levo('Отметка: 5 – от 85 %, 4 – от 70 %, 3 – от 50 %, 2 – меньше 50 %.', 13, 274, 3.9, { c: '#444' }));
  stranicy.push(otvOut);

  return stranicy;
}
