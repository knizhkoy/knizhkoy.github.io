// Сокращаем каждую дробь до следующего действия.
const abs = n => n < 0n ? -n : n;
function drob(n, d = 1n) {
  if (d < 0n) return drob(-n, -d);
  let a = abs(n), b = d;
  while (b) [a, b] = [b, a % b];
  return { n: n / a, d: d / a };
}
const znak = n => String(n).replace('-', '−');
function zapis({ n, d }) {
  if (d === 1n) return znak(n);
  if (1000000n % d) return znak(n) + '/' + d;
  return des({ n, d });
}
function des({ n, d }) {
  const s = ((abs(n) * 1000000n + d / 2n) / d).toString().padStart(7, '0');
  return (n < 0n && +s !== 0 ? '−' : '') + (s.slice(0,-6) + ',' + s.slice(-6)).replace(/0+$/, '').replace(/,$/, '');
}
function oshibka(i, t) {
  throw Object.assign(new Error(`Позиция ${i + 1}. ${t}`), { pos: i });
}
function oper(a, { t, i }, b) {
  if (t === '·') return drob(a.n*b.n, a.d*b.d);
  if (t === ':') {
    if (!b.n) oshibka(i, 'На ноль делить нельзя. Проверьте число или выражение после знака деления.');
    return drob(a.n*b.d, a.d*b.n);
  }
  return drob(a.n*b.d + (t === '+' ? b.n : -b.n)*a.d, a.d*b.d);
}
const zameny = { '-':'−', '–':'−', '*':'·', '×':'·', '/':':', '÷':':' };
const para = { '(':')', '[':']' };
const operand = q => q.n < 0n || zapis(q).includes('/') ? '(' + zapis(q) + ')' : zapis(q);

export function reshit(s) {
  if (s.length > 600) oshibka(600, 'Разбейте длинную запись на части до 600 знаков.');
  const tokeny = [], shagi = [];
  for (const m of s.matchAll(/\d+(?:[,.]\d+)?|\S/g)) {
    const i = m.index, t = zameny[m[0]] || m[0].replace('.', ',');
    if (/^\d/.test(t)) {
      const digits = t.replace(',', '');
      if (digits.length > 12) oshibka(i, 'В одном числе можно записать до 12 цифр.');
      tokeny.push({ t, i, q: drob(BigInt(digits), 10n ** BigInt(t.split(',')[1]?.length || 0)) });
    } else {
      if (!'+−·:()[]'.includes(t)) oshibka(i, t === ',' ? 'Запятую ставят между цифрами.' : 'Здесь нужны число, знак действия или скобка.');
      tokeny.push({ t, i });
    }
  }
  if (!tokeny.length) oshibka(0, 'Введите выражение, например 2 + 2 · 2.');
  let k = 0;
  // Сначала сворачиваем вложенные группы, затем две ступени внутри каждой группы.
  function gruppa(open) {
    const numbers = [], ops = [];
    let minus = false;
    if (tokeny[k]?.t === '−') { minus = true; k++; }
    while (true) {
      const u = tokeny[k], prev = tokeny[k-1];
      if (!u || ')]'.includes(u.t)) {
        if (u && !open) oshibka(u.i, 'Лишняя закрывающая скобка.');
        if (u && prev === open) oshibka(u.i, 'Пустые скобки. Впишите число или выражение.');
        if (!u && open && prev === open) oshibka(open.i, 'Допишите выражение и закройте скобку.');
        oshibka(prev?.i ?? 0, 'После знака нужно число или выражение в скобках.');
      }
      k++;
      let q = u.q;
      if (para[u.t]) q = gruppa(u);
      else if (!q) oshibka(u.i, prev && !para[prev.t] ? 'Два знака подряд. Уберите один или заключите отрицательное число в скобки.' : 'Начните с числа или скобки.');
      numbers.push(minus ? drob(-q.n,q.d) : q);
      minus = false;
      const op = tokeny[k];
      if (!op) {
        if (open) oshibka(open.i, `Не хватает закрывающей скобки «${para[open.t]}».`);
        break;
      }
      if (')]'.includes(op.t)) {
        if (!open) oshibka(op.i, 'Лишняя закрывающая скобка.');
        if (para[open.t] !== op.t) oshibka(op.i, `Закройте скобку знаком «${para[open.t]}».`);
        k++;
        break;
      }
      if (para[op.t] || op.q) oshibka(op.i, 'Пропущен знак действия. Для умножения поставьте «·».');
      ops.push(op);
      k++;
    }
    for (const level of ['·:', '+−']) {
      for (let j = 0; j < ops.length;) {
        if (!level.includes(ops[j].t)) { j++; continue; }
        const [op] = ops.splice(j, 1), a = numbers[j], b = numbers[j+1];
        const value = oper(a, op, b);
        numbers.splice(j, 2, value);
        op.nomer = shagi.length + 1;
        shagi.push({ a, b, op, value, text: `${operand(a)} ${op.t} ${operand(b)} = ${zapis(value)}` });
      }
    }
    return numbers[0];
  }
  const q = gruppa(), h = shagi[0];
  const r = { tokeny, shagi, q, otvet: zapis(q), decimal: des(q), drob: znak(q.n) + '/' + q.d };
  if (q.d !== 1n && shagi.length === 1 && h.op.t === ':' && h.a.d === 1n && h.b.d === 1n) {
    const d = abs(h.b.n), ost = (h.a.n % d + d) % d;
    r.ostatok = `${znak((h.a.n-ost)/h.b.n)} (ост. ${ost})`;
  }
  return r;
}

