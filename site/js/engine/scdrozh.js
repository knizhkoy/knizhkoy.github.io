// Движок страниц «Сценарий дня рождения» и «Игры на день рождения»: конструктор по минутам, фильтр игр, разметка карточек и листы сценария.
import { GRUPPY_IGR, IGRY } from './scdrozh-igry.js';
import { FANTY, KARTY_POISKA, PREDSKAZANIYA, SLOVA_POKAZAT, STIHI, VOPROSY_OB_IMENINNIKE, ZAGADKI, zagadkiPo } from './scdrozh-materialy.js';
import { chtoPrigotovit, SCENARII } from './scdrozh-scenarii.js';
import { esc, formatGostey, formatIgr, formatMinut, skl, VOZRAST_NAZV, VOZRASTY } from './scdrozh-slova.js';
import { shirina } from './shirina.js';

export { chtoPrigotovit, esc, FANTY, formatGostey, formatIgr, formatMinut, GRUPPY_IGR, IGRY, KARTY_POISKA, PREDSKAZANIYA, SCENARII, skl, SLOVA_POKAZAT, STIHI, VOPROSY_OB_IMENINNIKE, VOZRAST_NAZV, VOZRASTY, ZAGADKI, zagadkiPo };

const UROVEN = { tiho: 0, umerenno: 1, mozhno: 2 };
const SHUM_NAZV = { tiho: 'тихо', umerenno: 'умеренный шум', mozhno: 'можно шумно' };
const OTDYH = { nazv: 'Свободная игра', chto: 'Ничего не ведите, просто будьте рядом. Поставьте на видное место воду, выложите игрушки, бумагу и карандаши.', slova: 'Перерыв! Ведущий идёт пить чай, а вы играете во что хотите. Можно рисовать, строить, болтать или просто лежать на ковре и смотреть в потолок. Когда хлопну два раза, собираемся снова.' };
const OTDYH_VZROSLYH = { nazv: 'Свободное время', chto: 'Включите негромкую музыку и дайте гостям поговорить. Можно посмотреть старые фотографии или выйти на воздух.', slova: 'Объявляю перерыв без программы. Кто давно не виделся, садитесь рядом и рассказывайте. Кто хочет тишины, идите помогать с чаем: на кухне сейчас самое спокойное место.' };
const celoe = (x, ot, doo, zapas) => { const n = Math.round(Number(x)); return x === '' || !Number.isFinite(n) ? zapas : Math.min(doo, Math.max(ot, n)); };
const summa = (a) => a.reduce((q, e) => q + e.min, 0);
export const summaMinut = summa;

/** Готовый сценарий в том же виде, что и собранный: одна разметка и один лист на оба. */
export const gotovyyPlan = (sc) => ({ ...sc, vozrastNazv: sc.vozrast, minut: summa(sc.etapy), podgotovka: chtoPrigotovit(sc.etapy) });

/**
 * План под условия. Начало, стол и прощание есть всегда. Этапы берём по важности, пока хватает минут,
 * не подходящие по шуму и месту убираем, свободное время заполняем играми из подборки.
 */
