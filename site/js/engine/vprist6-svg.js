// Свои SVG-рисунки для заданий № 1 (иллюстрации событий/процессов) и № 8 (памятники культуры).
// Элементы строго: rect, line, polyline, polygon, circle, path, text. Подписи и aria-label не выдают ответ.

const escAttr = (s) => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const frame = (body, label, W = 180, H = 120) => `<svg class="vishe-svg vishe-ill" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escAttr(label)}"><rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/><rect x="2" y="2" width="${W - 4}" height="${H - 4}" fill="none" stroke="#bbb" stroke-width="1"/>${body}</svg>`;

// ---------- Иллюстрации к заданию 1 (нейтральные, узнаваемые образы) ----------
export function illBody(kind) {
  switch (kind) {
    case 'boat': // путь из варяг в греки / ладья
      return `<path d="M26 78 Q90 106 154 78 L144 68 L36 68 Z" fill="#eee" stroke="#222" stroke-width="2"/>
        <line x1="90" y1="20" x2="90" y2="68" stroke="#222" stroke-width="2.2"/>
        <polygon points="90,22 134,42 90,62" fill="#fff3c9" stroke="#222" stroke-width="1.8"/>
        <line x1="54" y1="82" x2="46" y2="98" stroke="#222" stroke-width="1.6"/>
        <line x1="74" y1="86" x2="68" y2="102" stroke="#222" stroke-width="1.6"/>
        <line x1="106" y1="86" x2="112" y2="102" stroke="#222" stroke-width="1.6"/>
        <line x1="126" y1="82" x2="134" y2="98" stroke="#222" stroke-width="1.6"/>
        <path d="M18 98 Q42 92 66 98 Q90 104 114 98 Q138 92 162 98" fill="none" stroke="#666" stroke-width="1.2"/>`;
    case 'cross_shield': // крещение Руси / христианство
      return `<path d="M58 18 L122 18 L122 60 Q122 88 90 104 Q58 88 58 60 Z" fill="#fff3c9" stroke="#222" stroke-width="2"/>
        <line x1="90" y1="28" x2="90" y2="90" stroke="#b30062" stroke-width="5"/>
        <line x1="70" y1="50" x2="110" y2="50" stroke="#b30062" stroke-width="5"/>`;
    case 'bell': // новгородское вече
      return `<line x1="42" y1="22" x2="138" y2="22" stroke="#222" stroke-width="4"/>
        <line x1="52" y1="22" x2="52" y2="104" stroke="#222" stroke-width="2.2"/>
        <line x1="128" y1="22" x2="128" y2="104" stroke="#222" stroke-width="2.2"/>
        <path d="M68 82 L76 42 Q90 32 104 42 L112 82 Z" fill="#fff3c9" stroke="#222" stroke-width="2"/>
        <circle cx="90" cy="86" r="5.5" fill="#222"/>`;
    case 'birch': // берестяные грамоты / письменность
      return `<rect x="26" y="24" width="128" height="72" rx="3" fill="#fff3c9" stroke="#222" stroke-width="1.8"/>
        <line x1="42" y1="42" x2="138" y2="42" stroke="#222" stroke-width="1.4"/>
        <line x1="42" y1="58" x2="124" y2="58" stroke="#222" stroke-width="1.4"/>
        <line x1="42" y1="74" x2="134" y2="74" stroke="#222" stroke-width="1.4"/>
        <text x="90" y="38" font-size="13.5" text-anchor="middle" fill="#222">А Б В Г Д</text>`;
    case 'scroll_seal': // законы (Русская Правда / Судебник / Салическая правда)
      return `<rect x="38" y="22" width="104" height="68" fill="#f7f4ec" stroke="#222" stroke-width="1.8"/>
        <line x1="52" y1="38" x2="126" y2="38" stroke="#555" stroke-width="1.4"/>
        <line x1="52" y1="50" x2="118" y2="50" stroke="#555" stroke-width="1.4"/>
        <line x1="52" y1="62" x2="122" y2="62" stroke="#555" stroke-width="1.4"/>
        <line x1="90" y1="90" x2="90" y2="98" stroke="#222" stroke-width="1.4"/>
        <circle cx="90" cy="98" r="10" fill="#b30062" stroke="#222" stroke-width="1.4"/>
        <circle cx="90" cy="98" r="5" fill="none" stroke="#fff" stroke-width="1.2"/>`;
    case 'helmet': // Ледовое побоище / рыцарские ордена
      return `<path d="M62 90 L62 44 Q62 20 90 20 Q118 20 118 44 L118 90 Z" fill="#eee" stroke="#222" stroke-width="2.2"/>
        <line x1="68" y1="50" x2="112" y2="50" stroke="#222" stroke-width="5"/>
        <line x1="90" y1="20" x2="90" y2="90" stroke="#222" stroke-width="2"/>
        <line x1="36" y1="100" x2="144" y2="100" stroke="#666" stroke-width="1.6"/>`;
    case 'crown': // коронация Карла Великого / императорская власть
      return `<polygon points="48,86 54,44 74,64 90,34 106,64 126,44 132,86" fill="#fff3c9" stroke="#222" stroke-width="2"/>
        <rect x="48" y="84" width="84" height="14" fill="#eee" stroke="#222" stroke-width="1.8"/>
        <line x1="90" y1="16" x2="90" y2="34" stroke="#222" stroke-width="2"/>
        <line x1="83" y1="23" x2="97" y2="23" stroke="#222" stroke-width="2"/>`;
    case 'steppe_bow': // кочевники / монгольское нашествие / Куликовская битва
      return `<path d="M56 26 Q34 60 56 94" fill="none" stroke="#222" stroke-width="3"/>
        <line x1="56" y1="26" x2="56" y2="94" stroke="#666" stroke-width="1.4"/>
        <line x1="46" y1="60" x2="132" y2="60" stroke="#222" stroke-width="2.2"/>
        <polygon points="138,60 124,54 124,66" fill="#222"/>
        <line x1="46" y1="60" x2="36" y2="54" stroke="#222" stroke-width="1.4"/>
        <line x1="46" y1="60" x2="36" y2="66" stroke="#222" stroke-width="1.4"/>`;
    case 'press': // изобретение книгопечатания (И. Гутенберг)
      return `<rect x="42" y="24" width="96" height="10" fill="#555" stroke="#222" stroke-width="1.4"/>
        <rect x="48" y="34" width="8" height="66" fill="#888" stroke="#222" stroke-width="1.4"/>
        <rect x="124" y="34" width="8" height="66" fill="#888" stroke="#222" stroke-width="1.4"/>
        <line x1="90" y1="18" x2="90" y2="68" stroke="#222" stroke-width="4"/>
        <line x1="68" y1="20" x2="112" y2="20" stroke="#222" stroke-width="2.6"/>
        <rect x="64" y="68" width="52" height="10" fill="#fff3c9" stroke="#222" stroke-width="1.6"/>
        <rect x="52" y="88" width="76" height="12" fill="#eee" stroke="#222" stroke-width="1.6"/>`;
    case 'plow': // аграрное хозяйство / трёхполье
      return `<line x1="34" y1="40" x2="118" y2="72" stroke="#222" stroke-width="2.6"/>
        <line x1="112" y1="68" x2="138" y2="96" stroke="#222" stroke-width="2.8"/>
        <polygon points="94,72 134,96 86,96" fill="#eee" stroke="#222" stroke-width="1.8"/>
        <circle cx="52" cy="84" r="14" fill="#fff3c9" stroke="#222" stroke-width="2"/>
        <circle cx="52" cy="84" r="3" fill="#222"/>`;
    case 'coin': // чеканка монет / развитие торговли
      return `<circle cx="90" cy="60" r="36" fill="#fff3c9" stroke="#222" stroke-width="2.2"/>
        <circle cx="90" cy="60" r="28" fill="none" stroke="#222" stroke-width="1.2"/>
        <circle cx="90" cy="50" r="9" fill="#eee" stroke="#222" stroke-width="1.6"/>
        <path d="M74 78 Q90 62 106 78" fill="none" stroke="#222" stroke-width="2"/>`;
    case 'book': // летописание / Повесть временных лет / университет
      return `<rect x="30" y="28" width="60" height="66" fill="#fff3c9" stroke="#222" stroke-width="1.8"/>
        <rect x="90" y="28" width="60" height="66" fill="#fff3c9" stroke="#222" stroke-width="1.8"/>
        <line x1="42" y1="46" x2="78" y2="46" stroke="#444" stroke-width="1.4"/>
        <line x1="42" y1="58" x2="78" y2="58" stroke="#444" stroke-width="1.4"/>
        <line x1="102" y1="46" x2="138" y2="46" stroke="#444" stroke-width="1.4"/>
        <line x1="102" y1="58" x2="138" y2="58" stroke="#444" stroke-width="1.4"/>
        <text x="50" y="82" font-size="16" font-weight="700" fill="#b30062">А</text>`;
    case 'castle_siege': // осада / крепость / феодальный замок
      return `<rect x="52" y="42" width="76" height="58" fill="#eee" stroke="#222" stroke-width="2"/>
        <rect x="52" y="28" width="14" height="14" fill="#eee" stroke="#222" stroke-width="1.8"/>
        <rect x="83" y="28" width="14" height="14" fill="#eee" stroke="#222" stroke-width="1.8"/>
        <rect x="114" y="28" width="14" height="14" fill="#eee" stroke="#222" stroke-width="1.8"/>
        <rect x="83" y="70" width="14" height="30" fill="#222"/>
        <line x1="24" y1="100" x2="156" y2="100" stroke="#222" stroke-width="2"/>`;
    case 'scales': // суд / ярмарка / торговля
      return `<line x1="90" y1="24" x2="90" y2="96" stroke="#222" stroke-width="2.4"/>
        <line x1="66" y1="96" x2="114" y2="96" stroke="#222" stroke-width="2.8"/>
        <line x1="42" y1="38" x2="138" y2="38" stroke="#222" stroke-width="2.2"/>
        <line x1="42" y1="38" x2="32" y2="68" stroke="#222" stroke-width="1.4"/>
        <line x1="42" y1="38" x2="52" y2="68" stroke="#222" stroke-width="1.4"/>
        <line x1="138" y1="38" x2="128" y2="68" stroke="#222" stroke-width="1.4"/>
        <line x1="138" y1="38" x2="148" y2="68" stroke="#222" stroke-width="1.4"/>
        <rect x="28" y="68" width="28" height="7" fill="#eee" stroke="#222" stroke-width="1.6"/>
        <rect x="124" y="68" width="28" height="7" fill="#eee" stroke="#222" stroke-width="1.6"/>`;
    case 'sails_wind': // морские походы / ганзейская торговля
      return `<path d="M22 92 Q56 84 90 92 Q124 100 158 92" fill="none" stroke="#4a7fa8" stroke-width="2"/>
        <polygon points="48,78 132,78 122,90 58,90" fill="#eee" stroke="#222" stroke-width="1.8"/>
        <line x1="76" y1="26" x2="76" y2="78" stroke="#222" stroke-width="2"/>
        <line x1="108" y1="36" x2="108" y2="78" stroke="#222" stroke-width="2"/>
        <rect x="58" y="34" width="32" height="28" fill="#fff3c9" stroke="#222" stroke-width="1.6"/>
        <polygon points="108,38 128,60 108,68" fill="#fff3c9" stroke="#222" stroke-width="1.6"/>`;
    case 'tower_river': // основание города / укреплённый детинец
    default:
      return `<rect x="64" y="42" width="52" height="46" fill="#eee" stroke="#222" stroke-width="1.8"/>
        <polygon points="58,42 90,18 122,42" fill="#ddd" stroke="#222" stroke-width="1.8"/>
        <line x1="20" y1="92" x2="160" y2="92" stroke="#222" stroke-width="1.8"/>
        <path d="M20 100 Q60 94 100 100 Q130 104 160 98" fill="none" stroke="#4a7fa8" stroke-width="2"/>`;
  }
}

