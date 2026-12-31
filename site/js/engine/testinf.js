// Движок страницы «Тесты по информатике»: загрузка банка по группам тем, выборка, проверка,
// отметки, 80 расчётных задач с пошаговым разбором и сборка контрольной для класса.
import { GRUPPY, TEMA_PO_ID, TEMY } from './testinf-slova.js';

export { GRUPPY, TEMA_PO_ID, TEMY };

const keshi = new Map();

/** Детерминированный генератор псевдослучайных чисел (LCG). */
export function rng(n) {
  let s = (Math.abs(Math.floor(Number(n) || 1)) * 1664525 + 1013904223) >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Перемешивание копии массива. */
export function peremeshat(spisok, rand = Math.random) {
  const a = [...spisok];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Загрузить одну группу вопросов (файл до 120 КБ). */
export async function zagruzitGruppu(gruppaId) {
  if (keshi.has(gruppaId)) return keshi.get(gruppaId);
  const g = GRUPPY.find((x) => x.id === gruppaId);
  if (!g) throw new Error(`Неизвестная группа тем: ${gruppaId}`);
  let mod;
  if (gruppaId === 'baza-1') mod = await import('./testinf-baza-1.js');
  else if (gruppaId === 'baza-2') mod = await import('./testinf-baza-2.js');
  else if (gruppaId === 'baza-3') mod = await import('./testinf-baza-3.js');
  else mod = await import('./testinf-baza-4.js');
  keshi.set(gruppaId, mod.VOPROSY);
  return mod.VOPROSY;
}

/** Загрузить вопросы выбранной темы или всех тем сразу. */
export async function zagruzitTemu(temaId) {
  if (!temaId || temaId === 'vse') {
    const vse = await Promise.all(GRUPPY.map((g) => zagruzitGruppu(g.id)));
    return vse.flat();
  }
  const t = TEMA_PO_ID[temaId];
  if (!t) throw new Error(`Неизвестная тема: ${temaId}`);
  const spisok = await zagruzitGruppu(t.gruppa);
  return spisok.filter((q) => q.t === temaId);
}

/** Загрузить все 300 вопросов. */
export async function zagruzitVse() {
  return zagruzitTemu('vse');
}

/** Переставить варианты ответа внутри одного вопроса, сохранив верный индекс. */
export function peremeshatVarianty(q, rand = Math.random) {
  const pary = q.v.map((t, i) => ({ t, ok: i === q.a }));
  const nov = peremeshat(pary, rand);
  return { ...q, v: nov.map((x) => x.t), a: nov.findIndex((x) => x.ok) };
}

/** Выбрать вопросы для теста онлайн. */
export function vybratVoprosy(baza, { tema = 'vse', skolko = 10, nomer = 1, rand } = {}) {
  const r = rand ?? rng(nomer);
  const pul = tema === 'vse' ? baza : baza.filter((q) => q.t === tema);
  const n = Math.max(1, Math.min(Number(skolko) || 10, pul.length));
  return peremeshat(pul, r).slice(0, n).map((q) => peremeshatVarianty(q, r));
}

/** Проверка ответа ученика. */
export function proveritOtvet(q, indeks) {
  const ok = Number(indeks) === q.a;
  return { ok, vernyy: q.a, vernyyTekst: q.v[q.a], obyasnenie: q.o };
}

/** Школьная отметка по числу верных (без вывода процентов). */
export function ocenka(verno, vsego) {
  const v = Math.max(0, Number(verno) || 0);
  const n = Math.max(1, Number(vsego) || 1);
  if (v * 10 >= n * 9) return { ball: 5, slova: 'Отлично! Тема усвоена уверенно.' };
  if (v * 10 >= n * 7) return { ball: 4, slova: 'Хорошо! Осталось закрыть пару мелочей.' };
  if (v * 10 >= n * 5) return { ball: 3, slova: 'Удовлетворительно. Повторите ошибки ниже.' };
  return { ball: 2, slova: 'Пока слабо. Пройдите разбор ошибок и попробуйте снова.' };
}

/** Сборка контрольной для класса: не повторять вопросы между вариантами, пока хватает банка. */
export function sobratKontrolnuyu(baza, { tema = 'vse', skolko = 10, variantov = 2, nomer = 1 } = {}) {
  const r = rng(nomer * 97 + 13);
  const pul = tema === 'vse' ? baza : baza.filter((q) => q.t === tema);
  const k = Math.max(1, Math.min(4, Math.floor(Number(variantov) || 2)));
  const n = Math.max(3, Math.min(Math.floor(Number(skolko) || 10), pul.length));
  const perem = peremeshat(pul, r);
  const rez = [];
  for (let i = 0; i < k; i++) {
    let kusok;
    const start = i * n;
    if (start + n <= perem.length) {
      kusok = perem.slice(start, start + n);
    } else if (pul.length >= n * k) {
      kusok = perem.slice(start, start + n);
    } else {
      // Если в теме не хватает вопросов на все варианты без повторов, добираем перемешанной копией
      const ost = perem.slice(start % perem.length);
      const dop = peremeshat(pul.filter((x) => !ost.some((y) => y.id === x.id)), r);
      kusok = [...ost, ...dop].slice(0, n);
    }
    rez.push({
      nomer: i + 1,
      voprosy: kusok.map((q) => peremeshatVarianty(q, r)),
    });
  }
  return rez;
}

/** Русское склонение существительного: forma(3, 'вопрос', 'вопроса', 'вопросов'). */
export function forma(n, f1, f2, f5) {
  const m = Math.abs(Math.floor(n)) % 100;
  const d = m % 10;
  if (m >= 11 && m <= 14) return f5;
  if (d === 1) return f1;
  if (d >= 2 && d <= 4) return f2;
  return f5;
}

/** 80 детерминированных расчётных задач (номера 1–80) с пошаговым разбором. */
export function generirovatZadachu(nomer) {
  const idx = Math.max(1, Math.min(80, Math.floor(Number(nomer) || 1)));
  const k = (idx - 1) % 20;
  const tip = Math.floor((idx - 1) / 20);

  if (tip === 0) {
    // 1..20: перевод единиц и систем счисления
    if (k < 10) {
      const kb = (k + 1) * 2 + (k % 3);
      const bytes = kb * 1024;
      const bits = bytes * 8;
      if (k % 2 === 0) {
        return {
          nomer: idx,
          tema: 'Единицы информации',
          uslovie: `Сколько байтов содержится в ${kb}\u00a0КБ (1\u00a0КБ = 1024\u00a0байта)?`,
          otvet: `${bytes.toLocaleString('ru-RU').replace(/,/g, '\u00a0')} байтов`,
          otvetChislo: String(bytes),
          shagi: [
            'В двоичном счёте 1\u00a0КБ = 1024\u00a0байта.',
            `Умножаем: ${kb} · 1024 = ${bytes}\u00a0байтов.`,
          ],
        };
      }
      return {
        nomer: idx,
        tema: 'Единицы информации',
        uslovie: `Сколько бит содержится в ${kb}\u00a0КБ (1\u00a0КБ = 1024\u00a0байта)?`,
        otvet: `${bits.toLocaleString('ru-RU').replace(/,/g, '\u00a0')} бит`,
        otvetChislo: String(bits),
        shagi: [
          `Переводим килобайты в байты: ${kb} · 1024 = ${bytes}\u00a0байтов.`,
          `Переводим байты в биты (1\u00a0байт = 8\u00a0бит): ${bytes} · 8 = ${bits}\u00a0бит.`,
        ],
      };
    }
    const osnList = [2, 8, 16];
    const osn = osnList[k % 3];
    const val = 19 + (k - 10) * 13 + (k % 2) * 5;
    const zapis = val.toString(osn).toUpperCase();
    const sub = osn === 2 ? '₂' : osn === 8 ? '₈' : '₁₆';
    return {
      nomer: idx,
      tema: 'Системы счисления',
      uslovie: `Переведите число ${zapis}${sub} в десятичную систему счисления.`,
      otvet: String(val),
      otvetChislo: String(val),
      shagi: [
        `Запишем число ${zapis}${sub} по разрядам с основанием ${osn}.`,
        `Сумма произведений цифр на степени ${osn}: ${[...zapis].map((c, i) => `${parseInt(c, osn)}·${osn}^${zapis.length - 1 - i}`).join(' + ')} = ${val}.`,
      ],
    };
  }

  if (tip === 1) {
    // 21..40: объём картинки и звука
    if (k < 10) {
      const sh = 16 * (1 + (k % 4));
      const vy = 8 * (2 + (k % 5));
      const bitsArr = [4, 8, 16, 24];
      const b = bitsArr[k % bitsArr.length];
      const cvetov = 2 ** b;
      const bytes = (sh * vy * b) / 8;
      return {
        nomer: idx,
        tema: 'Объём изображения',
        uslovie: `Изображение размером ${sh} × ${vy} пикселей кодируется с глубиной цвета ${b}\u00a0бит${b <= 8 ? ` (${cvetov} цветов)` : ''}. Найдите объём без сжатия в байтах.`,
        otvet: `${bytes} байтов`,
        otvetChislo: String(bytes),
        shagi: [
          `Считаем число пикселей: ${sh} · ${vy} = ${sh * vy}.`,
          `Объём в битах: ${sh * vy} · ${b} = ${sh * vy * b}\u00a0бит.`,
          `Делим на 8, чтобы перевести в байты: ${sh * vy * b} : 8 = ${bytes}\u00a0байтов.`,
        ],
      };
    }
    const freqList = [8000, 16000, 22050, 44100];
    const freq = freqList[k % 2];
    const depth = (k % 2 === 0) ? 8 : 16;
    const ch = (k % 3 === 0) ? 2 : 1;
    const sec = 2 + (k % 6);
    const bytes = (freq * depth * ch * sec) / 8;
    return {
      nomer: idx,
      tema: 'Объём звука',
      uslovie: `${ch === 2 ? 'Стерео' : 'Моно'}-запись длится ${sec}\u00a0с. Частота дискретизации ${freq}\u00a0Гц, глубина кодирования ${depth}\u00a0бит. Найдите объём файла без сжатия в байтах.`,
      otvet: `${bytes} байтов`,
      otvetChislo: String(bytes),
      shagi: [
        `Формула объёма звука: V = f · i · k · t, где f = ${freq}\u00a0Гц, i = ${depth}\u00a0бит, k = ${ch}, t = ${sec}\u00a0с.`,
        `Считаем байт в секунду: ${freq} · (${depth} : 8) · ${ch} = ${(freq * depth * ch) / 8}\u00a0байтов/с.`,
        `Умножаем на длительность ${sec}\u00a0с: ${(freq * depth * ch) / 8} · ${sec} = ${bytes}\u00a0байтов.`,
      ],
    };
  }

  if (tip === 2) {
    // 41..60: логические выражения
    const a = (k & 1) ? 1 : 0;
    const b = (k & 2) ? 1 : 0;
    const c = (k & 4) ? 1 : 0;
    if (k % 3 === 0) {
      const p1 = a & b;
      const res = (1 - p1) | c;
      return {
        nomer: idx,
        tema: 'Логическое выражение',
        uslovie: `Вычислите значение выражения: НЕ (${a} И ${b}) ИЛИ ${c}.`,
        otvet: String(res),
        otvetChislo: String(res),
        shagi: [
          `Выполняем действие в скобках: ${a} И ${b} = ${p1}.`,
          `Выполняем отрицание: НЕ ${p1} = ${1 - p1}.`,
          `Выполняем дизъюнкцию: ${1 - p1} ИЛИ ${c} = ${res}.`,
        ],
      };
    }
    if (k % 3 === 1) {
      const p1 = 1 - a;
      const p2 = b | c;
      const res = p1 & p2;
      return {
        nomer: idx,
        tema: 'Логическое выражение',
        uslovie: `Вычислите значение выражения: (НЕ ${a}) И (${b} ИЛИ ${c}).`,
        otvet: String(res),
        otvetChislo: String(res),
        shagi: [
          `Отрицание: НЕ ${a} = ${p1}.`,
          `Скобка ИЛИ: ${b} ИЛИ ${c} = ${p2}.`,
          `Конъюнкция: ${p1} И ${p2} = ${res}.`,
        ],
      };
    }
    const p1 = b & c;
    const res = a | (1 - p1);
    return {
      nomer: idx,
      tema: 'Логическое выражение',
      uslovie: `Вычислите значение выражения: ${a} ИЛИ НЕ (${b} И ${c}).`,
      otvet: String(res),
      otvetChislo: String(res),
      shagi: [
        `Сначала в скобках: ${b} И ${c} = ${p1}.`,
        `Отрицание: НЕ ${p1} = ${1 - p1}.`,
        `Дизъюнкция: ${a} ИЛИ ${1 - p1} = ${res}.`,
      ],
    };
  }

  // 61..80: условие с диапазоном
  const low = 4 + (k % 9) * 2;
  const high = low + 4 + (k % 4) * 2;
  const even = k % 2 === 0;
  const ans = even ? (low + 2) : (low + 1);
  return {
    nomer: idx,
    tema: 'Условие с диапазоном',
    uslovie: `Найдите наименьшее целое число x, для которого истинно: (x > ${low}) И (x < ${high}) И (${even ? 'x чётное' : 'x нечётное'}).`,
    otvet: String(ans),
    otvetChislo: String(ans),
    shagi: [
      `Неравенство ${low} < x < ${high} задаёт целые числа от ${low + 1} до ${high - 1}.`,
      `Проверяем по возрастанию: первое ${even ? 'чётное' : 'нечётное'} число в этом промежутке – ${ans}.`,
    ],
  };
}
