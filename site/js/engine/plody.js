// Движок страницы «Виды плодов растений»: определитель, поиск по словарю растений,
// подробные векторные схемы 12 типов плодов в разрезе и подбор вопросов для тренажёра.
import { RASTENIYA, TIPY, TIP_PO_ID, UDIVITELNYE, VOPROSY_TRENAZHER } from './plody-slova.js';

export { RASTENIYA, TIPY, TIP_PO_ID, UDIVITELNYE, VOPROSY_TRENAZHER };

/** Нормализация строки для поиска (регистр, пробелы, ё/е). */
export function norm(s) {
  return String(s ?? '')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^a-zа-я0-9 -]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Экранирование HTML. */
export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[c]);
}

/** Определитель вида плода по ответам (2–4 шага). */
export function opredelit(otvety = {}) {
  const { sok, semena, vskr, osob } = otvety;
  const shagi = [];

  if (!sok) return { gotov: false, shag: 'sok', shagi };
  shagi.push(`Околоплодник: ${sok}`);

  if (sok === 'сочный') {
    if (!semena) return { gotov: false, shag: 'semena', shagi };
    shagi.push(`Семян: ${semena === 'одно' ? 'обычно одно' : 'много'}`);
    if (semena === 'одно') {
      const tip = TIP_PO_ID.kostyanka;
      return {
        gotov: true,
        tip: tip.id,
        name: tip.name,
        info: tip,
        shagi: [...shagi, 'Внутри твёрдая косточка'],
        poyasnenie: 'Сочный односемянный плод с твёрдой косточкой внутри – костянка (вишня, слива, персик, абрикос).',
      };
    }
    if (!osob) return { gotov: false, shag: 'osob-soch', shagi };
    const mapSoch = {
      myakot: ['yagoda', 'Тонкая кожица, семена прямо в сочной мякоти'],
      kamery: ['yabloko', 'Мякоть из цветоложа, семена в хрящеватых камерах'],
      dolki: ['pomeranec', 'Ароматная кожура и сочные дольки (цитрусовые)'],
      korka: ['tykvina', 'Твёрдая плотная корка и толстая мякоть'],
    };
    const [id, text] = mapSoch[osob] ?? mapSoch.myakot;
    const tip = TIP_PO_ID[id];
    return {
      gotov: true,
      tip: tip.id,
      name: tip.name,
      info: tip,
      shagi: [...shagi, text],
      poyasnenie: `${tip.opisanie} Примеры: ${tip.primery}.`,
    };
  }

  // Сухой плод
  if (!vskr) return { gotov: false, shag: 'vskr', shagi };
  shagi.push(vskr === 'вскрывается' ? 'При созревании вскрывается' : 'Не вскрывается');

  if (vskr === 'вскрывается') {
    if (!osob) return { gotov: false, shag: 'osob-vskr', shagi };
    const mapVskr = {
      stvorki: ['bob', 'Две створки без перегородки, семена на створках'],
      peregorodka: ['struchok', 'Две створки и продольная плёнчатая перегородка'],
      korob: ['korobochka', 'Вскрывается дырочками, крышечкой или створками'],
    };
    const [id, text] = mapVskr[osob] ?? mapVskr.stvorki;
    const tip = TIP_PO_ID[id];
    return {
      gotov: true,
      tip: tip.id,
      name: tip.name,
      info: tip,
      shagi: [...shagi, text],
      poyasnenie: `${tip.opisanie} Примеры: ${tip.primery}.`,
    };
  }

  if (!osob) return { gotov: false, shag: 'osob-nevskr', shagi };
  const mapNevskr = {
    sros: ['zernovka', 'Тонкий околоплодник сросся с семенем'],
    svobodno: ['semyanka', 'Кожистая шелуха не срастается с семенем'],
    tverdo: ['oreh', 'Очень твёрдая деревянистая скорлупа'],
    krylo: ['krylatka', 'Есть плоское перепончатое крыло для полёта'],
  };
  const [id, text] = mapNevskr[osob] ?? mapNevskr.svobodno;
  const tip = TIP_PO_ID[id];
  return {
    gotov: true,
    tip: tip.id,
    name: tip.name,
    info: tip,
    shagi: [...shagi, text],
    poyasnenie: `${tip.opisanie} Примеры: ${tip.primery}.`,
  };
}

