// Движок страницы «Вирусы»: интерактивные схемы, этапы размножения, подбор вопросов для тренажёра.
import { esc } from './schet.js';
import {
  ETAPY_FAGA,
  POR_VIRUSOV,
  RAZMERY_TABLICA,
  SRAVNENIE_TABLICA,
  STROENIE_TABLICA,
  TEMY_TRENAZHERA,
  VIRUSY,
  VOPROSY_TRENAZHERA,
} from './virus-slova.js';

export {
  ETAPY_FAGA,
  POR_VIRUSOV,
  RAZMERY_TABLICA,
  SRAVNENIE_TABLICA,
  STROENIE_TABLICA,
  TEMY_TRENAZHERA,
  VIRUSY,
  VOPROSY_TRENAZHERA,
};

export const chastiVirusa = (vid) => VIRUSY[vid]?.chasti ?? VIRUSY.fag.chasti;

export function opisatChast(vid, chastId) {
  const v = VIRUSY[vid] ?? VIRUSY.fag;
  return v.chasti.find((c) => c.id === chastId) ?? v.chasti[0];
}

export function etapPoNomeru(n) {
  const k = Math.min(ETAPY_FAGA.length, Math.max(1, Number(n) || 1));
  return ETAPY_FAGA[k - 1];
}

export const sleduyushchiyEtap = (n) => Math.min(ETAPY_FAGA.length, (Number(n) || 1) + 1);
export const predydushchiyEtap = (n) => Math.max(1, (Number(n) || 1) - 1);

const akt = (id, cur) => (id === cur ? ' vr-akt' : '');

