// Все картинки для ребусов: слово → части рисунка снизу вверх, поле 100 × 100. Часть — готовые рисунки сайта без фона, часть — новые из rebus-risunki.mjs.
// Одна картинка — одно слово: «кот» и «кошка» вместе жить не могут, иначе не угадать, что имели в виду.
import { ZNAKI } from './gerb-znaki.mjs';
import { cvet, krug, lin, na, oval, perenos, pr, sloi } from './poetapno.mjs';
import { odinochkoj, PREDMETY } from './predmety.mjs';
import { NOVYE } from './rebus-risunki.mjs';
import { PIC } from './risunki.mjs';

/** Откуда рисунок: p — предметы, z — знаки гербов, pic — старые рисунки, остальное — risuem-<имя>.mjs. */
const EST = {
  '23': { корабль: 'korabl', вертолёт: 'vertolyot', медаль: 'medal', парашют: 'parashyutist', флаг: 'flag' },
  p: { бинокль: 'binokl', кастрюля: 'kastryulya', ножницы: 'nozhnicy', метла: 'metla', микрофон: 'mikrofon', рябина: 'ryabina', шишка: 'shishka', кукуруза: 'kukuruza', жёлудь: 'zhyolud', кальмар: 'kalmar', глобус: 'globus', книга: 'kniga', мяч: 'myach', весы: 'vesy', лейка: 'leyka', руль: 'rul', якорь: 'yakor', гитара: 'gitara', колба: 'kolba', каска: 'kaska', дом: 'dom', нота: 'nota', санки: 'sanochki', коньки: 'konechki', варежки: 'varezhki', лопата: 'lopata', лупа: 'lupa', клюшка: 'klyushka', ведро: 'vederko', шлем: 'shlem', ёлка: 'yolochka', снеговик: 'snegovichok', рюкзак: 'ryukzak', звезда: 'zvezda', кубок: 'kubok', торт: 'tort', лампа: 'lampochka', ракета: 'raketa', письмо: 'pismo', самолёт: 'samolyot', мышь: 'myshka', мясо: 'myaso', орех: 'oreh', пирамидка: 'piramidka', лёд: 'lyod', нитки: 'nitki' }, // предметы
  pic: { морковь: 'morkov', огурец: 'ogurec', груша: 'grusha', лимон: 'limon', тыква: 'tykva', кран: 'kran', мыло: 'mylo', светофор: 'svetofor', автобус: 'avtobus', штаны: 'shtany', ботинки: 'botinki', куртка: 'kurtka', скворечник: 'skvorechnik', полотенце: 'polotence', луна: 'luna' }, // старые рисунки 200 × 200
  legkie: { рыба: 'rybka', пончик: 'ponchik', мороженое: 'morozhenoe', арбуз: 'arbuz', авокадо: 'avokado', пицца: 'picca', яичница: 'yaichnica', клубника: 'klubnika', суши: 'sushi', кит: 'kit', пингвин: 'pingvin', черепаха: 'cherepashka', пчела: 'pchyolka', утёнок: 'utyonok', сова: 'sovyonok', панда: 'panda', кактус: 'kaktus', гриб: 'grib', радуга: 'raduga', солнце: 'solnyshko', месяц: 'mesyac', туча: 'tuchka', планета: 'planeta', зонт: 'zontik', шар: 'shar' },
  z: { орёл: 'orel', голубь: 'golub', дуб: 'dub', ромашка: 'romashka', клевер: 'klever', колос: 'kolos', яблоко: 'yabloko', гора: 'gora', сердце: 'serdce', каравай: 'karavay', ключ: 'klyuch', свеча: 'svecha', башня: 'bashnya', маяк: 'mayak', подкова: 'podkova', клубок: 'klubok', перо: 'pero', компас: 'kompas', колпак: 'kolpak', корона: 'korona', палатка: 'palatka', машина: 'mashina', часы: 'chasy', карандаш: 'karandash', колокольчик: 'kolokolchik', велосипед: 'velosiped', конь: 'shahmaty' }, // знаки гербов
  zhivotnye: { лошадь: 'loshadka', корова: 'korova', овца: 'ovechka', коза: 'kozochka', свинья: 'svinka', курица: 'kurochka', петух: 'petushok', хомяк: 'homyak', ёж: 'yozhik', белка: 'belka', снегирь: 'snegir', бабочка: 'babochka', улитка: 'ulitka', паук: 'pauk', змея: 'zmeya', червяк: 'chervyachok', лев: 'lev', тигр: 'tigr', слон: 'slon', жираф: 'zhiraf', зебра: 'zebra', обезьяна: 'obezyana', крокодил: 'krokodil', бегемот: 'begemot', попугай: 'popugay', акула: 'akula', дельфин: 'delfin', осьминог: 'osminog', краб: 'krab', медуза: 'meduza', тюлень: 'tyulen' },
  kot: { кот: 'sidit' },
  chelovek: { рука: 'ruka' },
  maslenica: { блин: 'bliny', баранки: 'baranki', костёр: 'koster', самовар: 'samovar', матрёшка: 'matryoshka', балалайка: 'balalayka', кукла: 'kukla', изба: 'izba' },
  blokada: { скрипка: 'skripka', печка: 'pechka', капуста: 'kapusta', },
  '8-marta': { тюльпан: 'tyulpan', роза: 'roza', ваза: 'vaza', чайник: 'chaynik', подарок: 'podarok', букет: 'buket' },
  rozhdenie: { кекс: 'keks' },
  zima: { берёза: 'bereza', дерево: 'derevo', фонарь: 'fonar', мост: 'mostik', шапка: 'shapka', валенки: 'valenki', сосульки: 'sosulki' },
  volk: { волк: 'stoit' },
  lisa: { лиса: 'sidit' },
  zayac: { заяц: 'sidit' },
  medved: { медведь: 'buryy' },
  olen: { лось: 'los', олень: 'olen' },
  sobaka: { собака: 'shchenok' },
  skazka: { лебедь: 'lebed', колодец: 'kolodec', колобок: 'kolobok', репка: 'repka' },
  krasnaya: { морж: 'morzh' },
};

