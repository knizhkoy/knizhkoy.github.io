// Готовые печатные листы А4 для страниц «Словарные слова, 5 и 6 класс».
// По 14 наборов на каждый класс. Кегль не мельче 4,6 мм, низ не ниже 282 мм.
import {
  klassSlova,
  mestaLista,
  peremeshat,
  poAlfavitu,
  skl,
  stroitKrossvord,
  TEMY_LABELS,
} from '../../site/js/engine/slv56.js';
import { shirina } from '../../site/js/engine/shirina.js';
import { abzac, levo, liniya, listy, OTV, pole, T, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';

const TUSH = '#222222';
const ok = (v) => Number(v.toFixed(2));
const MIN = 4.6;
const PROPUSK = 0.85;
const SLOV = (n) => `${n} ${skl(n, 'слово', 'слова', 'слов')}`;
const dva = (f) => listy(() => f(false), () => f(true));

const zag = (t, pod) => [...zagolovok(t), T(pod, 105, 25.5, MIN, { c: '#444444' })];
const vnizu = (tekst) => [pole(12, 268, 186, 12, '#fffdf3', 0.3), levo(tekst, 16, 275.5, MIN)];
const imyaData = () => [
  levo('Имя:', 12, 34, MIN), liniya(24, 34.8, 118, 34.8, 0.25, '#666666'),
  levo('Дата:', 128, 34, MIN), liniya(142, 34.8, 198, 34.8, 0.25, '#666666'),
];

/** Отрисовка слова с выделенными трудными буквами или пропусками. */
function risSlovo(q, x, y, size, vid = 'trudnye', c = TUSH) {
  const out = [];
  let kx = x;
  let kusok = '';
  let nachalo = x;
  let cvet = c;
  const sbros = () => {
    if (kusok.trim()) out.push(levo(kusok, ok(nachalo), ok(y), size, { zhirno: true, c: cvet }));
    kusok = '';
  };
  const trudnye = vid === 'propuski' || vid === 'otvety' ? mestaLista(q) : q.t;
  [...q.s].forEach((b, i) => {
    const trud = trudnye.includes(i);
    if (b === ' ') { sbros(); kx += shirina(b, size, true); nachalo = kx; return; }
    if (vid === 'propuski' && trud) {
      sbros();
      const w = size * PROPUSK;
      out.push(liniya(ok(kx + w * 0.08), ok(y + size * 0.08), ok(kx + w * 0.92), ok(y + size * 0.08), 0.35, '#555555'));
      kx += w;
      nachalo = kx;
      return;
    }
    const nuzhen = trud ? OTV : c;
    if (nuzhen !== cvet || !kusok) { sbros(); nachalo = kx; cvet = nuzhen; }
    kusok += b;
    const w = shirina(b, size, true);
    if (vid !== 'propuski' && i === q.u && b.toLowerCase() !== 'ё') {
      const cx = kx + w / 2;
      out.push({
        d: `M${ok(cx - size * 0.04)} ${ok(y - size * 0.6)}L${ok(cx + size * 0.1)} ${ok(y - size * 0.74)}`,
        m: [0, 0, 1],
        stroke: TUSH,
        lw: ok(size * 0.05),
      });
    }
    kx += w;
  });
  sbros();
  return out;
}

const shirinaSlova = (q, size, propuski = false) =>
  [...q.s].reduce((w, b, i) => w + (propuski && mestaLista(q).includes(i) ? size * PROPUSK : shirina(b, size, true)), 0);

const vPole = (q, size, maxW, propuski = false) => {
  const sw = shirinaSlova(q, size, propuski);
  const est = sw > maxW ? ok((size * maxW) / sw) : size;
  return Math.max(MIN, est);
};

/** Часть алфавитного списка (2 столбца, чтобы длинные слова 5–6 класса не жались). */
function listSpisokAlf(k, chast, s, po) {
  const vse = poAlfavitu(klassSlova(k));
  const slova = vse.slice(s, po);
  const out = zag(`Словарные слова, ${k} класс: часть ${chast}`, `Слова ${s + 1}–${s + slova.length} из ${vse.length}. Трудные буквы выделены`);
  const ryadov = Math.ceil(slova.length / 2);
  const shag = Math.min(8.6, 224 / Math.max(1, ryadov - 1));
  slova.forEach((q, i) => {
    const col = Math.floor(i / ryadov);
    const row = i % ryadov;
    const x = 12 + col * 95;
    const y = 37 + row * shag;
    out.push(levo(`${s + i + 1}.`, x, ok(y), MIN, { c: '#666666' }));
    out.push(...risSlovo(q, x + 11, ok(y), vPole(q, 4.9, 78), 'trudnye'));
  });
  out.push(...vnizu(`В этом листе ${SLOV(slova.length)}. Прочитай каждое слово по слогам.`));
  return out;
}

/** Слова одного вида трудности; если их больше limit, берём равномерно по всему алфавиту. */
function slovaVida(k, vid, limit) {
  const vse = poAlfavitu(klassSlova(k)).filter((w) => w.vid === vid);
  return vse.length <= limit ? vse : Array.from({ length: limit }, (_, i) => vse[Math.floor((i * vse.length) / limit)]);
}

function listGruppa(k, vid, nazv, pod, vniz, limit = 42) {
  const slova = slovaVida(k, vid, limit);
  const out = zag(`${nazv}, ${k} класс`, pod);
  const ryadov = Math.ceil(slova.length / 2);
  const shag = Math.min(15, 220 / Math.max(1, ryadov - 1));
  slova.forEach((q, i) => {
    const x = 12 + Math.floor(i / ryadov) * 95;
    const y = 39 + (i % ryadov) * shag;
    out.push(levo(`${i + 1}.`, x, ok(y), MIN, { c: '#666666' }));
    out.push(...risSlovo(q, x + 10, ok(y), vPole(q, 5.4, 79), 'trudnye'));
  });
  out.push(...vnizu(vniz));
  return out;
}

/** Карточки для вырезания: 12 на лист (2 × 6). Лишние места – пустые карточки для своих слов. */
function listKartochki(k, nomer, offset) {
  const slova = poAlfavitu(klassSlova(k)).slice(offset, offset + 12);
  const out = zag(`Карточки со словами, ${k} класс: набор ${nomer}`, 'Разрежь по рамкам и учи по 6–7 слов в неделю');
  for (let i = 0; i < 12; i++) {
    const q = slova[i];
    const x = 12 + (i % 2) * 96;
    const y = 32 + Math.floor(i / 2) * 41;
    out.push(pole(x, y, 90, 38, '#fffdf9', 0.35));
    if (!q) {
      out.push(levo('Моё слово:', x + 6, y + 11, MIN, { c: '#666666' }), liniya(x + 6, y + 21, x + 84, y + 21, 0.25, '#888888'), liniya(x + 6, y + 31, x + 84, y + 31, 0.25, '#888888'));
      continue;
    }
    out.push(...risSlovo(q, x + 6, y + 11, vPole(q, 6.2, 78), 'trudnye'));
    const znach = abzac(q.z, x + 6, y + 18, 78, MIN, { shag: 5.4 });
    const pods = abzac(q.p, x + 6, znach.niz, 78, MIN, { c: '#666666', shag: 5.4 });
    if (pods.niz - 5.4 <= y + 34.6) out.push(...znach.chasti, ...pods.chasti);
    else out.push(...abzac(q.p, x + 6, y + 18, 78, MIN, { c: '#666666', shag: 5.4 }).chasti);
  }
  return out;
}
const kartochki = (k, nomer, s, po) => listy(...Array.from({ length: Math.ceil((po - s) / 12) }, (_, i) => () => listKartochki(k, nomer, s + i * 12)));

/** Лист с пропусками (и лист ответов). Слова с дефисом и пробелом сюда не берём: там трудность не в букве. */
function listPropuski(k, nomer, o = false) {
  const vse = peremeshat(klassSlova(k).filter((q) => !/[- ]/.test(q.s)), k * 97 + 31);
  const slova = vse.slice((nomer - 1) * 36, nomer * 36);
  const out = zag(
    o ? `Вставь буквы, ${k} класс, лист ${nomer}: ответы` : `Вставь буквы, ${k} класс, лист ${nomer}`,
    o ? 'Пропущенные буквы выделены цветом' : 'На каждой чёрточке пропущена одна буква',
  );
  if (!o) out.push(...imyaData());
  slova.forEach((q, i) => {
    const x = 12 + Math.floor(i / 18) * 95;
    const y = 48 + (i % 18) * 12.4;
    out.push(levo(`${i + 1}.`, x, ok(y), MIN, { c: '#666666' }));
    out.push(...risSlovo(q, x + 11, ok(y), vPole(q, 5.6, 80, !o), o ? 'otvety' : 'propuski'));
  });
  out.push(...vnizu(o ? 'Слова с ошибками выпиши и повтори через день.' : 'Потом сверься с листом ответов.'));
  return out;
}

/** Восемь слов, не меньше трёх по горизонтали; в двух кроссвордах класса слова разные. */
function krossvordLista(k, nomer) {
  const vse = peremeshat(klassSlova(k).filter((q) => q.z.length <= 75 && q.s.length <= 10), k * 53 + 11);
  const pool = vse.filter((_, i) => i % 2 === nomer - 1);
  for (let seed = 1; seed < 400; seed++) {
    const kr = stroitKrossvord(peremeshat(pool, seed).slice(0, 14), 8);
    if (kr.slova.length === 8 && kr.slova.filter((p) => p.dir === 'h').length >= 3) return kr;
  }
  throw new Error(`кроссворд ${nomer}, ${k} класс не сложился`);
}

/** Кроссворд (и лист ответов). Все вопросы обязаны поместиться. */
function listKrossvord(k, nomer, o = false) {
  const kr = krossvordLista(k, nomer);
  const zanyato = kr.slova.flatMap((p) => [...p.word].map((_, i) => [p.r + (p.dir === 'v' ? i : 0), p.c + (p.dir === 'h' ? i : 0)]));
  const [r0, r1] = [Math.min(...zanyato.map((q) => q[0])), Math.max(...zanyato.map((q) => q[0]))];
  const [c0, c1] = [Math.min(...zanyato.map((q) => q[1])), Math.max(...zanyato.map((q) => q[1]))];
  const out = zag(
    o ? `Кроссворд ${nomer}, ${k} класс: ответы` : `Кроссворд ${nomer}, ${k} класс`,
    o ? 'Сверь вписанные слова' : 'Разгадай слова по значениям и впиши в клетки',
  );
  const cell = 10.5;
  const gx = 105 - ((c1 - c0 + 1) * cell) / 2;
  const gy = 32;
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      const ch = kr.grid[r][c];
      if (!ch) continue;
      const x = ok(gx + (c - c0) * cell);
      const y = ok(gy + (r - r0) * cell);
      out.push(pole(x, y, cell, cell, '#ffffff', 0.35));
      if (o) out.push(T(ch, ok(x + cell * 0.62), ok(y + 8.9), 5.6, { c: OTV }));
    }
  }
  const nomera = new Map(kr.slova.map((p) => [`${p.r},${p.c}`, p]));
  for (const p of nomera.values()) out.push(levo(p.n, ok(gx + (p.c - c0) * cell + 0.8), ok(gy + (p.r - r0) * cell + 4.2), MIN, { c: '#555555' }));
  let ty = gy + (r1 - r0 + 1) * cell + 9;
  for (const [dir, imya] of [['h', 'По горизонтали'], ['v', 'По вертикали']]) {
    out.push(levo(`${imya}:`, 12, ok(ty), 5, { zhirno: true }));
    ty += 6.6;
    for (const p of kr.slova.filter((q) => q.dir === dir).sort((a, b) => a.n - b.n)) {
      const ab = abzac(o ? `${p.n}. ${p.slovo.s[0].toUpperCase()}${p.slovo.s.slice(1)}.` : `${p.n}. ${p.slovo.z}`, 12, ok(ty), 186, 4.8, { shag: 6.1 });
      out.push(...ab.chasti);
      ty = ab.niz + 0.6;
    }
    ty += 2.5;
  }
  if (ty > 284) throw new Error(`кроссворд ${nomer}, ${k} класс: вопросы не помещаются, ${ty}`);
  if (!o && ty < 262) {
    out.push(levo('Составь предложения со словами из кроссворда:', 12, ok(ty + 3), MIN));
    for (let y = ty + 13; y <= 281; y += 10) out.push(liniya(12, ok(y), 198, ok(y), 0.25, '#888888'));
  }
  return out;
}

