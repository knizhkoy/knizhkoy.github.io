// Действия с дробями по шагам. Считает на целых числах любой длины, без округления.
// Запись решения – строки из кусочков: слово, { c, z } – дробь, { w, c, z } – смешанное число. Минус всегда отдельным кусочком.
// reshit(строка) → { shagi: [{ chto, stroki, poyasnenie }], zapis: строки для тетради, otvet, desyatichnaya }.
const nevozmozhno = (t) => { throw new Error(t); };
const abs = (n) => (n < 0n ? -n : n);
export const nod = (a, b) => { a = abs(a); b = abs(b); while (b) [a, b] = [b, a % b]; return a; };
const nok = (a, b) => (a / nod(a, b)) * b;
const desyat = (k) => 10n ** BigInt(k);
const NOL = 'На ноль делить нельзя.';
const ZNAM = 'Знаменатель дроби не может быть равен нулю.';

/** Число: n/d, d > 0. s – записано целым или смешанным, а не неправильной дробью. */
const chislo = (n, d = 1n, s = d === 1n) => (d < 0n ? { n: -n, d: -d, s } : { n, d, s });
const sokr = (q) => { const g = nod(q.n, q.d) || 1n; return chislo(q.n / g, q.d / g, q.s || q.d === g); };

/* ---------- Запись ---------- */
const minus = (n) => (n < 0n ? ['−'] : []);
const drob = (n, d) => (d === 1n ? [...minus(n), String(abs(n))] : [...minus(n), { c: String(abs(n)), z: String(d) }]);
const smesh = (n, d) => { const [a, w, c] = [abs(n), abs(n) / d, abs(n) % d]; return c === 0n ? [...minus(n), String(w)] : w === 0n ? drob(n, d) : [...minus(n), { w: String(w), c: String(c), z: String(d) }]; };
const vid = (q) => (q.s ? smesh(q.n, q.d) : drob(q.n, q.d));
const vSkobkah = (r) => (r[0] === '−' ? ['(', ...r, ')'] : r);
const cherez = (ryad, mezhdu) => ryad.flatMap((r, i) => (i ? [mezhdu, ...r] : r));
const ravno = (...ryad) => cherez(ryad, ' = ');
const ZNAK = { '+': ' + ', '-': ' − ', '*': ' · ', '/': ' : ' };
const para = (a, op, b) => [...a, ZNAK[op], ...vSkobkah(b)];

/** Десятичная запись; повторяющиеся цифры – в скобках. */
export function vDesyatichnuyu(c, z) {
  let [n, d] = [BigInt(c), BigInt(z)];
  if (!d) nevozmozhno(ZNAM);
  ({ n, d } = sokr(chislo(n, d)));
  const znak = n < 0n ? '−' : ''; n = abs(n);
  let ost = n % d; const celoe = `${znak}${n / d}`;
  if (!ost) return celoe;
  const bylo = new Map(); let cifry = '';
  while (ost) {
    if (bylo.has(ost)) { const k = bylo.get(ost); return `${celoe},${cifry.slice(0, k)}(${cifry.slice(k)})`; }
    if (cifry.length > 400) return `${celoe},${cifry.slice(0, 30)}…`;
    bylo.set(ost, cifry.length); ost *= 10n; cifry += ost / d; ost %= d;
  }
  return `${celoe},${cifry}`;
}

