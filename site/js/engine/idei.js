// Идеи для рисунков: кто, что делает, где. У каждой части есть рисунок по шагам на одной из наших страниц.
// Ключи попадают в ссылку «Отправить другу»: добавлять новые можно, прежние не переименовывать.
const [L, KOT, PYOS, LICHNOST, LICO, DR, M8, F23] = ['legkie-risunki', 'kak-narisovat-kota', 'kak-narisovat-sobaku', 'kak-narisovat-cheloveka', 'kak-narisovat-lico', 'risunok-na-den-rozhdeniya', 'risunok-na-8-marta', 'risunok-na-23-fevralya'];

/** ключ: [слова, страница, рисунок] */
export const KTO = {
  panda: ['панда', L, 'panda'],
  kit: ['кит', L, 'kit'],
  lyagushonok: ['лягушонок', L, 'lyagushonok'],
  pingvin: ['пингвин', L, 'pingvin'],
  cherepashka: ['черепашка', L, 'cherepashka'],
  pchyolka: ['пчёлка', L, 'pchyolka'],
  rybka: ['рыбка', L, 'rybka'],
  utyonok: ['утёнок', L, 'utyonok'],
  sovyonok: ['совёнок', L, 'sovyonok'],
  kotyonok: ['котёнок', KOT, 'kotyonok'],
  chyornyykot: ['чёрный кот', KOT, 'chyornyy'],
  kotvsapogah: ['кот в сапогах', KOT, 'v-sapogah'],
  shchenok: ['щенок', PYOS, 'shchenok'],
  taksa: ['такса', PYOS, 'taksa'],
  korgi: ['корги', PYOS, 'korgi'],
  mops: ['мопс', PYOS, 'mops'],
  pudel: ['пудель', PYOS, 'pudel'],
  dalmatinec: ['далматинец', PYOS, 'dalmatinec'],
  edinorog: ['единорог', DR, 'edinorog'],
  slon: ['слонёнок', DR, 'slon'],
  zayka: ['зайка', DR, 'zayka'],
  kapibara: ['капибара', DR, 'kapibara'],
  ptichka: ['птичка', M8, 'ptichka'],
  babochka: ['бабочка', M8, 'babochka'],
  devochka: ['девочка', LICHNOST, 'devochka-legko'],
  malchik: ['мальчик', LICHNOST, 'malchik'],
  chelovechek: ['человечек', LICHNOST, 'chelovechek'],
  snegovik: ['снеговик', L, 'snegovik'],
  ponchik: ['пончик', L, 'ponchik'],
  avokado: ['авокадо', L, 'avokado'],
  klubnika: ['клубника', L, 'klubnika'],
  yaichnica: ['яичница', L, 'yaichnica'],
  kaktus: ['кактус', L, 'kaktus'],
  muhomor: ['мухомор', L, 'grib'],
  solnyshko: ['солнышко', L, 'solnyshko'],
  mesyac: ['месяц', L, 'mesyac'],
  tuchka: ['тучка', L, 'tuchka'],
  karandash: ['карандаш', L, 'karandash'],
};
/** Всё в настоящем времени: «ест», «летит» подходят и коту, и панде. */
export const DELO = {
  shar: ['летит на воздушном шаре', L, 'shar'],
  picca: ['ест пиццу', L, 'picca'],
  kakao: ['пьёт какао с зефирками', L, 'kakao'],
  morozhenoe: ['угощает всех мороженым', L, 'morozhenoe'],
  arbuz: ['ест арбуз', L, 'arbuz'],
  klubnika: ['собирает клубнику', L, 'klubnika'],
  knizhka: ['читает книжку', L, 'knizhka'],
  pismo: ['несёт письмо другу', L, 'pismo'],
  karandash: ['рисует огромным карандашом', L, 'karandash'],
  raketa: ['летит в ракете', L, 'raketa'],
  zontik: ['прячется под зонтиком', L, 'zontik'],
  ryukzak: ['идёт с рюкзаком', L, 'ryukzak'],
  domik: ['строит домик', L, 'domik'],
  kaktus: ['поливает кактус', L, 'kaktus'],
  snegovik: ['лепит снеговика', L, 'snegovik'],
  yolka: ['наряжает ёлочку', L, 'yolochka'],
  griby: ['собирает грибы', L, 'grib'],
  mesyac: ['качается на месяце', L, 'mesyac'],
  raduga: ['катится с радуги', L, 'raduga'],
  lampochka: ['вкручивает лампочку', L, 'lampochka'],
  tort: ['задувает свечи на торте', DR, 'tort'],
  shariki: ['держит связку шариков', DR, 'shariki'],
  podarok: ['открывает подарок', DR, 'podarok'],
  kubok: ['получает кубок', DR, 'kubok'],
  mashinka: ['едет на машинке', DR, 'mashinka'],
  keks: ['печёт кексы', DR, 'keks'],
  buket: ['дарит букет', M8, 'buket'],
  cvetok: ['нюхает цветок', M8, 'cvetok'],
  serdechko: ['ловит сердечки', M8, 'serdechko'],
  chaynik: ['наливает чай', M8, 'chaynik'],
  korablik: ['плывёт на кораблике', F23, 'korablik'],
  samolyotik: ['летит на самолётике', F23, 'samolyotik'],
  parashyut: ['прыгает с парашютом', F23, 'parashyutist'],
  salyut: ['запускает салют', F23, 'salyut'],
  budka: ['заглядывает в собачью будку', PYOS, 'budka'],
  rozhicy: ['корчит рожицы', LICO, 'lico-legko'],
};
export const GDE = {
  raduga: ['на радуге', L, 'raduga'],
  kosmos: ['в космосе', L, 'planeta'],
  dozhd: ['под дождём', L, 'tuchka'],
  noch: ['ночью при луне', L, 'mesyac'],
  den: ['в солнечный день', L, 'solnyshko'],
  les: ['в лесу среди грибов', L, 'grib'],
  dom: ['возле домика', L, 'domik'],
  yolka: ['под ёлкой', L, 'yolochka'],
  pustynya: ['в пустыне среди кактусов', L, 'kaktus'],
  more: ['в море рядом с китом', L, 'kit'],
  zima: ['зимой рядом со снеговиком', L, 'snegovik'],
  ldina: ['на льдине с пингвином', L, 'pingvin'],
  lug: ['на лугу, где летают пчёлы', L, 'pchyolka'],
  prud: ['у пруда с утёнком', L, 'utyonok'],
  chashka: ['внутри огромной чашки', L, 'kakao'],
  prazdnik: ['на дне рождения', DR, 'tort'],
  sad: ['в саду среди роз', M8, 'roza'],
  poberezhe: ['у моря, где плывёт корабль', F23, 'korablik'],
  aerodrom: ['на аэродроме', F23, 'samolyotik'],
  tetrad: ['на странице книжки', L, 'knizhka'],
};
export const CHASTI = [KTO, DELO, GDE];

