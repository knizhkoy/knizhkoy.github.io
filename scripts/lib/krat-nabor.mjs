// Листы А4 для страниц «Краткое содержание». Книги берутся из krat-spisok.js, текст сам раскладывается по листам:
// кегль подбирается от крупного к 4,8, поэтому для новой книги здесь ничего менять не нужно.
import { KNIGI } from '../../site/js/engine/krat-spisok.js';
import { godStroka, poChastyam } from '../../site/js/engine/krat.js';
import { dnevnikList, MIN, razbit, zag } from '../../site/js/engine/krat-list.js';
import { shirina } from '../../site/js/engine/shirina.js';
import { levo, liniya, listy, OTV, pole } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';

const knigi = await Promise.all(KNIGI.map(async (id) => (await import(`../../site/js/engine/krat-${id}.js`)).K));
const nomera = knigi.map((K) => Number.parseInt(K.klass, 10));
const KLASSY = `${Math.min(...nomera)}–${Math.max(...nomera)} класс`;

const X0 = 14;
const W = 182;
const VERH = 37;
const NIZ = 280; // последняя строка не ниже
const BUKVY = 'АБВГ';

/** Абзац с жирным началом: строки – списки [текст, жирно, x]. */
function stroki(zhirnoe, obychnoe, w, k) {
  const slova = [
    ...String(zhirnoe ?? '').split(/\s+/).filter(Boolean).map((s) => [s, true]),
    ...String(obychnoe ?? '').split(/\s+/).filter(Boolean).map((s) => [s, false]),
  ];
  const probel = shirina(' ', k);
  const out = [[]];
  let x = 0;
  for (const [s, b] of slova) {
    const sh = shirina(s, k, b);
    if (out.at(-1).length && x + probel + sh > w) { out.push([]); x = 0; }
    const st = out.at(-1);
    if (st.length && st.at(-1)[1] === b) {
      st.at(-1)[0] += ` ${s}`;
      x = st.at(-1)[2] + shirina(st.at(-1)[0], k, b);
    } else {
      const x0 = st.length ? x + probel : 0;
      st.push([s, b, x0]);
      x = x0 + sh;
    }
  }
  return out;
}

/** Разложить блоки по листам кеглем k. Блок: { zag } – подзаголовок, { b, t, otstup } – абзац (b – жирное начало). */
function razlozhit(bloki, k) {
  const shag = k * 1.36;
  const listyOut = [{ ch: [], y: VERH }];
  const novyy = () => { listyOut.push({ ch: [], y: VERH }); };
  bloki.forEach((bl, i) => {
    let l = listyOut.at(-1);
    if (bl.zag) {
      const st = razbit(bl.zag, W, k * 1.14, true);
      const sverhu = l.y > VERH ? shag * 0.55 : 0;
      const sled = bloki[i + 1];
      const minNiz = l.y + sverhu + st.length * shag * 1.15 + (sled ? shag : 0);
      if (minNiz > NIZ && l.y > VERH) { novyy(); l = listyOut.at(-1); } else l.y += sverhu;
      for (const s of st) { l.ch.push(levo(s, X0, l.y, k * 1.14, { zhirno: true, c: OTV })); l.y += shag * 1.15; }
      return;
    }
    const st = stroki(bl.b, bl.t, W, k);
    st.forEach((s, j) => {
      const ostalos = st.length - j;
      // Одинокую строку внизу и вверху листа не оставляем
      const odna = j === 0 && st.length > 1 && l.y + shag > NIZ;
      const hvost = ostalos === 2 && j > 0 && l.y + shag > NIZ;
      if (l.y > NIZ || odna || hvost) { novyy(); l = listyOut.at(-1); }
      s.forEach(([t, b, x]) => l.ch.push(levo(t, X0 + x, l.y, k, b ? { zhirno: true, c: bl.c ?? '#222222' } : {})));
      l.y += shag;
    });
    l.y += shag * 0.4;
  });
  for (const l of listyOut) l.niz = Math.max(0, ...l.ch.map((q) => q.y));
  return listyOut;
}

/** Вопрос и линейки до низа листа; если места много, вопросов два. */
const zametki = (out, y, slova, vtoroy = 'Что хочется спросить на уроке?', niz = NIZ) => {
  if (niz === NIZ && y < 229) {
    const seredina = Math.max(232, (y + NIZ) / 2);
    zametki(out, y, slova, '', seredina - 2);
    zametki(out, seredina, vtoroy, '', NIZ - 0.01);
    return;
  }
  out.push(levo(slova, X0, y + 6, 5, { zhirno: true, c: OTV }));
  const n = Math.max(1, Math.floor((niz - y - 8) / 9));
  const shag = (niz - y - 8) / n;
  for (let i = 1; i <= n; i += 1) out.push(liniya(X0, y + 8 + i * shag, X0 + W, y + 8 + i * shag, 0.25, '#888'));
};