/* ---------- Разбор примера ---------- */
const KLYUCHI = { '+': '+', '-': '-', '−': '-', '–': '-', '*': '*', '·': '*', '×': '*', ':': '/', '÷': '/', '/': '/', '(': '(', ')': ')' };
function razobrat(vvod) {
  if (typeof vvod !== 'string' || !vvod.trim()) nevozmozhno('Введите пример, например 1/2 + 1/3.');
  if (vvod.length > 200) nevozmozhno('Пример слишком длинный.');
  const t = []; let i = 0; let des = false; let obyk = false;
  while (i < vvod.length) {
    const hvost = vvod.slice(i); let m;
    if ((m = hvost.match(/^\s+/)));
    else if ((m = hvost.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)(?![\d.,])/))) {
      const [w, c, z] = m.slice(1).map(BigInt);
      if (!z) nevozmozhno(ZNAM);
      if (c >= z) nevozmozhno('В смешанном числе дробная часть должна быть меньше единицы.');
      obyk = true; t.push({ vid: 'chislo', q: chislo(w * z + c, z, true) });
    } else if ((m = hvost.match(/^(\d+)\s*\/\s*(\d+)(?![\d.,])/))) {
      const [c, z] = m.slice(1).map(BigInt);
      if (!z) nevozmozhno(ZNAM);
      obyk = true; t.push({ vid: 'chislo', q: chislo(c, z, false) });
    } else if ((m = hvost.match(/^(\d*)[.,](\d+)/))) { des = true; t.push({ vid: 'chislo', des: `${m[1] || '0'},${m[2]}`, znakov: m[2].length, q: chislo(BigInt(m[1] + m[2]), desyat(m[2].length), false) }); }
    else if ((m = hvost.match(/^\d+/))) t.push({ vid: 'chislo', q: chislo(BigInt(m[0])) });
    else if (KLYUCHI[hvost[0]]) { t.push({ vid: KLYUCHI[hvost[0]] }); m = [hvost[0]]; }
    else nevozmozhno(`Не понимаю знак «${hvost[0]}». Можно вводить цифры, скобки и знаки + − · : /`);
    i += m[0].length;
  }
  t.push({ vid: 'konec' });
  let k = 0; const teper = () => t[k].vid;
  const ryad = (znaki, chast) => { let a = chast(); while (znaki.includes(teper())) { const op = t[k++].vid; a = { op, a, b: chast() }; } return a; };
  const summa = () => ryad('+-', () => ryad('*/', odno));
  function odno() {
    if (teper() === '+' || teper() === '-') { const m = t[k++].vid === '-'; const a = odno(); return m ? { op: 'neg', a } : a; }
    if (teper() === 'chislo') return t[k++];
    if (teper() !== '(') nevozmozhno(teper() === ')' ? 'Лишняя закрывающая скобка или нет числа перед ней.' : 'Не хватает числа.');
    k++; const a = summa();
    if (teper() !== ')') nevozmozhno('Не хватает закрывающей скобки.');
    k++; return { op: '()', a };
  }
  const derevo = summa();
  if (teper() !== 'konec') nevozmozhno(teper() === ')' ? 'Лишняя закрывающая скобка.' : 'Между числами нужен знак действия.');
  return { derevo, des: des && !obyk };
}
const deystviy = (u) => (u.vid ? 0 : deystviy(u.a) + (u.b ? 1 + deystviy(u.b) : 0));

