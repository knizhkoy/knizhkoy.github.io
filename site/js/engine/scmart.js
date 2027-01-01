// Движок страниц «Сценарий на 8 Марта» и «Конкурсы на 8 Марта»: сборка сценария по минутам, подбор конкурсов, разметка и листы сценария.
import { GRUPPY, KONKURSY } from './scmart-konkursy.js';
import { KUPONY, PODPISI, STIHI, VIKTORINA, ZAGADKI } from './scmart-materialy.js';
import { ISTORIYA, SCENARII } from './scmart-sceny.js';
import { DOMA, esc, formatKonkursov, formatLyudey, formatMinut, MINUTY, PREDEL, skl, VOZRAST_NAZV, VOZRASTY } from './scmart-slova.js';
import { shirina } from './shirina.js';

export { DOMA, esc, formatKonkursov, formatLyudey, formatMinut, GRUPPY, ISTORIYA, KONKURSY, KUPONY, PODPISI, STIHI, VIKTORINA, ZAGADKI, MINUTY, SCENARII, skl, VOZRAST_NAZV, VOZRASTY };

const UROVEN = { tiho: 0, umerenno: 1, mozhno: 2 };
const SHUM_NAZV = { tiho: 'тихо', umerenno: 'умеренный шум', mozhno: 'можно шумно' };
const MESTO_NAZV = { klass: 'мало места', zal: 'есть свободное место' };
const PERERYV = { nazv: 'Перерыв без программы', chto: 'Ничего не ведите. Поставьте на видное место воду, откройте окно, если рядом никто не сидит.', slova: 'Объявляю перерыв на весну! Подойдите к окну и найдите три её приметы. Пьём воду, шепчемся, отдыхаем. Хлопну два раза – продолжим.' };
const celoe = (x, ot, doo, zapas) => { const n = Math.round(Number(x)); return x === '' || x === null || !Number.isFinite(n) ? zapas : Math.min(doo, Math.max(ot, n)); };
export const summaMinut = (a) => a.reduce((q, e) => q + e.min, 0);
const poId = (vse, ids) => ids.map((id) => vse.find((q) => q.id === id));
export const zagadkiPo = (ids) => poId(ZAGADKI, ids);
export const voprosyPo = (ids) => poId(VIKTORINA, ids);
export const stihiPo = (ids) => poId(STIHI, ids);

const chtoPrigotovit = (etapy) => [...new Set(etapy.flatMap((e) => e.nado))];
/** Роль остаётся в списке, только если она звучит в оставшихся этапах. */
const vNizhniy = (s) => String(s).toLowerCase().replace(/ё/g, 'е').replace(/\u00a0/g, ' ');
const osnova = (s) => vNizhniy(s).split(' ').at(-1).replace(/[аеиоуыэюяьй]+$/, '').slice(0, 7);
export const roliPlana = (sc, etapy) => { const t = vNizhniy(etapy.map((e) => [e.nazv, e.chto, e.slova].join(' ')).join(' ')); return sc.roli.filter(([r]) => t.includes(osnova(r))); };

/** Слова ведущего в кавычках; реплики по ролям («Весна: …») уже в кавычках, их не трогаем. Точка – после кавычки. */
export const rech = (s) => (/^[А-ЯЁ][а-яё]+: «/.test(s) ? s : s.endsWith('».') ? `«${s}` : s.endsWith('.') ? `«${s.slice(0, -1)}».` : `«${s}»`);

/** Готовый сценарий в том же виде, что и собранный: одна разметка и один лист на оба. */
export const gotovyyPlan = (sc) => ({ ...sc, vozrastNazv: sc.vozrast, minut: summaMinut(sc.etapy), podgotovka: chtoPrigotovit(sc.etapy) });

