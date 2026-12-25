// Английский алфавит: названия букв, основные звуки, слова с картинками. Произношение британское, как в школьных учебниках.
// Буква: [буква, название, как похоже по-русски, звуки, слова: английское /транскрипция/ русское=картинка]; картинка пишется, только если зовётся иначе.
const B = [
  ['A', 'eɪ', 'эй', 'æ, eɪ', 'apple/ˈæpəl/яблоко anchor/ˈæŋkə/якорь acorn/ˈeɪkɔːn/жёлудь'],
  ['B', 'biː', 'би', 'b', 'bear/beə/медведь ball/bɔːl/мяч bus/bʌs/автобус'],
  ['C', 'siː', 'си', 'k, s', 'cat/kæt/кот car/kɑː/машина cake/keɪk/торт'],
  ['D', 'diː', 'ди', 'd', 'dog/dɒɡ/собака duck/dʌk/утка drum/drʌm/барабан'],
  ['E', 'iː', 'и', 'e, iː', 'egg/eɡ/яйцо elephant/ˈelɪfənt/слон eagle/ˈiːɡəl/орёл'],
  ['F', 'ef', 'эф', 'f', 'fox/fɒks/лиса fish/fɪʃ/рыба flag/flæɡ/флаг'],
  ['G', 'dʒiː', 'джи', 'ɡ, dʒ', 'goat/ɡəʊt/коза guitar/ɡɪˈtɑː/гитара giraffe/dʒɪˈrɑːf/жираф'],
  ['H', 'eɪtʃ', 'эйч', 'h', 'house/haʊs/дом horse/hɔːs/лошадь heart/hɑːt/сердце'],
  ['I', 'aɪ', 'ай', 'ɪ, aɪ', 'igloo/ˈɪɡluː/иглу ice_cream/ˌaɪs_ˈkriːm/мороженое iron/ˈaɪən/утюг'],
  ['J', 'dʒeɪ', 'джей', 'dʒ', 'juice/dʒuːs/сок jacket/ˈdʒækɪt/куртка jellyfish/ˈdʒelifɪʃ/медуза'],
  ['K', 'keɪ', 'кей', 'k', 'key/kiː/ключ kite/kaɪt/воздушный_змей'],
  ['L', 'el', 'эл', 'l', 'lion/ˈlaɪən/лев lemon/ˈlemən/лимон lamp/læmp/лампа'],
  ['M', 'em', 'эм', 'm', 'mouse/maʊs/мышь moon/muːn/луна mushroom/ˈmʌʃruːm/гриб'],
  ['N', 'en', 'эн', 'n', 'nose/nəʊz/нос nut/nʌt/орех needle/ˈniːdəl/игла'],
  ['O', 'əʊ', 'оу', 'ɒ, əʊ', 'octopus/ˈɒktəpəs/осьминог orange/ˈɒrɪndʒ/апельсин owl/aʊl/сова'],
  ['P', 'piː', 'пи', 'p', 'pig/pɪɡ/свинья penguin/ˈpeŋɡwɪn/пингвин pizza/ˈpiːtsə/пицца'],
  ['Q', 'kjuː', 'кью', 'kw', 'queen/kwiːn/королева quilt/kwɪlt/лоскутное_одеяло'],
  ['R', 'ɑː', 'а-а', 'r', 'robot/ˈrəʊbɒt/робот rocket/ˈrɒkɪt/ракета rainbow/ˈreɪnbəʊ/радуга'],
  ['S', 'es', 'эс', 's, z', 'sun/sʌn/солнце snake/sneɪk/змея star/stɑː/звезда'],
  ['T', 'tiː', 'ти', 't', 'tiger/ˈtaɪɡə/тигр train/treɪn/поезд tree/triː/дерево'],
  ['U', 'juː', 'ю', 'ʌ, juː', 'umbrella/ʌmˈbrelə/зонт unicycle/ˈjuːnɪsaɪkəl/моноцикл'],
  ['V', 'viː', 'ви', 'v', 'violin/ˌvaɪəˈlɪn/скрипка vase/vɑːz/ваза volcano/vɒlˈkeɪnəʊ/вулкан'],
  ['W', 'ˈdʌbəljuː', 'дабл-ю', 'w', 'wolf/wʊlf/волк whale/weɪl/кит window/ˈwɪndəʊ/окно'],
  ['X', 'eks', 'экс', 'ks', 'fox/fɒks/лиса box/bɒks/коробка xylophone/ˈzaɪləfəʊn/ксилофон'],
  ['Y', 'waɪ', 'уай', 'j', 'yo-yo/ˈjəʊjəʊ/йо-йо yogurt/ˈjɒɡət/йогурт'],
  ['Z', 'zed', 'зэд', 'z', 'zebra/ˈzebrə/зебра zip/zɪp/молния'],
];
/** vid: g — гласная, s — согласная. */
export const ABC = B.map(([b, imya, rus, zvuki, slova], i) => ({ b, m: b.toLowerCase(), n: i + 1, imya, rus, zvuki: zvuki.split(', ').map((z) => `/${z}/`).join(', '), vid: 'AEIOU'.includes(b) ? 'g' : 's', slova: slova.split(' ').map((s) => { const [en, tr, ru] = s.split('/').map((x) => x.replace(/_/g, ' ')); return { en, tr, ru }; }) }));
export const VIDY = { g: 'гласная', s: 'согласная' };
const PO_BUKVE = Object.fromEntries(ABC.map((q) => [q.m, q]));
export const bukva = (c) => PO_BUKVE[c.toLowerCase()];
/** «cat» → буквы C, A, T; пробелы, дефисы и чужие знаки пропускаются. */
export const poBukvam = (t) => [...t.normalize('NFD')].map(bukva).filter(Boolean);
export const VIDY_ZAPISI = {
  bolshie: ['Большие буквы', () => ABC.map((q) => q.b).join(' ')],
  malenkie: ['Маленькие буквы', () => ABC.map((q) => q.m).join(' ')],
  pary: ['Большие и маленькие', () => ABC.map((q) => q.b + q.m).join(' ')],
  slitno: ['Без пробелов', () => ABC.map((q) => q.b).join('')],
  zapyatye: ['Через запятую', () => ABC.map((q) => q.b).join(', ')],
  stolbik: ['Столбиком', () => ABC.map((q) => q.b).join('\n')],
  nomera: ['С номерами', () => ABC.map((q) => `${q.n}. ${q.b}`).join('\n')],
  nazvaniya: ['С транскрипцией и подсказкой', () => ABC.map((q) => `${q.b} ${q.m} — /${q.imya}/ — ${q.rus}`).join('\n')],
  naoborot: ['Наоборот, от Z до A', () => ABC.map((q) => q.b).reverse().join(' ')],
};
