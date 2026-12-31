// Движок «Модуль числа»: точные вычисления на BigInt-дробях без eval.
import { abs, chislo, chislom, delit, drob, minus, plus, sravnit, tochno, umn } from './schet.js';

const NOL = drob(0n);
const MINUS_RE = /[−––‑]/g;

export const fmt = (x) => tochno(x);
export const modul = (x) => [abs(x[0]), x[1]];
export const rasstoyanie = (a, b) => modul(minus(a, b));
export const sravnitModuli = (a, b) => {
  const ma = modul(a);
  const mb = modul(b);
  return { ma, mb, znak: sravnit(a, b), znakMod: sravnit(ma, mb) };
};

const normZnak = (z) => ({ '<': '<', '<=': '≤', '≤': '≤', '>': '>', '>=': '≥', '≥': '≥', '=': '=' }[String(z).trim()] || null);

/** Снимает внешние |...| если они обрамляют всё выражение. */
function snatPalki(s) {
  const t = s.trim();
  if (!t.startsWith('|') || !t.endsWith('|')) return { vnutri: t, bylo: false };
  let gl = 0;
  for (let i = 0; i < t.length; i++) {
    if (t[i] === '|') {
      if (i < t.length - 1 && gl === 1 && t[i + 1] !== '|') {
        // Проверяем, не закрывается ли первая палка раньше конца
        const ost = t.slice(i + 1);
        if (/[+\-*/:·]/.test(ost)) return { vnutri: t, bylo: false };
      }
      gl = gl === 0 ? 1 : 0;
    }
  }
  return { vnutri: t.slice(1, -1).trim(), bylo: true };
}

/** Разбор простого арифметического выражения: +, -, *, ·, :, /, скобки и дроби. */
function tokenize(raw) {
  const s = String(raw).replace(MINUS_RE, '-').replace(/·/g, '*').replace(/×/g, '*').replace(/:/g, '/').trim();
  const tok = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) { i++; continue; }
    if ('+-*/()'.includes(ch)) { tok.push({ t: 'op', v: ch }); i++; continue; }
    if (/[\d.,]/.test(ch)) {
      let j = i;
      while (j < s.length && /[\d.,]/.test(s[j])) j++;
      const numStr = s.slice(i, j);
      const q = chislo(numStr);
      if (!q) return { oshibka: `Не понял число «${numStr}». Пишите целые, дроби через запятую (2,5) или через «/» (3/4).` };
      tok.push({ t: 'num', v: q });
      i = j;
      continue;
    }
    return { oshibka: `Непонятный знак «${ch}». Используйте цифры, +, −, ·, :, скобки и палки | |.` };
  }
  return { tok };
}

function evalTokens(tok) {
  let pos = 0;
  const peek = () => tok[pos];
  const next = () => tok[pos++];

  function parseExpr() {
    let val = parseTerm();
    if (val.oshibka) return val;
    while (peek() && peek().t === 'op' && (peek().v === '+' || peek().v === '-')) {
      const op = next().v;
      const right = parseTerm();
      if (right.oshibka) return right;
      val = { v: op === '+' ? plus(val.v, right.v) : minus(val.v, right.v) };
    }
    return val;
  }

  function parseTerm() {
    let val = parseUnary();
    if (val.oshibka) return val;
    while (peek() && peek().t === 'op' && (peek().v === '*' || peek().v === '/')) {
      const op = next().v;
      const right = parseUnary();
      if (right.oshibka) return right;
      if (op === '/') {
        if (right.v[0] === 0n) return { oshibka: 'На ноль делить нельзя.' };
        val = { v: delit(val.v, right.v) };
      } else {
        val = { v: umn(val.v, right.v) };
      }
    }
    return val;
  }

  function parseUnary() {
    if (peek() && peek().t === 'op' && (peek().v === '+' || peek().v === '-')) {
      const op = next().v;
      const r = parseUnary();
      if (r.oshibka) return r;
      return { v: op === '-' ? [-r.v[0], r.v[1]] : r.v };
    }
    return parsePrimary();
  }

  function parsePrimary() {
    const t = peek();
    if (!t) return { oshibka: 'Выражение не закончено.' };
    if (t.t === 'num') {
      next();
      // Смешанная дробь вида «1 1/2» (только если в исходной строке был пробел, здесь просто проверим целое)
      return { v: t.v };
    }
    if (t.t === 'op' && t.v === '(') {
      next();
      const val = parseExpr();
      if (val.oshibka) return val;
      if (!peek() || peek().v !== ')') return { oshibka: 'Не хватает закрывающей скобки.' };
      next();
      return val;
    }
    return { oshibka: 'Проверьте порядок знаков в выражении.' };
  }

  const res = parseExpr();
  if (res.oshibka) return res;
  if (pos < tok.length) return { oshibka: 'Проверьте знаки между числами.' };
  return res;
}