export function sobratScenariy({ vozrast = '7-8', gostey = 6, minut = 90, mesto = 'kvartira', shum = 'umerenno' } = {}) {
  const sc = SCENARII.find((q) => q.vozrastKey === vozrast) ?? SCENARII[2];
  const kGost = celoe(gostey, 2, 15, 6); const lyudey = kGost + 1; const vsego = celoe(minut, 30, 180, 90);
  const uroven = UROVEN[shum] ?? 1; const dvor = mesto === 'dvor';
  const podhodit = (q) => q.shum <= uroven && !(dvor && q.dom);

  const kopiya = (e) => ({ ...e, cel: e.min, min: e.ot });
  const [start, stol, final] = ['start', 'stol', 'final'].map((t) => kopiya(sc.etapy.find((e) => e.tip === t)));
  const svobodno = () => vsego - summa([start, stol, final, ...dela, ...igry]);
  const dela = []; const igry = [];
  for (const e of sc.etapy.filter((q) => q.tip === 'delo' && podhodit(q)).sort((a, b) => a.v - b.v)) {
    if (e.ot <= svobodno() && (!e.posle || dela.some((q) => q.nazv === e.posle))) dela.push(kopiya(e));
  }
  const vse = () => [start, ...dela, ...igry, stol, final];
  /** Добавляем по минуте тому, кто дальше всех от своей нормы. */
  const rastit = (norma) => {
    while (svobodno() > 0) {
      const e = vse().filter((q) => q.min < norma(q)).sort((a, b) => a.min / norma(a) - b.min / norma(b))[0];
      if (!e) return;
      e.min += 1;
    }
  };
  rastit((q) => q.cel);

  const zanyato = new Set([sc.zapasIgra, ...sc.etapy.map((e) => e.igra)]);
  const zapas = IGRY.filter((g) => g.vozrast.includes(sc.vozrastKey) && lyudey >= g.minLyudey && lyudey <= g.maxLyudey && podhodit(g) && !zanyato.has(g.id))
    .sort((a, b) => a.vozrast.length - b.vozrast.length);
  while (igry.length < 7) {
    // Первая игра идёт до стола, после еды начинаем с сидячей, дальше чередуем.
    const nado = igry.length === 0 || igry.length % 2 === 0 ? 'dvizhenie' : 'sidya';
    const g = zapas.filter((q) => q.minut <= svobodno()).sort((a, b) => (b.dvizhenie === nado) - (a.dvizhenie === nado))[0];
    if (!g) break;
    zapas.splice(zapas.indexOf(g), 1);
    igry.push({ tip: 'igra', id: g.id, min: g.minut, cel: g.minut, do: g.minut + 3, nazv: `Игра «${g.nazv}»`, pravila: g.pravila, sovet: g.vzroslomu, nado: g.rekvizit ? [`Для игры «${g.nazv}»: ${g.nuzhno}`] : [] });
  }
  rastit((q) => q.do);
  // Немного лишнего времени отдаём столу, а если его много – честно пишем: свободная игра.
  const otdyh = [];
  if (svobodno() <= 10) stol.min += svobodno();
  else otdyh.push({ tip: 'otdyh', min: svobodno(), nado: [], ...(sc.vozrastKey === 'semya' || sc.vozrastKey === 'yubiley' ? OTDYH_VZROSLYH : OTDYH) });

  const poPoryadku = sc.etapy.filter((e) => dela.some((q) => q.nazv === e.nazv)).map((e) => dela.find((q) => q.nazv === e.nazv));
  const etapy = [start, ...poPoryadku, ...igry.slice(0, 1), stol, ...igry.slice(1, 3), ...otdyh, ...igry.slice(3), final];
  const za = sc.vozrastKey === 'semya' || sc.vozrastKey === 'yubiley';
  const pol = Math.floor(lyudey / 2);
  const poGostyam = kGost <= 3 ? sc.dvoe : kGost >= 8 ? sc.desyat
    : za ? 'За одним столом все слышат друг друга, делиться на команды не нужно.'
      : `Вместе с именинником вас ${lyudey}. Играйте все вместе, а для командных заданий разделитесь: ${pol === lyudey - pol ? `${pol} и ${pol}` : `${pol} и ${lyudey - pol}`}.`;
  return {
    id: sc.id, nazv: sc.nazv, tema: sc.tema, vozrast: sc.vozrastKey, vozrastNazv: sc.vozrast, gostey: kGost, minut: vsego, etapy,
    podgotovka: chtoPrigotovit(etapy), mestoNazv: dvor ? 'двор' : 'квартира', shumNazv: SHUM_NAZV[shum] ?? SHUM_NAZV.umerenno,
    poGostyam,
    proMesto: dvor
      ? 'Во дворе договоритесь о границе, за которую не выходим. Возьмите воду, салфетки и плед, а бумагу прижмите камешками или книгой.'
      : 'Уберите с пола провода, хрупкое и скользкие коврики. Балкон закройте, к плите никого не пускайте.',
    proShum: uroven === 0 ? 'Вместо аплодисментов машите руками или щёлкайте пальцами: выходит смешно, а соседи спят.'
      : uroven === 1 ? 'После каждой подвижной игры ставьте спокойную.' : 'Перед тортом сделайте паузу: пять минут без беготни и музыки.',
    proVremya: vsego > ({ '3-4': 90, '5-6': 120 }[sc.vozrastKey] ?? 180) ? `Детям ${sc.vozrastKey === '3-4' ? '3–4 лет обычно хватает часа-полутора' : '5–6 лет обычно хватает полутора-двух часов'}. Устали раньше – пропустите игры и переходите к прощанию.` : '',
    zapasnaya: sc.zapasnaya, uspokoit: sc.uspokoit,
  };
}

