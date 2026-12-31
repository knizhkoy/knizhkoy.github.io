// Заготовки заданий: число, выражение, корни, пара, промежуток, выбор ответа; банки вопросов по теории.
import { fmt, peremeshat } from './konr78-util.js';

const z = (vopros, tipO, val, otvet, podskazka, razbor, extra) => ({ vopros, tipO, val, otvet, podskazka, razbor: razbor.join('\n'), ...extra });

/** Ответ-число; ed – единица измерения. */
export const num = (vopros, val, podskazka, razbor, ed = '', extra = {}) => z(vopros, 'num', val, `${extra.zapis ?? fmt(val)}${ed ? (/^(°$|%)/.test(ed) ? ed : ` ${ed}`) : ''}`, podskazka, razbor, extra);
/** Ответ-выражение: forma – raskryt | mnozh | sokr | koren | bezIrr. */
export const vyr = (vopros, val, forma, podskazka, razbor, extra = {}) => z(vopros, 'expr', val, val, podskazka, razbor, { forma, ...extra });
export const korni = (vopros, val, podskazka, razbor, zapis, extra = {}) => z(vopros, 'roots', val, zapis ?? [...val].sort((a, b) => a - b).map((v) => fmt(v)).join('; '), podskazka, razbor, extra);
export const para = (vopros, val, podskazka, razbor, extra = {}) => z(vopros, 'pair', val, `(${fmt(val[0])}; ${fmt(val[1])})`, podskazka, razbor, extra);
const konec = (v) => (v === Infinity ? '+∞' : v === -Infinity ? '−∞' : null);
export const zapisProm = (e, f = fmt) => `${e.la ? '[' : '('}${konec(e.a) ?? f(e.a)}; ${konec(e.b) ?? f(e.b)}${e.pa ? ']' : ')'}`;
export const prom = (vopros, val, podskazka, razbor, zapis, extra = {}) => z(vopros, 'int', val, zapis ?? zapisProm(val), podskazka, razbor, extra);

/** Выбор из четырёх: neverno – три других ответа; место верного зависит от варианта. */
export function vybor(ctx, slot, vopros, prav, neverno, podskazka, razbor, extra = {}) {
  const varianty = peremeshat(ctx.r, neverno).slice(0, 3);
  const vernoIdx = (ctx.v + slot) % 4;
  varianty.splice(vernoIdx, 0, prav);
  return z(vopros, 'text', prav, prav, podskazka, razbor, { varianty, vernoIdx, ...extra });
}
/** Вопрос из банка: у четырёх вариантов одной партии вопросы разные. bank – [вопрос, верно, [неверные], пояснение, подсказка]. */
export function izBanka(ctx, slot, bank) {
  const [q, prav, neverno, poyasnenie, podskazka] = peremeshat(ctx.obsh(slot), bank)[ctx.v % bank.length];
  return vybor(ctx, slot, q, prav, neverno, podskazka, [poyasnenie]);
}
