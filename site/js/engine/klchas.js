// Движок страницы «Классный час»: подбор тем, конструктор плана по минутам и лист плана для PDF. Сценарии лежат отдельно, в klchas-scenarii.js: на странице они уже есть в разметке.
import { DATY, KATEGORII, KLASS_GRUPPY, MESYACY, TEMY, chisloDaty, kalendarGoda, nazvanieGoda, ner, podpisDaty, uchebnyyDen, uchebnyyGod, vidDaty } from './klchas-temy.js';
import { FAQ, IGRY, KRUG_VOPROSY, PRIEMY } from './klchas-extra.js';
import { shirina } from './shirina.js';

export { DATY, FAQ, IGRY, KATEGORII, KLASS_GRUPPY, KRUG_VOPROSY, MESYACY, PRIEMY, TEMY, chisloDaty, kalendarGoda, nazvanieGoda, ner, podpisDaty, uchebnyyDen, uchebnyyGod, vidDaty };

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const sklonenie = (n, one, few, many) => {
  const m = Math.abs(Math.trunc(n)) % 100;
  if (m >= 11 && m <= 14) return many;
  const k = m % 10;
  if (k === 1) return one;
  return k >= 2 && k <= 4 ? few : many;
};
export const formatMinut = (n) => `${n}\u00a0${sklonenie(n, 'минута', 'минуты', 'минут')}`;
export const formatTem = (n) => `${n}\u00a0${sklonenie(n, 'тема', 'темы', 'тем')}`;
export const formatScenariev = (n) => `${n}\u00a0${sklonenie(n, 'сценарий', 'сценария', 'сценариев')}`;

export const nazvanieKategorii = (id) => KATEGORII.find((k) => k.id === id)?.nazvanie ?? id;
export const nazvanieMesyaca = (id) => MESYACY.find((m) => m.id === Number(id))?.nazvanie ?? '';
/** «1–4 классы», «9 класс». */
export const vidKlassov = (q) => (q.ot === q.do ? `${q.ot}\u00a0класс` : `${q.ot}–${q.do}\u00a0классы`);

const podhodit = (q, klass) => !klass || (q.ot <= Number(klass) && q.do >= Number(klass));

export function podborTem({ klass = '', mesyac = '', vremya = '', kategoriya = '', poisk = '' } = {}) {
  const slova = String(poisk ?? '').toLowerCase().replace(/ё/g, 'е').split(/\s+/).filter(Boolean).map((s) => (s.length > 4 ? s.replace(/[аеиоуыэюяйь]{1,2}$/, '') : s)); // «птицы» найдут и «птица», и «птиц»
  return TEMY.filter((q) => {
    if (!podhodit(q, klass) || (mesyac && q.mesyac !== Number(mesyac)) || (vremya && q.vremya !== Number(vremya)) || (kategoriya && q.kategoriya !== kategoriya)) return false;
    const gde = `${q.nazvanie} ${q.delat} ${nazvanieKategorii(q.kategoriya)}`.toLowerCase().replace(/ё/g, 'е').replace(/\u00a0/g, ' ');
    return slova.every((s) => gde.includes(s));
  });
}

