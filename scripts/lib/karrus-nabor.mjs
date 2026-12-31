// Готовые печатные листы А4 для страниц «Карточки по русскому языку, 2, 3 и 4 класс».
// Используются tylko listy и dva из chasti-lista.mjs, shir: 172 мм, без URL внизу.
import { sobratKartochki, temyKlassa } from '../../site/js/engine/karrus.js';
import { abzac, levo, liniya, listy, OTV, pole, T, tablica, zadaniya, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';

const SHIR_LIST = 172;

/** Лист карточек по теме (или смешанный): 2 задания на карточке x 4 карточки или 1 лист 8 заданий. */
function listTemy(klass, temaId, nazv, pod, partiya = 1, otvety = false) {
  const n = sobratKartochki(klass, temaId, '2', 2, partiya);
  const zad = [...n.kartochki[0].zadaniya.slice(0, 5), ...n.kartochki[1].zadaniya.slice(0, 5)];
  const pary = zad.map((z) => [z.q, `${z.otvet}${z.prov ? ` (${z.prov})` : ''}`]);
  const out = zadaniya(
    nazv,
    pod,
    pary,
    { otvety, strok: 1, size: 5.3, verh: 38, shag: 8.5, shir: SHIR_LIST }
  );
  // Заполняем низ листа до ~274 мм аккуратной рамкой для имени/итога, не задевая задания
  const yRamka = 258;
  out.push(
    pole(12, yRamka, 186, 20, otvety ? '#fffdf3' : '#f8f6ef', 0.35),
    levo(otvety ? 'Проверь себя и отметь трудные слова.' : 'Имя:', 16, yRamka + 9, 4.3, { zhirno: true }),
    ...(otvety
      ? [levo('Если были ошибки, перепиши верный ответ два раза.', 16, yRamka + 15.5, 4.2, { c: '#444' })]
      : [liniya(29, yRamka + 10, 122, yRamka + 10, 0.25, '#666'), levo('Ошибки:', 130, yRamka + 9, 4.3), liniya(150, yRamka + 10, 194, yRamka + 10, 0.25, '#666')])
  );
  return out;
}

/** Памятка-таблица по всем темам класса. */
function listPamyatka(klass) {
  const temy = temyKlassa(klass);
  const out = zagolovok(`Памятка по русскому языку, ${klass} класс`, 'Сохрани этот лист и заглядывай в него перед работой по карточкам');
  const vys = Math.min(18, Math.max(13, 212 / temy.length));
  const rows = [
    ['Тема', 'Образец'],
    ...temy.map((t) => [t.nazv, t.obrazec]),
  ];
  const tb = tablica(12, 34, [66, 120], vys, rows, {
    size: 4.2,
    levyy: [0, 1],
    shapka: 10,
    shs: 4.2,
    polosy: true,
  });
  out.push(...tb.chasti);
  const yPod = Math.min(274, Math.max(256, tb.niz + 9));
  out.push(
    pole(12, yPod - 6, 186, 14, '#fff3c9', 0.3),
    levo('Совет: читай правило вслух и придумывай своё слово на ту же орфограмму.', 16, yPod + 2.5, 4.2, { zhirno: true })
  );
  return out;
}

/** Сборка 4 карточек на одном листе А4 с линией разреза (с отдельным листом ответов). */
function list4Kartochki(klass, temaId, nazv, pod, partiya = 1, otvety = false) {
  const n = sobratKartochki(klass, temaId, '4', 4, partiya);
  const out = zagolovok(otvety ? `${nazv}: ответы` : nazv, otvety ? 'Ответы для проверки карточек № 1–4' : pod);
  const coords = [[12, 34], [108, 34], [12, 158], [108, 158]];
  const w = 90;
  const h = 118;
  n.kartochki.forEach((k, i) => {
    const [x, y] = coords[i];
    out.push(pole(x, y, w, h, otvety ? '#fffdf3' : '#fff', 0.45));
    out.push(pole(x, y, w, 10, '#ffe27a', 0.3));
    out.push(levo(`№ ${k.variant}. ${k.temaNazv.replace(/, \d класс$/, '')}`, x + 3, y + 6.8, 4.2, { zhirno: true }));
    if (otvety) {
      out.push(levo('Ответы', x + 3, y + 16, 4.2, { zhirno: true, c: OTV }));
    } else {
      out.push(levo('Имя:', x + 3, y + 16, 4.2), liniya(x + 15, y + 16.8, x + w - 4, y + 16.8, 0.25, '#666'));
    }
    let cy = y + 25;
    k.zadaniya.slice(0, 5).forEach((z, zi) => {
      const a = abzac(`${zi + 1}. ${z.q}`, x + 3.5, cy, w - 11, 4.2, { shag: 5.0 });
      out.push(...a.chasti);
      if (otvety) {
        const b = abzac(z.otvet, x + 6, Math.min(y + h - 8, a.niz + 0.5), w - 10, 4.2, { zhirno: true, c: OTV, shag: 4.8 });
        out.push(...b.chasti);
        cy = Math.max(cy + 16.5, b.niz + 2.5);
      } else {
        out.push(liniya(x + 6, Math.min(y + h - 7, a.niz + 2.5), x + w - 4, Math.min(y + h - 7, a.niz + 2.5), 0.2, '#888'));
        cy = Math.max(cy + 16.5, a.niz + 7.3);
      }
    });
    out.push(levo(`${klass} класс`, x + 3, y + h - 3, 3.6, { c: '#666' }));
  });
  return out;
}

/** Иконка для карточки набора (только простые примитивы SVG, без ellipse и aria-label). */
const ikonka = (podpis) => `<rect x="20" y="18" width="80" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><line x1="60" y1="18" x2="60" y2="76" stroke="#222" stroke-width="1.2"/><line x1="20" y1="47" x2="100" y2="47" stroke="#222" stroke-width="1.2"/><text x="60" y="38" font-size="11" font-weight="700" text-anchor="middle" fill="#222">А–Я</text><text x="60" y="66" font-size="10" font-weight="700" text-anchor="middle" fill="#b30062">${podpis}</text>`;

function postroitSpisok(klass) {
  const temy = temyKlassa(klass);
  const items = [];

  temy.forEach((t, idx) => {
    items.push({
      id: `k${klass}-${t.id.replace(/_/g, '-')}`,
      n: `Карточки ${klass} класс: ${t.nazv}`,
      alt: `лист заданий и ответов по теме «${t.nazv}» для ${klass} класса`,
      t: t.nazv,
      listy: dva((o) => listTemy(klass, t.id, `${t.nazv} (${klass} класс)`, 'Внимательно прочитай каждое задание и впиши ответ', 10 + idx, o)),
    });
  });

  items.push({
    id: `k${klass}-pamyatka`,
    n: `Памятка по русскому языку, ${klass} класс`,
    alt: `таблица правил и образцов по всем темам ${klass} класса`,
    t: 'Памятка с правилами',
    listy: listy(() => listPamyatka(klass)),
  });

  items.push({
    id: `k${klass}-razrez`,
    n: `Карточки для разрезания (4 на листе), ${klass} класс`,
    alt: `четыре разные карточки со смешанными заданиями и лист ответов`,
    t: '4 карточки на листе',
    listy: dva((o) => list4Kartochki(klass, 'smesh', `Смешанные карточки, ${klass} класс`, 'Разрежь по рамкам. На каждой карточке 5 заданий', 25, o)),
  });

  items.push({
    id: `k${klass}-smeshannyy`,
    n: `Смешанный лист заданий, ${klass} класс`,
    alt: `десять заданий разных тем ${klass} класса с ответами`,
    t: 'Смешанный лист',
    listy: dva((o) => listTemy(klass, 'smesh', `Смешанный лист, ${klass} класс`, 'Повтори сразу несколько правил из разных тем', 31, o)),
  });

  items.push({
    id: `k${klass}-chetvert`,
    n: `Повторение за четверть, ${klass} класс`,
    alt: `итоговый лист заданий за четверть для ${klass} класса с ответами`,
    t: 'Повторение за четверть',
    listy: dva((o) => listTemy(klass, 'chetvert', `На четверть, ${klass} класс`, 'Проверь, как ты усвоил правила за четверть', 42, o)),
  });

  // Для 4 класса доводим до 16 готовых листов
  if (klass === 4) {
    items.push({
      id: 'k4-spryazhenie-2',
      n: 'Спряжение глаголов: второй вариант, 4 класс',
      alt: 'дополнительный лист заданий по спряжению глаголов с ответами',
      t: 'Спряжение: вариант 2',
      listy: dva((o) => listTemy(4, 'spryazhenie', 'Спряжение глаголов, вар. 2', 'Вспомни 11 глаголов-исключений', 55, o)),
    });
    items.push({
      id: 'k4-padezh-2',
      n: 'Падежные окончания: второй вариант, 4 класс',
      alt: 'дополнительный лист заданий по окончаниям существительных с ответами',
      t: 'Падежи: вариант 2',
      listy: dva((o) => listTemy(4, 'padezh_ok', 'Падежные окончания, вар. 2', 'Проверяй словами лиса, стол, степь', 58, o)),
    });
  }
  // Для 3 класса (13 + 4 = 17 листов -> оставляем все 17, отличное покрытие!)
  // Для 2 класса (12 + 4 = 16 листов ровно!)
  return items;
}

const spisok2 = postroitSpisok(2);
const spisok3 = postroitSpisok(3);
const spisok4 = postroitSpisok(4);


export const NABORY = {
  karrus2: nabor('kartochki-po-russkomu-2-klass', spisok2, [0, 1, 12, '#1d7a37'], ['Карточки', 'русский 2 класс', ikonka('2 класс')]),
  karrus3: nabor('kartochki-po-russkomu-3-klass', spisok3, [0, 1, 13, '#2a5db0'], ['Карточки', 'русский 3 класс', ikonka('3 класс')]),
  karrus4: nabor('kartochki-po-russkomu-4-klass', spisok4, [0, 1, 10, '#b30062'], ['Карточки', 'русский 4 класс', ikonka('4 класс')]),
};