/** Поиск растения в словаре: точное совпадение, синоним или подсказки. */
export function najtiRastenie(zapros) {
  const q = norm(zapros);
  if (!q) return { status: 'pusto', message: 'Впишите название растения, например: томат, арбуз, вишня, горох или клён.' };

  // Точное совпадение по имени или синониму
  const toch = RASTENIYA.find(
    (r) => norm(r.name) === q || (r.alias && r.alias.some((a) => norm(a) === q)),
  );
  if (toch) return { status: 'naydeno', item: toch, tipInfo: TIP_PO_ID[toch.tip] };

  // Частичное совпадение (начало слова или подстрока)
  const podhod = RASTENIYA.filter(
    (r) => norm(r.name).includes(q) || (r.alias && r.alias.some((a) => norm(a).includes(q))),
  );
  if (podhod.length === 1) return { status: 'naydeno', item: podhod[0], tipInfo: TIP_PO_ID[podhod[0].tip] };
  if (podhod.length > 1) return { status: 'vybor', items: podhod.slice(0, 8), message: `Найдено растений: ${podhod.length}. Выберите нужное:` };

  return {
    status: 'net',
    message: `Растение «${String(zapros).trim()}» пока не найдено в словаре. Попробуйте: томат, огурец, арбуз, земляника, горох, капуста, подсолнечник, дуб или клён.`,
    primery: ['томат', 'земляника', 'арбуз', 'горох', 'капуста', 'дуб'],
  };
}