/* ---------- Шаги ---------- */
const shag = (h, chto, stroki, poyasnenie) => h.shagi.push({ chto, stroki, poyasnenie });
/** Сократить готовый ответ, а в конце примера ещё и выделить целую часть. cep – цепочка равенств для тетради. */
function itog(q, h, cep) {
  const g = nod(q.n, q.d);
  if (g > 1n) { const r = sokr(q); shag(h, q.s && abs(q.n) > q.d ? 'Сокращаем дробную часть' : 'Сокращаем дробь', [ravno(vid(q), vid(r))], `Числитель и знаменатель делим на ${g}.`); q = r; cep.push(vid(q)); }
  if (h.k >= h.vsego && !q.s && abs(q.n) > q.d && q.d > 1n) {
    const n = abs(q.n); q = { ...q, s: true };
    shag(h, 'Выделяем целую часть', [ravno(drob(q.n, q.d), vid(q))], `${n} : ${q.d} = ${n / q.d} (остаток ${n % q.d}). Частное – это целая часть, остаток – новый числитель.`); cep.push(vid(q));
  }
  return q;
}
/** Смешанные числа записать неправильными дробями. */
function vNepravilnye(a, b, h, cep, op) {
  const stroki = [a, b].filter((q) => q.s && q.d > 1n && abs(q.n) > q.d).map((q) => [...vid(q), ' = ', ...minus(q.n), { c: `${abs(q.n) / q.d} · ${q.d} + ${abs(q.n) % q.d}`, z: String(q.d) }, ' = ', ...drob(q.n, q.d)]);
  const [x, y] = [a, b].map((q) => ({ ...q, s: q.d === 1n }));
  if (stroki.length) { shag(h, 'Записываем неправильными дробями', stroki, 'Целую часть умножаем на знаменатель и прибавляем числитель. Знаменатель не меняется.'); cep.push(para(vid(x), op, vid(y))); }
  return [x, y];
}
const mnozhiteli = (a, b, d) => { const [f, g] = [d / a.d, d / b.d]; const t = [f > 1n && a.d > 1n ? `у первой дроби умножаем на ${f}` : '', g > 1n && b.d > 1n ? `у второй на ${g}` : ''].filter(Boolean); return t.length ? `Числитель и знаменатель ${t.join(', ')}.`.replace(/знаменатель у второй на/, 'знаменатель у второй дроби умножаем на') : ''; };
/** Целые и дробные части отдельно: числа неотрицательные, для вычитания a ≥ b. */
function poChastyam(a, b, op, h, cep) {
  const d = nok(a.d, b.d); const slovo = op === '+' ? 'Складываем' : 'Вычитаем';
  let [wa, wb, ca, cb] = [a.n / a.d, b.n / b.d, (a.n % a.d) * (d / a.d), (b.n % b.d) * (d / b.d)];
  const zap = (w, c) => (c === 0n ? [String(w)] : w === 0n ? [{ c: String(c), z: String(d) }] : [{ w: String(w), c: String(c), z: String(d) }]);
  if (a.d !== b.d && ca && cb) {
    shag(h, 'Находим общий знаменатель', [[a, wa, ca], [b, wb, cb]].filter(([q]) => q.d !== d).map(([q, w, c]) => ravno(vid({ ...q, s: true }), zap(w, c))), `Наименьший общий знаменатель чисел ${a.d} и ${b.d} – ${d}. ${mnozhiteli(a, b, d)}`);
    cep.push(para(zap(wa, ca), op, zap(wb, cb)));
  }
  if (op === '-' && ca < cb) {
    const bylo = zap(wa, ca); wa--; ca += d;
    shag(h, 'Занимаем одну целую', [ravno(bylo, zap(wa, ca))], `${ca === d ? 'Дробной части нет' : `Из ${ca - d}/${d} нельзя вычесть ${cb}/${d}`}, поэтому берём одну целую и записываем её как ${d}/${d}.`);
    cep.push(para(zap(wa, ca), op, zap(wb, cb)));
  }
  const [w, c] = op === '+' ? [wa + wb, ca + cb] : [wa - wb, ca - cb];
  shag(h, `${slovo} целые и дробные части`, [...(wa && wb ? [ravno([`${wa}${ZNAK[op]}${wb}`], [String(w)])] : []), ...(ca && cb ? [ravno(para(zap(0n, ca), op, zap(0n, cb)), c ? zap(0n, c) : ['0'])] : []), ...(!(wa && wb) && !(ca && cb) ? [ravno(para(zap(wa, ca), op, zap(wb, cb)), zap(w, c))] : [])], ca && cb ? 'Целые отдельно, дробные отдельно. Знаменатель не меняется.' : 'Дробная часть есть только у одного числа, её просто дописываем.');
  cep.push(zap(w, c));
  if (c >= d) { const r = zap(w + c / d, c % d); shag(h, 'Выделяем целую часть', [ravno(zap(w, c), r)], c === d ? `${c}/${d} – это ещё одна целая.` : `В дроби ${c}/${d} есть целая: ${c}/${d} = 1 ${c - d}/${d}. Прибавляем её к целой части.`); cep.push(r); }
  return itog(chislo(w * d + c, d, true), h, cep);
}
function slozhit(a, b, op, h, cep) {
  if (a.d === 1n && b.d === 1n) { const n = op === '+' ? a.n + b.n : a.n - b.n; shag(h, op === '+' ? 'Складываем' : 'Вычитаем', [ravno(para(vid(a), op, vid(b)), vid(chislo(n)))], 'Здесь целые числа, дробей нет.'); cep.push(vid(chislo(n))); return chislo(n); }
  if (a.n >= 0n && b.n >= 0n && (a.s || b.s)) {
    if (op === '+' || a.n * b.d >= b.n * a.d) return poChastyam(a, b, op, h, cep);
    shag(h, 'Определяем знак', [ravno(para(vid(a), '-', vid(b)), ['−(', ...para(vid(b), '-', vid(a)), ')'])], 'Вычитаемое больше уменьшаемого, поэтому ответ отрицательный. Вычитаем из большего меньшее и ставим минус.');
    const vnutri = [para(vid(b), '-', vid(a))]; const q = poChastyam(b, a, '-', h, vnutri);
    cep.push(...vnutri.map((r) => ['−(', ...r, ')']).slice(0, 1), vid({ ...q, n: -q.n })); return { ...q, n: -q.n };
  }
  [a, b] = vNepravilnye(a, b, h, cep, op);
  const d = nok(a.d, b.d); const [x, y] = [a.n * (d / a.d), b.n * (d / b.d)]; const n = op === '+' ? x + y : x - y;
  if (a.d !== b.d) {
    shag(h, 'Находим общий знаменатель', [[a, x], [b, y]].filter(([q]) => q.d !== d).map(([q, c]) => ravno(drob(q.n, q.d), drob(c, d))), `Наименьший общий знаменатель чисел ${a.d} и ${b.d} – ${d}. ${mnozhiteli(a, b, d)}`);
    cep.push(para(drob(x, d), op, drob(y, d)));
  }
  shag(h, op === '+' ? 'Складываем числители' : 'Вычитаем числители', [ravno(para(drob(x, d), op, drob(y, d)), n ? drob(n, d) : ['0'])], `Знаменатель ${d} остаётся прежним.`);
  if (!n) { cep.push(['0']); return chislo(0n); }
  cep.push(drob(n, d));
  return itog(chislo(n, d, false), h, cep);
}
function umnozhit(a, b, h, cep, perevod = true) {
  if (a.d === 1n && b.d === 1n) { shag(h, 'Умножаем', [ravno(para(vid(a), '*', vid(b)), vid(chislo(a.n * b.n)))], 'Здесь целые числа, дробей нет.'); cep.push(vid(chislo(a.n * b.n))); return chislo(a.n * b.n); }
  if (perevod) [a, b] = vNepravilnye(a, b, h, cep, '*');
  const znak = (a.n < 0n) !== (b.n < 0n) ? -1n : 1n; const [n1, n2] = [abs(a.n), abs(b.n)];
  if (!n1 || !n2) { shag(h, 'Умножаем на ноль', [ravno(para(vid(a), '*', vid(b)), ['0'])], 'Если один из множителей равен нулю, произведение равно нулю.'); cep.push(['0']); return chislo(0n); }
  const proizv = (p, q) => (p === 1n && q === 1n ? '1' : q === 1n && p > 1n ? String(p) : p === 1n ? String(q) : `${p} · ${q}`);
  const cherta = (p, q, r, s) => [...(znak < 0n ? ['−'] : []), ...(r * s === 1n ? [proizv(p, q)] : [{ c: `${p} · ${q}`, z: proizv(r, s) }])];
  cep.push(cherta(n1, n2, a.d, b.d));
  let [p, q, r, s] = [n1, n2, a.d, b.d]; const chem = [];
  // Любой числитель можно сократить с любым знаменателем
  for (const [i, j] of [[0, 1], [1, 0], [0, 0], [1, 1]]) { const [x, y] = [i ? q : p, j ? s : r]; const g = nod(x, y); if (g > 1n) { chem.push(`${x} и ${y} на ${g}`); if (i) q /= g; else p /= g; if (j) s /= g; else r /= g; } }
  if (chem.length) { shag(h, 'Сокращаем до умножения', [ravno(cherta(n1, n2, a.d, b.d), cherta(p, q, r, s))], `Сокращаем ${chem.join(', ')}. Так числа будут меньше.`); }
  const v = chislo(znak * p * q, r * s, r * s === 1n);
  const seychas = cherta(p, q, r, s);
  if (JSON.stringify(seychas) !== JSON.stringify(drob(v.n, v.d))) shag(h, 'Умножаем числители и знаменатели', [chem.length ? ravno(seychas, drob(v.n, v.d)) : ravno(para(vid(a), '*', vid(b)), seychas, drob(v.n, v.d))], 'Числитель умножаем на числитель, знаменатель на знаменатель. Общий знаменатель здесь не нужен.');
  if (JSON.stringify(cep.at(-1)) !== JSON.stringify(drob(v.n, v.d))) cep.push(drob(v.n, v.d));
  return itog(v, h, cep);
}
function razdelit(a, b, h, cep) {
  if (!b.n) nevozmozhno(NOL);
  if (a.d === 1n && b.d === 1n) {
    if (a.n % b.n === 0n) { const q = chislo(a.n / b.n); shag(h, 'Делим', [ravno(para(vid(a), '/', vid(b)), vid(q))], 'Здесь делится без остатка.'); cep.push(vid(q)); return q; }
    const q = chislo(a.n, b.n, false); shag(h, 'Записываем деление дробью', [ravno(para(vid(a), '/', vid(b)), drob(q.n, q.d))], 'Делимое пишем в числитель, делитель в знаменатель.'); cep.push(drob(q.n, q.d)); return itog(q, h, cep);
  }
  [a, b] = vNepravilnye(a, b, h, cep, '/');
  const o = chislo(b.d, b.n, false); o.s = o.d === 1n;
  shag(h, 'Заменяем деление умножением на обратную дробь', [ravno(para(drob(a.n, a.d), '/', drob(b.n, b.d)), para(drob(a.n, a.d), '*', drob(o.n, o.d)))], 'Первое число не трогаем, а у делителя меняем местами числитель и знаменатель.');
  cep.push(para(drob(a.n, a.d), '*', drob(o.n, o.d)));
  return umnozhit(a, o, h, cep, false);
}