const vNizhniy = (s) => String(s).toLowerCase().replace(/ё/g, 'е').replace(/\u00a0/g, ' ');
/** Фильтр игр. gostey – сколько пришло гостей, именинник прибавляется сам. */
export function podborIgr({ vozrast = '', gostey = '', dvizhenie = '', rekvizit = '', minut = '', poisk = '' } = {}) {
  const slova = vNizhniy(poisk).split(/\s+/).filter(Boolean).map((s) => (s.length > 4 ? s.replace(/[аеиоуыэюяйь]{1,2}$/, '') : s)); // «бумага» найдёт и «бумаги»
  const lyudey = String(gostey).trim() === '' ? 0 : celoe(gostey, 1, 99, 0) + 1;
  return IGRY.filter((g) => {
    if (vozrast && !g.vozrast.includes(vozrast)) return false;
    if (lyudey && (lyudey < g.minLyudey || lyudey > g.maxLyudey)) return false;
    if (dvizhenie === 'tiho' ? g.shum !== 0 : dvizhenie && g.dvizhenie !== dvizhenie) return false;
    if (rekvizit && g.rekvizit !== (rekvizit === 's')) return false;
    if (Number(minut) && g.minut > Number(minut)) return false;
    const gde = vNizhniy([g.nazv, g.nuzhno, ...g.pravila].join(' '));
    return slova.every((s) => gde.includes(s));
  });
}

// ---------- Разметка: одна и та же в готовой странице и после выбора ----------
const vozrasty = (g) => g.vozrast.map((v) => VOZRAST_NAZV[v].toLowerCase()).join(', ');
export const htmlIgry = (g) => `<details class="scdr-raskr scdr-igra"><summary>${esc(g.nazv)} <span class="scdr-metka">${esc(vozrasty(g))}; ${formatMinut(g.minut)}; ${g.minLyudey}\u2060–\u2060${g.maxLyudey}\u00a0чел.; ${g.dvizhenie === 'sidya' ? 'сидя' : 'в движении'}${g.shum ? '' : ', тихо'}</span></summary>`
  + `<p><strong>Нужно:</strong> ${esc(g.nuzhno)}.</p><ol>${g.pravila.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`
  + `<p><strong>Чтобы никто не обиделся:</strong> ${esc(g.neObidet)}</p><p><strong>Взрослому:</strong> ${esc(g.vzroslomu)}</p></details>`;

const htmlEtapa = (e, ot) => `<li><strong>${ot}–${ot + e.min}\u00a0мин. ${esc(e.nazv)}</strong>`
  + (e.pravila ? `<p>${e.pravila.map(esc).join(' ')}</p><p class="scdr-chto">Взрослому: ${esc(e.sovet)}</p>` : `<p class="scdr-chto">${esc(e.chto)}</p><p>«${esc(e.slova)}»</p>`)
  + (e.zagadki ? `<ul>${zagadkiPo(e.zagadki).map((q) => `<li>${q.stroki.map(esc).join('<br>')}<br><strong>${esc(q.otvet)}</strong></li>`).join('')}</ul>` : '')
  + (e.spisok ? `<p>${esc(e.spisok[0])}: ${e.spisok[1].map(esc).join('; ')}.</p>` : '') + '</li>';