/** Перемешивание массива без изменения исходного. */
export function peremeshat(arr, rand = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Получить набор вопросов для тренажёра (без повторов). */
export function voprosyTrenazhera(nabor = 'vse', skolko = 10, rand = Math.random) {
  const pool = nabor === 'vse' ? VOPROSY_TRENAZHER : VOPROSY_TRENAZHER.filter((q) => q.kat === nabor);
  return peremeshat(pool, rand).slice(0, Math.min(skolko, pool.length));
}

/** Краткая сводка словарей для проверок и страницы. */
export function svodka() {
  const poTipam = {};
  for (const r of RASTENIYA) poTipam[r.tip] = (poTipam[r.tip] || 0) + 1;
  return {
    vsegoRasteniy: RASTENIYA.length,
    vsegoTipov: TIPY.length,
    vsegoVoprosov: VOPROSY_TRENAZHER.length,
    sochnyhTipov: TIPY.filter((t) => t.sok === 'сочный').length,
    suhihTipov: TIPY.filter((t) => t.sok === 'сухой').length,
    poTipam,
  };
}

/**
 * Внутренняя геометрия схем 12 плодов в разрезе (viewBox 0 0 120 96).
 * Подписи не ставятся поверх линий: при необходимости подпись идёт внизу под рисунком.
 */
const RISUNKI_INNER = {
  // Ягода (томат в разрезе: тонкая кожица, мякоть, камеры, много мелких семян)
  yagoda: `
    <path d="M58 18 C57 10 62 8 65 11" fill="none" stroke="#2d6e35" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M50 20 L60 15 L70 20 L63 22 L60 25 L57 22 Z" fill="#3a8a44" stroke="#1e4d23" stroke-width="1"/>
    <circle cx="60" cy="54" r="30" fill="#e84b3c" stroke="#8f2419" stroke-width="2.4"/>
    <circle cx="60" cy="54" r="26.5" fill="#f37c68"/>
    <path d="M60 32 C72 32 80 41 78 52 C74 53 68 52 63 50 C63 44 62 37 60 32 Z" fill="#c93629"/>
    <path d="M60 32 C48 32 40 41 42 52 C46 53 52 52 57 50 C57 44 58 37 60 32 Z" fill="#c93629"/>
    <path d="M60 76 C72 76 80 67 78 56 C74 55 68 56 63 58 C63 64 62 71 60 76 Z" fill="#c93629"/>
    <path d="M60 76 C48 76 40 67 42 56 C46 55 52 56 57 58 C57 64 58 71 60 76 Z" fill="#c93629"/>
    <ellipse cx="67" cy="40" rx="2.1" ry="1.4" fill="#ffe58f" stroke="#a67c00" stroke-width="0.6"/>
    <ellipse cx="72" cy="46" rx="2.1" ry="1.4" fill="#ffe58f" stroke="#a67c00" stroke-width="0.6"/>
    <ellipse cx="53" cy="40" rx="2.1" ry="1.4" fill="#ffe58f" stroke="#a67c00" stroke-width="0.6"/>
    <ellipse cx="48" cy="46" rx="2.1" ry="1.4" fill="#ffe58f" stroke="#a67c00" stroke-width="0.6"/>
    <ellipse cx="67" cy="67" rx="2.1" ry="1.4" fill="#ffe58f" stroke="#a67c00" stroke-width="0.6"/>
    <ellipse cx="72" cy="61" rx="2.1" ry="1.4" fill="#ffe58f" stroke="#a67c00" stroke-width="0.6"/>
    <ellipse cx="53" cy="67" rx="2.1" ry="1.4" fill="#ffe58f" stroke="#a67c00" stroke-width="0.6"/>
    <ellipse cx="48" cy="61" rx="2.1" ry="1.4" fill="#ffe58f" stroke="#a67c00" stroke-width="0.6"/>
  `,

  // Костянка (вишня в разрезе: кожица, сочная мякоть, твёрдая косточка, семя внутри)
  kostyanka: `
    <path d="M60 28 C61 18 68 10 75 9" fill="none" stroke="#2d6e35" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M75 9 C83 11 86 19 80 23 C75 21 73 15 75 9 Z" fill="#4aa055" stroke="#1e4d23" stroke-width="1"/>
    <path d="M60 26 C40 24 29 38 30 56 C31 74 44 85 60 85 C76 85 89 74 90 56 C91 38 80 24 60 26 Z" fill="#c2185b" stroke="#6d0c32" stroke-width="2.4"/>
    <path d="M60 30 C44 29 34 40 35 56 C36 71 46 81 60 81 C74 81 84 71 85 56 C86 40 76 29 60 30 Z" fill="#f08a9d"/>
    <ellipse cx="60" cy="56" rx="13" ry="15" fill="#d9a566" stroke="#7d4f1d" stroke-width="2.2"/>
    <ellipse cx="60" cy="56" rx="8.5" ry="10.5" fill="#fff4d6" stroke="#9e6d32" stroke-width="1"/>
  `,

  // Яблоко (в разрезе: разросшееся цветоложе, плодоножка, чашечка снизу, хрящеватые камеры с семенами)
  yabloko: `
    <path d="M60 23 C60 15 64 10 69 10" fill="none" stroke="#6b4423" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M60 23 C45 15 26 26 26 48 C26 70 40 85 54 83 C58 82.5 59 81 60 81 C61 81 62 82.5 66 83 C80 85 94 70 94 48 C94 26 75 15 60 23 Z" fill="#77b842" stroke="#355e18" stroke-width="2.4"/>
    <path d="M60 26 C47 19 30 29 30 48 C30 67 42 80 55 79 C58 78.5 59 77 60 77 C61 77 62 78.5 65 79 C78 80 90 67 90 48 C90 29 73 19 60 26 Z" fill="#f9f4d4"/>
    <path d="M55 83 L57 88 L60 85 L63 88 L65 83" fill="#4f3218" stroke="#4f3218" stroke-width="1" stroke-linejoin="round"/>
    <path d="M60 36 C67 39 71 46 69 55 C67 63 63 68 60 69 C57 68 53 63 51 55 C49 46 53 39 60 36 Z" fill="none" stroke="#b5944d" stroke-width="1.4" stroke-dasharray="3 2"/>
    <path d="M59 40 C53 43 52 54 57 63" fill="none" stroke="#9e7b38" stroke-width="1.2"/>
    <path d="M61 40 C67 43 68 54 63 63" fill="none" stroke="#9e7b38" stroke-width="1.2"/>
    <path d="M55 48 C53 51 54 55 56 57 C58 55 59 51 55 48 Z" fill="#5c3317"/>
    <path d="M65 48 C67 51 66 55 64 57 C62 55 61 51 65 48 Z" fill="#5c3317"/>
    <path d="M55 60 C54 63 56 66 57.5 65 C58.5 63 57 61 55 60 Z" fill="#5c3317"/>
  `,

  // Померанец (апельсин в поперечном разрезе: оранжевая корка, белый слой, сочные дольки, семена)
  pomeranec: `
    <circle cx="60" cy="49" r="35" fill="#f39200" stroke="#9e5a00" stroke-width="2.4"/>
    <circle cx="60" cy="49" r="30.5" fill="#fff7e2"/>
    <circle cx="60" cy="49" r="27" fill="#ffad26"/>
    <g stroke="#fff7e2" stroke-width="2.1">
      <line x1="60" y1="22" x2="60" y2="76"/>
      <line x1="33" y1="49" x2="87" y2="49"/>
      <line x1="41" y1="30" x2="79" y2="68"/>
      <line x1="79" y1="30" x2="41" y2="68"/>
    </g>
    <circle cx="60" cy="49" r="4.5" fill="#fff7e2"/>
    <ellipse cx="66" cy="36" rx="2.1" ry="1.3" transform="rotate(25 66 36)" fill="#fffde7" stroke="#b07c15" stroke-width="0.7"/>
    <ellipse cx="47" cy="41" rx="2.1" ry="1.3" transform="rotate(-35 47 41)" fill="#fffde7" stroke="#b07c15" stroke-width="0.7"/>
    <ellipse cx="52" cy="63" rx="2.1" ry="1.3" transform="rotate(40 52 63)" fill="#fffde7" stroke="#b07c15" stroke-width="0.7"/>
    <ellipse cx="73" cy="56" rx="2.1" ry="1.3" transform="rotate(-20 73 56)" fill="#fffde7" stroke="#b07c15" stroke-width="0.7"/>
  `,

  // Тыквина (арбуз в разрезе: твёрдая зелёная корка, светлая прослойка, красная мякоть, много чёрных семян)
  tykvina: `
    <circle cx="60" cy="49" r="35" fill="#2b6e32" stroke="#16401b" stroke-width="2.4"/>
    <circle cx="60" cy="49" r="30.5" fill="#edf4d4"/>
    <circle cx="60" cy="49" r="27" fill="#e84a5f"/>
    <path d="M60 49 L60 25 M60 49 L81 61 M60 49 L39 61" fill="none" stroke="#f794a0" stroke-width="1.3"/>
    <ellipse cx="48" cy="36" rx="1.8" ry="2.8" transform="rotate(-30 48 36)" fill="#222"/>
    <ellipse cx="72" cy="36" rx="1.8" ry="2.8" transform="rotate(30 72 36)" fill="#222"/>
    <ellipse cx="42" cy="50" rx="1.8" ry="2.8" transform="rotate(-75 42 50)" fill="#222"/>
    <ellipse cx="78" cy="50" rx="1.8" ry="2.8" transform="rotate(75 78 50)" fill="#222"/>
    <ellipse cx="52" cy="66" rx="1.8" ry="2.8" transform="rotate(15 52 66)" fill="#222"/>
    <ellipse cx="68" cy="66" rx="1.8" ry="2.8" transform="rotate(-15 68 66)" fill="#222"/>
    <ellipse cx="60" cy="34" rx="1.7" ry="2.6" fill="#222"/>
  `,

  // Боб (горох: две раскрытые створки БЕЗ перегородки, круглые горошины сидят на створке)
  bob: `
    <path d="M18 66 C26 24 72 16 102 28 C94 58 58 76 18 66 Z" fill="#8dbd56" stroke="#3c5e18" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M22 65 C30 31 70 24 98 31 C89 56 56 72 22 65 Z" fill="#cfe2a6" stroke="#537c24" stroke-width="1.2"/>
    <path d="M18 66 C34 78 78 74 102 42 C92 50 76 58 52 64 C36 67 24 67 18 66 Z" fill="#77a641" stroke="#3c5e18" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="38" cy="54" r="6.4" fill="#639c35" stroke="#2f5712" stroke-width="1.3"/>
    <circle cx="52" cy="48" r="6.8" fill="#639c35" stroke="#2f5712" stroke-width="1.3"/>
    <circle cx="67" cy="43" r="6.8" fill="#639c35" stroke="#2f5712" stroke-width="1.3"/>
    <circle cx="82" cy="37" r="6.2" fill="#639c35" stroke="#2f5712" stroke-width="1.3"/>
    <circle cx="36" cy="52" r="1.6" fill="#b4de85"/>
    <circle cx="50" cy="46" r="1.7" fill="#b4de85"/>
    <circle cx="65" cy="41" r="1.7" fill="#b4de85"/>
    <circle cx="80" cy="35" r="1.5" fill="#b4de85"/>
  `,

  // Стручок (капуста/горчица: две отогнутые створки и тонкая продольная ПЕРЕГОРОДКА с семенами!)
  struchok: `
    <path d="M60 12 L60 84" stroke="#594a30" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M51 20 L60 14 L69 20 L69 72 C69 78 65 82 60 82 C55 82 51 78 51 72 Z" fill="#f7f1d4" stroke="#8c7a49" stroke-width="1.8"/>
    <path d="M51 74 C36 62 31 44 37 26 L44 30 C41 44 43 58 51 70 Z" fill="#c79e54" stroke="#664b19" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M69 74 C84 62 89 44 83 26 L76 30 C79 44 77 58 69 70 Z" fill="#c79e54" stroke="#664b19" stroke-width="1.8" stroke-linejoin="round"/>
    <circle cx="56" cy="28" r="2.7" fill="#5e3d19"/>
    <circle cx="64" cy="37" r="2.7" fill="#5e3d19"/>
    <circle cx="56" cy="46" r="2.7" fill="#5e3d19"/>
    <circle cx="64" cy="55" r="2.7" fill="#5e3d19"/>
    <circle cx="56" cy="64" r="2.7" fill="#5e3d19"/>
    <circle cx="64" cy="72" r="2.5" fill="#5e3d19"/>
  `,

  // Коробочка (мак в разрезе: зубчатый диск сверху, дырочки, внутри перегородки и много мелких семян)
  korobochka: `
    <path d="M60 76 L60 88" stroke="#5b6e35" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M35 30 C32 48 35 72 60 76 C85 72 88 48 85 30 Z" fill="#d9c68a" stroke="#6e5a23" stroke-width="2.2"/>
    <path d="M40 33 C38 49 41 68 60 71 C79 68 82 49 80 33 Z" fill="#f7f0d4"/>
    <path d="M60 32 L60 71 M48 35 L52 67 M72 35 L68 67" stroke="#9e8749" stroke-width="1.3"/>
    <path d="M32 28 L42 22 L50 26 L60 20 L70 26 L78 22 L88 28 L84 32 L36 32 Z" fill="#b5a062" stroke="#5e4d1e" stroke-width="1.8" stroke-linejoin="round"/>
    <circle cx="43" cy="34" r="1.9" fill="#222"/>
    <circle cx="52" cy="34" r="1.9" fill="#222"/>
    <circle cx="68" cy="34" r="1.9" fill="#222"/>
    <circle cx="77" cy="34" r="1.9" fill="#222"/>
    <g fill="#423426">
      <circle cx="46" cy="52" r="1.5"/><circle cx="49" cy="58" r="1.5"/><circle cx="44" cy="46" r="1.4"/>
      <circle cx="56" cy="50" r="1.5"/><circle cx="54" cy="60" r="1.5"/><circle cx="57" cy="65" r="1.4"/>
      <circle cx="64" cy="48" r="1.5"/><circle cx="65" cy="57" r="1.5"/><circle cx="63" cy="64" r="1.4"/>
      <circle cx="74" cy="51" r="1.5"/><circle cx="71" cy="59" r="1.5"/><circle cx="75" cy="45" r="1.4"/>
    </g>
  `,

  // Зерновка (пшеница в продольном разрезе: тонкий околоплодник сросся с семенем, эндосперм, зародыш)
  zernovka: `
    <path d="M60 14 C80 18 86 42 82 64 C78 78 68 85 60 85 C52 85 42 78 38 64 C34 42 40 18 60 14 Z" fill="#d9a13b" stroke="#754c0d" stroke-width="2.4"/>
    <path d="M60 18 C76 22 81 43 78 62 C74 74 66 80 60 80 C54 80 46 74 42 62 C39 43 44 22 60 18 Z" fill="#fff6d4" stroke="#9e6d1c" stroke-width="1"/>
    <path d="M60 18 L60 66" stroke="#c49435" stroke-width="1.4" stroke-dasharray="3 2"/>
    <path d="M51 70 C54 60 66 60 69 70 C67 78 63 81 60 81 C57 81 53 78 51 70 Z" fill="#f0c869" stroke="#855a14" stroke-width="1.4"/>
    <path d="M54 14 L57 9 M60 14 L60 8 M66 14 L63 9" stroke="#8c5f12" stroke-width="1.4" stroke-linecap="round"/>
  `,

  // Семянка (подсолнечник в разрезе: кожистая шелуха и свободное семя внутри с зазором!)
  semyanka: `
    <path d="M60 16 C75 26 83 56 76 74 C72 82 66 85 60 85 C54 85 48 82 44 74 C37 56 45 26 60 16 Z" fill="#2d2d2d" stroke="#111" stroke-width="2.2"/>
    <path d="M54 22 L49 76 M66 22 L71 76" stroke="#d9d9d9" stroke-width="1.4"/>
    <path d="M60 22 C71 32 75 56 70 71 C67 77 63 79 60 79 C57 79 53 77 50 71 C45 56 49 32 60 22 Z" fill="#fff" stroke="#444" stroke-width="1.1"/>
    <path d="M60 27 C67 36 70 55 66 67 C64 72 62 74 60 74 C58 74 56 72 54 67 C50 55 53 36 60 27 Z" fill="#f3e5ab" stroke="#9e8740" stroke-width="1.3"/>
  `,

  // Орех (лещина в разрезе: толстая деревянистая скорлупа, плюска, свободное ядро)
  oreh: `
    <path d="M28 54 C24 38 30 22 44 18 L52 30 L60 15 L68 30 L76 18 C90 22 96 38 92 54 C84 44 72 39 60 39 C48 39 36 44 28 54 Z" fill="#7aa647" stroke="#3c5e18" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M60 22 C43 27 33 43 35 61 C37 76 48 84 60 84 C72 84 83 76 85 61 C87 43 77 27 60 22 Z" fill="#8f5c2b" stroke="#472a0f" stroke-width="2.6"/>
    <path d="M60 29 C48 33 41 46 42 60 C43 71 51 77 60 77 C69 77 77 71 78 60 C79 46 72 33 60 29 Z" fill="#3d2410"/>
    <path d="M60 33 C51 36 45 48 46 59 C47 68 53 73 60 73 C67 73 73 68 74 59 C75 48 69 36 60 33 Z" fill="#f5e2ba" stroke="#a67c3d" stroke-width="1.3"/>
  `,

  // Крылатка (двукрылатка клёна: два семенных гнезда и два длинных перепончатых крыла с жилками)
  krylatka: `
    <path d="M60 44 L60 18" stroke="#5e4320" stroke-width="2" stroke-linecap="round"/>
    <path d="M56 44 C42 36 22 36 12 46 C6 53 10 64 22 64 C35 64 49 59 58 53 Z" fill="#e8cfa0" stroke="#785722" stroke-width="1.9" stroke-linejoin="round"/>
    <path d="M64 44 C78 36 98 36 108 46 C114 53 110 64 98 64 C85 64 71 59 62 53 Z" fill="#e8cfa0" stroke="#785722" stroke-width="1.9" stroke-linejoin="round"/>
    <path d="M54 49 L18 47 M54 51 L19 56 M55 47 L28 41" stroke="#b08843" stroke-width="0.9"/>
    <path d="M66 49 L102 47 M66 51 L101 56 M65 47 L92 41" stroke="#b08843" stroke-width="0.9"/>
    <ellipse cx="52" cy="50" rx="8.5" ry="7.2" fill="#b88946" stroke="#5e4320" stroke-width="2"/>
    <ellipse cx="68" cy="50" rx="8.5" ry="7.2" fill="#b88946" stroke="#5e4320" stroke-width="2"/>
    <circle cx="52" cy="50" r="3.4" fill="#fff0c4"/>
    <circle cx="68" cy="50" r="3.4" fill="#fff0c4"/>
  `,
};

/** Получить готовый SVG-рисунок плода в разрезе. */
export function risunokPloda(tipId, { width = 120, height = 96, podpis = '' } = {}) {
  const inner = RISUNKI_INNER[tipId];
  if (!inner) return '';
  const info = TIP_PO_ID[tipId];
  const label = podpis || (info ? info.name : tipId);
  return `<svg viewBox="0 0 120 96" width="${width}" height="${height}" role="img" aria-label="${esc(label)} в разрезе" class="pl-svg">${inner}</svg>`;
}