/* ---------- Только десятичные дроби ---------- */
const desZapis = (q) => vDesyatichnuyu(q.n, q.d);
const znakov = (q) => { const t = desZapis(q); return t.includes('(') || t.includes('…') ? null : (t.split(',')[1] ?? '').length; };
const sNulyami = (n, k) => { const t = String(abs(n)).padStart(k + 1, '0'); return `${n < 0n ? '−' : ''}${k ? `${t.slice(0, -k)},${t.slice(-k)}` : t}`; };
function desyatichnye(a, b, op, h, cep) {
  if (op === '/' && !b.n) nevozmozhno(NOL);
  const r = sokr(op === '+' ? chislo(a.n * b.d + b.n * a.d, a.d * b.d) : op === '-' ? chislo(a.n * b.d - b.n * a.d, a.d * b.d) : op === '*' ? chislo(a.n * b.n, a.d * b.d) : chislo(a.n * b.d, a.d * b.n));
  const [ka, kb] = [znakov(a), znakov(b)]; const T = (q) => [desZapis(q)]; const vsyo = (x, y) => para([x], op, [y]);
  const pishem = (x) => (x.startsWith('−') ? ['−', x.slice(1)] : [x]);
  if (ka === null || kb === null) shag(h, 'Считаем', [ravno(para(pishem(desZapis(a)), op, pishem(desZapis(b))), T(r))], 'Цифры в скобках повторяются бесконечно, ответ точный.');
  else if (op === '+' || op === '-') {
    const k = Math.max(ka, kb); const [x, y] = [(a.n * desyat(k)) / a.d, (b.n * desyat(k)) / b.d];
    shag(h, op === '+' ? 'Складываем разряд под разрядом' : 'Вычитаем разряд под разрядом', [ravno(para(pishem(sNulyami(x, k)), op, pishem(sNulyami(y, k))), [sNulyami(op === '+' ? x + y : x - y, k)])], ka === kb ? 'Запятую пишем под запятой.' : 'Дописываем справа нули, чтобы знаков после запятой было поровну. Запятую пишем под запятой.');
  } else if (op === '*') {
    const [x, y] = [(a.n * desyat(ka)) / a.d, (b.n * desyat(kb)) / b.d];
    shag(h, 'Умножаем, не глядя на запятые', [ravno(para(minusom(x), '*', minusom(y)), minusom(x * y))], 'Запятые пока не замечаем.');
    shag(h, 'Ставим запятую', [ravno(para(pishem(desZapis(a)), '*', pishem(desZapis(b))), ...(sNulyami(x * y, ka + kb) !== desZapis(r) ? [[sNulyami(x * y, ka + kb)]] : []), T(r))], `В множителях вместе знаков после запятой: ${ka + kb}. Столько же цифр отделяем справа в ответе${sNulyami(x * y, ka + kb) !== desZapis(r) ? ', а нули на конце убираем' : ''}.`);
  } else {
    const [x, y] = [sokr(chislo(a.n * desyat(kb), a.d)), sokr(chislo(b.n * desyat(kb), b.d))];
    if (kb) { shag(h, 'Переносим запятую', [ravno(vsyo(desZapis(a), desZapis(b)), vsyo(desZapis(x), desZapis(y)))], `Делитель должен стать целым. Переносим запятую вправо в обоих числах, знаков: ${kb}.`); cep.push(vsyo(desZapis(x), desZapis(y))); }
    shag(h, 'Делим', [ravno(vsyo(desZapis(x), desZapis(y)), T(r))], desZapis(r).includes('(') ? 'Деление не заканчивается: цифры в скобках повторяются.' : 'Делим столбиком. Когда закончится целая часть делимого, ставим в ответе запятую.');
  }
  cep.push(T(r));
  return r;
}
const minusom = (n) => [...minus(n), String(abs(n))];