/** На какие команды разделить n человек: по 4–6 в команде. */
export function komandy(n) {
  const k = Math.max(2, Math.round(n / 5)); const men = Math.floor(n / k); const bol = n % k;
  return Array.from({ length: k }, (_, i) => men + (i < bol ? 1 : 0));
}
function proChislo(sc, n) {
  if (sc.vozrastKey === DOMA) return n > 6 ? 'Вас много. Пусть каждый этап ведёт новый человек, тогда никто не заскучает и не охрипнет.' : 'Играйте все вместе, на команды делиться не нужно.';
  if (sc.vozrastKey.startsWith('sad')) return n > 12 ? 'Позовите второго взрослого: один ведёт, другой помогает тем, кто отстал. Предметы раздавайте вдвоём.' : 'Играйте все вместе, одного помощника хватит.';
  if (n < 8) return 'На команды не делитесь: играйте вместе или парами, а очки пусть будут общими.';
  const a = komandy(n);
  const kak = a[0] === a.at(-1) ? `на ${a.length} ${skl(a.length, 'команду', 'команды', 'команд')} по ${a[0]} человек${a[0] === 4 ? 'а' : ''}` : `на команды по столько человек: ${a.slice(0, -1).join(', ')} и ${a.at(-1)}`;
  return `Разделите участников ${kak}. Команды соберите до начала, чтобы никого не выбирали последним.`;
}

/**
 * План под условия. Начало и конец есть всегда. Дела берём по важности, пока хватает минут,
 * неподходящие по шуму и месту убираем, свободное время заполняем конкурсами из подборки.
 */
export function sobratScenariy({ vozrast = 'kl12', detey = 20, minut = 35, mesto = 'klass', shum = 'umerenno', gosti = 'net' } = {}) {
  const sc = SCENARII.find((q) => q.vozrastKey && q.vozrastKey === vozrast) ?? SCENARII.find((q) => q.vozrastKey === 'kl12');
  const lyudey = celoe(detey, 2, 35, 20); const vsego = celoe(minut, 10, 60, 35);
  const uroven = UROVEN[shum] ?? 1; const zal = mesto === 'zal'; const doma = sc.vozrastKey === DOMA; const sGostyami = doma || gosti === 'est';
  const podhodit = (q) => q.shum <= uroven && (zal || !q.zal) && (sGostyami || !(q.gosti || q.vmeste));

  const kopiya = (e) => ({ ...e, cel: e.min, min: e.ot });
  const dela = []; const igry = [];
  const [start, final] = [kopiya(sc.etapy[0]), kopiya(sc.etapy.at(-1))];
  const vse = () => [start, ...dela, ...igry, final];
  const svobodno = () => vsego - summaMinut(vse());
  for (const e of sc.etapy.filter((q) => q.tip === 'delo' && podhodit(q)).sort((a, b) => a.v - b.v)) {
    if (e.ot <= svobodno() && (!e.posle || dela.some((q) => q.nazv === e.posle))) dela.push(kopiya(e));
  }
  /** Добавляем по минуте тому, кто дальше всех от своей нормы. */
  const rastit = (norma) => {
    while (svobodno() > 0) {
      const e = vse().filter((q) => q.min < norma(q)).sort((a, b) => a.min / norma(a) - b.min / norma(b))[0];
      if (!e) return;
      e.min += 1;
    }
  };
  rastit((q) => q.cel);

  const zapas = KONKURSY.filter((g) => g.vozrast.includes(sc.vozrastKey) && lyudey >= g.ot && lyudey <= g.do && podhodit(g)).sort((a, b) => a.vozrast.length - b.vozrast.length);
  while (igry.length < 6) {
    const nado = igry.length % 2 ? 'sidya' : 'dvizh'; // чередуем: подвижный, потом спокойный
    const g = zapas.filter((q) => q.min <= svobodno()).sort((a, b) => (b.format === nado) - (a.format === nado))[0];
    if (!g) break;
    zapas.splice(zapas.indexOf(g), 1);
    igry.push({ tip: 'igra', id: g.id, min: g.min, do: g.min + 3, nazv: `Игра «${g.nazv}»`, pravila: g.pravila, itog: g.itog, sovet: g.vzroslomu, nado: g.rekvizit ? [`Для игры «${g.nazv}»: ${g.nuzhno}`] : [] });
  }
  rastit((q) => q.do);
  const pereryv = [];
  if (svobodno() <= 5) final.min += svobodno(); else pereryv.push({ tip: 'pereryv', min: svobodno(), nado: [], ...PERERYV });

  const poPoryadku = sc.etapy.filter((e) => dela.some((q) => q.nazv === e.nazv)).map((e) => dela.find((q) => q.nazv === e.nazv));
  const etapy = [start, ...poPoryadku, ...igry.slice(0, 2), ...pereryv, ...igry.slice(2), final];
  const predel = PREDEL[sc.vozrastKey];
  return {
    id: sc.id, nazv: sc.nazv, tema: sc.tema, vozrast: sc.vozrastKey, vozrastNazv: sc.vozrast, detey: lyudey, minut: vsego, etapy, roli: roliPlana(sc, etapy), perestanovka: sc.perestanovka,
    podgotovka: chtoPrigotovit(etapy), mestoNazv: MESTO_NAZV[zal ? 'zal' : 'klass'], shumNazv: SHUM_NAZV[shum] ?? SHUM_NAZV.umerenno, gostiNazv: doma ? '' : gosti === 'est' ? 'с гостями' : 'без гостей',
    poChislu: proChislo(sc, lyudey),
    proShum: uroven === 0 ? 'Вместо аплодисментов машите ладонями в воздухе: так тихо, что слышно, как все улыбаются.' : uroven === 1 ? 'После каждого громкого задания делайте тихое.' : 'Договоритесь о знаке тишины: рука вверх – все замолкают.',
    proVremya: vsego > predel ? `Для этого возраста обычно хватает ${predel} минут. Увидите, что дети устали, – пропустите конкурсы и переходите к концу.` : '',
    neprishel: sc.neprishel, zapasnaya: sc.zapasnaya, zakonchit: sc.zakonchit,
  };
}