/** Интерактивная SVG-схема выбранного вируса (viewBox 0 0 360 250). */
export function risunokVirusa(vid, aktivnayaChast = '') {
  const cur = aktivnayaChast || chastiVirusa(vid)[0].id;
  if (vid === 'gripp') {
    const shipy = [];
    for (let i = 0; i < 14; i++) {
      const a = (i * Math.PI * 2) / 14;
      const x1 = 180 + Math.cos(a) * 66;
      const y1 = 122 + Math.sin(a) * 66;
      const x2 = 180 + Math.cos(a) * 86;
      const y2 = 122 + Math.sin(a) * 86;
      shipy.push(
        `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#b30062" stroke-width="5" stroke-linecap="round"/>` +
          `<circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="5" fill="#b30062"/>`,
      );
    }
    return `<svg viewBox="0 0 360 250" role="img" aria-label="Схема строения вируса гриппа" class="vr-svg">
  <g class="vr-chast${akt('shipy', cur)}" data-chast="shipy" tabindex="0" role="button" aria-label="Белковые шипы">${shipy.join('')}</g>
  <g class="vr-chast${akt('obolochka', cur)}" data-chast="obolochka" tabindex="0" role="button" aria-label="Оболочка (суперкапсид)">
    <circle cx="180" cy="122" r="66" fill="#ffe27a" stroke="#121212" stroke-width="3.5"/>
    <circle cx="180" cy="122" r="57" fill="#fffdf3" stroke="#121212" stroke-width="1.5" stroke-dasharray="5 3"/>
  </g>
  <g class="vr-chast${akt('kapsid', cur)}" data-chast="kapsid" tabindex="0" role="button" aria-label="Капсид">
    <circle cx="180" cy="122" r="46" fill="#cfe3ff" stroke="#1d4ed8" stroke-width="3"/>
  </g>
  <g class="vr-chast${akt('nk', cur)}" data-chast="nk" tabindex="0" role="button" aria-label="Нуклеиновая кислота (РНК)">
    <path d="M158 100c8-10 20 8 28-2s14 14 20 4" fill="none" stroke="#1d7a37" stroke-width="4" stroke-linecap="round"/>
    <path d="M152 120c10-8 22 10 34 0s16 8 22-4" fill="none" stroke="#1d7a37" stroke-width="4" stroke-linecap="round"/>
    <path d="M156 142c12-10 20 10 32 0s14 6 18-6" fill="none" stroke="#1d7a37" stroke-width="4" stroke-linecap="round"/>
  </g>
  <line x1="258" y1="68" x2="278" y2="52" stroke="#222" stroke-width="1.5"/>
  <text x="282" y="55" font-size="13" fill="#121212">шипы</text>
  <line x1="244" y1="122" x2="278" y2="122" stroke="#222" stroke-width="1.5"/>
  <text x="282" y="126" font-size="13" fill="#121212">оболочка</text>
  <line x1="142" y1="96" x2="96" y2="70" stroke="#222" stroke-width="1.5"/>
  <text x="92" y="73" font-size="13" text-anchor="end" fill="#121212">капсид</text>
  <line x1="154" y1="142" x2="96" y2="170" stroke="#222" stroke-width="1.5"/>
  <text x="92" y="174" font-size="13" text-anchor="end" fill="#121212">РНК</text>
  <text x="180" y="238" font-size="13" text-anchor="middle" fill="#444">80–120 нм</text>
</svg>`;
  }

  if (vid === 'vtm') {
    const kletki = [];
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 4; c++) {
        const x = 148 + c * 16 + (r % 2) * 3;
        const y = 44 + r * 26;
        kletki.push(`<rect x="${x}" y="${y}" width="15" height="23" rx="4" fill="#ffe27a" stroke="#121212" stroke-width="2"/>`);
      }
    }
    return `<svg viewBox="0 0 360 250" role="img" aria-label="Схема строения вируса табачной мозаики" class="vr-svg">
  <g class="vr-chast${akt('kapsid', cur)}" data-chast="kapsid" tabindex="0" role="button" aria-label="Спиральный капсид">
    <rect x="144" y="40" width="72" height="164" rx="10" fill="#fff3c9" stroke="#121212" stroke-width="3"/>
    ${kletki.join('')}
  </g>
  <g class="vr-chast${akt('nk', cur)}" data-chast="nk" tabindex="0" role="button" aria-label="Нуклеиновая кислота (РНК)">
    <path d="M180 30C156 54 204 72 180 96S204 134 180 158 198 188 180 212" fill="none" stroke="#1d7a37" stroke-width="6" stroke-linecap="round"/>
  </g>
  <line x1="216" y1="88" x2="254" y2="88" stroke="#222" stroke-width="1.5"/>
  <text x="258" y="92" font-size="13" fill="#121212">капсид</text>
  <line x1="184" y1="158" x2="108" y2="158" stroke="#222" stroke-width="1.5"/>
  <text x="104" y="162" font-size="13" text-anchor="end" fill="#121212">РНК</text>
  <text x="180" y="238" font-size="13" text-anchor="middle" fill="#444">около 300 × 18 нм</text>
</svg>`;
  }

  // Бактериофаг Т4
  return `<svg viewBox="0 0 360 250" role="img" aria-label="Схема строения бактериофага Т4" class="vr-svg">
  <g class="vr-chast${akt('kapsid', cur)}" data-chast="kapsid" tabindex="0" role="button" aria-label="Капсид (головка)">
    <polygon points="180,20 220,42 220,88 180,110 140,88 140,42" fill="#cfe3ff" stroke="#121212" stroke-width="3" stroke-linejoin="round"/>
  </g>
  <g class="vr-chast${akt('nk', cur)}" data-chast="nk" tabindex="0" role="button" aria-label="Нуклеиновая кислота (ДНК)">
    <path d="M162 46c10-12 26 12 36 0m-36 18c10-12 26 12 36 0m-36 18c10-12 26 12 36 0" fill="none" stroke="#1d7a37" stroke-width="4.5" stroke-linecap="round"/>
  </g>
  <g class="vr-chast${akt('otrostok', cur)}" data-chast="otrostok" tabindex="0" role="button" aria-label="Отросток (хвост)">
    <rect x="166" y="110" width="28" height="68" rx="3" fill="#ffe27a" stroke="#121212" stroke-width="3"/>
    <line x1="166" y1="126" x2="194" y2="126" stroke="#121212" stroke-width="2"/>
    <line x1="166" y1="142" x2="194" y2="142" stroke="#121212" stroke-width="2"/>
    <line x1="166" y1="158" x2="194" y2="158" stroke="#121212" stroke-width="2"/>
    <polygon points="154,178 206,178 198,192 162,192" fill="#ffd200" stroke="#121212" stroke-width="2.5"/>
  </g>
  <g class="vr-chast${akt('niti', cur)}" data-chast="niti" tabindex="0" role="button" aria-label="Хвостовые нити">
    <path d="M162 184L130 198L114 224M166 190L142 208L136 226M198 184L230 198L246 224M194 190L218 208L224 226" fill="none" stroke="#b30062" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  <line x1="140" y1="54" x2="104" y2="54" stroke="#222" stroke-width="1.5"/>
  <text x="100" y="58" font-size="13" text-anchor="end" fill="#121212">капсид</text>
  <line x1="196" y1="64" x2="256" y2="54" stroke="#222" stroke-width="1.5"/>
  <text x="260" y="58" font-size="13" fill="#121212">ДНК</text>
  <line x1="194" y1="144" x2="256" y2="144" stroke="#222" stroke-width="1.5"/>
  <text x="260" y="148" font-size="13" fill="#121212">отросток</text>
  <line x1="234" y1="204" x2="262" y2="204" stroke="#222" stroke-width="1.5"/>
  <text x="266" y="208" font-size="13" fill="#121212">нити</text>
  <text x="180" y="242" font-size="13" text-anchor="middle" fill="#444">50 × 225 нм</text>
</svg>`;
}

