// Движок расчёта переносов и подбора сроков отчётности на 2027 год.
import {
  DNI_NEDELI,
  MESYACY,
  MESYACY_ROD,
  PERENOSY_VYH_2027,
  PRAZDNIKI_2027,
  RABOCHIE_SUBBOTY_2027,
  SROKI_2027,
} from './srokot-slova.js';

const pad2 = (n) => String(n).padStart(2, '0');

export function izIso(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso ?? '').trim());
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

export function vIso(dt) {
  return `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`;
}

export function razobratDatu(s) {
  const t = String(s ?? '').trim();
  if (!t) return null;
  const mIso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t);
  if (mIso) return izIso(t);
  const mRu = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(t);
  if (mRu) return izIso(`${mRu[3]}-${pad2(mRu[2])}-${pad2(mRu[1])}`);
  return null;
}

export function formatRu(iso) {
  const dt = izIso(iso);
  if (!dt) return '';
  return `${pad2(dt.getUTCDate())}.${pad2(dt.getUTCMonth() + 1)}.${dt.getUTCFullYear()}`;
}

export function formatSlovo(iso) {
  const dt = izIso(iso);
  if (!dt) return '';
  return `${dt.getUTCDate()} ${MESYACY_ROD[dt.getUTCMonth()]} ${dt.getUTCFullYear()}`;
}

export function denNedeli(iso) {
  const dt = izIso(iso);
  return dt ? DNI_NEDELI[dt.getUTCDay()] : '';
}

export function prichinaVyhodnogo(iso) {
  if (PRAZDNIKI_2027[iso]) return PRAZDNIKI_2027[iso];
  if (PERENOSY_VYH_2027[iso]) return PERENOSY_VYH_2027[iso];
  if (RABOCHIE_SUBBOTY_2027[iso]) return null;
  const dt = izIso(iso);
  if (!dt) return null;
  const dow = dt.getUTCDay();
  if (dow === 0) return 'воскресенье';
  if (dow === 6) return 'суббота';
  return null;
}

export function rabochiyDen(iso) {
  if (RABOCHIE_SUBBOTY_2027[iso]) return true;
  return prichinaVyhodnogo(iso) === null;
}

export function pribavitDni(iso, n) {
  const dt = izIso(iso);
  if (!dt) return '';
  dt.setUTCDate(dt.getUTCDate() + n);
  return vIso(dt);
}

/**
 * Расчёт переноса срока по п. 7 ст. 6.1 НК РФ (с учётом Закона от 30.11.2026 № 363-ФЗ).
 * tip: 'nalog' (налог, аванс или срок конца декабря по 363-ФЗ) или 'prochee'.
 */
export function perenosSroka(isoOrRu, tip = 'prochee') {
  const dt = razobratDatu(isoOrRu);
  if (!dt) return { oshibka: 'Введите дату в формате ДД.ММ.ГГГГ или ГГГГ-ММ-ДД.' };
  const ishod = vIso(dt);
  const year = dt.getUTCFullYear();
  if (year !== 2027) return { oshibka: 'Проверка переносов работает для дат 2027 года.' };

  const prich = prichinaVyhodnogo(ishod);
  if (!prich) {
    const korotk = RABOCHIE_SUBBOTY_2027[ishod] ? ` (${RABOCHIE_SUBBOTY_2027[ishod]})` : '';
    return {
      ishod,
      itog: ishod,
      perenesen: false,
      nazad: false,
      denIshod: denNedeli(ishod),
      denItog: denNedeli(ishod),
      prichina: `Переноса нет: ${formatRu(ishod)} (${denNedeli(ishod)}) – рабочий день${korotk}.`,
    };
  }

  const mo = dt.getUTCMonth() + 1;
  const day = dt.getUTCDate();
  const nazad = tip === 'nalog' && mo === 12 && day >= 28 && day <= 31;
  const shag = nazad ? -1 : 1;
  let cur = ishod;
  let krogi = 0;
  while (!rabochiyDen(cur) && krogi < 30) {
    cur = pribavitDni(cur, shag);
    krogi++;
  }

  const prichStr = nazad
    ? `${formatRu(ishod)} (${denNedeli(ishod)}) – ${prich}. Для налогов со сроком 28–31 декабря перенос идёт на предыдущий рабочий день (Закон от 30.11.2026 № 363-ФЗ).`
    : `${formatRu(ishod)} (${denNedeli(ishod)}) – ${prich}. Срок переносится на ближайший следующий рабочий день (п. 7 ст. 6.1 НК РФ).`;

  return {
    ishod,
    itog: cur,
    perenesen: true,
    nazad,
    denIshod: denNedeli(ishod),
    denItog: denNedeli(cur),
    prichina: prichStr,
  };
}

