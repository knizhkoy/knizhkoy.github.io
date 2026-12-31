// Движок страницы «Как быстро выучить стих»: разбиение на четверостишия, 6 шагов скрытия слов,
// режимы «снежный ком» и «с конца», план по времени и разметка листов-клеток для рисунков.
import { PROVERKA_VOPROSY, SHAGI_TREN, STIHI } from './vyust-slova.js';

export { PROVERKA_VOPROSY, SHAGI_TREN, STIHI };

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Русские окончания: skl(3, 'строка', 'строки', 'строк'). */
export const skl = (n, a, b, c) => {
  const k = Math.abs(Math.trunc(n)) % 100;
  const m = k % 10;
  if (k > 10 && k < 20) return c;
  if (m === 1) return a;
  if (m >= 2 && m <= 4) return b;
  return c;
};

/** Все стихи, поиск по id. */
export const vseStihi = () => STIHI;
export const naytiStih = (id) => STIHI.find((s) => s.id === id) ?? null;

/** Убрать пустые строки по краям и разделить стих на строфы.
 * Если есть пустые строки – делим по ним; иначе – по 4 строки. */
export function razbitNaStrofy(tekst) {
  const syr = String(tekst ?? '').normalize('NFC').replace(/\r\n?/g, '\n').replace(/\u2014/g, '–');
  const linii = syr.split('\n').map((s) => s.trim());
  while (linii.length && !linii[0]) linii.shift();
  while (linii.length && !linii[linii.length - 1]) linii.pop();
  if (!linii.length) return [];

  const estPustye = linii.some((s) => s === '');
  if (estPustye) {
    const out = [];
    let tek = [];
    for (const l of linii) {
      if (l === '') {
        if (tek.length) { out.push(tek); tek = []; }
      } else {
        tek.push(l);
      }
    }
    if (tek.length) out.push(tek);
    return out;
  }

  const out = [];
  for (let i = 0; i < linii.length; i += 4) {
    out.push(linii.slice(i, i + 4));
  }
  return out;
}

/** Все непустые строки стиха плоским списком. */
export const vseStroki = (tekst) => razbitNaStrofy(tekst).flat();

/** Посчитать число четверостиший (или строф). */
export const chisloStrof = (tekst) => razbitNaStrofy(tekst).length;