export const TEMA_ZAPAS = 'Как нам лучше договариваться в классе';
/** Сколько приёмов поместится: начало и конец занимают своё время, остальное делим по наименьшему времени приёмов. */
export function sobratPlan({ tema = '', klass = 5, vremya = 40, priemy = [] } = {}) {
  const chistaya = String(tema ?? '').trim() || TEMA_ZAPAS;
  const dlit = [15, 25, 40].includes(Number(vremya)) ? Number(vremya) : 40;
  const kl = Math.min(11, Math.max(1, Math.trunc(Number(klass)) || 5));
  const [vvod, itog] = { 15: [2, 2], 25: [3, 3], 40: [5, 5] }[dlit];
  const ostatok = dlit - vvod - itog;
  const vybr = PRIEMY.filter((p) => priemy.includes(p.id));
  const spisok = vybr.length ? vybr : [PRIEMY.find((p) => p.id === 'sluchay')];
  // Лишние приёмы не втискиваем: берём по порядку, пока каждому хватает его минимума.
  const vzyali = []; const neVoshli = []; let nado = 0;
  for (const p of spisok) if (!vzyali.length || nado + p.min <= ostatok) { vzyali.push(p); nado += p.min; } else neVoshli.push(p);
  const zapas = ostatok - nado; const po = Math.floor(zapas / vzyali.length); let hvost = zapas - po * vzyali.length;
  const nachalo = kl <= 4
    ? `Назовите тему: «${chistaya}». Покажите предмет или картинку, которая к ней подходит, и спросите: «Как вы думаете, о чём пойдёт речь?»`
    : `Назовите тему: «${chistaya}». Начните со случая из жизни и попросите поднять руку тех, с кем было похожее.`;
  const konec = kl <= 4
    ? 'Спросите: «Что расскажете дома?» Договоритесь об одном маленьком деле на завтра.'
    : 'Каждый заканчивает фразу: «Я попробую…». Запишите на доске одну договорённость и день, когда её проверите.';
  const shagi = [
    { min: vvod, etap: 'Начало', tekst: nachalo },
    ...vzyali.map((p) => ({ min: p.min + po + (hvost-- > 0 ? 1 : 0), etap: p.nazvanie, tekst: p.shag })),
    { min: itog, etap: 'Договорённость', tekst: konec }
  ];
  return { tema: chistaya, klass: kl, klassNazv: `${kl}\u00a0класс`, vremya: dlit, shagi, priemy: vzyali.map((p) => p.nazvanie), neVoshli: neVoshli.map((p) => p.nazvanie), summaMinut: shagi.reduce((s, x) => s + x.min, 0) };
}

// ---------- Лист плана для PDF (части как в list.js) ----------
/** Перенос по словам: неразрывный пробел не рвём, слишком длинное слово делим. */
export const razbitStr = (s, w, size, zh = false) => {
  const st = [''];
  for (let slovo of String(s).split(/[ \n\t]+/).filter(Boolean)) {
    const p = `${st.at(-1)} ${slovo}`.trim();
    if (shirina(p, size, zh) <= w) { st[st.length - 1] = p; continue; }
    if (st.at(-1)) st.push('');
    while (shirina(slovo, size, zh) > w) {
      let n = slovo.length - 1; while (n > 1 && shirina(slovo.slice(0, n), size, zh) > w) n--;
      st[st.length - 1] = slovo.slice(0, n); st.push(''); slovo = slovo.slice(n);
    }
    st[st.length - 1] = slovo;
  }
  return st;
};
const slovo = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, ...o });
const lin = (x1, y1, x2, y2, lw = 0.25, c = '#888888') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
const ramka = (x, y, w, h, fill) => ({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], fill, stroke: '#222222', lw: 0.3 });

export function listyPlana(plan) {
  const OTV = '#b30062'; const out = []; const L = { sleva: true };
  out.push(slovo('План классного часа', 105, 19, 7.2), slovo(`${plan.klassNazv} · ${formatMinut(plan.summaMinut)}`, 105, 27, 4.6, { c: '#444444' }));
  let y = 40;
  for (const s of razbitStr(`Тема: ${plan.tema}`, 182, 5.4, true)) { out.push(slovo(s, 14, y, 5.4, { ...L, zhirno: true, c: OTV })); y += 7.4; }
  y += 1; let nar = 0;
  plan.shagi.forEach((sh, i) => {
    const st = razbitStr(sh.tekst, 172, 4.6); const h = 13 + st.length * 6.4;
    out.push(ramka(14, y, 182, h, i % 2 ? '#f7f9fc' : '#fffdf5'), slovo(`${nar}–${nar + sh.min} мин. ${sh.etap}`, 19, y + 8, 5, { ...L, zhirno: true, c: OTV }));
    st.forEach((s, k) => out.push(slovo(s, 19, y + 15.5 + k * 6.4, 4.6, L)));
    nar += sh.min; y += h + 4;
  });
  if (y + 8 <= 262) {
    out.push(slovo('Мои вопросы классу и что приготовить:', 14, y + 6, 4.8, { ...L, zhirno: true }));
    for (let q = y + 17; q <= 272; q += 10) out.push(lin(14, q, 196, q));
  }
  out.push(slovo('Класс ________   Дата ______________   Что вышло лучше всего ______________________', 14, 281, 4.4, { ...L, c: '#444444' }));
  return [out];
}