/** Советы: у готового сценария – для двоих и десяти гостей, у собранного – под своё число. */
export const sovety = (plan) => [
  ...(plan.poGostyam ? [['По числу гостей', plan.poGostyam], ['Место', plan.proMesto], ['Шум', plan.proShum], ...(plan.proVremya ? [['Время', plan.proVremya]] : [])] : [['Если гостей двое', plan.dvoe], ['Если гостей десять', plan.desyat]]),
  ['Запасная игра', plan.zapasnaya], ['Как успокоить перед уходом', plan.uspokoit],
];
export function htmlPlana(plan) {
  let t = 0;
  return `<p><strong>Приготовьте:</strong></p><ul>${plan.podgotovka.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`
    + `<ol class="scdr-plan">${plan.etapy.map((e) => { const s = htmlEtapa(e, t); t += e.min; return s; }).join('')}</ol>`
    + sovety(plan).map(([a, b]) => `<p><strong>${a}:</strong> ${esc(b)}</p>`).join('');
}
export const podpisPlana = (plan) => `${plan.vozrastNazv}, ${formatGostey(plan.gostey)} и именинник, ${plan.mestoNazv}, ${plan.shumNazv}`;
export const htmlOtveta = (plan) => `<p class="scdr-itog"><strong>${esc(plan.nazv)}</strong>: ${plan.etapy.map((e) => e.min).join(' + ')} = ${formatMinut(summa(plan.etapy))}</p><p>${esc(podpisPlana(plan))}.</p>${htmlPlana(plan)}`;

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
  abz('Приготовьте', { zhirno: true, c: OTV, kleit: true });
  abz(`${plan.podgotovka.join('. ')}.`);
  let m = 0;
  for (const e of plan.etapy) {
    zag(`${m}–${m + e.min} мин. ${e.nazv}`); m += e.min;
    if (e.pravila) { abz(e.pravila.join(' ')); abz(`Взрослому: ${e.sovet}`, { c: SER }); } else { abz(e.chto, { c: SER }); abz(`«${e.slova}»`, { x: X0 + 4 }); }
    if (e.zagadki) for (const q of zagadkiPo(e.zagadki)) abz(`– ${q.stroki.join(' / ')} (${q.otvet})`, { x: X0 + 4 });
    if (e.spisok) abz(`${e.spisok[0]}: ${e.spisok[1].join('; ')}.`, { x: X0 + 4 });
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
  for (let k = 45; k <= 56; k++) { const q = razlozhit(plan, k / 10); if (q.listy.length > n) break; r = q; }
  const kto = plan.poGostyam ? podpisPlana(plan) : `${plan.vozrastNazv}, ${plan.lyudi}`;
  return r.listy.map((stroki, i) => {
    const out = [];
    if (i) out.push({ t: `${plan.nazv}, лист ${i + 1}`, x: X0, y: 15, size: 4.4, sleva: true, c: SER });
    else { const p = `${kto}. ${formatMinut(plan.minut)}`; out.push({ t: plan.nazv, x: 105, y: 18, size: 7.4 }, { t: p, x: 105, y: 26.5, size: Math.min(4.6, 4.6 * (SH / (shirina(p, 4.6, true) * ZAPAS))), c: SER }); }
    for (const q of stroki) out.push({ t: q.t, x: q.x, y: q.y, size: r.size, sleva: true, ...(q.zhirno ? { zhirno: true } : {}), ...(q.c ? { c: q.c } : {}) });
    if (i === r.listy.length - 1 && r.niz < 256) {
      out.push({ t: 'Заметки', x: X0, y: r.niz + 9, size: 4.8, sleva: true, zhirno: true });
      for (let y = r.niz + 20; y <= 280; y += 10) out.push({ d: `M${X0} ${y}L${X0 + SH} ${y}`, m: [0, 0, 1], stroke: '#888888', lw: 0.25 });
    }
    return out;
  });
}