/** Разбить строку на кусочки: слова (буквы/дефис внутри слова) и разделители. */
export function tokeny(stroka) {
  const s = String(stroka ?? '');
  // \p{M} – чтобы ударение («на́ бок») не разрывало слово
  const re = /[\p{L}\p{M}\p{N}]+(?:[-'’][\p{L}\p{M}\p{N}]+)*/gu;
  const out = [];
  let last = 0;
  let m;
  while ((m = re.exec(s)) !== null) {
    if (m.index > last) out.push({ tip: 'znak', txt: s.slice(last, m.index) });
    out.push({ tip: 'slovo', txt: m[0] });
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push({ tip: 'znak', txt: s.slice(last) });
  return out;
}

const podcherk = (slovo) => '_'.repeat(Math.max(3, Math.min(8, slovo.length)));

/** Скрыть часть строки по шагу 1..6.
 * schetchik – порядковый номер слова с начала стиха (для «каждого пятого»).
 * Возвращает { tekst, sledSchetchik }. */
export function skrytStroku(stroka, shag, schetchik = 0) {
  const t = tokeny(stroka);
  const slovaIdx = [];
  t.forEach((x, i) => { if (x.tip === 'slovo') slovaIdx.push(i); });
  const vsego = slovaIdx.length;
  let k = schetchik;

  if (shag <= 1) {
    return { tekst: stroka, sledSchetchik: k + vsego };
  }
  if (shag === 2) {
    // Каждое пятое слово спрятано
    const out = t.map((x) => {
      if (x.tip !== 'slovo') return x.txt;
      k += 1;
      return k % 5 === 0 ? podcherk(x.txt) : x.txt;
    }).join('');
    return { tekst: out, sledSchetchik: k };
  }
  if (shag === 3) {
    // Остались первые буквы слов, знаки препинания на месте
    const out = t.map((x) => {
      if (x.tip !== 'slovo') return x.txt;
      k += 1;
      return Array.from(x.txt)[0];
    }).join('');
    return { tekst: out, sledSchetchik: k };
  }
  if (shag === 4 || shag === 5) {
    // 4 – спрятана вторая половина строки, 5 – всё, кроме первого слова
    const granica = shag === 5 ? 1 : Math.max(1, Math.ceil(vsego / 2));
    let n = 0;
    const out = t.map((x) => {
      if (x.tip !== 'slovo') return x.txt;
      n += 1;
      k += 1;
      return n <= granica ? x.txt : podcherk(x.txt);
    }).join('');
    return { tekst: out, sledSchetchik: k };
  }
  // Шаг 6: всё спрятано (показываем прочерк или открывается по клику)
  return { tekst: '••••••••••', sledSchetchik: k + vsego };
}

/** Преобразовать массив строк (или строфу) по шагу 1..6. */
export function skrytStroki(stroki, shag, nachSchetchik = 0) {
  let k = nachSchetchik;
  const out = stroki.map((s) => {
    const r = skrytStroku(s, shag, k);
    k = r.sledSchetchik;
    return r.tekst;
  });
  return { stroki: out, sledSchetchik: k };
}

export const shagInfo = (shag) => SHAGI_TREN.find((s) => s.n === Number(shag)) ?? SHAGI_TREN[0];

/** Собрать порядок групп для показа в тренажёре:
 * 'strofy' – по четверостишиям подряд;
 * 'kom' – «снежным комом» (строка за строкой внутри стиха);
 * 'konca' – с последней строфы к первой. */
export function sostavitShagiRezhima(strofy, rezhim) {
  if (!strofy.length) return [];
  if (rezhim === 'konca') {
    return strofy.map((s, i) => ({ zag: `Строфа ${i + 1} (с конца)`, stroki: s, strofaIdx: i })).reverse();
  }
  if (rezhim === 'kom') {
    const vse = strofy.flat();
    const out = [];
    for (let i = 0; i < vse.length; i += 1) {
      out.push({
        zag: i === 0 ? 'Строка 1' : `Строки 1–${i + 1} из ${vse.length}`,
        stroki: vse.slice(0, i + 1),
        strofaIdx: i,
      });
    }
    return out;
  }
  return strofy.map((s, i) => ({ zag: `Строфа ${i + 1} из ${strofy.length}`, stroki: s, strofaIdx: i }));
}

/** План повторов по времени. srok: 'zavtra' | '3dnya' | 'nedelya'.
 * Учитывает число четверостиший (strof). Без обещаний «за 5 минут навсегда». */
export function planUcheniya(srok, strofRaw) {
  const n = Math.max(1, Math.min(20, Math.round(Number(strofRaw) || 1)));
  const b = Math.max(3, n * 2); // базовые минуты на разбор и первое чтение
  const p = Math.max(2, Math.ceil(n * 1.2)); // короткий повтор

  if (srok === 'zavtra') {
    const shagi = [
      { kogda: 'Сейчас (вечер)', chto: 'Прочитать вслух, разобрать непонятные слова и расставить паузы.', minut: b },
      { kogda: 'Через 20 минут', chto: `Пройти тренажёр по ${n === 1 ? 'строфе' : 'каждой строфе'} (шаги 1–4), нарисовать по значку к строкам.`, minut: b + n },
      { kogda: 'Перед сном', chto: 'Медленно рассказать по первым словам (шаг 5), трудные места перечитать 2 раза.', minut: p + 1 },
      { kogda: 'Утром после пробуждения', chto: 'Рассказать полностью без подсказок (шаг 6), проверить сбои.', minut: p },
      { kogda: 'Перед уроком', chto: 'Один спокойный прогон вслух вполголоса с паузами и выражением.', minut: Math.max(2, Math.ceil(n * 0.7)) },
    ];
    return {
      srok: 'zavtra',
      srokNazv: 'Сдавать завтра',
      strof: n,
      vsegoMinut: shagi.reduce((a, x) => a + x.minut, 0),
      shagi,
    };
  }

  if (srok === '3dnya') {
    const half = Math.max(1, Math.ceil(n / 2));
    const shagi = [
      { kogda: 'День 1, днём', chto: `Разобрать смысл и выучить ${n === 1 ? 'первые две строки' : half === 1 ? 'первую строфу' : `первые ${half} ${skl(half, 'строфу', 'строфы', 'строф')}`} через шаги 1–5.`, minut: b + half },
      { kogda: 'День 1, перед сном', chto: 'Повторить первую часть без подглядывания.', minut: p },
      { kogda: 'День 2, днём', chto: n > 1 ? `Повторить начало и добавить ${n - half === 1 ? 'последнюю строфу' : `оставшиеся ${n - half} ${skl(n - half, 'строфу', 'строфы', 'строф')}`}.` : 'Повторить начало, добавить остальные строки и нарисовать к ним значки.', minut: b + 2 },
      { kogda: 'День 2, перед сном', chto: 'Соединить всё стихотворение целиком по первым буквам.', minut: p + 1 },
      { kogda: 'День 3, утром', chto: 'Рассказать взрослому с выражением: паузы, ударные слова, темп.', minut: p },
      { kogda: 'День сдачи, утром', chto: 'Один спокойный повтор целиком перед выходом.', minut: Math.max(2, Math.ceil(n * 0.7)) },
    ];
    return {
      srok: '3dnya',
      srokNazv: 'Через 3 дня',
      strof: n,
      vsegoMinut: shagi.reduce((a, x) => a + x.minut, 0),
      shagi,
    };
  }

  const shagi = [
    { kogda: 'День 1', chto: 'Прочитать целиком вслух, выписать трудные слова, нарисовать значки к строкам.', minut: b },
    { kogda: 'День 2', chto: n === 1 ? 'Выучить первые две строки до шага 5.' : `Разобрать первую половину (${Math.ceil(n / 2)} ${skl(Math.ceil(n / 2), 'строфу', 'строфы', 'строф')}) до шага 5.`, minut: b },
    { kogda: 'День 3', chto: 'Повторить начало и выучить вторую половину до шага 5.', minut: b },
    { kogda: 'День 4', chto: 'Соединить всё целиком способом «снежный ком».', minut: p + 2 },
    { kogda: 'День 5, перед сном', chto: 'Рассказать полностью без подсказок, отметить строки со сбоями.', minut: p + 1 },
    { kogda: 'День 6, утром', chto: 'Повторить только трудные места, затем прочитать с паузами и выражением.', minut: p },
    { kogda: 'День 7, утром', chto: 'Рассказать взрослому начисто и спокойно отдохнуть перед уроком.', minut: Math.max(2, Math.ceil(n * 0.7)) },
  ];
  return {
    srok: 'nedelya',
    srokNazv: 'Через неделю',
    strof: n,
    vsegoMinut: shagi.reduce((a, x) => a + x.minut, 0),
    shagi,
  };
}

/** Разложить подпись клетки не больше чем на две строки по max знаков. */
export function podpisKletki(str, max = 34) {
  const slova = String(str).split(/\s+/).filter(Boolean)
    .flatMap((w) => w.match(new RegExp(`.{1,${max}}`, 'gu')));
  const out = [''];
  for (const w of slova) {
    const p = `${out[out.length - 1]} ${w}`.trim();
    if (out[out.length - 1] && p.length > max) out.push(w);
    else out[out.length - 1] = p;
  }
  if (out.length <= 2) return out;
  return [out[0], `${out[1].slice(0, max - 1)}…`];
}

/** Сборка листов А4 «Клетки для рисунков» в формате engine/list.js (для listyPdf в браузере). */
export function listyRisunkovData(nazv, strokiInput) {
  const stroki = Array.isArray(strokiInput)
    ? strokiInput.map((s) => String(s).trim()).filter(Boolean)
    : vseStroki(strokiInput);
  const clean = stroki.length ? stroki : ['Строка 1', 'Строка 2', 'Строка 3', 'Строка 4'];
  const naListe = 8; // 2 столбца × 4 ряда клеток на А4
  const vse = [];
  const polnoe = String(nazv || 'Мой стих').replace(/\u2014/g, '–');
  const z = polnoe.length > 70 ? `${polnoe.slice(0, 69)}…` : polnoe;

  for (let start = 0; start < clean.length; start += naListe) {
    const kusk = clean.slice(start, start + naListe);
    const listNum = Math.floor(start / naListe) + 1;
    const totalLists = Math.ceil(clean.length / naListe);
    const out = [
      { t: totalLists > 1 ? `Клетки для рисунков (${listNum} из ${totalLists})` : 'Клетки для рисунков', x: 105, y: 18, size: 7 },
      { t: z, x: 105, y: 25.5, size: 4.4, c: '#444' },
      { t: 'Нарисуй простой значок к каждой строке – так её легче вспомнить.', x: 12, y: 34, size: 4.4, sleva: true, c: '#555' },
    ];
    kusk.forEach((str, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 12 + col * 96;
      const y = 40 + row * 57;
      // Рамка клетки
      out.push({ d: `M${x} ${y}h90v44h-90Z`, m: [0, 0, 1], fill: '#fffdf3', stroke: '#222', lw: 0.4 });
      // Номер строки в углу
      out.push({ t: `${start + i + 1}`, x: x + 4, y: y + 6.5, size: 4.4, sleva: true, zhirno: true, c: '#b30062' });
      // Подпись строки под клеткой
      podpisKletki(str).forEach((t, k) => out.push({ t, x: x + 1, y: y + 48.6 + k * 4.8, size: 4.4, sleva: true, c: '#333' }));
    });
    out.push({ t: 'Подсказка: рисуй быстро, палочками и кружками. Главное – образ.', x: 12, y: 280, size: 4.4, sleva: true, c: '#555' });
    vse.push(out);
  }
  return vse;
}
