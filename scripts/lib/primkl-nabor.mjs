// Листы А4 для страниц «Примеры для 2, 3 и 4 класса»: по 14 готовых наборов на класс.
import { drawGrid, drawStolbikSolution, kegl, podpis, sgenerirovat, temaPoId } from '../../site/js/engine/primkl.js';
import { shirina } from '../../site/js/engine/shirina.js';
import { abzac, levo, liniya, listy, OTV, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';

const INK = '#222222';
const MUTED = '#555555';

/** Лист примеров в строку (2 или 3 столбика) + ответы. */
function listStroka(nazv, pod, data, kol = 2) {
  return (otvety) => {
    const out = zagolovok(otvety ? `${nazv}: ответы` : nazv, otvety ? 'Сверь свои ответы' : pod);
    if (!otvety) {
      out.push(
        levo('Имя', 12, 35, 4.3),
        liniya(22, 36, 118, 36, 0.25, '#888'),
        levo('Дата', 126, 35, 4.3),
        liniya(138, 36, 196, 36, 0.25, '#888'),
      );
    }
    const items = data.items;
    const rows = Math.ceil(items.length / kol);
    const gapX = 5;
    const colW = (182 - (kol - 1) * gapX) / kol;
    const verh = otvety ? 38 : 47;
    const shag = Math.min(22, (278 - verh) / Math.max(1, rows));
    const fs = kegl(items, colW, kol === 3 ? 5.4 : 6);

    items.forEach((p, idx) => {
      const c = Math.floor(idx / rows);
      const r = idx % rows;
      const x = 14 + c * (colW + gapX);
      const y = verh + r * shag;
      const label = podpis(p);
      out.push(levo(label, x, y, fs));
      const wTxt = shirina(label, fs, false);
      if (otvety) {
        if (wTxt + 2 + shirina(p.otvetStr, fs, true) <= colW) {
          out.push(levo(p.otvetStr, x + wTxt + 2, y, fs, { zhirno: true, c: OTV }));
        } else {
          out.push(levo(p.otvetStr, x + 6, y + 5.6, 4.2, { zhirno: true, c: OTV }));
        }
      } else if (wTxt + 14 <= colW) {
        out.push(liniya(x + wTxt + 2, y + 1, x + colW - 2, y + 1, 0.22, '#888'));
      } else {
        out.push(liniya(x + 6, y + 6, x + colW - 2, y + 6, 0.22, '#888'));
      }
    });

    out.push(levo(otvety ? 'Если есть ошибки, пересчитай эти примеры ещё раз.' : 'Решай внимательно и проверяй обратным действием.', 14, 281, 4.0, { c: MUTED }));
    return out;
  };
}

/** Лист примеров в столбик / уголком по клеткам (8 примеров, 2x4) + полное решение в ответах. */
function listStolbik(nazv, pod, data, step = 6) {
  return (otvety) => {
    const out = zagolovok(otvety ? `${nazv}: ответы` : nazv, otvety ? 'Сверь запись по клеткам и ответ' : pod);
    if (!otvety) {
      out.push(
        levo('Имя', 12, 35, 4.3),
        liniya(22, 36, 118, 36, 0.25, '#888'),
        levo('Дата', 126, 35, 4.3),
        liniya(138, 36, 196, 36, 0.25, '#888'),
      );
    }
    const items = data.items.slice(0, 8);
    const colW = 89;
    const rowH = 56;
    const verh = 42;

    items.forEach((p, idx) => {
      const c = idx % 2;
      const r = Math.floor(idx / 2);
      const x = 14 + c * (colW + 4);
      const y = verh + r * rowH;
      const sol = drawStolbikSolution(p.a, p.znak, p.b, 0, 0, step, false);
      const cols = Math.floor(colW / step);
      const rows = Math.floor((rowH - 13) / step);
      out.push(levo(`${p.id}) ${p.text}`, x, y + 4.4, 4.3, { zhirno: true }));
      const gx = x + Math.max(0, (colW - cols * step) / 2);
      const gy = y + 6.5;
      out.push(drawGrid(gx, gy, cols, rows, step));
      if (otvety) {
        const effStep = sol.h + 1 > rows ? Math.min(step, ((rows - 0.5) * step) / Math.max(1, sol.h)) : step;
        const drawn = drawStolbikSolution(p.a, p.znak, p.b, gx + effStep * 0.6, gy + effStep * 0.4, effStep, true);
        out.push(...drawn.chasti);
        out.push(levo(`Ответ: ${p.otvetStr}`, x, gy + rows * step + 4.5, 4.2, { zhirno: true, c: OTV }));
      }
    });

    out.push(levo(otvety ? 'Проверь переносы, заёмы и нули в частном.' : 'Пиши каждую цифру в своей клетке, разряд под разрядом.', 14, 281, 4.0, { c: MUTED }));
    return out;
  };
}

/** Лист «На неделю»: понедельник – пятница, по 5 примеров в день. */
function listNedelya(klass, seedBase) {
  const dni = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница'];
  const temy = klass === 2
    ? ['slozh-bez', 'slozh-per', 'vych-per', 'skobki-2', 'umn-2']
    : klass === 3
      ? ['tab-umn', 'tab-del', 'vnetab-umn', 'del-ost', 'poryadok-3']
      : ['mnogo-plus', 'umn-1', 'del-1', 'poryadok-4', 'doli-4'];
  const bloki = dni.map((den, i) => ({
    den,
    data: sgenerirovat({ klass, tema: temy[i], trudnost: 'klass', skolko: 5, seed: seedBase + i * 11 }),
  }));

  return (otvety) => {
    const out = zagolovok(
      otvety ? `Примеры на неделю, ${klass} класс: ответы` : `Примеры на неделю, ${klass} класс`,
      otvety ? 'Ответы по дням недели' : 'По 5 примеров каждый учебный день: ставь галочку после проверки',
    );
    let y = 36;
    for (const b of bloki) {
      out.push(pole(14, y, 182, 43, otvety ? '#fffdf3' : '#f8f6ef', 0.3));
      out.push(levo(`${b.den} – ${b.data.temaNazv}`, 18, y + 7, 4.4, { zhirno: true, c: OTV }));
      if (!otvety) out.push(pole(184, y + 2.5, 7, 7, '#fff', 0.35));
      b.data.items.forEach((p, j) => {
        const py = y + 15 + j * 6.4;
        const lbl = podpis(p, j + 1);
        out.push(levo(lbl, 18, py, 4.6));
        if (otvety) {
          out.push(levo(p.otvetStr, 130, py, 4.6, { zhirno: true, c: OTV }));
        } else {
          out.push(liniya(126, py + 0.8, 190, py + 0.8, 0.2, '#888'));
        }
      });
      y += 47;
    }
    out.push(levo(otvety ? 'Отметь темы, где были ошибки, и повтори их в выходные.' : 'В конце недели попроси взрослого проверить все пять дней.', 14, 281, 4.0, { c: MUTED }));
    return out;
  };
}

/** Проверочная работа на 2 варианта: 2 листа заданий + 1 лист ответов. */
function listProverochnaya(klass, seedBase) {
  const tema = klass === 2 ? 'smesh-2' : klass === 3 ? 'smesh-3' : 'poryadok-4';
  const count = klass === 4 ? 10 : 14;
  const v1 = sgenerirovat({ klass, tema, trudnost: 'klass', skolko: count, seed: seedBase });
  const v2 = sgenerirovat({ klass, tema, trudnost: 'klass', skolko: count, seed: seedBase + 137 });

  const odinVar = (num, data) => () => {
    const out = zagolovok(`Проверочная работа, ${klass} класс · Вариант ${num}`, 'Реши все примеры и проверь ответы. Время: 15 минут');
    out.push(
      levo('Имя', 12, 35, 4.3),
      liniya(22, 36, 118, 36, 0.25, '#888'),
      levo('Дата', 126, 35, 4.3),
      liniya(138, 36, 196, 36, 0.25, '#888'),
    );
    const shag = Math.min(20, 224 / Math.max(1, data.items.length));
    let y = 47;
    for (const p of data.items) {
      const a = abzac(podpis(p), 14, y, 130, 5.6, { zhirno: false });
      out.push(...a.chasti);
      out.push(liniya(148, y + 1, 194, y + 1, 0.25, '#888'));
      y += shag;
    }
    out.push(levo('Баллы: ________    Что повторить: __________________________', 14, 280, 4.2));
    return out;
  };

  const otv = () => {
    const out = zagolovok(`Проверочная работа, ${klass} класс: ответы`, 'Вариант 1 и Вариант 2');
    const drawCol = (title, data, x) => {
      out.push(levo(title, x, 38, 4.8, { zhirno: true, c: OTV }));
      let y = 48;
      for (const p of data.items) {
        const a = abzac(podpis(p), x, y, 62, 4.7);
        out.push(...a.chasti);
        out.push(levo(p.otvetStr, x + 64, y, 4.7, { zhirno: true, c: OTV }));
        y = Math.max(a.niz + 2, y + 13);
      }
    };
    drawCol('Вариант 1', v1, 14);
    drawCol('Вариант 2', v2, 108);
    out.push(levo('Пересчитай примеры, в которых ответы не совпали.', 14, 281, 4.0, { c: MUTED }));
    return out;
  };

  return listy(odinVar(1, v1), odinVar(2, v2), otv);
}

/** Памятка по главным правилам класса (1 лист). */
function listPamyatka(klass) {
  const rowsByKlass = {
    2: [
      ['Сложение до 100', '38 + 7 = 38 + 2 + 5 = 45', 'Дополни до круглого десятка'],
      ['Вычитание до 100', '52 − 8 = 52 − 2 − 6 = 44', 'Сначала вычти до десятка'],
      ['В столбик (+)', '47 + 36 = 83', '1 десяток перенеси над десятками'],
      ['В столбик (−)', '50 − 24 = 26', 'Займи десяток у старшего разряда'],
      ['Скобки', '60 − (14 + 6) = 40', 'Сначала действие в скобках'],
      ['Умножение на 2', '2 · 7 = 14', 'Сложи число с самим собой'],
      ['Деление на 2', '16 : 2 = 8', 'Найди половину числа'],
      ['Умножение на 3', '3 · 6 = 18', 'Три раза по шесть'],
      ['Деление на 3', '21 : 3 = 7', 'Проверка: 7 · 3 = 21'],
    ],
    3: [
      ['Таблица умножения', '7 · 8 = 56', 'Проверяй перестановкой'],
      ['Таблица деления', '63 : 9 = 7', 'Проверка: 7 · 9 = 63'],
      ['Внетабличное (·)', '24 · 3 = 60 + 12 = 72', 'Разложи на десятки и единицы'],
      ['Внетабличное (:)', '78 : 6 = (60 + 18) : 6 = 13', 'Удобные слагаемые'],
      ['С остатком', '38 : 5 = 7 (ост. 3)', 'Остаток меньше делителя'],
      ['Сложение 3-значных', '358 + 247 = 605', 'Разряд строго под разрядом'],
      ['Вычитание через 0', '502 − 147 = 355', 'Девять остаётся над нулём'],
      ['Порядок действий', '8 + 4 · 7 = 36', 'Сначала · и :, потом + и −'],
      ['Круглые числа', '240 : 6 = 40', 'Считай десятки, припиши 0'],
    ],
    4: [
      ['Многозначные (+)', '12 480 + 3 650 = 16 130', 'Выравнивай по правому краю'],
      ['Многозначные (−)', '50 004 − 12 378 = 37 626', 'Заём через нули'],
      ['Умножение на 1-зн.', '2 345 · 4 = 9 380', 'Считай справа налево'],
      ['Умножение на 2-зн.', '245 · 16 = 3 920', 'Сдвиг второй строки влево'],
      ['Деление с нулём', '618 : 3 = 206', 'Не пропускай 0 в частном'],
      ['Деление с остатком', '127 : 5 = 25 (ост. 2)', 'Остаток строго меньше 5'],
      ['Длина', '1 км = 1 000 м, 1 м = 100 см', 'Переведи в одну единицу'],
      ['Масса и время', '1 кг = 1 000 г, 1 ч = 60 мин', 'В часе 60 минут'],
      ['Доли', '1/4 от 36 = 9', 'Раздели на знаменатель'],
    ],
  };

  return () => {
    const out = zagolovok(`Памятка по счёту · ${klass} класс`, 'Главные приёмы и примеры для проверки себя');
    const tb = tablica(
      14,
      36,
      [48, 66, 68],
      22,
      [['Правило', 'Образец', 'На что смотреть'], ...rowsByKlass[klass]],
      { size: 4.2, levyy: [0, 1, 2], shapka: 11, shs: 4.2 },
    );
    out.push(...tb.chasti);
    out.push(levo('Держи памятку рядом, когда решаешь новые примеры дома или на уроке.', 14, tb.niz + 14, 4.3, { zhirno: true, c: OTV }));
    out.push(levo('Не забывай делать проверку обратным действием.', 14, 281, 4.2, { c: MUTED }));
    return out;
  };
}

/** Собирает 14 наборов для указанного класса. */
function makeKlassNabory(klass) {
  const pref = `k${klass}`;
  const cfg = {
    2: [
      ['slozh-bez', 'stroka', 28, 2],
      ['vych-bez', 'stroka', 28, 2],
      ['slozh-per', 'stroka', 28, 2],
      ['vych-per', 'stroka', 28, 2],
      ['stolbik-plus', 'stolbik', 8, 2],
      ['stolbik-minus', 'stolbik', 8, 2],
      ['skobki-2', 'stroka', 24, 2],
      ['umn-2', 'stroka', 20, 2],
      ['del-2', 'stroka', 20, 2],
      ['umn-3', 'stroka', 20, 2],
      ['smesh-2', 'stroka', 28, 2],
    ],
    3: [
      ['tab-umn', 'stroka', 39, 3],
      ['tab-del', 'stroka', 39, 3],
      ['tab-mix', 'stroka', 39, 3],
      ['vnetab-umn', 'stroka', 28, 2],
      ['vnetab-del', 'stroka', 28, 2],
      ['del-ost', 'stroka', 28, 2],
      ['stolbik-3plus', 'stolbik', 8, 2],
      ['stolbik-3minus', 'stolbik', 8, 2],
      ['stolbik-3umn', 'stolbik', 8, 2],
      ['poryadok-3', 'stroka', 24, 2],
      ['smesh-3', 'stroka', 28, 2],
    ],
    4: [
      ['mnogo-plus', 'stolbik', 8, 2],
      ['mnogo-minus', 'stolbik', 8, 2],
      ['umn-1', 'stolbik', 8, 2],
      ['umn-2', 'stolbik', 8, 2],
      ['umn-3', 'stolbik', 8, 2],
      ['del-1', 'stolbik', 8, 2],
      ['del-2', 'stolbik', 8, 2],
      ['del-ost-4', 'stolbik', 8, 2],
      ['poryadok-4', 'stroka', 20, 2],
      ['imen-4', 'stroka', 24, 2],
      ['doli-4', 'stroka', 28, 2],
    ],
  }[klass];

  const L = cfg.map(([temaId, vid, skolko, kol], i) => {
    const t = temaPoId(klass, temaId);
    const data = sgenerirovat({ klass, tema: temaId, trudnost: 'klass', skolko, seed: klass * 1000 + (i + 1) * 37 });
    const nazv = `${klass} класс · ${t.nazv}`;
    const fn = vid === 'stolbik'
      ? listStolbik(nazv, t.podp, data, klass === 4 ? 5.3 : 6)
      : listStroka(nazv, t.podp, data, kol);
    return {
      id: `${pref}-${temaId}`,
      n: `${t.nazv}, ${klass} класс`,
      alt: `${klass} класс: ${t.opis.toLowerCase()} и ответы`,
      t: vid === 'stolbik' ? `${t.nazv} по клеткам с ответами` : `${t.nazv}: ${skolko} с ответами`,
      listy: dva(fn),
    };
  });

  // + 3 специальных листа: На неделю, Проверочная на 2 варианта, Памятка
  L.push(
    {
      id: `${pref}-nedelya`,
      n: `Примеры на неделю, ${klass} класс`,
      alt: `${klass} класс: задания с понедельника по пятницу и ответы`,
      t: `${klass} класс: пн–пт с ответами`,
      listy: dva(listNedelya(klass, klass * 2000 + 19)),
    },
    {
      id: `${pref}-proverochnaya`,
      n: `Проверочная работа на 2 варианта, ${klass} класс`,
      alt: `${klass} класс: два варианта проверочной работы и ответы`,
      t: `${klass} класс: 2 варианта и ответы`,
      listy: listProverochnaya(klass, klass * 3000 + 41),
    },
    {
      id: `${pref}-pamyatka`,
      n: `Памятка по счёту, ${klass} класс`,
      alt: `${klass} класс: главные правила и образцы на одном листе`,
      t: `${klass} класс: памятка по счёту`,
      listy: listy(listPamyatka(klass)),
    },
  );

  return L;
}

const znak = (klass) =>
  `<rect x="20" y="18" width="80" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/>` +
  `<text x="60" y="42" font-size="13" font-weight="700" text-anchor="middle" fill="#222">2 + 3 = 5</text>` +
  `<text x="60" y="64" font-size="11" font-weight="700" text-anchor="middle" fill="#b30062">${klass} класс</text>`;

const L2 = makeKlassNabory(2);
const L3 = makeKlassNabory(3);
const L4 = makeKlassNabory(4);

const primkl2 = nabor('primery-2-klass', L2, [0, 4, 13, '#1d7a37'], ['Примеры', '2 класс', znak(2)]);
const primkl3 = nabor('primery-3-klass', L3, [0, 6, 13, '#2a5db0'], ['Примеры', '3 класс', znak(3)]);
const primkl4 = nabor('primery-4-klass', L4, [0, 5, 13, '#b30062'], ['Примеры', '4 класс', znak(4)]);

export const NABORY = { primkl2, primkl3, primkl4 };
