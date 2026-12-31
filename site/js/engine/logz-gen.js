// Генераторы логических задач с проверкой: таблица, правда и ложь, переливания, «сколько вытащить», порядок, круги Эйлера.
// Имена только: Коля, Лена, Петя, Оля, Миша, Катя, Света, Игорь.

export const IMENA_DETEY = ['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь'];
const ZHENSKIE = new Set(['Лена', 'Оля', 'Катя', 'Света']);
const ROD = { Коля: 'Коли', Лена: 'Лены', Петя: 'Пети', Оля: 'Оли', Миша: 'Миши', Катя: 'Кати', Света: 'Светы', Игорь: 'Игоря' };
const DAT = { Коля: 'Коле', Лена: 'Лене', Петя: 'Пете', Оля: 'Оле', Миша: 'Мише', Катя: 'Кате', Света: 'Свете', Игорь: 'Игорю' };
const TVOR = { Коля: 'Колей', Лена: 'Леной', Петя: 'Петей', Оля: 'Олей', Миша: 'Мишей', Катя: 'Катей', Света: 'Светой', Игорь: 'Игорем' };

export function createRng(seed = 1) {
  let s = (Math.imul((Number(seed) >>> 0) || 1, 2654435761) >>> 0) || 1;
  const next = () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  next();
  next();
  return next;
}

