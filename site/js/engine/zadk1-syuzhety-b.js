// Банк сюжетов для 1 класса, часть Б: темы 6–10 (по 14 сюжетов на тему = 70 сюжетов).
import {
  ch,
  chv,
  DAT,
  DETI,
  GLAG,
  paraSumma,
  pick,
  pickTwo,
  PREDMETY as P,
  randInt,
  ROD,
  TVOR,
  vg,
} from './zadk1-slova.js';

const emu = (g) => (g === 'm' ? 'Ему' : 'Ей');
const on = (g) => (g === 'm' ? 'он' : 'она');
const byl = (n, f) => vg(n, f, 'был', 'была', 'было');
const ostalos = (n, f) => `${vg(n, f, 'Остался', 'Осталась', 'Осталось')} ${ch(n, f)}`;

/** 6. Неизвестное слагаемое: a + ? = sum => ? = sum - a. */
function sSlag(id, vid, podskazka, tekst) {
  return {
    id,
    vid: 'obratnyy',
    make(rng, u) {
      const [a, b] = paraSumma(rng, u);
      const sum = a + b;
      const { f, s } = P[vid];
      return {
        uslovie: tekst(rng, a, sum, f),
        podskazka,
        otvet: b,
        shagi: [`${sum} − ${a} = ${b} (${s})`],
        otvetPolnyy: `${ch(b, f)}.`,
        ed: s,
        ris: { vid, tip: 'zagadka', n: a, n2: sum },
        shema: { tip: 'slag', a, b: sum },
      };
    },
  };
}

/** 7. Сколько было сначала: ? - b = c => ? = c + b. */
function sBylo(id, vid, podskazka, tekst) {
  return {
    id,
    vid: 'obratnyy',
    make(rng, u) {
      const [b, c] = paraSumma(rng, u);
      const ans = b + c;
      const { f, s } = P[vid];
      return {
        uslovie: tekst(rng, b, c, f),
        podskazka,
        otvet: ans,
        shagi: [`${c} + ${b} = ${ans} (${s})`],
        otvetPolnyy: `${ch(ans, f)}.`,
        ed: s,
        // Всё, что было: то, что ушло, зачёркнуто.
        ris: { vid, tip: 'minus', n: ans, n2: b },
        shema: { tip: 'bylo', a: c, b },
      };
    },
  };
}

/**
 * 8. Две задачи по одной картинке: про сумму или про часть.
 * cveta – [первые, вторые] в родительном падеже, mesto – начало условия, chto – чего.
 */
function sDve(id, vid, mesto, cveta, podSum, podRazn) {
  return {
    id,
    vid: 'pryamoy',
    make(rng, u) {
      const [a, b] = paraSumma(rng, u);
      const sum = a + b;
      const summa = rng() < 0.5;
      const { f, s } = P[vid];
      const [x, y] = cveta;
      const Cap = (t) => t[0].toUpperCase() + t.slice(1);
      const uslovie = summa
        ? `${mesto} ${Cap(x)} ${f[2]} ${a}, а ${y} ${b}. Сколько всего ${f[2]}?`
        : `${mesto} Всего ${f[2]} ${sum}. ${Cap(x)} ${a}, остальные ${y.replace(/ых$/, 'ые').replace(/их$/, 'ие')}. Сколько ${y}?`;
      const ans = summa ? sum : b;
      return {
        uslovie: uslovie.trim(),
        podskazka: summa ? podSum : podRazn,
        otvet: ans,
        shagi: [summa ? `${a} + ${b} = ${sum} (${s})` : `${sum} − ${a} = ${b} (${s})`],
        otvetPolnyy: `${ch(ans, f)}.`,
        ed: s,
        ris: { vid, tip: 'dva', n: a, n2: b },
        shema: summa ? { tip: 'summa', a, b } : { tip: 'slag', a, b: sum },
      };
    },
  };
}

/** То же для мест: «Слева кубиков 3, справа 2». */
function sDveMesta(id, vid, pervoe, vtoroe, q2) {
  return {
    id,
    vid: 'pryamoy',
    make(rng, u) {
      const [a, b] = paraSumma(rng, u);
      const sum = a + b;
      const summa = rng() < 0.5;
      const { f, s } = P[vid];
      const ans = summa ? sum : b;
      return {
        uslovie: summa
          ? `${pervoe} ${f[2]} ${a}, ${vtoroe} ${b}. Сколько всего ${f[2]}?`
          : `Всего ${f[2]} ${sum}. ${pervoe} ${a}. Сколько ${f[2]} ${q2}?`,
        podskazka: summa ? 'Сложи обе части.' : 'Из всего убери известную часть.',
        otvet: ans,
        shagi: [summa ? `${a} + ${b} = ${sum} (${s})` : `${sum} − ${a} = ${b} (${s})`],
        otvetPolnyy: `${ch(ans, f)}.`,
        ed: s,
        ris: { vid, tip: 'dva', n: a, n2: b },
        shema: summa ? { tip: 'summa', a, b } : { tip: 'slag', a, b: sum },
      };
    },
  };
}