/** Фильтр конкурсов. */
export function podborKonkursov({ vozrast = '', detey = '', format = '', rekvizit = '', minut = '', poisk = '', vmeste = '' } = {}) {
  const slova = vNizhniy(poisk).split(/\s+/).filter(Boolean).map((s) => (s.length > 4 ? s.replace(/[аеиоуыэюяйь]{1,2}$/, '') : s)); // «бумага» найдёт и «бумаги»
  const lyudey = String(detey).trim() === '' ? 0 : celoe(detey, 1, 99, 0);
  return KONKURSY.filter((g) => {
    if (vozrast && !g.vozrast.includes(vozrast)) return false;
    if (lyudey && (lyudey < g.ot || lyudey > g.do)) return false;
    if (format === 'tiho' ? g.shum !== 0 : format && g.format !== format) return false;
    if (rekvizit && g.rekvizit !== (rekvizit === 's')) return false;
    if (Number(minut) && g.min > Number(minut)) return false;
    if (vmeste && g.vmeste !== (vmeste === 'da')) return false;
    const gde = vNizhniy([g.nazv, g.nuzhno, ...g.pravila].join(' '));
    return slova.every((s) => gde.includes(s));
  });
}

// ---------- Разметка: одна и та же в готовой странице и после выбора ----------
const vozrasty = (g) => g.vozrast.map((v) => VOZRAST_NAZV[v].toLowerCase()).join('; ');
export const htmlKonkursa = (g) => `<details class="scmr-raskr scmr-konkurs"><summary>${esc(g.nazv)} <span class="scmr-metka">${esc(vozrasty(g))}. ${formatMinut(g.min)}, ${g.ot}\u2060–\u2060${g.do}\u00a0чел., ${g.format === 'sidya' ? 'сидя' : 'в движении'}${g.shum ? '' : ', тихо'}</span></summary>`
  + `<p><strong>Нужно:</strong> ${esc(g.nuzhno)}.</p><ol>${g.pravila.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`
  + `<p><strong>Итог:</strong> ${esc(g.itog)}</p><p><strong>Взрослому:</strong> ${esc(g.vzroslomu)}</p></details>`;