const int = (a, b, rnd) => a + Math.floor(rnd() * (b - a + 1));
const pick = (a, rnd) => a[Math.floor(rnd() * a.length)];
export const shuffle = (a, rnd) => {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

export function perms(arr) {
  if (arr.length <= 1) return [arr.slice()];
  const out = [];
  for (let i = 0; i < arr.length; i++) {
    const rest = arr.slice(0, i).concat(arr.slice(i + 1));
    for (const p of perms(rest)) out.push([arr[i], ...p]);
  }
  return out;
}

const skl = (n, a, b, c) => {
  const m = Math.abs(n) % 100;
  const k = m % 10;
  if (m >= 11 && m <= 19) return c;
  if (k === 1) return a;
  if (k >= 2 && k <= 4) return b;
  return c;
};
const spisok = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} и ${a.at(-1)}`);
const bezLishnih = (list, odin) => {
  let chosen = list;
  for (let k = 0; k < chosen.length; k++) {
    const sub = chosen.filter((_, i) => i !== k);
    if (odin(sub)) { chosen = sub; k = -1; }
  }
  return chosen;
};
const chislovye = (ans, min, rnd) => {
  const set = new Set([ans]);
  for (const d of shuffle([1, -1, 2, -2, 3], rnd)) if (ans + d >= min && set.size < 3) set.add(ans + d);
  return shuffle([...set].map(String), rnd);
};
const sborka = (vid, vidName, klass, seed, z) => ({
  id: `gen-${vid}-${klass}-${seed}`,
  klass,
  vid,
  vidName,
  generated: true,
  question: 'Выберите ответ или впишите его.',
  ...z,
  verno: z.options.indexOf(z.answer),
});

/* ---------- Таблица «кто где» ---------- */
const TEMY = [
  { nom: ['яблоко', 'груша', 'слива', 'апельсин'], acc: ['яблоко', 'грушу', 'сливу', 'апельсин'],
    intro: (p, a) => `${p} взяли по одному фрукту: ${a}, все разные.`,
    da: (i, j, t) => `${i} ${ZHENSKIE.has(i) ? 'взяла' : 'взял'} ${t.acc[j]}`,
    net: (i, j, t) => `${i} не ${ZHENSKIE.has(i) ? 'взяла' : 'взял'} ${t.acc[j]}`,
    vopros: (i) => `Что ${ZHENSKIE.has(i) ? 'взяла' : 'взял'} ${i}?` },
  { nom: ['плавание', 'шахматы', 'рисование', 'танцы'], acc: ['плавание', 'шахматы', 'рисование', 'танцы'],
    intro: (p, a) => `${p} ходят в разные кружки: ${a}, каждый в один.`,
    da: (i, j, t) => `${i} ходит на ${t.acc[j]}`,
    net: (i, j, t) => `${i} не ходит на ${t.acc[j]}`,
    vopros: (i) => `На что ходит ${i}?` },
  { nom: ['красная', 'синяя', 'зелёная', 'жёлтая'], acc: ['красную', 'синюю', 'зелёную', 'жёлтую'],
    intro: (p, a, n) => `${p} выбрали по одной папке. Цвета папок: ${n}, все разные.`,
    da: (i, j, t) => `${i} ${ZHENSKIE.has(i) ? 'выбрала' : 'выбрал'} ${t.acc[j]} папку`,
    net: (i, j, t) => `${i} не ${ZHENSKIE.has(i) ? 'выбрала' : 'выбрал'} ${t.acc[j]} папку`,
    vopros: (i) => `Какого цвета папка у ${ROD[i]}?` },
  { nom: ['кот', 'собака', 'попугай', 'хомяк'], acc: ['кота', 'собаку', 'попугая', 'хомяка'],
    intro: (p, a, n) => `У детей по одному питомцу: ${p}. Питомцы разные: ${n}.`,
    da: (i, j, t) => `У ${ROD[i]} живёт ${t.nom[j]}`,
    net: (i, j, t) => `У ${ROD[i]} не ${t.nom[j]}`,
    vopros: (i) => `Кто живёт у ${ROD[i]}?` },
];

export function checkTablica(n, clues) {
  const all = perms(Array.from({ length: n }, (_, i) => i));
  const ok = (p, c) => (c.eq ? p[c.i] === c.j : p[c.i] !== c.j);
  const solve = (cl) => all.filter((p) => cl.every((c) => ok(p, c)));
  const solutions = solve(clues);
  const redundant = clues.some((_, skip) => solve(clues.filter((__, k) => k !== skip)).length === solutions.length);
  return { count: solutions.length, solutions, redundant };
}

/** Решение таблицы только простыми шагами. Возвращает шаги или null, если нужен перебор. */
function reshitTablicu(n, clues, people, cols, clueText) {
  const dom = people.map(() => new Set(Array.from({ length: n }, (_, j) => j)));
  const done = new Set();
  const steps = clues.map((c) => {
    if (c.eq) {
      for (const j of [...dom[c.i]]) if (j !== c.j) dom[c.i].delete(j);
      return `Условие «${clueText(c)}»: в строке «${people[c.i]}» ставим «да» под словом «${cols[c.j]}», в остальных клетках строки – «нет».`;
    }
    dom[c.i].delete(c.j);
    return `Условие «${clueText(c)}»: в строке «${people[c.i]}» ставим «нет» под словом «${cols[c.j]}».`;
  });
  const zanyat = (i, j, why) => {
    done.add(i);
    for (const x of [...dom[i]]) if (x !== j) dom[i].delete(x);
    dom.forEach((d, k) => { if (k !== i) d.delete(j); });
    steps.push(`${why} Ставим «да»: ${people[i]} – ${cols[j]}. Остальным это уже не подходит.`);
  };
  for (let changed = true; changed;) {
    changed = false;
    for (let i = 0; i < n; i++) {
      if (!done.has(i) && dom[i].size === 1) { const [j] = dom[i]; zanyat(i, j, `В строке «${people[i]}» осталась одна свободная клетка.`); changed = true; }
    }
    if (changed) continue;
    for (let j = 0; j < n; j++) {
      const who = people.map((_, i) => i).filter((i) => dom[i].has(j));
      if (who.length === 1 && !done.has(who[0])) { zanyat(who[0], j, `В столбце «${cols[j]}» осталась одна свободная клетка.`); changed = true; break; }
    }
  }
  return done.size === n ? steps : null;
}

export function genTablica(klass = '3-4', seed = 1) {
  const rnd = createRng(seed);
  const n = klass === '1-2' || klass === '3-4' ? 3 : 4;
  for (;;) {
    const tema = pick(TEMY, rnd);
    const people = shuffle(IMENA_DETEY, rnd).slice(0, n);
    const objIdx = shuffle([0, 1, 2, 3], rnd).slice(0, n);
    const t = { nom: objIdx.map((i) => tema.nom[i]), acc: objIdx.map((i) => tema.acc[i]) };
    const sol = shuffle(Array.from({ length: n }, (_, i) => i), rnd);
    const all = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) all.push({ i, j, eq: sol[i] === j });
    const pool = [...shuffle(all.filter((c) => !c.eq), rnd), ...shuffle(all.filter((c) => c.eq), rnd)];
    if (rnd() < 0.5) pool.unshift(pick(all.filter((c) => c.eq), rnd));
    let chosen = [];
    for (const c of pool) {
      if (checkTablica(n, [...chosen, c]).count < checkTablica(n, chosen).count) chosen.push(c);
      if (checkTablica(n, chosen).count === 1) break;
    }
    chosen = shuffle(bezLishnih(chosen, (s) => checkTablica(n, s).count === 1), rnd);
    const svobodnye = people.map((_, i) => i).filter((i) => !chosen.some((c) => c.eq && c.i === i));
    if (!svobodnye.length) continue;
    const askIdx = pick(svobodnye, rnd);
    const clueText = (c) => (c.eq ? tema.da : tema.net)(people[c.i], c.j, t);
    const steps = reshitTablicu(n, chosen, people, t.nom, clueText);
    if (!steps) continue;
    const answer = t.nom[sol[askIdx]];
    const options = shuffle([answer, ...shuffle(t.nom.filter((x) => x !== answer), rnd).slice(0, 2)], rnd);
    const vopros = tema.vopros(people[askIdx]);
    return sborka('tablica', 'Таблица «кто где»', klass, seed, {
      condition: `${tema.intro(spisok(people), spisok(t.acc), spisok(t.nom))} ${chosen.map((c) => `${clueText(c)}.`).join(' ')} ${vopros}`,
      hint: 'Начертите таблицу и после каждого условия отмечайте «нет». Ищите строку или столбец с одной свободной клеткой.',
      answer,
      prinyat: [t.acc[sol[askIdx]], ...(answer.endsWith('ая') ? [answer.replace(/ая$/, 'ый'), `${answer.slice(0, -2)}ой`] : [])],
      options,
      steps: [...steps, `Ответ: ${answer}.`],
      tableData: { rows: people, cols: t.nom, solution: sol },
      verify: { n, clues: chosen },
    });
  }
}

/* ---------- Правда и ложь ---------- */
function evalStmt(st, state) {
  const claim = st.type === 'is' ? state[st.t] === st.val : state.reduce((a, b) => a + b, 0) === st.k;
  return claim === (state[st.s] === 1);
}
const vseRasklady = (n) => Array.from({ length: 1 << n }, (_, mask) => Array.from({ length: n }, (__, i) => (mask >> (n - 1 - i)) & 1));

export function checkPravda(n, stmts) {
  const solve = (s) => vseRasklady(n).filter((state) => s.every((st) => evalStmt(st, state)));
  const solutions = solve(stmts);
  const redundant = stmts.some((_, skip) => solve(stmts.filter((__, k) => k !== skip)).length === solutions.length);
  return { count: solutions.length, solutions, redundant };
}

const STOLKO = ['', 'ровно один', 'ровно двое', 'ровно трое', 'ровно четверо'];

export function genPravda(klass = '3-4', seed = 1) {
  const rnd = createRng(seed);
  const n = klass === '1-2' ? 2 : klass === '7-8' ? 4 : 3;
  for (;;) {
    const people = shuffle(IMENA_DETEY, rnd).slice(0, n);
    const truth = pick(vseRasklady(n).filter((r) => r.includes(0) && r.includes(1)), rnd);
    const stmts = [];
    for (let s = 0; s < n; s++) {
      const c = [];
      for (let t = 0; t < n; t++) if (t !== s) for (const val of [0, 1]) c.push({ s, t, val, type: 'is' });
      for (let k = 0; k <= n; k++) c.push({ s, k, type: 'count' });
      const good = c.filter((st) => evalStmt(st, truth));
      stmts.push(pick(good, rnd));
    }
    if (checkPravda(n, stmts).count !== 1) continue;
    const chosen = bezLishnih(shuffle(stmts, rnd), (s) => checkPravda(n, s).count === 1).sort((a, b) => a.s - b.s);
    if (chosen.length < 2) continue;
    const fraza = (st) => {
      if (st.type === 'is') return `${people[st.t]} всегда ${st.val ? 'говорит правду' : 'врёт'}`;
      if (st.k === 0) return 'Из нас никто не говорит правду';
      if (st.k === n) return 'Мы все говорим правду';
      return `Из нас правду ${st.k === 1 ? 'говорит' : 'говорят'} ${STOLKO[st.k]}`;
    };
    const skazal = (st) => `${people[st.s]} ${ZHENSKIE.has(people[st.s]) ? 'сказала' : 'сказал'}: «${fraza(st)}».`;
    const po = n < 4 ? int(0, n - 1, rnd) : 0;
    const schet = klass === '5-6' || klass === '7-8';
    const trueCount = truth.reduce((a, b) => a + b, 0);
    const answer = schet ? String(trueCount) : truth[po] ? 'говорит правду' : 'врёт';
    const options = schet ? shuffle([trueCount, ...shuffle(Array.from({ length: n + 1 }, (_, i) => i).filter((i) => i !== trueCount), rnd).slice(0, 2)], rnd).map(String) : shuffle(['говорит правду', 'врёт'], rnd);
    const vopros = schet ? 'Сколько из них всегда говорят правду?' : `${people[po]} говорит правду или врёт?`;
    const kod = (r) => r.map((x) => (x ? 'П' : 'В')).join('');
    let ostalis = vseRasklady(n);
    const steps = [`Всего вариантов ${1 << n}. Записываем их буквами по порядку имён (${people.join(', ')}): П – говорит правду, В – врёт.`];
    for (const st of chosen) {
      ostalis = ostalis.filter((r) => evalStmt(st, r));
      steps.push(`${skazal(st)} У правдивого фраза верна, у вруна неверна. Подходят только варианты: ${ostalis.map(kod).join(', ')}.`);
    }
    steps.push(`Остался один вариант: ${people.map((p, i) => `${p} ${truth[i] ? 'говорит правду' : 'врёт'}`).join(', ')}. Ответ: ${answer}.`);
    return sborka('pravda', 'Правда и ложь', klass, seed, {
      condition: `${spisok(people)}: каждый из них либо всегда говорит правду, либо всегда врёт. ${chosen.map(skazal).join(' ')} ${vopros}`,
      hint: 'Предположите, что первый из говорящих прав, и проверьте остальные фразы. Потом проверьте обратный случай.',
      answer,
      prinyat: schet ? [] : truth[po] ? ['правду', 'правда', 'говорит'] : ['врет', 'всегда врет'],
      options,
      steps,
      verify: { n, stmts: chosen },
    });
  }
}

/* ---------- Переливания ---------- */
export function solvePereliv(a, b, target) {
  const q = [[0, 0, []]];
  const seen = new Set(['0,0']);
  while (q.length) {
    const [x, y, path] = q.shift();
    if (x === target || y === target) return path;
    const ab = Math.min(x, b - y);
    const ba = Math.min(y, a - x);
    const moves = [
      [a, y, `наливаем кувшин на ${a} л`],
      [x, b, `наливаем кувшин на ${b} л`],
      [0, y, `выливаем кувшин на ${a} л`],
      [x, 0, `выливаем кувшин на ${b} л`],
      [x - ab, y + ab, `переливаем из кувшина на ${a} л в кувшин на ${b} л`],
      [x + ba, y - ba, `переливаем из кувшина на ${b} л в кувшин на ${a} л`],
    ];
    for (const [nx, ny, desc] of moves) {
      const key = `${nx},${ny}`;
      if (!seen.has(key)) {
        seen.add(key);
        q.push([nx, ny, [...path, `${desc}: теперь в них ${nx} л и ${ny} л`]]);
      }
    }
  }
  return null;
}

const PREDELY = { '1-2': [7, 2, 4], '3-4': [9, 4, 6], '5-6': [11, 6, 8], '7-8': [13, 8, 12] };
const PARY = {};
function pary(klass) {
  if (!PARY[klass]) {
    const [max, lo, hi] = PREDELY[klass] || PREDELY['3-4'];
    PARY[klass] = [];
    for (let a = 2; a < max; a++) {
      for (let b = a + 1; b <= max; b++) {
        for (let t = 1; t < b; t++) {
          const path = t === a ? null : solvePereliv(a, b, t);
          if (path && path.length >= lo && path.length <= hi) PARY[klass].push([a, b, t]);
        }
      }
    }
  }
  return PARY[klass];
}

export function genPereliv(klass = '3-4', seed = 1) {
  const rnd = createRng(seed);
  const [a, b, target] = pick(pary(klass), rnd);
  const path = solvePereliv(a, b, target);
  const ans = path.length;
  return sborka('pereliv', 'Переливания', klass, seed, {
    condition: `Есть два пустых кувшина, на ${a} л и на ${b} л, и кран с водой. Действие – это налить кувшин доверху, вылить его или перелить из одного в другой, пока один не опустеет или другой не наполнится. За сколько действий самое меньшее в одном из кувшинов окажется ровно ${target} л?`,
    hint: 'Записывайте после каждого действия, сколько литров в каждом кувшине. Начните с одного кувшина, а если не выходит – с другого.',
    answer: String(ans),
    prinyat: [],
    options: chislovye(ans, 1, rnd),
    steps: [...path.map((s, i) => `${i + 1}) ${s[0].toUpperCase()}${s.slice(1)}.`), `Всего ${ans} ${skl(ans, 'действие', 'действия', 'действий')}. Более короткой цепочки нет: это проверено перебором.`],
    verify: { a, b, target, minSteps: ans },
  });
}

/* ---------- Сколько вытащить, чтобы точно ---------- */
export function checkMinimum(counts, goalType, k = 2, idx = 0) {
  const total = counts.reduce((a, b) => a + b, 0);
  let worst = 0;
  let valid = false;
  if (goalType === 'same_color') {
    worst = counts.reduce((s, c) => s + Math.min(c, k - 1), 0);
    valid = counts.some((c) => c >= k);
  } else if (goalType === 'one_each') {
    worst = total - Math.min(...counts);
    valid = Math.min(...counts) > 0;
  } else if (goalType === 'color') {
    worst = total - counts[idx] + k - 1;
    valid = counts[idx] >= k;
  }
  return { ans: worst + 1, worst, valid };
}

const VESHCHI = [
  { f: ['шарик', 'шарика', 'шариков'], nom: 'шарики', box: 'В коробке' },
  { f: ['карандаш', 'карандаша', 'карандашей'], nom: 'карандаши', box: 'В пенале' },
  { f: ['носок', 'носка', 'носков'], nom: 'носки', box: 'В ящике' },
  { f: ['фишка', 'фишки', 'фишек'], nom: 'фишки', box: 'В мешочке' },
];
const CVETA = [['красных', 'красного'], ['синих', 'синего'], ['зелёных', 'зелёного'], ['белых', 'белого']];

export function genMinimum(klass = '3-4', seed = 1) {
  const rnd = createRng(seed);
  const veshch = pick(VESHCHI, rnd);
  const numColors = klass === '1-2' ? 2 : klass === '3-4' ? 3 : klass === '5-6' ? int(3, 4, rnd) : 4;
  const [lo, hi] = klass === '1-2' ? [3, 6] : klass === '3-4' ? [4, 9] : [5, 14];
  const goalType = pick(['same_color', 'one_each', 'color'], rnd);
  const k = klass === '1-2' || klass === '3-4' ? 2 : klass === '5-6' ? int(2, 4, rnd) : int(3, 5, rnd);
  const cveta = shuffle(CVETA, rnd).slice(0, numColors);
  const counts = cveta.map(() => int(lo, hi, rnd));
  const idx = int(0, numColors - 1, rnd);
  const { ans, worst } = checkMinimum(counts, goalType, k, idx);
  const sl = (m) => skl(m, ...veshch.f);
  const goal = goalType === 'same_color'
    ? `чтобы точно набралось ${k} ${sl(k)} одного цвета`
    : goalType === 'one_each'
      ? 'чтобы точно были все цвета'
      : `чтобы точно набралось ${k} ${sl(k)} ${cveta[idx][1]} цвета`;
  const steps = goalType === 'same_color'
    ? [`Самый неудачный случай: каждого цвета вынули не больше ${k - 1}, и нужного набора ещё нет.`, `Так можно вынуть не больше ${worst} (${counts.map((c) => Math.min(c, k - 1)).join(' + ')}).`, `Следующая вещь обязательно даст ${k} одного цвета: ${worst} + 1 = ${ans}.`]
    : goalType === 'one_each'
      ? [`Самый неудачный случай: вынули все цвета, кроме того, которого меньше всего (${Math.min(...counts)}).`, `Это ${worst}, и одного цвета ещё нет.`, `Следующая вещь даст недостающий цвет: ${worst} + 1 = ${ans}.`]
      : [`Самый неудачный случай: сначала попались все вещи других цветов – их ${worst - k + 1}.`, `Потом ещё ${k - 1} нужного цвета. Всего ${worst}, а нужного набора нет.`, `Следующая вещь завершит набор: ${worst} + 1 = ${ans}.`];
  return sborka('minimum', 'Сколько вытащить, чтобы точно', klass, seed, {
    condition: `${veshch.box} лежат ${veshch.nom}: ${cveta.map((c, i) => `${c[0]} – ${counts[i]}`).join(', ')}. Сколько ${veshch.f[2]} самое меньшее нужно взять не глядя, ${goal}?`,
    hint: 'Представьте, что вам не везёт. Сколько вещей можно взять и всё ещё не получить нужное?',
    answer: String(ans),
    prinyat: [],
    options: chislovye(ans, 2, rnd),
    steps,
    verify: { counts, goalType, k, idx, ans },
  });
}

/* ---------- Порядок и очередь ---------- */
export function checkPoryadok(n, clues) {
  const all = perms(Array.from({ length: n }, (_, i) => i));
  const ok = (p, c) => {
    const a = p.indexOf(c.a);
    if (c.type === 'before') return a < p.indexOf(c.b);
    if (c.type === 'right_before') return a + 1 === p.indexOf(c.b);
    if (c.type === 'not_first') return a !== 0;
    return a !== n - 1;
  };
  const solve = (cl) => all.filter((p) => cl.every((c) => ok(p, c)));
  const solutions = solve(clues);
  const redundant = clues.some((_, skip) => solve(clues.filter((__, k) => k !== skip)).length === solutions.length);
  return { count: solutions.length, solutions, redundant };
}

function reshitPoryadok(n, clues, people, clueText) {
  const dom = people.map(() => new Set(Array.from({ length: n }, (_, p) => p)));
  const steps = [`Нумеруем места от кассы: ${Array.from({ length: n }, (_, p) => p + 1).join(', ')}. Сначала каждый может стоять на любом.`];
  const mesta = (i) => `${DAT[people[i]]} ${dom[i].size === 1 ? 'остаётся место' : 'остаются места'} ${[...dom[i]].map((p) => p + 1).join(', ')}`;
  const ostavit = (i, f) => {
    let changed = false;
    for (const p of [...dom[i]]) if (!f(p)) { dom[i].delete(p); changed = true; }
    return changed;
  };
  for (let changed = true; changed;) {
    changed = false;
    for (const c of clues) {
      const izm = [];
      if (c.type === 'not_first') { if (ostavit(c.a, (p) => p !== 0)) izm.push(c.a); }
      else if (c.type === 'not_last') { if (ostavit(c.a, (p) => p !== n - 1)) izm.push(c.a); }
      else {
        const goda = c.type === 'before' ? (p, q) => p < q : (p, q) => p + 1 === q;
        if (ostavit(c.a, (p) => [...dom[c.b]].some((q) => goda(p, q)))) izm.push(c.a);
        if (ostavit(c.b, (q) => [...dom[c.a]].some((p) => goda(p, q)))) izm.push(c.b);
      }
      if (izm.length) { steps.push(`«${clueText(c)}» Значит, ${izm.map(mesta).join(', а ')}.`); changed = true; }
    }
    for (let i = 0; i < n; i++) {
      if (dom[i].size !== 1) continue;
      const [p] = dom[i];
      const drugie = people.map((_, k) => k).filter((k) => k !== i && dom[k].has(p));
      if (drugie.length) {
        drugie.forEach((k) => dom[k].delete(p));
        steps.push(`Место ${p + 1} занимает ${people[i]}, поэтому ${drugie.map(mesta).join(', а ')}.`);
        changed = true;
      }
    }
    for (let p = 0; p < n; p++) {
      const who = people.map((_, i) => i).filter((i) => dom[i].has(p));
      if (who.length === 1 && dom[who[0]].size > 1) {
        ostavit(who[0], (q) => q === p);
        steps.push(`На место ${p + 1} подходит только один человек: ${people[who[0]]}.`);
        changed = true;
      }
    }
  }
  return dom.every((d) => d.size === 1) ? steps : null;
}

export function genPoryadok(klass = '3-4', seed = 1) {
  const rnd = createRng(seed);
  const n = klass === '1-2' || klass === '3-4' ? 3 : klass === '5-6' ? 4 : 5;
  for (;;) {
    const people = shuffle(IMENA_DETEY, rnd).slice(0, n);
    const order = shuffle(Array.from({ length: n }, (_, i) => i), rnd);
    const cands = [];
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        cands.push({ type: 'before', a: order[i], b: order[j] });
        if (j === i + 1) cands.push({ type: 'right_before', a: order[i], b: order[j] });
      }
      if (i !== 0) cands.push({ type: 'not_first', a: order[i] });
      if (i !== n - 1) cands.push({ type: 'not_last', a: order[i] });
    }
    let chosen = [];
    for (const c of shuffle(cands, rnd)) {
      if (checkPoryadok(n, [...chosen, c]).count < checkPoryadok(n, chosen).count) chosen.push(c);
      if (checkPoryadok(n, chosen).count === 1) break;
    }
    chosen = bezLishnih(chosen, (s) => checkPoryadok(n, s).count === 1);
    const clueText = (c) => {
      const A = people[c.a];
      const zh = ZHENSKIE.has(A);
      if (c.type === 'before') return `${A} стоит раньше, чем ${people[c.b]}.`;
      if (c.type === 'right_before') return `${A} стоит сразу перед ${TVOR[people[c.b]]}.`;
      if (c.type === 'not_first') return `${A} не ${zh ? 'первая' : 'первый'}.`;
      return `${A} не ${zh ? 'последняя' : 'последний'}.`;
    };
    const solved = reshitPoryadok(n, chosen, people, clueText);
    if (!solved) continue;
    const last = rnd() < 0.5;
    const answer = people[order[last ? n - 1 : 0]];
    const vopros = last ? 'Кто стоит последним?' : 'Кто стоит первым?';
    return sborka('poryadok', 'Порядок и очередь', klass, seed, {
      condition: `${spisok(people)} стоят друг за другом в очереди в кассу. Первым считается тот, кто ближе всех к кассе. ${chosen.map(clueText).join(' ')} ${vopros}`,
      hint: `Нарисуйте пустые места по порядку (${n}) и под каждым вычёркивайте тех, кто там стоять не может.`,
      answer,
      prinyat: [ROD[answer]],
      options: shuffle([answer, ...shuffle(people.filter((x) => x !== answer), rnd).slice(0, 2)], rnd),
      steps: [...solved, `Порядок: ${order.map((p, i) => `${i + 1} – ${people[p]}`).join(', ')}. Ответ: ${answer}.`],
      verify: { n, clues: chosen },
    });
  }
}

/* ---------- Круги Эйлера ---------- */
export function checkEyler(total, a, b, both) {
  const onlyA = a - both;
  const onlyB = b - both;
  const neither = total - (onlyA + onlyB + both);
  return { onlyA, onlyB, both, neither, valid: onlyA >= 0 && onlyB >= 0 && both >= 0 && neither >= 0 };
}

const UVL = [
  ['футбол', 'шахматы', 'любят'],
  ['плавание', 'рисование', 'выбрали'],
  ['кино', 'театр', 'любят'],
  ['лыжи', 'коньки', 'выбрали'],
];

export function genEyler(klass = '3-4', seed = 1) {
  const rnd = createRng(seed);
  const [x, y, verb] = pick(UVL, rnd);
  const max = klass === '1-2' ? 4 : klass === '3-4' ? 8 : 12;
  const onlyA = int(2, max, rnd);
  const onlyB = int(2, max, rnd);
  const both = int(2, klass === '1-2' ? 3 : 7, rnd);
  const mode = pick(klass === '1-2' ? ['both', 'onlyA'] : ['both', 'onlyA', 'neither'], rnd);
  const neither = klass === '1-2' || mode === 'onlyA' ? 0 : int(1, 6, rnd);
  const a = onlyA + both;
  const b = onlyB + both;
  const total = onlyA + onlyB + both + neither;
  const ans = mode === 'both' ? both : mode === 'onlyA' ? onlyA : neither;
  const vsego = `В классе ${total} ${skl(total, 'ученик', 'ученика', 'учеников')}.`;
  const cond = mode === 'both'
    ? `${vsego} ${x[0].toUpperCase()}${x.slice(1)} ${verb} ${a} из них, ${y} – ${b}.${neither ? ` Не ${verb} ни то ни другое: ${neither}.` : ' Каждый выбрал хотя бы что-то одно из этих двух.'} Сколько учеников ${verb} и ${x}, и ${y}?`
    : mode === 'neither'
      ? `${vsego} ${x[0].toUpperCase()}${x.slice(1)} ${verb} ${a} из них, ${y} – ${b}, а и то и другое – ${both}. Сколько учеников не ${verb} ни ${x}, ни ${y}?`
      : `${vsego} Каждый выбрал ${x}, ${y} или и то и другое. ${x[0].toUpperCase()}${x.slice(1)} выбрали ${a} из них, оба увлечения – ${both}. Сколько учеников выбрали только ${x}?`;
  const steps = mode === 'both'
    ? [`Хоть что-то одно выбрали ${total} − ${neither} = ${total - neither} учеников.`, `Если сложить ${a} + ${b} = ${a + b}, то те, у кого оба увлечения, посчитаны дважды.`, `${a + b} − ${total - neither} = ${both}. Ответ: ${ans}.`]
    : mode === 'neither'
      ? [`Хоть что-то одно выбрали ${a} + ${b} − ${both} = ${a + b - both} учеников.`, `Остальные: ${total} − ${a + b - both} = ${neither}. Ответ: ${ans}.`]
      : [`${x[0].toUpperCase()}${x.slice(1)} выбрали ${a}, из них ${both} выбрали и ${y}.`, `Только ${x}: ${a} − ${both} = ${onlyA}. Ответ: ${ans}.`];
  return sborka('eyler', 'Круги Эйлера', klass, seed, {
    condition: cond,
    hint: 'Нарисуйте два пересекающихся круга и впишите известные числа. Кого мы считаем дважды, если складываем круги целиком?',
    answer: String(ans),
    prinyat: [],
    options: chislovye(ans, 0, rnd),
    steps,
    verify: { total, a, b, both, neither, mode, ans },
  });
}