/** 9. В два действия. kak(rng, u, f) возвращает условие, два действия, ответ, рисунок и схему. */
function sDva(id, vid, podskazka, kak) {
  return {
    id,
    vid: 'sostav',
    make(rng, u) {
      const { f, s } = P[vid];
      const d = kak(rng, u, f);
      return {
        uslovie: d.uslovie,
        podskazka,
        otvet: d.ans,
        shagi: d.shagi.map((x) => `${x} (${s})`),
        otvetPolnyy: `${ch(d.ans, f)}.`,
        ed: s,
        ris: { vid, ...d.ris },
        shema: d.shema,
      };
    },
  };
}

/** Числа для «на d больше, сколько всего»: всё укладывается в уровень. */
function chislaBolshe(rng, u) {
  if (u <= 5) {
    const a = randInt(rng, 1, 2);
    return [a, 1];
  }
  const a = u <= 10 ? randInt(rng, 2, 4) : randInt(rng, 4, 7);
  const d = randInt(rng, 1, u <= 10 ? Math.min(3, 10 - 2 * a) : 3);
  return [a, d];
}

/** Числа для «на d меньше, сколько всего». */
function chislaMenshe(rng, u) {
  if (u <= 5) return [3, 1];
  const a = u <= 10 ? randInt(rng, 3, 5) : randInt(rng, 6, 9);
  return [a, randInt(rng, 1, Math.min(3, a - 1))];
}

const vsegoBolshe = (tekst) => (rng, u, f) => {
  const [a, d] = chislaBolshe(rng, u);
  const b = a + d;
  return {
    uslovie: tekst(rng, a, d, f),
    ans: a + b,
    shagi: [`${a} + ${d} = ${b}`, `${a} + ${b} = ${a + b}`],
    ris: { tip: 'vopros', n: a, n2: d },
    shema: { tip: 'bolshe', a, b: d },
  };
};

const vsegoMenshe = (tekst) => (rng, u, f) => {
  const [a, d] = chislaMenshe(rng, u);
  const b = a - d;
  return {
    uslovie: tekst(rng, a, d, f),
    ans: a + b,
    shagi: [`${a} − ${d} = ${b}`, `${a} + ${b} = ${a + b}`],
    ris: { tip: 'vopros', n: a, n2: d },
    shema: { tip: 'menshe2', a, b: d },
  };
};

/** Было a, добавили b, потом убрали c. */
const plyusMinus = (tekst) => (rng, u, f) => {
  const a = u <= 5 ? 2 : (u <= 10 ? randInt(rng, 2, 6) : randInt(rng, 6, 9));
  const b = u <= 5 ? randInt(rng, 1, 2) : randInt(rng, 1, u <= 10 ? Math.min(3, 10 - a) : 4);
  const c = randInt(rng, 1, Math.min(u <= 5 ? 2 : 3, a + b - 1));
  const s = a + b;
  return {
    uslovie: tekst(rng, a, b, c, f),
    ans: s - c,
    shagi: [`${a} + ${b} = ${s}`, `${s} − ${c} = ${s - c}`],
    ris: { tip: 'minus', n: s, n2: c },
    shema: { tip: 'summa', a, b },
  };
};

/** Было a, убрали b, потом добавили c. */
const minusPlyus = (tekst) => (rng, u, f) => {
  const a = u <= 5 ? 3 : (u <= 10 ? randInt(rng, 4, 7) : randInt(rng, 11, 14));
  const b = randInt(rng, 1, u <= 5 ? 2 : 3);
  const c = randInt(rng, 1, u <= 5 ? 1 : 3);
  const r = a - b;
  return {
    uslovie: tekst(rng, a, b, c, f),
    ans: r + c,
    shagi: [`${a} − ${b} = ${r}`, `${r} + ${c} = ${r + c}`],
    ris: { tip: 'minusplus', n: a, n2: b, n3: c },
    shema: { tip: 'ostatok', a, b },
  };
};

/** Было a, убрали b, потом ещё c. Остаётся не меньше одного. */
const minusMinus = (tekst) => (rng, u, f) => {
  const a = u <= 5 ? randInt(rng, 3, 5) : (u <= 10 ? randInt(rng, 5, 10) : randInt(rng, 11, 15));
  const b = randInt(rng, 1, Math.min(u <= 5 ? 1 : 3, a - 2));
  const c = randInt(rng, 1, Math.min(u <= 5 ? 2 : 3, a - b - 1));
  const r = a - b;
  return {
    uslovie: tekst(rng, a, b, c, f),
    ans: r - c,
    shagi: [`${a} − ${b} = ${r}`, `${r} − ${c} = ${r - c}`],
    ris: { tip: 'minus', n: a, n2: b + c },
    shema: { tip: 'ostatok', a, b },
  };
};