/** Самый крупный кегль, при котором блоки занимают как можно меньше листов; пустой низ заполняют линейки. */
function podobrat(bloki, { nazv, pod, max = 6, listov = 9, slova = 'Запиши, что важно не забыть:' }) {
  for (let n = 1; n <= listov; n += 1) {
    for (let k = max; k >= MIN - 0.001; k -= 0.05) {
      const l = razlozhit(bloki, k);
      if (l.length > n) continue;
      return l.map((q, i) => {
        const out = [...zag(n > 1 ? `${nazv}, лист ${i + 1} из ${n}` : nazv, pod), ...q.ch];
        if (q.niz < NIZ - 28) zametki(out, q.niz + 8, slova);
        return out;
      });
    }
  }
  return null;
}

const nado = (r, chto) => { if (!r) throw new Error(`${chto}: не помещается`); return r; };
const gotovye = (spisok) => listy(...spisok.map((l) => () => l));

const glavnoe = (K) => {
  const osnova = [
    { zag: 'Очень кратко' }, { t: K.minuta },
    { zag: 'Тема' }, { t: K.tema },
    { zag: 'Главная мысль' }, { t: K.mysl },
    { zag: 'Смысл названия' }, { t: K.smysl },
    { zag: 'Конфликт' }, { t: K.konflikt },
  ];
  const pod = `${K.avtor} (${K.avtorGody}), ${K.rod}, ${godStroka(K)}`;
  for (let n = K.citaty.length; n >= 0; n -= 1) {
    const r = podobrat([...osnova, ...(n ? [{ zag: 'Цитаты для ответа' }] : []), ...K.citaty.slice(0, n).map((c) => ({ t: `«${c.t}»` }))], { nazv: `${K.nazvanie}: главное`, pod, listov: 1 });
    if (r) return r;
  }
  throw new Error(`${K.id}: главное не помещается на лист`);
};

const kratko = (K) => nado(podobrat(K.kratko.map((t) => ({ t })), { nazv: `${K.nazvanie}: краткое содержание`, pod: `${K.avtor}. Пересказ не заменяет книгу: прочитай её целиком`, listov: 2 }), `${K.id}, кратко`);

const podrobno = (K) => nado(podobrat(K.chasti.flatMap((c) => [{ zag: c.n }, ...c.t.map((t) => ({ t }))]), { nazv: `${K.nazvanie}: подробно`, pod: `${K.avtor}. Подробный пересказ ${poChastyam(K)}`, max: 5.6, listov: 12 }), `${K.id}, подробно`);