// Независимая проверка целочисленных заданий. Два стека и обычные числа.
// Время закрытия группы задаёт очередь скобок, затем учитываем ступень и позицию.
export function kontrol(s) {
  const nums = [], ops = [], order = [], groups = [{}];
  const priority = t => t === '+' || t === '−' ? 1 : 2;
  function take() {
    const t = ops.pop(), b = nums.pop(), a = nums.pop();
    const n = t === '+' ? a+b : t === '−' ? a-b : t === '·' ? a*b : a/b;
    if (!Number.isSafeInteger(n)) throw Error('Задание требует целого результата');
    nums.push(n);
  }
  for (const {0:t, index:i} of s.matchAll(/\d+|[^\s]/g)) {
    if (/^\d/.test(t)) nums.push(Number(t));
    else if ('(['.includes(t)) { ops.push('('); groups.push({}); }
    else if (')]'.includes(t)) {
      while (ops.length && ops[ops.length-1] !== '(') take();
      ops.pop();
      groups.pop().end = i;
    } else {
      while (ops.length && ops[ops.length-1] !== '(' && priority(ops[ops.length-1]) >= priority(t)) take();
      ops.push(t);
      order.push({ i, group: groups[groups.length-1], p: priority(t) });
    }
  }
  while (ops.length) take();
  groups[0].end = s.length;
  return { value: nums[0], order: order.sort((a,b) => a.group.end-b.group.end || b.p-a.p || a.i-b.i).map(x => x.i) };
}
export function provereno(s) {
  const r = reshit(s), check = kontrol(s);
  if (String(check.value) !== r.otvet.replace('−','-') || check.order.join() !== r.shagi.map(x => x.op.i).join()) throw Error('Проверьте задание ' + s);
  return r;
}

export const vidy = ['Какое действие первое', 'Расставь порядок', 'Чему равно', 'Расставь скобки'];
export function zadaniya(klass, vid, seed, count = 6) {
  let state = Number(seed) >>> 0;
  const pick = n => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return Math.floor(state / 4294967296 * n);
  };
  const set = [], used = new Set();
  for (let tries = 0; set.length < count && tries < 500; tries++) {
    const a = 3+pick(6), b = 2+pick(6), c = 2+pick(6), d = 2+pick(5);
    const n = 20 + pick(50), m = 120 + pick(170);
    let s, choices, goal;
    if (vid === 3) {
      // Можно изменить именно одну пару скобок. Сравниваем все варианты.
      const x = klass === 2 ? n : klass === 3 ? a : m;
      const other = set.length % 2;
      if (klass === 2) {
        const middle = other ? b+c : b, op = other ? '−' : '+';
        s = `${x} − ${middle} ${op} ${c}`;
        choices = [`(${x} − ${middle}) ${op} ${c}`, `${x} − (${middle} ${op} ${c})`];
      } else if (other) {
        const z = klass === 5 ? `(${c+d} − ${d})` : c;
        const first = klass === 3 ? n : m;
        s = `${first} − ${b} + ${z}`;
        choices = [`(${first} − ${b}) + ${z}`, `${first} − (${b} + ${z})`];
      } else {
        const z = klass === 5 ? `(${c} + ${a})` : c;
        s = `${x} + ${b} · ${z} + ${d}`;
        choices = [`(${x} + ${b}) · ${z} + ${d}`, `${x} + (${b} · ${z}) + ${d}`, `${x} + ${b} · (${z} + ${d})`];
      }
      const values = choices.map(t => provereno(t).otvet);
      goal = values[values.length === 2 ? 1 : pick(2) ? 0 : 2];
      if (new Set(values).size !== values.length || goal === provereno(s).otvet) continue;
    } else {
      const forms = {
        2: [`${n} − ${a} + ${b}`, `${n} − (${a} + ${c})`, `${a} + (${n} − ${d})`, `${n} − ${a} − ${b}`],
        3: [`${n} + ${a} · ${b}`, `${a*b} : ${b} · ${c}`, `${a} · (${b} + ${c})`, `${n} − ${a*b} : ${a}`],
        4: [`${m} − ${a*b} : ${a} · ${c}`, `${m} + (${n} − ${b}) · ${c}`, `${n*b} : ${b} + ${a} · ${c}`, `${m} − (${a*b} + ${b*c}) : ${b}`],
        5: [`${m} − [${a} · (${b} + ${c}) + ${d}]`, `[${a*b} + (${c} + ${d}) · ${b}] : ${b}`, `${m} + [${n} − (${b} + ${c})] · ${d}`, `${m} − [${n} + (${a*b} : ${b})] · 2`]
      };
      s = forms[klass][(set.length + pick(2)*2) % 4];
    }
    if (used.has(s)) continue;
    const answer = provereno(s);
    if (answer.q.n <= 0n || answer.shagi.some(h => h.value.n <= 0n)) continue;
    if (vid === 2 && answer.tokeny.some(u => u.t === answer.otvet)) continue;
    used.add(s);
    if (vid === 2) {
      goal = answer.otvet;
      const v = Number(goal);
      choices = [goal, String(v + b), String(v > c ? v-c : v+b+c)];
    }
    if (choices) {
      const correct = choices.findIndex(t => vid === 2 ? t === goal : kontrol(t).value === Number(goal));
      const [right] = choices.splice(correct, 1);
      const offset = vid === 3 && klass > 2 ? Math.floor(set.length/2) : set.length;
      choices.splice((offset + (Number(seed) >>> 0)) % (choices.length+1), 0, right);
    }
    set.push({ s, answer, choices, goal, vid });
  }
  if (set.length !== count) throw Error('Не удалось подобрать задания');
  return set;
}