/** Вычисляет модуль числа или выражения вида «-5», «3 − 8», «|2/3 − 1|», «1 1/2». */
export function razborVyrazheniya(raw) {
  const s = String(raw ?? '').trim();
  if (!s) return { ok: false, oshibka: 'Впишите число или выражение, например: −7 или 3 − 8.' };
  if (s.length > 60) return { ok: false, oshibka: 'Выражение слишком длинное. Укоротите его до 60 знаков.' };
  const { vnutri, bylo } = snatPalki(s);
  if (!vnutri) return { ok: false, oshibka: 'Внутри | | пусто. Впишите число, например: |−5|.' };

  // Сначала пробуем разобрать как одно число (включая смешанную дробь «1 1/2» или «-2 3/4»)
  let odno = chislo(vnutri);
  let val = odno;
  let slozhnoe = false;

  if (!odno) {
    const tk = tokenize(vnutri);
    if (tk.oshibka) return { ok: false, oshibka: tk.oshibka };
    const ev = evalTokens(tk.tok);
    if (ev.oshibka) return { ok: false, oshibka: ev.oshibka };
    val = ev.v;
    slozhnoe = true;
  }

  const numVal = chislom(val);
  if (!Number.isFinite(numVal)) return { ok: false, oshibka: 'Число слишком большое для показа.' };

  const absVal = modul(val);
  const vStr = fmt(val);
  const aStr = fmt(absVal);
  const krasivoVnutri = vnutri.replace(MINUS_RE, '−').replace(/\*/g, '·');
  const st = [];
  if (slozhnoe) st.push(['Сначала считаем внутри модуля', `${krasivoVnutri} = ${vStr}`]);
  if (val[0] > 0n) st.push(['Знак числа', `${vStr} > 0, поэтому модуль равен самому числу: |${vStr}| = ${aStr}`]);
  else if (val[0] < 0n) st.push(['Знак числа', `${vStr} < 0, поэтому убираем минус: |${vStr}| = −(${vStr}) = ${aStr}`]);
  else st.push(['Знак числа', 'Число равно 0, его модуль тоже 0: |0| = 0']);
  st.push(['Смысл на прямой', `От точки ${vStr} до нуля ровно ${aStr} ${sklonEd(absVal)}.`]);

  return {
    ok: true,
    vnutri: val,
    znachenie: absVal,
    byloPalki: bylo,
    slozhnoe,
    iskhodnoe: `|${slozhnoe ? krasivoVnutri : vStr}|`,
    otvet: aStr,
    chisloVnutri: numVal,
    chisloAbs: Math.abs(numVal),
    shagi: st,
  };
}

function sklonEd(x) {
  if (x[1] !== 1n) return 'ед. отрезка';
  const n = Number(abs(x[0]) % 100n);
  const d = n % 10;
  if (n >= 11 && n <= 14) return 'единиц';
  if (d === 1) return 'единица';
  if (d >= 2 && d <= 4) return 'единицы';
  return 'единиц';
}

/** Красивая запись |ax + b| = c или |ax + b| < c. */
export function uravnenieTekst(a, b, c, znak = '=') {
  let left = '';
  if (a[0] !== 0n) {
    if (a[0] === 1n && a[1] === 1n) left = 'x';
    else if (a[0] === -1n && a[1] === 1n) left = '−x';
    else left = `${fmt(a)}x`;
  }
  if (b[0] !== 0n || !left) {
    if (!left) left = fmt(b);
    else if (b[0] > 0n) left += ` + ${fmt(b)}`;
    else left += ` − ${fmt(modul(b))}`;
  }
  const z = normZnak(znak) || '=';
  return `|${left}| ${z} ${fmt(c)}`;
}