const htmlEtapa = (e, ot) => `<li><strong>${ot}–${ot + e.min}\u00a0мин. ${esc(e.nazv)}</strong>`
  + (e.pravila ? `<p>${e.pravila.map(esc).join(' ')}</p><p>${esc(e.itog)}</p><p class="scmr-chto">Взрослому: ${esc(e.sovet)}</p>` : `<p class="scmr-chto">${esc(e.chto)}</p><p>${esc(rech(e.slova))}</p>`)
  + (e.zagadki ? `<ul>${zagadkiPo(e.zagadki).map((q) => `<li>${q.stroki.map(esc).join('<br>')}<br><strong>${esc(q.otvet)}</strong></li>`).join('')}</ul>` : '')
  + (e.voprosy ? `<ul>${voprosyPo(e.voprosy).map((q) => `<li>${esc(q.vopros)} <strong>${esc(q.otvet)}</strong></li>`).join('')}</ul>` : '')
  + (e.stihi ? `<ul>${stihiPo(e.stihi).map((q) => `<li>${esc(q.tekst).replace(/\n/g, '<br>')}</li>`).join('')}</ul>` : '')
  + (e.spisok ? `<p>${esc(e.spisok[0])}:</p><ul>${e.spisok[1].map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` : '') + '</li>';
export const sovety = (plan) => [
  ...(plan.poChislu ? [['Сколько человек', plan.poChislu], ['Шум', plan.proShum], ...(plan.proVremya ? [['Время', plan.proVremya]] : [])] : []),
  ['Если кто-то из родных не пришёл', plan.neprishel], ['Запасная игра', plan.zapasnaya], ['Если пора заканчивать', plan.zakonchit],
];
const spisokRoley = (plan) => plan.roli.map(([r, chto]) => `${r} – ${chto}`);
const prigotovte = (plan) => (plan.podgotovka.length ? plan.podgotovka : ['Ничего, кроме хорошего настроения']);
export function htmlPlana(plan) {
  let t = 0;
  return `<p><strong>Кто нужен:</strong></p><ul>${spisokRoley(plan).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`
    + `<p><strong>Приготовьте:</strong></p><ul>${prigotovte(plan).map((x) => `<li>${esc(x)}</li>`).join('')}</ul><p><strong>Мебель:</strong> ${esc(plan.perestanovka)}</p>`
    + `<ol class="scmr-plan">${plan.etapy.map((e) => { const s = htmlEtapa(e, t); t += e.min; return s; }).join('')}</ol>`
    + sovety(plan).map(([a, b]) => `<p><strong>${a}:</strong> ${esc(b)}</p>`).join('');
}
export const podpisPlana = (plan) => [plan.vozrastNazv, formatLyudey(plan.detey), plan.mestoNazv, plan.shumNazv, plan.gostiNazv].filter(Boolean).join(', ');
export const htmlOtveta = (plan) => `<p class="scmr-itog"><strong>${esc(plan.nazv)}</strong>: ${plan.etapy.map((e) => e.min).join(' + ')} = ${formatMinut(summaMinut(plan.etapy))}</p><p>${esc(podpisPlana(plan))}.</p>${htmlPlana(plan)}`;