/** Что именно рисуем: слова части, адрес страницы и рисунок. */
export const chast = (i, k) => { const [slova, stranica, id] = CHASTI[i][k]; return { slova, papka: `../${stranica}/`, id }; };
/** Фраза целиком. uroven: 1 — только герой, 2 — герой и дело, 3 — ещё и место. */
export const fraza = (ideya, uroven = 3) => { const s = ideya.slice(0, uroven).map((k, i) => CHASTI[i][k][0]).join(' '); return s[0].toUpperCase() + s.slice(1); };
/** Один рисунок дважды не берём: кактус не поливает кактус. */
const raznye = (ideya) => new Set(ideya.map((k, i) => CHASTI[i][k].slice(1).join('#'))).size === ideya.length;
/** Случайная идея. Дана прежняя и номер части — меняем только её. */
export function sluchaynaya(prezhnyaya, nomer, rnd = Math.random) {
  for (;;) {
    const ideya = CHASTI.map((vse, i) => {
      if (prezhnyaya && nomer !== undefined && nomer !== i) return prezhnyaya[i];
      const klyuchi = Object.keys(vse).filter((k) => k !== prezhnyaya?.[i]);
      return klyuchi[Math.floor(rnd() * klyuchi.length)];
    });
    if (raznye(ideya)) return ideya;
  }
}
/** Ссылка на идею и обратно: #ideya=panda.shar.raduga.3 */
export const vAdres = (ideya, uroven) => `#ideya=${[...ideya, uroven].join('.')}`;
export function izAdresa(hash) {
  const [, a, b, c, u] = /^#ideya=([a-z]+)\.([a-z]+)\.([a-z]+)\.([123])$/.exec(hash) ?? [];
  return a && [KTO[a], DELO[b], GDE[c]].every(Array.isArray) && raznye([a, b, c]) ? { ideya: [a, b, c], uroven: Number(u) } : null;
}