export function raznicaDney(isoA, isoB) {
  const a = izIso(isoA);
  const b = izIso(isoB);
  if (!a || !b) return 0;
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

export function sklonenie(n, one, two, five) {
  const a = Math.abs(Math.trunc(n)) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 19) return five;
  if (b === 1) return one;
  if (b >= 2 && b <= 4) return two;
  return five;
}

export function dneySlovom(n) {
  const k = Math.abs(Math.trunc(n));
  return `${k}\u00a0${sklonenie(k, 'день', 'дня', 'дней')}`;
}

export function podhodit(zapis, vybor) {
  const { kto = 'ip', rezhim = 'usn_d', rab = false, nds = false } = vybor;
  // Самозанятый (НПД) – отдельный режим без деклараций УСН, РСВ и НДС.
  if (rezhim === 'npd') {
    return zapis.rezhim.includes('npd');
  }
  if (zapis.rezhim.includes('npd') && zapis.rezhim.length === 1) return false;
  if (zapis.ktoTip !== 'vse' && zapis.ktoTip !== kto) return false;
  if (!zapis.rezhim.includes('vse') && !zapis.rezhim.includes(rezhim)) return false;
  if (zapis.rab === true && !rab) return false;
  if (zapis.rab === false && rab) return false;
  if (zapis.nds === true && !nds) return false;
  if (zapis.nds === false && nds) return false;
  return true;
}

export function moiSroki(vybor, segodnyaIso = '2027-01-11') {
  const spisok = SROKI_2027
    .filter((z) => podhodit(z, vybor))
    .map((z) => ({
      ...z,
      ostalos: raznicaDney(segodnyaIso, z.srokFakt),
      mesyac: Number(z.srokFakt.slice(5, 7)),
      srokZakonRu: formatRu(z.srokZakon),
      srokFaktRu: formatRu(z.srokFakt),
    }))
    .sort((a, b) => a.srokFakt.localeCompare(b.srokFakt) || a.chto.localeCompare(b.chto, 'ru'));

  // Если список вдруг пуст для редкой комбинации (например, ИП на ПСН без работников),
  // добавляем базовую напоминалку об учёте.
  const blizhayshiy = spisok.find((z) => z.ostalos >= 0) ?? null;
  return { spisok, blizhayshiy, vsego: spisok.length };
}

export function srokiMesyaca(mesyacNum) {
  const m = Number(mesyacNum);
  if (m < 1 || m > 12) return [];
  const prefix = `2027-${pad2(m)}-`;
  return SROKI_2027
    .filter((z) => z.srokFakt.startsWith(prefix))
    .map((z) => ({
      ...z,
      srokZakonRu: formatRu(z.srokZakon),
      srokFaktRu: formatRu(z.srokFakt),
      denNedeli: denNedeli(z.srokFakt),
    }))
    .sort((a, b) => a.srokFakt.localeCompare(b.srokFakt) || a.chto.localeCompare(b.chto, 'ru'));
}

export function gruppirovatPoMesyacam(spisok) {
  const out = [];
  for (let m = 1; m <= 12; m++) {
    const items = spisok.filter((z) => Number(z.srokFakt.slice(5, 7)) === m);
    if (items.length) out.push({ mesyac: m, nazvanie: MESYACY[m - 1], items });
  }
  return out;
}

const icsDate = (iso) => iso.replace(/-/g, '');
const icsEsc = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

export function sdelatIcs(spisok, nazvanieKalendarya = 'Сроки сдачи отчётности 2027') {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//knizhkoi//sroki-2027//RU',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${icsEsc(nazvanieKalendarya)}`,
  ];
  for (const z of spisok) {
    const dtStart = icsDate(z.srokFakt);
    const dtEnd = icsDate(pribavitDni(z.srokFakt, 1));
    lines.push(
      'BEGIN:VEVENT',
      `UID:${z.id}-${dtStart}@srokot-2027`,
      `DTSTAMP:20261231T080000Z`,
      `DTSTART;VALUE=DATE:${dtStart}`,
      `DTEND;VALUE=DATE:${dtEnd}`,
      `SUMMARY:${icsEsc(z.chto)} (${icsEsc(z.period)})`,
      `DESCRIPTION:${icsEsc(`Куда: ${z.kuda}. Основание: ${z.osnovanie}. Срок по закону: ${formatRu(z.srokZakon)}.`)}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'TRIGGER:-P3D',
      `DESCRIPTION:${icsEsc(`Через 3 дня срок: ${z.chto}`)}`,
      'END:VALARM',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return `${lines.join('\r\n')}\r\n`;
}

export function vseSroki2027() {
  return SROKI_2027;
}