/* ---------- Решение ---------- */
function vychislit(u, h) {
  if (u.vid) {
    if (!u.des || h.des) return u.q;
    const r = sokr(u.q); r.s = r.d === 1n;
    shag(h, `Записываем ${u.des} обыкновенной дробью`, [ravno([u.des], drob(u.q.n, u.q.d), ...(nod(u.q.n, u.q.d) > 1n ? [drob(r.n, r.d)] : []))], `Знаков после запятой: ${u.znakov}, поэтому в знаменателе ${desyat(u.znakov)}.${nod(u.q.n, u.q.d) > 1n ? ' Сразу сокращаем.' : ''}`);
    h.zapis.push(ravno([u.des], drob(r.n, r.d)));
    return r;
  }
  if (u.op === '()') return vychislit(u.a, h);
  const a = vychislit(u.a, h);
  if (u.op === 'neg') return { ...a, n: -a.n };
  const b = vychislit(u.b, h);
  h.k++;
  const pokaz = (q) => (h.des ? (q.n < 0n ? ['−', desZapis({ ...q, n: -q.n })] : [desZapis(q)]) : vid(q));
  const cep = [para(pokaz(a), u.op, pokaz(b))];
  if (h.vsego > 1) shag(h, `Действие ${h.k}`, [cep[0]], { '+': 'Складываем.', '-': 'Вычитаем.', '*': 'Умножаем.', '/': 'Делим.' }[u.op]);
  const r = h.des ? desyatichnye(a, b, u.op, h, cep) : u.op === '*' ? umnozhit(a, b, h, cep) : u.op === '/' ? razdelit(a, b, h, cep) : slozhit(a, b, u.op, h, cep);
  h.zapis.push([...(h.vsego > 1 ? [`${h.k}) `] : []), ...ravno(...cep)]);
  return r;
}
const gotovo = (q, h) => { const r = sokr(q); return { shagi: h.shagi, zapis: h.zapis, otvet: h.des ? minusom(0n).slice(1).concat(desZapis(r)) : smesh(r.n, r.d), desyatichnaya: desZapis(r) }; };