/** 10. Логические и на внимание. */
function sLog(id, podskazka, kak) {
  return {
    id,
    vid: 'sostav',
    make(rng, u) {
      const d = kak(rng, u);
      return {
        uslovie: d.uslovie,
        podskazka,
        otvet: d.ans,
        shagi: d.shagi,
        otvetPolnyy: `${ch(d.ans, d.forms)}.`,
        ed: d.ed,
        ris: d.ris,
        shema: d.shema,
      };
    },
  };
}

const DETEY = ['ребёнок', 'ребёнка', 'детей'];

export const SYUZHETY_B = {
  slag: [
    sSlag('slag-1', 'yabloko', 'Из того, что стало, вычти то, что было.', (rng, a, s, f) => `На столе ${vg(a, f, 'лежал', 'лежала', 'лежало')} ${ch(a, f)}. Положили ещё, и стало ${s}. Сколько яблок положили?`),
    sSlag('slag-2', 'kubik', 'Из нового числа вычти то, что было сначала.', (rng, a, s, f) => {
      const [n, g] = pick(rng, DETI);
      return `У ${ROD[n]} ${byl(a, f)} ${ch(a, f)}. ${emu(g)} дали ещё, и стало ${s}. Сколько кубиков дали?`;
    }),
    sSlag('slag-3', 'konfeta', 'Досчитай от первого числа до второго.', (rng, a, s, f) => `В коробке ${ch(a, f)}. А нужно ${s}. Сколько конфет ещё положить?`),
    sSlag('slag-4', 'rybka', 'Убери оранжевых рыбок. Останутся голубые.', (rng, a, s, f) => `В аквариуме ${ch(s, f)}. Оранжевых ${a}, остальные голубые. Сколько голубых рыбок?`),
    sSlag('slag-5', 'cvetok', 'Из всех цветов убери те, что нарисованы сначала.', (rng, a, s, f) => {
      const [n, g] = pick(rng, DETI);
      return `${n} ${GLAG[g].naris} ${chv(a, f)}, потом ещё несколько. Всего стало ${s}. Сколько цветов ${on(g)} ${GLAG[g].naris} потом?`;
    }),
    sSlag('slag-6', 'grusha', 'Вычти жёлтые груши из всех.', (rng, a, s, f) => `В вазе ${ch(s, f)}. Жёлтых ${a}, остальные зелёные. Сколько зелёных груш?`),
    sSlag('slag-7', 'sharik', 'Отними от всех шариков те, что надули сначала.', (rng, a, s, f) => `Надули ${chv(a, f)}. Потом надули ещё, и стало ${s}. Сколько шариков надули потом?`),
    sSlag('slag-8', 'listik', 'Всего минус зелёные – это жёлтые.', (rng, a, s, f) => `На ветке ${ch(s, f)}. Зелёных ${a}, остальные жёлтые. Сколько жёлтых листиков?`),
    sSlag('slag-9', 'zvezda', 'Сколько нужно добавить к первому числу, чтобы получить второе?', (rng, a, s, f) => {
      const [n, g] = pick(rng, DETI);
      return `${n} ${GLAG[g].vyrez} ${chv(a, f)}, потом ещё. Стало ${s}. Сколько звёздочек ${on(g)} ${GLAG[g].vyrez} потом?`;
    }),
    sSlag('slag-10', 'krug', 'Нарисуй, сколько было, и досчитай до нового числа.', (rng, a, s, f) => `В ряду ${ch(a, f)}. Положили ещё, и стало ${s}. Сколько кружков положили?`),
    sSlag('slag-11', 'yabloko', 'Убери яблоки из первого пакета.', (rng, a, s, f) => `В двух пакетах ${ch(s, f)}. В первом пакете ${a}. Сколько яблок во втором?`),
    sSlag('slag-12', 'kubik', 'Подумай, на сколько кубиков стало больше.', (rng, a, s, f) => `На полке ${ch(a, f)}. Поставили ещё, и стало ${s}. Сколько кубиков поставили?`),
    sSlag('slag-13', 'cvetok', 'Из всех цветов вычти те, что уже росли.', (rng, a, s, f) => `У школы ${vg(a, f, 'рос', 'росла', 'росло')} ${ch(a, f)}. Посадили ещё, и стало ${s}. Сколько цветов посадили?`),
    sSlag('slag-14', 'konfeta', 'Из того, сколько нужно, вычти то, что уже есть.', (rng, a, s, f) => {
      const [n] = pick(rng, DETI);
      return `У ${ROD[n]} ${ch(a, f)}. А нужно ${s}. Сколько конфет не хватает?`;
    }),
  ],

  bylo: [
    sBylo('bylo-1', 'yabloko', 'Верни съеденные яблоки к тем, что остались.', (rng, b, c, f) => {
      const [n, g] = pick(rng, DETI);
      return `${n} ${GLAG[g].siel} ${chv(b, f)}. ${ostalos(c, f)}. Сколько яблок было?`;
    }),
    sBylo('bylo-2', 'kubik', 'Сначала было больше: сложи обе части.', (rng, b, c, f) => `Из коробки взяли ${chv(b, f)}. ${ostalos(c, f)}. Сколько кубиков было?`),
    sBylo('bylo-3', 'grusha', 'Сложи те груши, что взяли, и те, что остались.', (rng, b, c, f) => `С тарелки взяли ${chv(b, f)}. ${ostalos(c, f)}. Сколько груш было?`),
    sBylo('bylo-4', 'konfeta', 'Объедини отданные и оставшиеся конфеты.', (rng, b, c, f) => {
      const [n, g] = pick(rng, DETI);
      return `${n} ${GLAG[g].otd} ${chv(b, f)}. ${ostalos(c, f)}. Сколько конфет было сначала?`;
    }),
    sBylo('bylo-5', 'sharik', 'Сначала шариков было больше или меньше?', (rng, b, c, f) => `${vg(b, f, 'Улетел', 'Улетела', 'Улетело')} ${ch(b, f)}. ${ostalos(c, f)}. Сколько шариков было сначала?`),
    sBylo('bylo-6', 'rybka', 'Сложи пересаженных и оставшихся рыбок.', (rng, b, c, f) => `Из аквариума пересадили ${chv(b, f)}. ${ostalos(c, f)}. Сколько рыбок было?`),
    sBylo('bylo-7', 'cvetok', 'Сложи завявшие цветы и свежие.', (rng, b, c, f) => `В вазе ${vg(b, f, 'завял', 'завяла', 'завяло')} ${ch(b, f)}. ${ostalos(c, f)}. Сколько цветов было?`),
    sBylo('bylo-8', 'listik', 'Упавшие и оставшиеся листики были на ветке вместе.', (rng, b, c, f) => `С ветки ${vg(b, f, 'упал', 'упала', 'упало')} ${ch(b, f)}. ${ostalos(c, f)}. Сколько листиков было?`),
    sBylo('bylo-9', 'zvezda', 'Сложи наклеенные и оставшиеся звёздочки.', (rng, b, c, f) => {
      const [n, g] = pick(rng, DETI);
      return `${n} ${GLAG[g].nakl} ${chv(b, f)}. ${ostalos(c, f)}. Сколько звёздочек было?`;
    }),
    sBylo('bylo-10', 'krug', 'Сложи то, что убрали, и то, что осталось.', (rng, b, c, f) => `С парты убрали ${chv(b, f)}. ${ostalos(c, f)}. Сколько кружков было?`),
    sBylo('bylo-11', 'yabloko', 'Сложи оставшиеся яблоки и те, что достали.', (rng, b, c, f) => `Из корзины достали ${chv(b, f)}. ${ostalos(c, f)}. Сколько яблок было?`),
    sBylo('bylo-12', 'sharik', 'Верни лопнувшие шарики к целым.', (rng, b, c, f) => `${vg(b, f, 'Лопнул', 'Лопнула', 'Лопнуло')} ${ch(b, f)}. ${ostalos(c, f)}. Сколько шариков было?`),
    sBylo('bylo-13', 'konfeta', 'Пока не съели, конфет было больше.', (rng, b, c, f) => `Из вазочки съели ${chv(b, f)}. ${ostalos(c, f)}. Сколько конфет было?`),
    sBylo('bylo-14', 'kubik', 'Сложи потерянные и оставшиеся кубики.', (rng, b, c, f) => `Из набора ${vg(b, f, 'пропал', 'пропала', 'пропало')} ${ch(b, f)}. ${ostalos(c, f)}. Сколько кубиков было?`),
  ],

  dve: [
    sDve('dve-1', 'yabloko', 'На картинке яблоки.', ['красных', 'зелёных'], 'Сложи красные и зелёные яблоки.', 'Убери красные яблоки из всех.'),
    sDve('dve-2', 'kubik', 'Это набор кубиков.', ['синих', 'жёлтых'], 'Объедини две группы кубиков.', 'Убери синие кубики из всего набора.'),
    sDve('dve-3', 'rybka', 'Плывут рыбки.', ['оранжевых', 'голубых'], 'Сосчитай всех рыбок вместе.', 'Из всех рыбок вычти оранжевых.'),
    sDve('dve-4', 'sharik', 'Это связка шариков.', ['красных', 'синих'], 'Сложи шарики обоих цветов.', 'Из всех шариков вычти красные.'),
    sDve('dve-5', 'cvetok', 'Это клумба.', ['розовых', 'фиолетовых'], 'Сложи обе группы цветов.', 'Из всех цветов вычти розовые.'),
    sDve('dve-6', 'grusha', 'На тарелке груши.', ['жёлтых', 'зелёных'], 'Найди, сколько груш вместе.', 'Из всех груш вычти жёлтые.'),
    sDve('dve-7', 'konfeta', 'Это конфеты в вазочке.', ['малиновых', 'оранжевых'], 'Сложи конфеты обоих цветов.', 'Отними малиновые конфеты от всех.'),
    sDve('dve-8', 'listik', 'На ветке листики.', ['зелёных', 'жёлтых'], 'Посчитай две части вместе.', 'Из всех листиков вычти зелёные.'),
    sDve('dve-9', 'zvezda', 'Это гирлянда из звёздочек.', ['жёлтых', 'оранжевых'], 'Объедини две части.', 'Из всех звёздочек вычти жёлтые.'),
    sDve('dve-10', 'krug', 'Кружки лежат в ряд.', ['синих', 'красных'], 'Сложи кружки обоих цветов.', 'Отними синие кружки от всех.'),
    sDveMesta('dve-11', 'kubik', 'Слева', 'справа', 'справа'),
    sDveMesta('dve-12', 'yabloko', 'В пакете', 'на столе', 'на столе'),
    sDveMesta('dve-13', 'cvetok', 'В вазе', 'на клумбе', 'на клумбе'),
    sDveMesta('dve-14', 'konfeta', 'В первой кучке', 'во второй', 'во второй кучке'),
  ],

  dva: [
    sDva('dva-1', 'yabloko', 'Сначала узнай, сколько яблок у второго. Потом сложи.', vsegoBolshe((rng, a, d, f) => {
      const [[n1], [n2]] = pickTwo(rng, DETI);
      return `У ${ROD[n1]} ${ch(a, f)}, у ${ROD[n2]} на ${d} больше. Сколько всего яблок?`;
    })),
    sDva('dva-2', 'kubik', 'Сначала найди, сколько во второй коробке. Потом сложи.', vsegoMenshe((rng, a, d, f) => `В первой коробке ${ch(a, f)}, во второй на ${d} меньше. Сколько всего кубиков?`)),
    sDva('dva-3', 'grusha', 'Сначала найди, сколько груш стало. Потом вычти.', plyusMinus((rng, a, b, c, f) => `На тарелке было ${ch(a, f)}. Положили ещё ${b}, а съели ${c}. Сколько груш осталось?`)),
    sDva('dva-4', 'sharik', 'Сначала убери улетевшие, потом прибавь новые.', minusPlyus((rng, a, b, c, f) => `Было ${ch(a, f)}. ${vg(b, f, 'Улетел', 'Улетела', 'Улетело')} ${b}. Потом надули ещё ${c}. Сколько шариков стало?`)),
    sDva('dva-5', 'rybka', 'Узнай, сколько рыбок во втором, и сложи.', vsegoBolshe((rng, a, d, f) => `В первом аквариуме ${ch(a, f)}, во втором на ${d} больше. Сколько всего рыбок?`)),
    sDva('dva-6', 'konfeta', 'Сначала найди, сколько конфет у второго. Потом сложи.', vsegoMenshe((rng, a, d, f) => {
      const [[n1], [n2]] = pickTwo(rng, DETI);
      return `У ${ROD[n1]} ${ch(a, f)}, у ${ROD[n2]} на ${d} меньше. Сколько всего конфет?`;
    })),
    sDva('dva-7', 'cvetok', 'Узнай, сколько цветов всего, и убери подаренные.', plyusMinus((rng, a, b, c, f) => {
      const [n, g] = pick(rng, DETI);
      return `${n} ${GLAG[g].naris} ${chv(a, f)}, потом ещё ${b}. Маме ${GLAG[g].pod} ${c}. Сколько цветов осталось?`;
    })),
    sDva('dva-8', 'listik', 'Вычитай по очереди: сначала одно, потом другое.', minusMinus((rng, a, b, c, f) => `На ветке было ${ch(a, f)}. Сначала ${vg(b, f, 'упал', 'упала', 'упало')} ${b}, потом ещё ${c}. Сколько листиков осталось?`)),
    sDva('dva-9', 'zvezda', 'Найди, сколько звёздочек во втором ряду. Сложи оба ряда.', vsegoBolshe((rng, a, d, f) => `В первом ряду ${ch(a, f)}, во втором на ${d} больше. Сколько всего звёздочек?`)),
    sDva('dva-10', 'cvetok', 'Сначала вычти те, что убрали, потом прибавь новые.', minusPlyus((rng, a, b, c, f) => `В вазе было ${ch(a, f)}. Убрали ${b}, потом поставили ${c}. Сколько цветов стало?`)),
    sDva('dva-11', 'krug', 'Прибавляй по очереди: сначала одно, потом другое.', (rng, u) => {
      const a = u <= 5 ? randInt(rng, 2, 3) : (u <= 10 ? randInt(rng, 2, 4) : randInt(rng, 6, 9));
      const b = u <= 5 ? 1 : randInt(rng, 1, 3);
      const c = u <= 5 ? 1 : randInt(rng, 1, 3);
      const s = a + b;
      return {
        uslovie: `На столе было ${ch(a, P.krug.f)}. Положили ${b}, потом ещё ${c}. Сколько кружков стало?`,
        ans: s + c,
        shagi: [`${a} + ${b} = ${s}`, `${s} + ${c} = ${s + c}`],
        ris: { tip: 'dva', n: a, n2: b + c },
        shema: { tip: 'summa', a, b },
      };
    }),
    sDva('dva-12', 'grusha', 'Сначала узнай, сколько груш на нижней полке.', vsegoMenshe((rng, a, d, f) => `На верхней полке ${ch(a, f)}, на нижней на ${d} меньше. Сколько всего груш?`)),
    sDva('dva-13', 'konfeta', 'Отними сначала утренние конфеты, потом дневные.', minusMinus((rng, a, b, c, f) => {
      const [n, g] = pick(rng, DETI);
      return `У ${ROD[n]} было ${ch(a, f)}. Утром ${on(g)} ${GLAG[g].siel} ${b}, днём ещё ${c}. Сколько конфет осталось?`;
    })),
    sDva('dva-14', 'kubik', 'Сначала сложи все кубики, потом убери лишние.', plyusMinus((rng, a, b, c, f) => `В коробке было ${ch(a, f)}. Положили ещё ${b}, потом убрали ${c}. Сколько кубиков осталось?`)),
  ],

  logika: [
    sLog('log-1', 'Не забудь посчитать того, кто стоит между ними.', (rng, u) => {
      const a = u <= 5 ? randInt(rng, 1, 2) : (u <= 10 ? randInt(rng, 2, 4) : randInt(rng, 5, 8));
      const b = u <= 5 ? randInt(rng, 1, 2) : (u <= 10 ? randInt(rng, 2, 5) : randInt(rng, 5, 9));
      const [n, g] = pick(rng, DETI);
      const ans = a + 1 + b;
      return {
        uslovie: `В очереди перед ${TVOR[n]} ${ch(a, DETEY)}, а за ${g === 'm' ? 'ним' : 'ней'} ${b}. Сколько детей в очереди?`,
        ans,
        forms: DETEY,
        shagi: [`${a} + 1 + ${b} = ${ans} (дет.)`],
        ed: 'дет.',
        ris: { vid: 'krug', tip: 'ryad', n: a, n2: b },
        shema: { tip: 'summa', a: a + 1, b },
      };
    }),
    sLog('log-2', 'Малиновый кубик не считай два раза.', (rng, u) => {
      const l = u <= 5 ? randInt(rng, 2, 3) : (u <= 10 ? randInt(rng, 2, 5) : randInt(rng, 5, 9));
      const r = u <= 5 ? randInt(rng, 2, 3) : (u <= 10 ? randInt(rng, 2, 5) : randInt(rng, 5, 9));
      const ans = l + r - 1;
      const po = ['', 'первым', 'вторым', 'третьим', 'четвёртым', 'пятым', 'шестым', 'седьмым', 'восьмым', 'девятым'];
      return {
        uslovie: `Малиновый кубик стоит ${po[l]} слева и ${po[r]} справа. Сколько кубиков в ряду?`,
        ans,
        forms: P.kubik.f,
        shagi: [`${l} + ${r} − 1 = ${ans} (куб.)`],
        ed: 'куб.',
        ris: { vid: 'kubik', tip: 'ryad', n: l - 1, n2: r - 1, odin: true },
        shema: { tip: 'summa', a: l, b: r - 1 },
      };
    }),
    sLog('log-3', 'Нарисуй цветы и посчитай места между соседними.', (rng, u) => {
      const a = u <= 5 ? randInt(rng, 3, 5) : (u <= 10 ? randInt(rng, 5, 10) : randInt(rng, 11, 15));
      const forms = ['промежуток', 'промежутка', 'промежутков'];
      return {
        uslovie: `В ряд посадили ${ch(a, P.cvetok.f)}. Сколько промежутков между соседними цветами?`,
        ans: a - 1,
        forms,
        shagi: [`${a} − 1 = ${a - 1} (пр.)`],
        ed: 'пр.',
        ris: { vid: 'cvetok', tip: 'dva', n: a, n2: 0 },
        shema: { tip: 'summa', a, b: 0 },
      };
    }),
    sLog('log-4', 'Прочитай ещё раз слова «все, кроме одного».', (rng, u) => {
      const a = u <= 5 ? randInt(rng, 3, 5) : (u <= 10 ? randInt(rng, 6, 10) : randInt(rng, 11, 15));
      const [n, g] = pick(rng, DETI);
      return {
        uslovie: `У ${ROD[n]} было ${ch(a, P.yabloko.f)}. ${n} ${GLAG[g].otd} все, кроме одного. Сколько яблок осталось?`,
        ans: 1,
        forms: P.yabloko.f,
        shagi: ['Отдали все яблоки, кроме одного. Осталось 1.'],
        ed: 'ябл.',
        ris: { vid: 'yabloko', tip: 'dva', n: a, n2: 0 },
        shema: { tip: 'summa', a, b: 0 },
      };
    }),
    sLog('log-5', 'Куда могли деться рыбки, которые уснули?', (rng, u) => {
      const a = u <= 5 ? randInt(rng, 3, 5) : (u <= 10 ? randInt(rng, 6, 10) : randInt(rng, 11, 18));
      const b = randInt(rng, 2, Math.min(4, a - 1));
      return {
        uslovie: `В аквариуме ${ch(a, P.rybka.f)}. ${b} из них уснули. Сколько рыбок в аквариуме?`,
        ans: a,
        forms: P.rybka.f,
        shagi: [`Уснувшие рыбки никуда не делись: их ${a}.`],
        ed: 'рыб.',
        ris: { vid: 'rybka', tip: 'dva', n: a, n2: 0 },
        shema: { tip: 'summa', a, b: 0 },
      };
    }),
    sLog('log-6', 'Посчитай всех детей и соедини их по двое.', (rng, u) => {
      const b = u <= 5 ? 2 : pick(rng, u <= 10 ? [4, 6, 8] : [10, 12, 14]);
      const ans = (2 + b) / 2;
      const forms = ['пара', 'пары', 'пар'];
      return {
        uslovie: `Две девочки и ${ch(b, ['мальчик', 'мальчика', 'мальчиков'])} встали парами. Сколько получилось пар?`,
        ans,
        forms,
        shagi: [`2 + ${b} = ${2 + b} (дет.)`, `В паре 2 ребёнка, получается ${ch(ans, forms)}.`],
        ed: 'пар',
        ris: { vid: 'krug', tip: 'dva', n: 2, n2: b },
        shema: { tip: 'summa', a: 2, b },
      };
    }),
    sLog('log-7', 'Слово «по» значит: у каждого столько же.', (rng, u) => {
      const a = u <= 5 ? 2 : (u <= 10 ? randInt(rng, 3, 5) : randInt(rng, 6, 9));
      const [[n1], [n2]] = pickTwo(rng, DETI);
      return {
        uslovie: `У ${ROD[n1]} и ${ROD[n2]} по ${ch(a, P.sharik.f)}. Сколько всего шариков?`,
        ans: a * 2,
        forms: P.sharik.f,
        shagi: [`${a} + ${a} = ${a * 2} (шар.)`],
        ed: 'шар.',
        ris: { vid: 'sharik', tip: 'dva', n: a, n2: a },
        shema: { tip: 'summa', a, b: a },
      };
    }),
    sLog('log-8', 'Нарисуй ряд. Отметь, где стоит названный ребёнок.', (rng, u) => {
      const k = u <= 5 ? randInt(rng, 2, 3) : (u <= 10 ? randInt(rng, 3, 5) : randInt(rng, 6, 9));
      const b = u <= 5 ? randInt(rng, 1, 2) : (u <= 10 ? randInt(rng, 2, 5) : randInt(rng, 5, 9));
      const [n, g] = pick(rng, DETI);
      const po = ['', '', 'втор', 'трет', 'четвёрт', 'пят', 'шест', 'седьм', 'восьм', 'девят'];
      const okonch = k === 3 ? (g === 'm' ? 'ьим' : 'ьей') : (g === 'm' ? 'ым' : 'ой');
      return {
        uslovie: `${n} стоит в ряду ${po[k]}${okonch}. Сзади ещё ${ch(b, DETEY)}. Сколько детей в ряду?`,
        ans: k + b,
        forms: DETEY,
        shagi: [`${k} + ${b} = ${k + b} (дет.)`],
        ed: 'дет.',
        ris: { vid: 'krug', tip: 'ryad', n: k - 1, n2: b },
        shema: { tip: 'summa', a: k, b },
      };
    }),
    sLog('log-9', 'Розы и ромашки – это цветы.', (rng, u) => {
      const a = u <= 5 ? randInt(rng, 2, 4) : (u <= 10 ? randInt(rng, 5, 9) : randInt(rng, 11, 15));
      return {
        uslovie: `В вазе ${ch(a, ['роза', 'розы', 'роз'])} и 1 ромашка. Сколько всего цветов?`,
        ans: a + 1,
        forms: P.cvetok.f,
        shagi: [`${a} + 1 = ${a + 1} (цв.)`],
        ed: 'цв.',
        ris: { vid: 'cvetok', tip: 'dva', n: a, n2: 1 },
        shema: { tip: 'summa', a, b: 1 },
      };
    }),
    sLog('log-10', 'Две девочки съели по одной груше. Сколько это груш?', (rng, u) => {
      const a = u <= 5 ? randInt(rng, 2, 3) : (u <= 10 ? randInt(rng, 4, 8) : randInt(rng, 9, 16));
      return {
        uslovie: `Лена и Катя съели по 1 груше. Осталось ${ch(a, P.grusha.f)}. Сколько груш было?`,
        ans: a + 2,
        forms: P.grusha.f,
        shagi: ['1 + 1 = 2 (гр.)', `${a} + 2 = ${a + 2} (гр.)`],
        ed: 'гр.',
        ris: { vid: 'grusha', tip: 'minus', n: a + 2, n2: 2 },
        shema: { tip: 'summa', a, b: 2 },
      };
    }),
    sLog('log-11', 'Конфету отдали, а потом вернули.', (rng, u) => {
      const a = u <= 5 ? randInt(rng, 2, 5) : (u <= 10 ? randInt(rng, 6, 10) : randInt(rng, 11, 18));
      const [[n1, g1], [n2]] = pickTwo(rng, DETI);
      return {
        uslovie: `У ${ROD[n1]} ${ch(a, P.konfeta.f)}. ${n1} ${GLAG[g1].dal} ${DAT[n2]} одну, и её вернули. Сколько конфет у ${ROD[n1]}?`,
        ans: a,
        forms: P.konfeta.f,
        shagi: [`${a} − 1 = ${a - 1} (конф.)`, `${a - 1} + 1 = ${a} (конф.)`],
        ed: 'конф.',
        ris: { vid: 'konfeta', tip: 'dva', n: a, n2: 0 },
        shema: { tip: 'summa', a, b: 0 },
      };
    }),
    sLog('log-12', 'Фантик – это не конфета.', (rng, u) => {
      const a = u <= 5 ? randInt(rng, 3, 5) : (u <= 10 ? randInt(rng, 6, 10) : randInt(rng, 11, 18));
      const b = randInt(rng, 1, 2);
      const [n] = pick(rng, DETI);
      return {
        uslovie: `У ${ROD[n]} ${ch(a, P.konfeta.f)} и ещё ${ch(b, ['фантик', 'фантика', 'фантиков'])}. Сколько всего конфет?`,
        ans: a,
        forms: P.konfeta.f,
        shagi: [`Фантики не считаем. Конфет ${a}.`],
        ed: 'конф.',
        ris: { vid: 'konfeta', tip: 'dva', n: a, n2: 0 },
        shema: { tip: 'summa', a, b: 0 },
      };
    }),
    sLog('log-13', 'Прочитай условие ещё раз. Что в нём уже сказано?', (rng, u) => {
      const n = u <= 5 ? randInt(rng, 2, 3) : (u <= 10 ? randInt(rng, 4, 8) : randInt(rng, 9, 16));
      return {
        uslovie: `На полке было ${ch(n, P.kubik.f)}. Поставили ещё 2, стало ${n + 2}. Сколько кубиков поставили?`,
        ans: 2,
        forms: P.kubik.f,
        shagi: ['В условии сказано: поставили 2.'],
        ed: 'куб.',
        ris: { vid: 'kubik', tip: 'dva', n, n2: 2 },
        shema: { tip: 'summa', a: n, b: 2 },
      };
    }),
    sLog('log-14', 'У Коли листиков больше. Выбери большее число.', (rng, u) => {
      const a = u <= 5 ? randInt(rng, 3, 5) : (u <= 10 ? randInt(rng, 6, 10) : randInt(rng, 11, 18));
      const b = randInt(rng, 1, 2);
      return {
        uslovie: `Коля и Миша нашли ${b} и ${ch(a, P.listik.f)}. У Коли больше. Сколько листиков у Коли?`,
        ans: a,
        forms: P.listik.f,
        shagi: [`Из чисел ${b} и ${a} больше ${a}.`],
        ed: 'лист.',
        ris: { vid: 'listik', tip: 'dva', n: b, n2: a },
        shema: { tip: 'sravnenie', a: b, b: a },
      };
    }),
  ],
};