// ---------- Памятники архитектуры для задания 8 ----------
export function monumentBody(kind) {
  switch (kind) {
    case 'sofia_kiev': // Софийский собор в Киеве (ступенчатый, многоглавый)
      return `<rect x="30" y="76" width="120" height="28" fill="#f7f4ec" stroke="#222" stroke-width="1.6"/>
        <rect x="46" y="56" width="88" height="20" fill="#f7f4ec" stroke="#222" stroke-width="1.6"/>
        <rect x="66" y="40" width="48" height="16" fill="#f7f4ec" stroke="#222" stroke-width="1.6"/>
        <path d="M78 40 Q90 22 102 40 Z" fill="#fff3c9" stroke="#222" stroke-width="1.6"/>
        <path d="M52 56 Q60 44 68 56 Z" fill="#fff3c9" stroke="#222" stroke-width="1.4"/>
        <path d="M112 56 Q120 44 128 56 Z" fill="#fff3c9" stroke="#222" stroke-width="1.4"/>
        <path d="M36 76 Q42 66 48 76 Z" fill="#fff3c9" stroke="#222" stroke-width="1.3"/>
        <path d="M132 76 Q138 66 144 76 Z" fill="#fff3c9" stroke="#222" stroke-width="1.3"/>
        <line x1="90" y1="16" x2="90" y2="27" stroke="#222" stroke-width="1.5"/>
        <line x1="86" y1="20" x2="94" y2="20" stroke="#222" stroke-width="1.5"/>
        <line x1="20" y1="104" x2="160" y2="104" stroke="#222" stroke-width="1.8"/>`;
    case 'sofia_novgorod': // Софийский собор в Новгороде (суровый, 5 шлемовидных глав)
      return `<rect x="44" y="54" width="92" height="50" fill="#f7f4ec" stroke="#222" stroke-width="1.8"/>
        <path d="M44 54 Q60 42 74 54 Q90 42 106 54 Q120 42 136 54" fill="none" stroke="#222" stroke-width="1.6"/>
        <rect x="80" y="34" width="20" height="20" fill="#f7f4ec" stroke="#222" stroke-width="1.5"/>
        <path d="M78 34 Q90 14 102 34 Z" fill="#ddd" stroke="#222" stroke-width="1.6"/>
        <rect x="52" y="42" width="12" height="12" fill="#f7f4ec" stroke="#222" stroke-width="1.3"/>
        <path d="M51 42 Q58 29 65 42 Z" fill="#ddd" stroke="#222" stroke-width="1.4"/>
        <rect x="116" y="42" width="12" height="12" fill="#f7f4ec" stroke="#222" stroke-width="1.3"/>
        <path d="M115 42 Q122 29 129 42 Z" fill="#ddd" stroke="#222" stroke-width="1.4"/>
        <rect x="86" y="80" width="8" height="24" fill="#fff" stroke="#222" stroke-width="1.2"/>
        <line x1="20" y1="104" x2="160" y2="104" stroke="#222" stroke-width="1.8"/>`;
    case 'dmitriev_vladimir': // Дмитриевский собор во Владимире (белокаменный, аркатурный пояс, 1 глава)
      return `<rect x="56" y="48" width="68" height="56" fill="#fff" stroke="#222" stroke-width="1.8"/>
        <path d="M56 48 Q67 36 78 48 Q90 36 102 48 Q113 36 124 48" fill="none" stroke="#222" stroke-width="1.6"/>
        <line x1="56" y1="70" x2="124" y2="70" stroke="#222" stroke-width="1.4"/>
        <line x1="56" y1="79" x2="124" y2="79" stroke="#222" stroke-width="1.4"/>
        <line x1="66" y1="70" x2="66" y2="79" stroke="#222" stroke-width="1.2"/>
        <line x1="78" y1="70" x2="78" y2="79" stroke="#222" stroke-width="1.2"/>
        <line x1="90" y1="70" x2="90" y2="79" stroke="#222" stroke-width="1.2"/>
        <line x1="102" y1="70" x2="102" y2="79" stroke="#222" stroke-width="1.2"/>
        <line x1="114" y1="70" x2="114" y2="79" stroke="#222" stroke-width="1.2"/>
        <rect x="78" y="28" width="24" height="20" fill="#fff" stroke="#222" stroke-width="1.5"/>
        <path d="M76 28 Q90 12 104 28 Z" fill="#fff3c9" stroke="#222" stroke-width="1.6"/>
        <line x1="90" y1="10" x2="90" y2="18" stroke="#222" stroke-width="1.4"/>
        <line x1="87" y1="13" x2="93" y2="13" stroke="#222" stroke-width="1.4"/>
        <line x1="20" y1="104" x2="160" y2="104" stroke="#222" stroke-width="1.8"/>`;
    case 'pokrov_nerli': // Церковь Покрова на Нерли (стройная, у воды)
      return `<rect x="66" y="48" width="48" height="48" fill="#fff" stroke="#222" stroke-width="1.8"/>
        <path d="M66 48 Q74 38 82 48 Q90 38 98 48 Q106 38 114 48" fill="none" stroke="#222" stroke-width="1.5"/>
        <line x1="66" y1="68" x2="114" y2="68" stroke="#222" stroke-width="1.2"/>
        <rect x="81" y="28" width="18" height="20" fill="#fff" stroke="#222" stroke-width="1.4"/>
        <path d="M79 28 Q90 12 101 28 Z" fill="#ddd" stroke="#222" stroke-width="1.5"/>
        <line x1="90" y1="8" x2="90" y2="16" stroke="#222" stroke-width="1.4"/>
        <path d="M22 96 Q90 92 158 96" fill="none" stroke="#222" stroke-width="1.5"/>
        <path d="M30 104 Q70 100 110 104 Q135 107 152 103" fill="none" stroke="#4a7fa8" stroke-width="1.5"/>`;
    case 'kremlin': // Московский Кремль (зубцы ласточкин хвост + Спасская башня с шатром)
      return `<rect x="24" y="72" width="132" height="32" fill="#e8d6d0" stroke="#222" stroke-width="1.6"/>
        <polygon points="24,72 24,62 30,62 33,66 36,62 42,62 42,72" fill="#e8d6d0" stroke="#222" stroke-width="1.3"/>
        <polygon points="48,72 48,62 54,62 57,66 60,62 66,62 66,72" fill="#e8d6d0" stroke="#222" stroke-width="1.3"/>
        <polygon points="114,72 114,62 120,62 123,66 126,62 132,62 132,72" fill="#e8d6d0" stroke="#222" stroke-width="1.3"/>
        <polygon points="138,72 138,62 144,62 147,66 150,62 156,62 156,72" fill="#e8d6d0" stroke="#222" stroke-width="1.3"/>
        <rect x="72" y="42" width="36" height="62" fill="#e8d6d0" stroke="#222" stroke-width="1.8"/>
        <circle cx="90" cy="60" r="8" fill="#fff" stroke="#222" stroke-width="1.4"/>
        <line x1="90" y1="60" x2="90" y2="54" stroke="#222" stroke-width="1.3"/>
        <line x1="90" y1="60" x2="95" y2="60" stroke="#222" stroke-width="1.3"/>
        <polygon points="72,42 90,14 108,42" fill="#d4e0d2" stroke="#222" stroke-width="1.6"/>
        <rect x="84" y="84" width="12" height="20" fill="#222"/>
        <line x1="16" y1="104" x2="164" y2="104" stroke="#222" stroke-width="1.8"/>`;
    case 'uspensky_moscow': // Успенский собор (мощное пятиглавие)
      return `<rect x="40" y="50" width="100" height="54" fill="#fff" stroke="#222" stroke-width="1.8"/>
        <path d="M40 50 Q56 38 72 50 Q90 36 108 50 Q124 38 140 50" fill="none" stroke="#222" stroke-width="1.6"/>
        <rect x="81" y="30" width="18" height="20" fill="#fff" stroke="#222" stroke-width="1.5"/>
        <path d="M78 30 Q90 12 102 30 Z" fill="#fff3c9" stroke="#222" stroke-width="1.6"/>
        <rect x="52" y="36" width="14" height="14" fill="#fff" stroke="#222" stroke-width="1.3"/>
        <path d="M50 36 Q59 22 68 36 Z" fill="#fff3c9" stroke="#222" stroke-width="1.4"/>
        <rect x="114" y="36" width="14" height="14" fill="#fff" stroke="#222" stroke-width="1.3"/>
        <path d="M112 36 Q121 22 130 36 Z" fill="#fff3c9" stroke="#222" stroke-width="1.4"/>
        <line x1="90" y1="10" x2="90" y2="17" stroke="#222" stroke-width="1.4"/>
        <line x1="20" y1="104" x2="160" y2="104" stroke="#222" stroke-width="1.8"/>`;
    case 'gothic': // Готический собор (две башни, стрельчатый портал, роза)
      return `<rect x="48" y="38" width="22" height="66" fill="#eee" stroke="#222" stroke-width="1.6"/>
        <rect x="110" y="38" width="22" height="66" fill="#eee" stroke="#222" stroke-width="1.6"/>
        <polygon points="48,38 59,12 70,38" fill="#ddd" stroke="#222" stroke-width="1.5"/>
        <polygon points="110,38 121,12 132,38" fill="#ddd" stroke="#222" stroke-width="1.5"/>
        <rect x="70" y="54" width="40" height="50" fill="#eee" stroke="#222" stroke-width="1.6"/>
        <circle cx="90" cy="68" r="10" fill="#fff" stroke="#222" stroke-width="1.5"/>
        <line x1="80" y1="68" x2="100" y2="68" stroke="#222" stroke-width="1"/>
        <line x1="90" y1="58" x2="90" y2="78" stroke="#222" stroke-width="1"/>
        <path d="M80 104 L80 90 Q90 76 100 90 L100 104 Z" fill="#222"/>
        <line x1="24" y1="104" x2="156" y2="104" stroke="#222" stroke-width="1.8"/>`;
    case 'romanesque': // Романская церковь (массивная, полуциркульные арки, толстые стены)
      return `<rect x="38" y="60" width="104" height="44" fill="#e6e1d5" stroke="#222" stroke-width="2"/>
        <rect x="72" y="32" width="36" height="28" fill="#e6e1d5" stroke="#222" stroke-width="2"/>
        <polygon points="68,32 90,18 112,32" fill="#ccc" stroke="#222" stroke-width="1.8"/>
        <path d="M52 104 L52 84 Q59 74 66 84 L66 104" fill="#fff" stroke="#222" stroke-width="1.5"/>
        <path d="M82 104 L82 82 Q90 70 98 82 L98 104" fill="#222"/>
        <path d="M114 104 L114 84 Q121 74 128 84 L128 104" fill="#fff" stroke="#222" stroke-width="1.5"/>
        <path d="M85 52 L85 44 Q90 38 95 44 L95 52" fill="#fff" stroke="#222" stroke-width="1.3"/>
        <line x1="20" y1="104" x2="160" y2="104" stroke="#222" stroke-width="1.8"/>`;
    case 'hagia_sophia': // Собор Святой Софии в Константинополе (широкий приплюснутый купол и полукупола)
      return `<rect x="34" y="64" width="112" height="40" fill="#f7e6c9" stroke="#222" stroke-width="1.8"/>
        <path d="M56 64 Q90 22 124 64 Z" fill="#ddd" stroke="#222" stroke-width="1.8"/>
        <path d="M34 64 Q48 48 62 64" fill="#ddd" stroke="#222" stroke-width="1.5"/>
        <path d="M118 64 Q132 48 146 64" fill="#ddd" stroke="#222" stroke-width="1.5"/>
        <rect x="64" y="76" width="12" height="16" fill="#fff" stroke="#222" stroke-width="1.2"/>
        <rect x="84" y="76" width="12" height="16" fill="#fff" stroke="#222" stroke-width="1.2"/>
        <rect x="104" y="76" width="12" height="16" fill="#fff" stroke="#222" stroke-width="1.2"/>
        <line x1="20" y1="104" x2="160" y2="104" stroke="#222" stroke-width="1.8"/>`;
    case 'mosque': // Средневековая арабская мечеть (купол + два минарета)
      return `<rect x="52" y="60" width="76" height="44" fill="#f7f4ec" stroke="#222" stroke-width="1.6"/>
        <path d="M64 60 Q90 22 116 60 Z" fill="#fff3c9" stroke="#222" stroke-width="1.8"/>
        <rect x="32" y="28" width="10" height="76" fill="#f7f4ec" stroke="#222" stroke-width="1.5"/>
        <polygon points="30,28 37,14 44,28" fill="#ddd" stroke="#222" stroke-width="1.3"/>
        <rect x="138" y="28" width="10" height="76" fill="#f7f4ec" stroke="#222" stroke-width="1.5"/>
        <polygon points="136,28 143,14 150,28" fill="#ddd" stroke="#222" stroke-width="1.3"/>
        <path d="M80 104 L80 86 Q90 70 100 86 L100 104 Z" fill="#222"/>
        <line x1="20" y1="104" x2="160" y2="104" stroke="#222" stroke-width="1.8"/>`;
    case 'castle': // Западноевропейский средневековый замок-донжон
      return `<rect x="64" y="28" width="52" height="76" fill="#e6e6e6" stroke="#222" stroke-width="1.8"/>
        <rect x="64" y="18" width="10" height="10" fill="#e6e6e6" stroke="#222" stroke-width="1.4"/>
        <rect x="85" y="18" width="10" height="10" fill="#e6e6e6" stroke="#222" stroke-width="1.4"/>
        <rect x="106" y="18" width="10" height="10" fill="#e6e6e6" stroke="#222" stroke-width="1.4"/>
        <rect x="34" y="64" width="30" height="40" fill="#e6e6e6" stroke="#222" stroke-width="1.6"/>
        <rect x="116" y="64" width="30" height="40" fill="#e6e6e6" stroke="#222" stroke-width="1.6"/>
        <rect x="85" y="48" width="10" height="16" fill="#222"/>
        <rect x="84" y="84" width="12" height="20" fill="#222"/>
        <line x1="20" y1="104" x2="160" y2="104" stroke="#222" stroke-width="1.8"/>`;
    case 'pagoda': // Китайская многоярусная пагода
    default:
      return `<rect x="60" y="82" width="60" height="22" fill="#f7f4ec" stroke="#222" stroke-width="1.6"/>
        <polygon points="44,82 90,72 136,82" fill="#ddd" stroke="#222" stroke-width="1.5"/>
        <rect x="68" y="58" width="44" height="20" fill="#f7f4ec" stroke="#222" stroke-width="1.5"/>
        <polygon points="52,58 90,48 128,58" fill="#ddd" stroke="#222" stroke-width="1.5"/>
        <rect x="76" y="34" width="28" height="20" fill="#f7f4ec" stroke="#222" stroke-width="1.5"/>
        <polygon points="62,34 90,22 118,34" fill="#ddd" stroke="#222" stroke-width="1.5"/>
        <line x1="90" y1="10" x2="90" y2="22" stroke="#222" stroke-width="1.8"/>
        <line x1="20" y1="104" x2="160" y2="104" stroke="#222" stroke-width="1.8"/>`;
  }
}

export function svgSingleIll(kind, label = 'Историческая иллюстрация') {
  return frame(illBody(kind), label, 180, 120);
}

export function svgSingleMonument(kind, label = 'Архитектурный памятник') {
  return frame(monumentBody(kind), label, 180, 120);
}