/** Таблица героев на одном или нескольких листах, строки не рвутся. */
function geroi(K) {
  // Ширина первого столбца – по самому длинному слову в именах, слова не рвём
  const shirSlova = (k) => Math.max(...K.geroi.flatMap((g) => g.imya.split(/\s+/).map((s) => shirina(s, k, true))));
  const stolbec = (k) => Math.min(78, Math.max(56, shirSlova(k) + 6));
  const stroka = (g, k) => {
    const L = stolbec(k);
    const a = razbit(g.imya, L - 5, k, true);
    const b = razbit(g.kto, L - 5, k);
    const c = [...razbit(g.harakter, W - L - 5, k), ...razbit(g.postupok, W - L - 5, k)];
    return { a, b, c, h: Math.max(a.length + b.length, c.length) * k * 1.32 + 3.4 };
  };
  for (let n = 1; n <= 5; n += 1) {
    for (let k = 5.6; k >= MIN - 0.001; k -= 0.05) {
      const st = K.geroi.map((g) => stroka(g, k));
      const mesto = NIZ + 2 - VERH - 7;
      if (st.some((s) => s.h > mesto) || (k > MIN + 0.01 && shirSlova(k) > stolbec(k) - 5)) continue;
      const L = stolbec(k);
      // Делим на n листов поровну по высоте
      const vsego = st.reduce((s, x) => s + x.h, 0);
      const chasti = [[]];
      let y = 0;
      st.forEach((s) => {
        if (chasti.at(-1).length && (y + s.h > mesto || (chasti.length < n && y + s.h / 2 > vsego / n))) { chasti.push([]); y = 0; }
        chasti.at(-1).push(s);
        y += s.h;
      });
      if (chasti.length > n) continue;
      return chasti.map((ch, i) => {
        const out = zag(`${K.nazvanie}: герои${chasti.length > 1 ? `, лист ${i + 1} из ${chasti.length}` : ''}`, `${K.avtor}. Кто есть кто, характер и поступки`);
        let q = VERH - 5;
        out.push(pole(X0, q, W, 9, '#ffe27a', 0.35), levo('Герой', X0 + 2.5, q + 6.3, 5, { zhirno: true }), levo('Какой он и в чём это видно', X0 + L + 2.5, q + 6.3, 5, { zhirno: true }), liniya(X0 + L, q, X0 + L, q + 9, 0.3));
        q += 9;
        const shag = k * 1.32;
        // Если лист заполнен почти до конца, лишнее место уходит в строки таблицы
        const zapas = NIZ + 2 - q - ch.reduce((s, x) => s + x.h, 0);
        if (zapas < 40) ch.forEach((s) => { s.h += zapas / ch.length; });
        for (const s of ch) {
          out.push(pole(X0, q, W, s.h, 'none', 0.3), liniya(X0 + L, q, X0 + L, q + s.h, 0.3));
          s.a.forEach((t, j) => out.push(levo(t, X0 + 2.5, q + 1.2 + k + j * shag, k, { zhirno: true })));
          s.b.forEach((t, j) => out.push(levo(t, X0 + 2.5, q + 1.2 + k + (s.a.length + j) * shag, k, { c: '#444' })));
          s.c.forEach((t, j) => out.push(levo(t, X0 + L + 2.5, q + 1.2 + k + j * shag, k)));
          q += s.h;
        }
        if (q < NIZ - 26) zametki(out, q + 5, i === chasti.length - 1 ? 'Кто из героев тебе ближе всего и почему?' : 'Какой поступок удивил тебя больше всего?');
        return out;
      });
    }
  }
  throw new Error(`${K.id}: таблица героев не помещается`);
}

const plan = (K) => {
  const out = zag(`${K.nazvanie}: план`, 'Запиши к каждому пункту опорные слова и перескажи по ним');
  const shag = (NIZ - VERH + 6) / K.plan.length;
  let k = 5.6;
  while (k > MIN && K.plan.some((t, i) => shirina(`${i + 1}. ${t}`, k, true) > W)) k -= 0.1;
  K.plan.forEach((t, i) => {
    const y = VERH + i * shag;
    const st = razbit(`${i + 1}. ${t}`, W, k, true);
    st.forEach((s, j) => out.push(levo(s, X0, y + j * k * 1.25, k, { zhirno: true })));
    out.push(liniya(X0 + 6, y + shag - 6, X0 + W, y + shag - 6, 0.25, '#888'));
  });
  return out;
};

/** Тест: поровну вопросов на лист, кегль подбирается, лишнее место делится между вопросами. */
function testListy(K) {
  for (const listov of [2, 3, 4]) {
    const naListe = Math.ceil(K.test.length / listov);
    const gruppy = Array.from({ length: listov }, (_, i) => K.test.slice(i * naListe, (i + 1) * naListe));
    for (let k = 5.6; k >= MIN - 0.001; k -= 0.05) {
      const shag = k * 1.36;
      const blok = (q, nomer) => {
        const v = razbit(`${nomer}. ${q.v}`, W, k, true);
        const korotkie = q.o.every((t) => shirina(`А) ${t}`, k) < (W - 8) / 2);
        const ryady = korotkie ? [[0, 1], [2, 3]] : [[0], [1], [2], [3]];
        return { v, q, ryady, h: (v.length + ryady.length) * shag + 1.5 };
      };
      const stranicy = gruppy.map((gr, g) => gr.map((q, i) => blok(q, g * naListe + i + 1)));
      const verh = (g) => VERH + (g ? 0 : 9);
      const zapas = stranicy.map((s, g) => NIZ + shag - verh(g) - s.reduce((a, b) => a + b.h, 0));
      if (zapas.some((z, g) => z < stranicy[g].length * 2.5)) continue;
      return stranicy.map((s, g) => {
        const out = zag(`${K.nazvanie}: тест, лист ${g + 1} из ${listov}`, 'Обведи букву верного ответа, он всегда один');
        let y = verh(g);
        if (!g) out.push(levo('Имя', X0, VERH - 1, 5), liniya(X0 + 11, VERH, 118, VERH, 0.25, '#888'), levo('Класс', 126, VERH - 1, 5), liniya(141, VERH, X0 + W, VERH, 0.25, '#888'));
        const mezhdu = Math.min(12, zapas[g] / Math.max(1, s.length - 1));
        for (const b of s) {
          b.v.forEach((t, i) => out.push(levo(t, X0, y + i * shag, k, { zhirno: true })));
          b.ryady.forEach((r, i) => r.forEach((n, j) => out.push(levo(`${BUKVY[n]}) ${b.q.o[n]}`, X0 + 6 + j * (W - 4) / 2, y + (b.v.length + i) * shag + 1.5, k))));
          y += b.h + mezhdu;
        }
        return out;
      });
    }
  }
  throw new Error(`${K.id}: тест не помещается`);
}

