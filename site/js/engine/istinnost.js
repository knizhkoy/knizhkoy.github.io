// Логические выражения: разбор записи, таблица истинности с промежуточными столбцами, СДНФ и СКНФ.
// Приоритет: не, и, или, исключающее или, следование, равносильность; одинаковые – слева направо.
const DVA = { '∧': [5, (a, b) => a & b], '∨': [4, (a, b) => a | b], '⊕': [3, (a, b) => a ^ b], '→': [2, (a, b) => (a ? b : 1)], '≡': [1, (a, b) => Number(a === b)] };
export const ZNAKI = { '¬': 'не', '∧': 'и', '∨': 'или', '⊕': 'исключающее или', '→': 'если… то', '≡': 'равносильно' };
const SLOVA = { НЕ: '¬', NOT: '¬', И: '∧', AND: '∧', ИЛИ: '∨', OR: '∨', XOR: '⊕', СЛЕДУЕТ: '→' };
const ZAPISI = [['<=>', '≡'], ['<->', '≡'], ['=>', '→'], ['->', '→'], ['/\\', '∧'], ['\\/', '∨'], ['&&', '∧'], ['||', '∨'], ['==', '≡'], ['&', '∧'], ['|', '∨'], ['^', '⊕'], ['*', '∧'], ['·', '∧'], ['+', '∨'], ['!', '¬'], ['¬', '¬'], ['∧', '∧'], ['∨', '∨'], ['⊕', '⊕'], ['→', '→'], ['⇒', '→'], ['≡', '≡'], ['↔', '≡'], ['⇔', '≡'], ['~', '≡'], ['=', '≡'], ['(', '('], [')', ')'], ['[', '('], [']', ')'], ["'", "'"], ['’', "'"]];
const LAT = { А: 'A', В: 'B', С: 'C', Е: 'E', Н: 'H', К: 'K', М: 'M', О: 'O', Р: 'P', Т: 'T', Х: 'X', У: 'Y' };
class Oshibka extends Error {}
const net = (t) => { throw new Oshibka(t); };
function leksemy(t, limit = 200) {
  const out = []; let i = 0; const s = String(t);
  if (s.length > limit) net(`Сократите выражение до ${limit} знаков.`);
  const skobki = [];
  for (const c of s) {
    if (c === '(' || c === '[') skobki.push(c === '(' ? ')' : ']');
    if (skobki.length > 32) net('Сократите вложенность скобок до 32 уровней.');
    if ((c === ')' || c === ']') && skobki.pop() !== c) net('Проверьте пары скобок ( ) и [ ].');
  }
  if (skobki.length) net(`Добавьте скобку ${skobki.pop()} в конце группы.`);
  while (i < s.length) {
    if (/\s/.test(s[i])) { i++; continue; }
    const p = ZAPISI.find(([z]) => s.startsWith(z, i)); if (p) { out.push(p[1]); i += p[0].length; continue; }
    const m = /^[A-Za-zА-ЯЁа-яё]+/.exec(s.slice(i));
    if (m) {
      const w = m[0].toUpperCase();
      if (SLOVA[w]) out.push(SLOVA[w]);
      else if (m[0] === 'v') out.push('∨');
      else {
        if (/НЕ|СЛЕДУЕТ|AND|NOT|OR|И/.test(w) || m[0].includes('v')) net('Отделите слова «и», «или», «не» и другие операции пробелами.');
        for (const c of w) out.push({ p: LAT[c] ?? c });
      }
      i += m[0].length;
      continue;
    }
    if (s[i] === '0' || s[i] === '1') { out.push({ k: Number(s[i]) }); i++; continue; }
    net(`Замените знак «${s[i]}» или уберите его.`);
  }
  return out;
}
/** Дерево: { p } – переменная, { k } – 0 или 1, { z, a, b } – действие. Пропущенный знак между буквами – «и»: AB. */
function razobrat(l) {
  let i = 0; const konec = () => i >= l.length;
  const nachalo = (q) => q === '¬' || q === '(' || typeof q === 'object';
  function odin(glubina = 0) {
    if (glubina > 32) net('Сократите цепочку отрицаний до 32.');
    if (konec()) net('Допишите переменную или число 0 или 1.');
    const q = l[i++]; let r;
    if (q === '¬') return { z: '¬', a: odin(glubina + 1) };
    if (q === '(') { r = ryad(1); if (l[i++] !== ')') net('Скобка открыта, но не закрыта.'); } else if (typeof q === 'object') r = q; else net(q === ')' ? 'Впишите выражение перед скобкой.' : `Впишите переменную перед знаком ${q}.`);
    while (l[i] === "'") { i++; r = { z: '¬', a: r }; }
    return r;
  }
  function ryad(min) {
    let a = odin();
    while (!konec() && l[i] !== ')') { let z = l[i]; const yavno = Boolean(DVA[z]); if (!yavno) { if (!nachalo(z)) net(`Проверьте знак ${z}.`); z = '∧'; } const [pr] = DVA[z]; if (pr < min) break; if (yavno) i++; a = { z, a, b: ryad(pr + 1) }; }
    return a;
  }
  if (!l.length) net('Впишите выражение, например A и B.');
  const d = ryad(1); if (!konec()) net('Лишняя закрывающая скобка.'); return d;
}
const pr = (d) => (d.z ? (d.z === '¬' ? 6 : DVA[d.z][0]) : 7);
/** Запись с нужными скобками. Смешанные «и/или» скобок не требуют, следование в следовании – требует. */
export function zapis(d) {
  if (!d.z) return d.p ?? String(d.k); if (d.z === '¬') return `¬${pr(d.a) < 6 ? `(${zapis(d.a)})` : zapis(d.a)}`;
  const p = pr(d); const l = zapis(d.a); const r = zapis(d.b); const ravn = (q) => pr(q) === p && !['∧', '∨', '⊕'].includes(d.z);
  return `${pr(d.a) < p || ravn(d.a) ? `(${l})` : l} ${d.z} ${pr(d.b) < p || pr(d.b) === p ? `(${r})` : r}`;
}
export const znachenie = (d, m) => (d.p ? m[d.p] : d.z ? (d.z === '¬' ? 1 - znachenie(d.a, m) : DVA[d.z][1](znachenie(d.a, m), znachenie(d.b, m))) : d.k);
export const PREDEL = 6;
/** Строка → { zapis, peremennye, stolbcy: [запись], stroki: [{ m: [значения переменных], v: [значения столбцов] }], edinic } или { oshibka }. */
export function tablica(t) {
  try {
    const d = razobrat(leksemy(t)); const imena = new Set(); const stolbcy = new Map();
    (function obhod(q, uroven) {
      if (uroven > 32) net('Сократите цепочку действий до 32 уровней.');
      if (q.p) imena.add(q.p);
      if (!q.z) return;
      obhod(q.a, uroven + 1);
      if (q.b) obhod(q.b, uroven + 1);
      stolbcy.set(zapis(q), q);
      if (stolbcy.size > 64) net('Сократите выражение до 64 промежуточных столбцов.');
    })(d, 0);
    const p = [...imena].sort((a, b) => a.localeCompare(b, 'ru')); if (p.length > PREDEL) net(`Оставьте не больше шести разных переменных.`);
    if (!stolbcy.size) stolbcy.set(zapis(d), d);
    const st = [...stolbcy.values()]; const stroki = Array.from({ length: 2 ** p.length }, (_, i) => { const m = Object.fromEntries(p.map((x, j) => [x, (i >> (p.length - 1 - j)) & 1])); return { m: p.map((x) => m[x]), v: st.map((q) => znachenie(q, m)) }; });
    return { zapis: zapis(d), peremennye: p, stolbcy: [...stolbcy.keys()], stroki, edinic: stroki.filter((q) => q.v[q.v.length - 1]).length };
  } catch (e) { if (e instanceof Oshibka) return { oshibka: e.message }; throw e; }
}
/** Совершенные формы по таблице: дизъюнктивная по единицам, конъюнктивная по нулям. Пустая строка, если нужных строк нет. */
export function formy({ peremennye: p, stroki }) {
  const chast = (q, nol, znak) => p.map((x, i) => `${q.m[i] === nol ? '¬' : ''}${x}`).join(` ${znak} `); const sk = (s) => (p.length > 1 ? `(${s})` : s);
  return { sdnf: p.length ? stroki.filter((q) => q.v[q.v.length - 1]).map((q) => sk(chast(q, 0, '∧'))).join(' ∨ ') : '', sknf: p.length ? stroki.filter((q) => !q.v[q.v.length - 1]).map((q) => sk(chast(q, 1, '∨'))).join(' ∧ ') : '' };
}
/** Два выражения: равносильны ли, и набор, на котором они расходятся. */
export function sravnitVyrazheniya(t1, t2) {
  // Сравниваем и готовые СДНФ/СКНФ для шести переменных. Таблицы подвыражений здесь не нужны.
  let d1; let d2; const imena = new Set();
  function obhod(d, uroven = 0) {
    if (uroven > 80) net('Сократите цепочку действий до 80 уровней.');
    if (d.p) imena.add(d.p);
    if (d.a) obhod(d.a, uroven + 1);
    if (d.b) obhod(d.b, uroven + 1);
  }
  try {
    [d1, d2] = [t1, t2].map((t) => razobrat(leksemy(t, 2048)));
    obhod(d1); obhod(d2);
  } catch (e) { if (e instanceof Oshibka) return { oshibka: e.message }; throw e; }
  const p = [...imena].sort((x, y) => x.localeCompare(y, 'ru'));
  if (p.length > PREDEL) return { oshibka: 'Оставьте не больше шести переменных на два выражения.' };
  const zapisi = [zapis(d1), zapis(d2)];
  for (let i = 0; i < 2 ** p.length; i++) { const m = Object.fromEntries(p.map((x, j) => [x, (i >> (p.length - 1 - j)) & 1])); if (znachenie(d1, m) !== znachenie(d2, m)) return { ravny: false, gde: p.map((x) => `${x} = ${m[x]}`).join(', '), v: [znachenie(d1, m), znachenie(d2, m)], zapisi }; }
  return { ravny: true, zapisi };
}