/** Словарный диктант (15 слов, с листом ответов). */
function listDiktant(k, nomer, offset, o = false) {
  const slova = peremeshat(klassSlova(k), k * 71 + 29).slice(offset, offset + 15);
  const out = zag(
    o ? `Словарный диктант ${nomer}, ${k} класс: ответы` : `Словарный диктант ${nomer}, ${k} класс`,
    o ? 'По этому листу взрослый диктует слова' : 'Взрослый читает слова с листа ответов, а ты записываешь',
  );
  if (!o) out.push(...imyaData());
  const shag = 13.5;
  slova.forEach((q, i) => {
    const y = 48 + i * shag;
    out.push(levo(`${i + 1}.`, 12, ok(y), MIN, { c: '#666666' }));
    if (o) {
      out.push(...risSlovo(q, 24, ok(y), vPole(q, 5.6, 95), 'trudnye'));
      out.push(levo(`(${TEMY_LABELS[q.tema] || q.tema})`, 124, ok(y), MIN, { c: '#555555' }));
    } else {
      out.push(liniya(24, ok(y + 1.2), 192, ok(y + 1.2), 0.3, '#555555'));
    }
  });
  out.push(...vnizu(o ? 'Без ошибок – «5», 1–2 ошибки – «4», 3–4 ошибки – «3».' : 'После диктанта сверь свои записи с листом ответов.'));
  return out;
}