const otvety = (K) => nado(podobrat(K.test.map((q, i) => ({ b: `${i + 1}. ${BUKVY[q.b]}) ${q.o[q.b]}.`, t: q.p, c: OTV })), { nazv: `${K.nazvanie}: ответы к тесту`, pod: 'Проверь себя и разбери ошибки', max: 5.6, listov: 2, slova: 'К чему стоит вернуться в тексте:' }), `${K.id}, ответы`);

const vpisat = (t, y, size, c) => `<text x="60" y="${y}" font-size="${Math.min(size, (size * 72) / shirina(t, size, true)).toFixed(2)}" font-weight="700" text-anchor="middle" fill="${c}">${t}</text>`;
const znak = (sverhu, snizu) => `<rect x="20" y="18" width="80" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/>${vpisat(sverhu, 42, 11, '#222')}${vpisat(snizu, 61, 11, '#b30062')}`;
const slovoLista = (n) => `${n} ${n === 1 ? 'лист' : n < 5 ? 'листа' : 'листов'}`;

function naborKnigi(K) {
  const N = K.nazvanie;
  const [kr, pd, gr, ts] = [kratko(K), podrobno(K), geroi(K), testListy(K)];
  return nabor(K.papka, [
    { id: 'glavnoe', n: `${N}: главное на одном листе`, alt: `«${N}» на одном листе: сюжет, тема, ${K.citaty.length ? 'главная мысль, смысл названия и цитаты' : 'главная мысль и смысл названия'}`, t: 'Главное на одном листе', listy: gotovye(glavnoe(K)) },
    { id: 'kratko', n: `${N}: краткое содержание`, alt: `краткое содержание «${N}» для печати, ${slovoLista(kr.length)}`, t: `Краткое содержание (${slovoLista(kr.length)})`, listy: gotovye(kr) },
    { id: 'podrobno', n: `${N}: подробный пересказ ${poChastyam(K)}`, alt: `подробный пересказ «${N}» ${poChastyam(K)}, ${slovoLista(pd.length)}`, t: `Подробно ${poChastyam(K)} (${slovoLista(pd.length)})`, listy: gotovye(pd) },
    { id: 'geroi', n: `${N}: таблица героев`, alt: `герои «${N}»: кто они, характер и поступки`, t: 'Таблица героев', listy: gotovye(gr) },
    { id: 'plan', n: `${N}: план для пересказа`, alt: `план «${N}» с местом для опорных слов`, t: 'План для пересказа', listy: gotovye([plan(K)]) },
    { id: 'dnevnik', n: `${N}: читательский дневник`, alt: `читательский дневник по «${N}»: готовая запись и пустой бланк`, t: 'Дневник: готовый и пустой', listy: dva((pustoy) => dnevnikList(K, { pustoy })) },
    { id: 'test', n: `${N}: тест с ответами`, alt: `тест по «${N}»: ${K.test.length} вопросов и лист с ответами`, t: 'Тест с ответами', listy: gotovye([...ts, ...otvety(K)]) },
  ], [0, 3, 6, '#b30062'], [N, `${K.avtor}, ${K.klass} класс`, znak(K.avtor, N)]);
}

/* ---------- Общая страница: памятка и бланки для любой книги ---------- */
const PAMYATKA = [
  { zag: 'До того как писать' },
  { t: 'Прочитай произведение целиком. По ходу чтения отмечай, где меняется место, время или появляется новый герой: там обычно и начинается новая часть.' },
  { zag: 'Шаг за шагом' },
  { b: '1. Раздели текст на части.', t: 'Их удобно взять от пяти до десяти. У пьесы это действия, у романа – главы, у рассказа – сцены.' },
  { b: '2. Назови каждую часть.', t: 'Получится план. Название отвечает на вопрос: что здесь случилось?' },
  { b: '3. Напиши к каждому пункту одну-три фразы.', t: 'Кто действует, что сделал, к чему это привело.' },
  { b: '4. Свяжи фразы.', t: 'Помогут слова «сначала», «потом», «из-за этого», «в конце концов».' },
  { b: '5. Перечитай и сократи.', t: 'Если фразу можно выбросить и всё останется понятным, она лишняя.' },
  { zag: 'Проверь себя' },
  { t: 'Названы автор и заглавие. Понятно, кто главный герой и чего он хочет.' },
  { t: 'События идут по порядку, рассказан и финал.' },
  { t: 'Всё написано в одном времени: либо «приходит и видит», либо «пришёл и увидел».' },
  { t: 'Нет длинных разговоров и описаний, нет слов «я думаю» и «мне понравилось». Мнение пишут отдельно, в дневнике или отзыве.' },
];