/** Решает уравнение |ax + b| = c. */
export function reshitUravnenie(a, b, c) {
  const eq = uravnenieTekst(a, b, c, '=');
  const st = [['Условие', eq]];

  if (c[0] < 0n) {
    st.push(['Сравниваем правую часть с нулём', `${fmt(c)} < 0. Модуль числа не бывает отрицательным.`]);
    st.push(['Ответ', 'Корней нет.']);
    return { vid: 'net', korni: [], zapis: 'корней нет', prichina: 'модуль не бывает отрицательным', eq, shagi: st };
  }

  if (a[0] === 0n) {
    const mb = modul(b);
    if (sravnit(mb, c) === 0) {
      st.push(['Убираем x', `При a = 0 слева стоит |${fmt(b)}| = ${fmt(mb)}, справа ${fmt(c)}. Равенство верное для любого x.`]);
      st.push(['Ответ', 'x – любое число.']);
      return { vid: 'vse', korni: null, zapis: 'любое число', eq, shagi: st };
    }
    st.push(['Убираем x', `При a = 0 слева стоит |${fmt(b)}| = ${fmt(mb)}, справа ${fmt(c)}. Равенство неверное.`]);
    st.push(['Ответ', 'Корней нет.']);
    return { vid: 'net', korni: [], zapis: 'корней нет', prichina: `|${fmt(b)}| ≠ ${fmt(c)}`, eq, shagi: st };
  }

  if (c[0] === 0n) {
    const x = delit([-b[0], b[1]], a);
    st.push(['Модуль равен нулю', 'Значит, выражение внутри модуля тоже равно нулю.']);
    if (b[0] !== 0n || a[0] !== a[1]) {
      st.push(['Решаем уравнение', `${uravnenieTekst(a, b, NOL).replace(/\|/g, '')}`]);
      st.push(['Находим x', `x = ${fmt(x)}`]);
    } else {
      st.push(['Находим x', `x = 0`]);
    }
    return { vid: 'odin', korni: [x], zapis: `x = ${fmt(x)}`, eq, shagi: st };
  }

  const r1 = delit(minus(c, b), a);
  const r2 = delit(minus([-c[0], c[1]], b), a);
  const korni = sravnit(r1, r2) <= 0 ? [r1, r2] : [r2, r1];

  const vnutriStr = uravnenieTekst(a, b, c, '=').match(/\|([^|]+)\|/)?.[1] ?? 'x';
  st.push(['Раскрываем модуль', `Правая часть больше нуля, поэтому два случая: ${vnutriStr} = ${fmt(c)}; ${vnutriStr} = ${fmt([-c[0], c[1]])}.`]);
  if (a[0] === a[1] && b[0] === 0n) {
    st.push(['Ответ', `x₁ = ${fmt(korni[0])}; x₂ = ${fmt(korni[1])}`]);
  } else {
    st.push(['Первый случай', `${vnutriStr} = ${fmt(c)} ⇒ x = ${fmt(r1)}`]);
    st.push(['Второй случай', `${vnutriStr} = ${fmt([-c[0], c[1]])} ⇒ x = ${fmt(r2)}`]);
    st.push(['Ответ', `x₁ = ${fmt(korni[0])}; x₂ = ${fmt(korni[1])}`]);
  }
  return { vid: 'dva', korni, zapis: `x₁ = ${fmt(korni[0])}; x₂ = ${fmt(korni[1])}`, eq, shagi: st };
}