/** Буквы, с которых начинаются первое и последнее слова куска списка. */
const bukvy = (k, s, po) => {
  const kusok = poAlfavitu(klassSlova(k)).slice(s, po);
  return `${kusok[0].s[0].toUpperCase()}–${kusok.at(-1).s[0].toUpperCase()}`;
};

function sozdatNabor(k) {
  const papka = `slovarnye-slova-${k}-klass`;
  const svgIcon = `<rect x="22" y="24" width="76" height="40" rx="4" fill="#fff3f8" stroke="#222" stroke-width="1.2"/><text x="60" y="51" font-size="20" font-weight="700" text-anchor="middle" fill="#222">с<tspan fill="#b30062">_</tspan>л<tspan fill="#b30062">_</tspan>т</text>`.replace('с<tspan fill="#b30062">_</tspan>л<tspan fill="#b30062">_</tspan>т', k === 5 ? 'пе<tspan fill="#b30062">рр</tspan>он' : 'к<tspan fill="#b30062">о</tspan>л<tspan fill="#b30062">л</tspan>ега');
  const L = [];
  [[0, 74], [74, 148], [148, 220]].forEach(([s, po], i) => L.push({ id: `spisok-alf-${i + 1}`, n: `Словарные слова, ${k} класс: список ${bukvy(k, s, po)}`, alt: `слова ${s + 1}–${po} по алфавиту с ударениями и выделенными буквами`, t: `Список ${bukvy(k, s, po)} (${s + 1}–${po})`, listy: listy(() => listSpisokAlf(k, i + 1, s, po)) }));
  L.push(
    { id: 'trudnye-udvoen', n: `Слова с удвоенными согласными, ${k} класс`, alt: 'все слова списка с двойными буквами', t: 'Удвоенные согласные', listy: listy(() => listGruppa(k, 'удвоенная', 'Удвоенные согласные', 'Двойные буквы и другие трудные места выделены', 'Прочитай слова и назови двойные буквы.')) },
    { id: 'trudnye-bezud', n: `Слова с безударными гласными, ${k} класс`, alt: 'подборка из 42 слов по всему алфавиту', t: 'Безударные гласные: 42 слова', listy: listy(() => listGruppa(k, 'безударная', 'Безударные гласные', 'Гласные, которые надо запомнить, выделены', 'Закрой лист и запиши слова, которые запомнил.')) },
  );
  [[0, 72], [72, 144], [144, 220]].forEach(([s, po], i) => { const n = Math.ceil((po - s) / 12); L.push({ id: `kartochki-${i + 1}`, n: `Карточки со словами ${bukvy(k, s, po)}, ${k} класс`, alt: `слова со значением и подсказкой на карточках для вырезания, часть ${i + 1}`, t: `Карточки ${bukvy(k, s, po)}: ${n} ${skl(n, 'лист', 'листа', 'листов')}`, listy: kartochki(k, i + 1, s, po) }); });
  for (const n of [1, 2]) L.push({ id: `propuski-${n}`, n: `Вставь буквы ${n}, ${k} класс`, alt: `36 слов с пропусками и ответы, лист ${n}`, t: `Вставь буквы: лист ${n} с ответами`, listy: dva((o) => listPropuski(k, n, o)) });
  for (const n of [1, 2]) L.push({ id: `krossvord-${n}`, n: `Кроссворд из словарных слов ${n}, ${k} класс`, alt: `восемь слов по значениям и ответы, кроссворд ${n}`, t: `Кроссворд ${n} с ответами`, listy: dva((o) => listKrossvord(k, n, o)) });
  for (const n of [1, 2]) L.push({ id: `diktant-${n}`, n: `Словарный диктант ${n}, ${k} класс`, alt: `бланк на 15 слов и лист для диктовки, диктант ${n}`, t: `Диктант ${n}: 15 слов`, listy: dva((o) => listDiktant(k, n, (n - 1) * 15, o)) });
  return nabor(papka, L, [0, 8, 10, '#b30062'], [`${k} класс`, '220 словарных слов', svgIcon]);
}

export const NABORY = {
  slv565: sozdatNabor(5),
  slv566: sozdatNabor(6),
};