// ---------- Листы сценария (части как в list.js): для кнопки на странице и для готовых листов ----------
const OTV = '#b30062'; const SER = '#444444'; const X0 = 14; const SH = 182; const NIZ = 278; const ZAPAS = 1.06;
/** Перенос по словам, неразрывный пробел не рвём. */
export const razbitStr = (s, w, size, zh = false) => {
  const st = [''];
  for (const slovo of String(s).split(/[ \n\t]+/).filter(Boolean)) { const p = `${st.at(-1)} ${slovo}`.trim(); if (!st.at(-1) || shirina(p, size, zh) * ZAPAS <= w) st[st.length - 1] = p; else st.push(slovo); }
  return st;
};
function potok(plan, size) {
  const st = []; const h = size * 1.34;
  const abz = (tekst, { x = X0, pered = 0, kleit = false, c, zhirno } = {}) => razbitStr(tekst, X0 + SH - x, size, zhirno).forEach((t, i, vs) => st.push({ t, x, c, zhirno, h, pered: i ? 0 : pered, kleit: kleit || (i < vs.length - 1 && (i === 0 || i === vs.length - 2)) }));
  const zag = (t) => abz(t, { zhirno: true, c: OTV, pered: size * 0.62, kleit: true });
  abz('Кто нужен', { zhirno: true, c: OTV, kleit: true });
  abz(`${spisokRoley(plan).join('. ')}.`);
  zag('Приготовьте'); abz(`${prigotovte(plan).join('. ')}.`); abz(plan.perestanovka);
  let m = 0;
  for (const e of plan.etapy) {
    zag(`${m}–${m + e.min} мин. ${e.nazv}`); m += e.min;
    if (e.pravila) { abz(e.pravila.join(' ')); abz(e.itog); abz(`Взрослому: ${e.sovet}`, { c: SER }); } else { abz(e.chto, { c: SER }); abz(rech(e.slova), { x: X0 + 4 }); }
    if (e.zagadki) for (const q of zagadkiPo(e.zagadki)) abz(`– ${q.stroki.join(' / ')} (${q.otvet})`, { x: X0 + 4 });
    if (e.voprosy) for (const q of voprosyPo(e.voprosy)) abz(`– ${q.vopros} (${q.otvet})`, { x: X0 + 4 });
    if (e.stihi) for (const q of stihiPo(e.stihi)) abz(`– ${q.tekst.split('\n').join(' / ')}`, { x: X0 + 4 });
    if (e.spisok) { abz(`${e.spisok[0]}:`, { x: X0 + 4, kleit: true }); for (const s of e.spisok[1]) abz(`– ${s}`, { x: X0 + 4 }); }
  }
  for (const [a, b] of sovety(plan)) { zag(a); abz(b); }
  return st;
}
function razlozhit(plan, size) {
  const st = potok(plan, size); const listy = [[]]; let y = 36;
  st.forEach((q, i) => {
    let hvost = q.h; for (let k = i; st[k]?.kleit && st[k + 1]; k++) hvost += st[k + 1].h + st[k + 1].pered;
    if (listy.at(-1).length && y + q.pered + hvost > NIZ) { listy.push([]); y = 23; } else if (listy.at(-1).length) y += q.pered;
    listy.at(-1).push({ ...q, y: y + size * 0.8 }); y += q.h;
  });
  return { listy, niz: y, size };
}
/** Самый крупный шрифт, при котором листов не больше, чем при мелком: последний лист не остаётся пустым. */
export function listyScenariya(plan) {
  let r = razlozhit(plan, 4.4); const n = r.listy.length;
  for (let k = 45; k <= 60; k++) { const q = razlozhit(plan, k / 10); if (q.listy.length > n) break; r = q; }
  const kto = plan.poChislu ? podpisPlana(plan) : `${plan.vozrastNazv}, ${plan.lyudi}`;
  return r.listy.map((stroki, i) => {
    const out = [];
    if (i) out.push({ t: `${plan.nazv}, лист ${i + 1}`, x: X0, y: 15, size: 4.4, sleva: true, c: SER });
    else { const p = `${kto}. ${formatMinut(plan.minut)}`; out.push({ t: plan.nazv, x: 105, y: 18, size: 7.4 }, { t: p, x: 105, y: 26.5, size: Math.min(4.8, 4.8 * (SH / (shirina(p, 4.8, true) * ZAPAS))), c: SER }); }
    for (const q of stroki) out.push({ t: q.t, x: q.x, y: q.y, size: r.size, sleva: true, ...(q.zhirno ? { zhirno: true } : {}), ...(q.c ? { c: q.c } : {}) });
    if (i === r.listy.length - 1 && r.niz < 256) {
      out.push({ t: 'Заметки', x: X0, y: r.niz + 9, size: 4.8, sleva: true, zhirno: true });
      for (let y = r.niz + 20; y <= 280; y += 10) out.push({ d: `M${X0} ${y}L${X0 + SH} ${y}`, m: [0, 0, 1], stroke: '#888888', lw: 0.25 });
    }
    return out;
  });
}