/** Решает неравенство |ax + b| < c (≤, >, ≥). */
export function reshitNeravenstvo(a, b, znak, c) {
  const z = normZnak(znak);
  if (!z || z === '=') return { oshibka: 'Выберите знак: <, ≤, > или ≥.' };
  const eq = uravnenieTekst(a, b, c, z);
  const st = [['Условие', eq]];
  const vkl = z === '≤' || z === '≥';
  const menshe = z === '<' || z === '≤';

  if (a[0] === 0n) {
    const mb = modul(b);
    const cmp = sravnit(mb, c);
    const da = z === '<' ? cmp < 0 : z === '≤' ? cmp <= 0 : z === '>' ? cmp > 0 : cmp >= 0;
    st.push(['Убираем x', `При a = 0 слева стоит |${fmt(b)}| = ${fmt(mb)}, справа ${fmt(c)}. Неравенство ${da ? 'верное' : 'неверное'}.`]);
    st.push(['Ответ', da ? 'x ∈ (−∞; +∞)' : 'Решений нет.']);
    return {
      vid: da ? 'vse' : 'net',
      intervaly: da ? [{ ot: null, do: null, otVkl: false, doVkl: false }] : [],
      zapis: da ? 'x – любое число; (−∞; +∞)' : 'решений нет',
      eq,
      shagi: st,
    };
  }

  if (c[0] < 0n) {
    if (menshe) {
      st.push(['Сравниваем с нулём', `Модуль не бывает отрицательным, поэтому он не может быть ${z === '<' ? 'меньше' : 'меньше или равен'} ${fmt(c)}.`]);
      st.push(['Ответ', 'Решений нет.']);
      return { vid: 'net', intervaly: [], zapis: 'решений нет', prichina: 'модуль не бывает отрицательным', eq, shagi: st };
    }
    st.push(['Сравниваем с нулём', `Модуль всегда не меньше 0, а значит всегда больше ${fmt(c)}.`]);
    st.push(['Ответ', 'x – любое число; (−∞; +∞)']);
    return { vid: 'vse', intervaly: [{ ot: null, do: null, otVkl: false, doVkl: false }], zapis: 'x – любое число; (−∞; +∞)', eq, shagi: st };
  }

  if (c[0] === 0n) {
    const x0 = delit([-b[0], b[1]], a);
    if (z === '<') {
      st.push(['Сравниваем с нулём', 'Модуль не бывает меньше нуля.']);
      st.push(['Ответ', 'Решений нет.']);
      return { vid: 'net', intervaly: [], zapis: 'решений нет', prichina: 'модуль не бывает меньше 0', eq, shagi: st };
    }
    if (z === '≤') {
      st.push(['Сравниваем с нулём', 'Модуль не бывает меньше нуля, но может быть равен нулю.']);
      st.push(['Находим x', `x = ${fmt(x0)}`]);
      return { vid: 'tochka', intervaly: [{ ot: x0, do: x0, otVkl: true, doVkl: true }], tochka: x0, zapis: `x = ${fmt(x0)}`, eq, shagi: st };
    }
    if (z === '≥') {
      st.push(['Сравниваем с нулём', 'Модуль любого числа не меньше нуля.']);
      st.push(['Ответ', 'x – любое число; (−∞; +∞)']);
      return { vid: 'vse', intervaly: [{ ot: null, do: null, otVkl: false, doVkl: false }], zapis: 'x – любое число; (−∞; +∞)', eq, shagi: st };
    }
    // z === '>'
    st.push(['Сравниваем с нулём', `Модуль больше нуля везде, кроме точки, где выражение внутри равно нулю: x ≠ ${fmt(x0)}.`]);
    st.push(['Ответ', `(−∞; ${fmt(x0)}) ∪ (${fmt(x0)}; +∞)`]);
    return {
      vid: 'vse_krome',
      intervaly: [
        { ot: null, do: x0, otVkl: false, doVkl: false },
        { ot: x0, do: null, otVkl: false, doVkl: false },
      ],
      tochka: x0,
      zapis: `(−∞; ${fmt(x0)}) ∪ (${fmt(x0)}; +∞)`,
      eq,
      shagi: st,
    };
  }

  // c > 0
  const r1 = delit(minus([-c[0], c[1]], b), a);
  const r2 = delit(minus(c, b), a);
  const [x1, x2] = sravnit(r1, r2) <= 0 ? [r1, r2] : [r2, r1];
  const vnutriStr = eq.match(/\|([^|]+)\|/)?.[1] ?? 'x';

  if (menshe) {
    const skL = vkl ? '[' : '(';
    const skP = vkl ? ']' : ')';
    const zapis = `${skL}${fmt(x1)}; ${fmt(x2)}${skP}`;
    st.push(['Раскрываем модуль', `${fmt([-c[0], c[1]])} ${z} ${vnutriStr} ${z} ${fmt(c)}`]);
    if (a[0] !== a[1] || b[0] !== 0n) {
      st.push(['Выражаем x', `${fmt(x1)} ${z} x ${z} ${fmt(x2)}`]);
    }
    st.push(['Ответ', `x ∈ ${zapis}`]);
    return {
      vid: 'otrezok',
      intervaly: [{ ot: x1, do: x2, otVkl: vkl, doVkl: vkl }],
      korni: [x1, x2],
      zapis,
      eq,
      shagi: st,
    };
  }

  const skL = vkl ? ']' : ')';
  const skP = vkl ? '[' : '(';
  const zapis = `(−∞; ${fmt(x1)}${skL} ∪ ${skP}${fmt(x2)}; +∞)`;
  st.push(['Раскрываем модуль', `Два случая: ${vnutriStr} ${z === '>' ? '<' : '≤'} ${fmt([-c[0], c[1]])}; ${vnutriStr} ${z} ${fmt(c)}.`]);
  if (a[0] !== a[1] || b[0] !== 0n) {
    st.push(['Выражаем x', `x ${z === '>' ? '<' : '≤'} ${fmt(x1)}; x ${z} ${fmt(x2)}`]);
  }
  st.push(['Ответ', `x ∈ ${zapis}`]);
  return {
    vid: 'luchi',
    intervaly: [
      { ot: null, do: x1, otVkl: false, doVkl: vkl },
      { ot: x2, do: null, otVkl: vkl, doVkl: false },
    ],
    korni: [x1, x2],
    zapis,
    eq,
    shagi: st,
  };
}