/** Мини-фаг для схемы этапов размножения. */
function miniFag(cx, cy, s = 1, sDna = true) {
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    <polygon points="0,-24 16,-14 16,6 0,16 -16,6 -16,-14" fill="#cfe3ff" stroke="#121212" stroke-width="2.5"/>
    ${sDna ? '<path d="M-8 -8c5-6 11 6 16 0m-16 8c5-6 11 6 16 0" fill="none" stroke="#1d7a37" stroke-width="2.5" stroke-linecap="round"/>' : ''}
    <rect x="-5" y="16" width="10" height="26" fill="#ffe27a" stroke="#121212" stroke-width="2"/>
    <path d="M-6 40L-22 48L-26 60M6 40L22 48L26 60" fill="none" stroke="#b30062" stroke-width="2.4" stroke-linecap="round"/>
  </g>`;
}

/** SVG-схема текущего этапа размножения бактериофага (viewBox 0 0 420 220). */
export function risunokEtapa(n) {
  const e = etapPoNomeru(n);
  let telo = '';
  if (e.n === 1) {
    telo = `${miniFag(210, 44, 0.9, true)}
      <text x="210" y="168" font-size="14" text-anchor="middle" fill="#121212">клетка бактерии</text>`;
  } else if (e.n === 2) {
    telo = `${miniFag(210, 44, 0.9, false)}
      <path d="M210 92c-8 10 8 20 0 30s8 18 0 28" fill="none" stroke="#1d7a37" stroke-width="4" stroke-linecap="round"/>
      <text x="275" y="138" font-size="13" fill="#1d7a37" font-weight="700">ДНК фага</text>`;
  } else if (e.n === 3) {
    telo = `${miniFag(210, 44, 0.9, false)}
      ${miniFag(145, 148, 0.55, true)}
      ${miniFag(210, 152, 0.55, true)}
      ${miniFag(275, 148, 0.55, true)}
      <text x="210" y="198" font-size="13" text-anchor="middle" fill="#121212">внутри собираются новые фаги</text>`;
  } else {
    telo = `<path d="M90 120 Q120 96 165 104" fill="none" stroke="#121212" stroke-width="4" stroke-dasharray="10 6"/>
      <path d="M255 104 Q300 96 330 120" fill="none" stroke="#121212" stroke-width="4" stroke-dasharray="10 6"/>
      ${miniFag(135, 62, 0.65, true)}
      ${miniFag(210, 46, 0.65, true)}
      ${miniFag(285, 62, 0.65, true)}
      ${miniFag(175, 145, 0.6, true)}
      ${miniFag(248, 145, 0.6, true)}
      <text x="210" y="202" font-size="13" text-anchor="middle" fill="#121212">бактерия разрушается, фаги выходят</text>`;
  }
  const stenka =
    e.n === 4
      ? '<path d="M84 128 C84 178 135 208 210 208 C285 208 336 178 336 128" fill="#fff3c9" stroke="#121212" stroke-width="3" stroke-dasharray="10 6"/>'
      : '<rect x="84" y="96" width="252" height="110" rx="55" fill="#fff3c9" stroke="#121212" stroke-width="3"/>';

  return `<svg viewBox="0 0 420 220" role="img" aria-label="Этап ${e.n}: ${esc(e.nazv)}" class="vr-svg">
  ${stenka}
  ${telo}
</svg>`;
}

export const shuffle = (items, rand = Math.random) => {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/** Подбирает n вопросов выбранной темы и перемешивает варианты ответа. */
export function vzyatVoprosy(tema = 'vse', skolko = 8, rand = Math.random) {
  const pool = tema === 'vse' ? VOPROSY_TRENAZHERA : VOPROSY_TRENAZHERA.filter((q) => q.tema === tema);
  const limit = Math.max(1, Math.min(pool.length, Number(skolko) || 8));
  return shuffle(pool, rand)
    .slice(0, limit)
    .map((q) => {
      const idx = shuffle(q.o.map((_, i) => i), rand);
      return {
        ...q,
        varianty: idx.map((i) => ({
          t: esc(q.o[i]),
          verno: i === q.ok,
          h: q.h,
        })),
      };
    });
}

export function kartaRazbora(q) {
  return `<p><b>${esc(q.v)}</b></p><p>Ответ: <b>${esc(q.o[q.ok])}</b></p><p class="hint">${esc(q.h)}</p>`;
}