/** Старый рисунок строкой SVG (200 × 200) → части. */
function izSvg(svg) {
  const out = [];
  const pov = []; // вложенные <g transform>
  const chislo = (t, n, i = 0) => Number(t.match(new RegExp(`(?<![\\w-])${n}="([-\\d.]+)"`))?.[1] ?? i);
  for (const [t] of svg.matchAll(/<[^>]+>/g)) {
    if (t === '</g>') { pov.pop(); continue; }
    if (t.startsWith('</')) continue;
    const tr = t.match(/transform="([^"]+)"/)?.[1] ?? '';
    const dvig = (d) => {
      const sdv = tr.match(/translate\(([-\d.]+)[ ,]+([-\d.]+)\)/);
      const k = Number(tr.match(/scale\(([-\d.]+)\)/)?.[1] ?? 1);
      const [, ug = 0, cx = 0, cy = 0] = (tr.match(/rotate\(([-\d.]+)(?:[ ,]+([-\d.]+)[ ,]+([-\d.]+))?\)/) ?? []).map((q) => Number(q ?? 0));
      return sdv || k !== 1 ? perenos(d, Number(sdv?.[1] ?? 0), Number(sdv?.[2] ?? 0), k, ug) : ug ? perenos(perenos(d, -cx, -cy), cx, cy, 1, ug) : d;
    };
    if (t.startsWith('<g')) { pov.push(dvig); continue; }
    const n = (i, z) => chislo(t, i, z);
    const d0 = t.startsWith('<circle') ? krug(n('cx'), n('cy'), n('r')) : t.startsWith('<ellipse') ? oval(n('cx'), n('cy'), n('rx'), n('ry')) : t.startsWith('<rect') ? pr(n('x'), n('y'), n('width'), n('height'), n('rx')) : t.match(/ d="([^"]+)"/)?.[1];
    if (!d0) throw new Error(`не понимаю ${t}`);
    const d = perenos(pov.reduceRight((q, f) => f(q), dvig(d0)), 0, 0, 0.5);
    const c = t.match(/fill="([^"]+)"/)?.[1] ?? 'none';
    if (/class="k"/.test(t)) out.push({ d, ch: true });
    else if (c === 'none') out.push(lin(d));
    else if (d.includes('Z')) out.push(na(d, c));
    else out.push(cvet(`${d}Z`, c), lin(d));
  }
  return out;
}

const vzyat = async (mod, id) => {
  if (mod === 'pic') return izSvg(PIC[id]);
  const ris = mod === 'p' ? PREDMETY[id]?.ris : mod === 'z' ? { shagi: [['', ...ZNAKI[id]]] } : (await import(`./risuem-${mod}.mjs`)).RISUNKI[id];
  if (!ris) throw new Error(`нет рисунка ${mod}:${id}`);
  return sloi(odinochkoj(ris));
};
/** Всё лишнее для браузера убираем: номер шага, пометки, хвосты дробей. */
const chisto = (slovo, chasti) => chasti.filter((q) => !q.doShaga).map((q) => {
  if (!q.d) throw new Error(`в рисунке «${slovo}» есть надпись, для ребуса он не годится`);
  const o = { d: q.d.replace(/-?\d*\.\d+/g, (n) => String(Math.round(Number(n) * 10) / 10)) };
  for (const n of ['c', 'lc', 'ch', 'cvet', 'blik', 'zapl']) if (q[n]) o[n] = q[n];
  return o;
});

/** Рисунки без размеров; с размерами они лежат в kartinki.json, его пишет make-rebusy.mjs json. */
export const RISUNKI = {};
for (const [mod, q] of Object.entries(EST)) for (const [slovo, id] of Object.entries(q)) RISUNKI[slovo] = chisto(slovo, await vzyat(mod, id));
for (const [slovo, chasti] of Object.entries(NOVYE)) RISUNKI[slovo] = chisto(slovo, sloi({ shagi: [['', ...chasti]] }));