export function reshit(vvod) {
  const { derevo, des } = razobrat(vvod);
  const h = { shagi: [], zapis: [], vsego: deystviy(derevo), k: 0, des };
  let q = vychislit(derevo, h);
  if (!h.vsego) {
    if (des) return izDesyatichnoy(vvod);
    const cep = [vid(q)]; const bylo = h.shagi.length; q = itog(q, h, cep);
    if (h.shagi.length === bylo) shag(h, 'Сокращать нечего', [vid(q)], q.d === 1n ? 'Это целое число.' : 'У числителя и знаменателя нет общих делителей, кроме 1.');
    h.zapis.push(ravno(...cep));
  } else if (!des) { const cep = [vid(q)]; const r = itog(q, h, cep); if (cep.length > 1) h.zapis.push(ravno(...cep)); q = r; }
  return gotovo(q, h);
}
/** Десятичную дробь, в том числе с периодом в скобках, – в обыкновенную. */
export function izDesyatichnoy(vvod) {
  const t = String(vvod).trim().replace(/[−–]/g, '-').replace('.', ',');
  const m = t.match(/^(-?)(\d*)(?:,(\d*)(?:\((\d+)\))?)?$/);
  if (!m || (!m[2] && !m[3] && !m[4]) || t.length > 60) nevozmozhno('Введите десятичную дробь, например 0,75 или 0,1(6).');
  const [, mi, celoe, do_ = '', period = ''] = m; const h = { shagi: [], zapis: [], vsego: 0, k: 0 }; const zn = mi ? -1n : 1n; const pokaz = [...(mi ? ['−'] : []), t.replace('-', '')];
  let n; let d;
  if (period) {
    const [x, y] = [BigInt(celoe + do_ + period), BigInt(celoe + do_ || '0')]; n = x - y; d = desyat(do_.length) * (desyat(period.length) - 1n);
    shag(h, 'Переводим дробь с периодом', [[...pokaz, ' = ', ...(mi ? ['−'] : []), { c: `${x} − ${y}`, z: String(d) }, ' = ', ...drob(zn * n, d)]], `Из числа с одним периодом вычитаем число до периода. В знаменателе девяток столько, сколько цифр в периоде${do_ ? ', а нулей – сколько цифр между запятой и периодом' : ''}.`);
  } else { n = BigInt(celoe + do_); d = desyat(do_.length); shag(h, 'Записываем обыкновенной дробью', [ravno(pokaz, drob(zn * n, d))], do_ ? `Знаков после запятой: ${do_.length}, поэтому в знаменателе ${d}.` : 'Это целое число.'); }
  const cep = [pokaz, drob(zn * n, d)]; const q = itog(chislo(zn * n, d, d === 1n), h, cep); h.zapis.push(ravno(...cep));
  return gotovo(q, h);
}
/** Сравнить два числа: { shagi, zapis, otvet, znak }. */
export function sravnit(x, y) {
  const h = { shagi: [], zapis: [], vsego: 0, k: 1 };
  const [a, b] = [x, y].map((t) => { const { derevo } = razobrat(String(t)); if (deystviy(derevo)) nevozmozhno('Для сравнения введите по одному числу.'); return vychislit(derevo, h); });
  const [l, r] = [a.n * b.d, b.n * a.d]; const znak = l < r ? '<' : l > r ? '>' : '='; const otvet = [...vid(a), ` ${znak} `, ...vid(b)];
  const [wa, wb] = [a.n / a.d, b.n / b.d]; const d = nok(a.d, b.d);
  if (a.n >= 0n && b.n >= 0n && wa !== wb) shag(h, 'Сравниваем целые части', [...[a, b].filter((q) => !q.s && q.n >= q.d).map((q) => ravno(vid(q), smesh(q.n, q.d))), [`${wa} ${znak} ${wb}`]], 'Больше то число, у которого больше целая часть.');
  else if (a.d === b.d) shag(h, 'Сравниваем числители', [[`${a.n} ${znak} ${b.n}`.replaceAll('-', '−')]], 'Знаменатели одинаковые, значит больше та дробь, у которой больше числитель.');
  else if (a.n === b.n && a.n > 0n) shag(h, 'Сравниваем знаменатели', [[`${a.d} ${a.d < b.d ? '<' : '>'} ${b.d}`]], 'Числители одинаковые, значит больше та дробь, у которой меньше знаменатель: целое разделено на меньшее число частей, и каждая часть крупнее.');
  else {
    const [p, q] = [a.n * (d / a.d), b.n * (d / b.d)];
    shag(h, 'Находим общий знаменатель', [[a, p], [b, q]].filter(([u]) => u.d !== d).map(([u, c]) => ravno(vid(u), drob(c, d))), `Наименьший общий знаменатель чисел ${a.d} и ${b.d} – ${d}. ${mnozhiteli(a, b, d)}`);
    shag(h, 'Сравниваем числители', [[`${p} ${znak} ${q}`.replaceAll('-', '−')]], p === q ? 'Числители равны, значит и дроби равны.' : 'Знаменатели одинаковые, значит больше та дробь, у которой больше числитель.');
    h.zapis.push([...ravno(vid(a), drob(p, d)), '; ', ...ravno(vid(b), drob(q, d))]);
  }
  h.zapis.push(otvet);
  return { shagi: h.shagi, zapis: h.zapis, otvet, znak };
}