const POLYA_BLANKA = [
  ['Автор и название', 1],
  ['Главные герои', 2],
  ['Где и когда всё происходит', 1],
  ['С чего всё началось', 3],
  ['Что было дальше', 6],
  ['Самый напряжённый момент', 3],
  ['Чем закончилось', 3],
  ['О чём это на самом деле: главная мысль', 2],
];

const blankPereskaza = () => {
  const out = zag('Бланк краткого содержания', 'Одна-три фразы на каждый вопрос, и пересказ готов');
  const shag = (NIZ - VERH - POLYA_BLANKA.length * 6.5) / POLYA_BLANKA.reduce((s, [, n]) => s + n, 0);
  let y = VERH;
  for (const [t, n] of POLYA_BLANKA) {
    out.push(levo(t, X0, y, 5.2, { zhirno: true, c: OTV }));
    for (let i = 1; i <= n; i += 1) out.push(liniya(X0, y + i * shag, X0 + W, y + i * shag, 0.25, '#888'));
    y += n * shag + 6.5;
  }
  return out;
};

const blankGeroev = () => {
  const out = zag('Герои: кто есть кто', 'Начни с главного героя, потом впиши тех, кто ему помогает или мешает');
  out.push(levo('Произведение', X0, VERH, 5), liniya(X0 + 33, VERH + 1, X0 + W, VERH + 1, 0.25, '#888'));
  const shir = [42, 42, 44, 54];
  const verh = VERH + 7;
  const ryadov = 7;
  const h = (NIZ - 8 - verh - 11) / ryadov;
  out.push(pole(X0, verh, W, 11, '#ffe27a', 0.35));
  let x = X0;
  ['Герой', 'Кто он', 'Характер', 'Какой поступок это доказывает'].forEach((t, i) => {
    razbit(t, shir[i] - 4, MIN, true).forEach((s, j, vse) => out.push(levo(s, x + 2, verh + (vse.length > 1 ? 4.9 : 7.2) + j * 5, MIN, { zhirno: true })));
    x += shir[i];
  });
  for (let i = 0; i < ryadov; i += 1) out.push(pole(X0, verh + 11 + i * h, W, h, 'none', 0.3));
  x = X0;
  for (const w of shir.slice(0, 3)) { x += w; out.push(liniya(x, verh, x, NIZ - 8, 0.3)); }
  out.push(levo('Поступок важнее слов: выбирай такой, по которому характер виден сразу.', X0, NIZ, MIN, { c: '#444' }));
  return out;
};

const obshchiy = nabor('kratkoe-soderzhanie', [
  { id: 'pamyatka', n: 'Памятка: как написать краткое содержание', alt: 'памятка для ученика: пять шагов краткого содержания и проверка', t: 'Памятка: пять шагов', listy: gotovye(nado(podobrat(PAMYATKA, { nazv: 'Как написать краткое содержание', pod: 'Памятка для любого произведения', max: 6.2, listov: 1 }), 'памятка')) },
  { id: 'blank', n: 'Бланк краткого содержания для любой книги', alt: 'пустой бланк краткого содержания с вопросами: завязка, события, финал, главная мысль', t: 'Бланк краткого содержания', listy: gotovye([blankPereskaza()]) },
  { id: 'dnevnik', n: `Бланк читательского дневника, ${KLASSY}`, alt: 'пустой лист читательского дневника: автор, герои, сюжет, главная мысль, мнение, цитата', t: 'Лист читательского дневника', listy: gotovye([dnevnikList(null, { pustoy: true })]) },
  { id: 'geroi', n: 'Таблица героев для любой книги', alt: 'пустая таблица героев: кто он, характер, поступок', t: 'Таблица героев', listy: gotovye([blankGeroev()]) },
], [0, 1, 3, '#2a5db0'], ['Краткое содержание', 'памятка и бланки', znak('Литература', KLASSY)]);

/** Ключи без дефисов: posle-bala → kratposlebala; общая страница – kratob. */
export const NABORY = {
  kratob: obshchiy,
  ...Object.fromEntries(knigi.map((K) => [`krat${K.id.replace(/-/g, '')}`, naborKnigi(K)])),
};
