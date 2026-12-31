// Банк сюжетов для 1 класса, часть А: темы 1–5 (по 14 сюжетов на тему = 70 сюжетов).
import {
  ch,
  chv,
  DAT,
  DETI,
  GLAG,
  paraMinus,
  paraSravn,
  paraSumma,
  pick,
  pickTwo,
  PREDMETY as P,
  ROD,
  vg,
} from './zadk1-slova.js';

const Cap = (s) => s[0].toUpperCase() + s.slice(1);
const emu = (g) => (g === 'm' ? 'Ему' : 'Ей');
const on = (g) => (g === 'm' ? 'он' : 'она');
const predmet = (vid) => ({ ed: P[vid].s, forms: P[vid].f });

/** Задача в одно действие: сумма, остаток, «на … больше», «на … меньше». */
function prostaya(id, pary, znak, risTip, shemaTip, vid, podskazka, tekst) {
  return {
    id,
    vid: 'pryamoy',
    make(rng, u) {
      const [a, b] = pary(rng, u);
      const ans = znak === '+' ? a + b : a - b;
      const { ed, forms } = predmet(vid);
      return {
        uslovie: tekst(rng, a, b, forms),
        podskazka,
        otvet: ans,
        shagi: [`${a} ${znak} ${b} = ${ans} (${ed})`],
        otvetPolnyy: `${ch(ans, forms)}.`,
        ed,
        ris: { vid, tip: risTip, n: a, n2: b },
        shema: { tip: shemaTip, a, b },
      };
    },
  };
}

const sSum = (id, vid, podskazka, tekst) => prostaya(id, paraSumma, '+', 'dva', 'summa', vid, podskazka, tekst);
const sOst = (id, vid, podskazka, tekst) => prostaya(id, paraMinus, '−', 'minus', 'ostatok', vid, podskazka, tekst);
const sBol = (id, vid, podskazka, tekst) => prostaya(id, paraSumma, '+', 'vopros', 'bolshe', vid, podskazka, tekst);
const sMen = (id, vid, podskazka, tekst) => prostaya(id, paraMinus, '−', 'vopros', 'menshe', vid, podskazka, tekst);

/**
 * Сравнение. opisat(rng) даёт { kto: [о первом, о втором], tekst(a, b, forms), vopros(i, slovo, forms) },
 * где i – номер той стороны, о которой спрашивают (0 или 1), slovo – «больше» или «меньше».
 */
function sSrav(id, vid, slovo, podskazka, opisat, vid2) {
  return {
    id,
    vid: 'pryamoy',
    make(rng, u) {
      const [a, b] = paraSravn(rng, u);
      const hi = Math.max(a, b);
      const lo = Math.min(a, b);
      const ans = hi - lo;
      const bolshiy = a > b ? 0 : 1;
      const i = slovo === 'больше' ? bolshiy : 1 - bolshiy;
      const d = opisat(rng);
      const chto = vid2 && bolshiy === 1 ? vid2 : vid;
      const { ed, forms } = predmet(chto);
      return {
        uslovie: `${d.tekst(a, b)} ${d.vopros(i, slovo, forms)}`,
        podskazka,
        otvet: ans,
        shagi: [`${hi} − ${lo} = ${ans} (${ed})`],
        otvetPolnyy: `на ${chv(ans, forms)}.`,
        ed,
        ris: { vid, vid2, tip: 'sravn', n: a, n2: b },
        shema: { tip: 'sravnenie', a, b },
      };
    },
  };
}

/** Двое детей: «У Коли 5 яблок, а у Лены 3 яблока. На сколько яблок у Коли больше?» */
const uDetey = (vid) => (rng) => {
  const dvoe = pickTwo(rng, DETI).map((x) => x[0]);
  return {
    tekst: (a, b) => `У ${ROD[dvoe[0]]} ${ch(a, P[vid].f)}, а у ${ROD[dvoe[1]]} ${ch(b, P[vid].f)}.`,
    vopros: (i, slovo, f) => `На сколько ${f[2]} у ${ROD[dvoe[i]]} ${slovo}?`,
  };
};

/** Два места: «В белой вазе…, в синей… На сколько цветов в белой вазе больше?» */
const vMestah = (vid, pervoe, vtoroe, q1, q2) => () => ({
  tekst: (a, b) => `${pervoe} ${ch(a, P[vid].f)}, ${vtoroe} ${ch(b, P[vid].f)}.`,
  vopros: (i, slovo, f) => `На сколько ${f[2]} ${[q1, q2][i]} ${slovo}?`,
});

export const SYUZHETY_A = {
  summa: [
    sSum('sum-1', 'yabloko', 'Яблок стало больше. Какое действие это показывает?', (rng, a, b, f) => {
      const [n, g] = pick(rng, DETI);
      return `У ${ROD[n]} ${ch(a, f)}. ${emu(g)} дали ещё ${chv(b, f)}. Сколько яблок стало?`;
    }),
    sSum('sum-2', 'kubik', 'Нужно узнать, сколько кубиков у двоих вместе.', (rng, a, b, f) => {
      const [[n1], [n2]] = pickTwo(rng, DETI);
      return `У ${ROD[n1]} ${ch(a, f)}, у ${ROD[n2]} ${ch(b, f)}. Сколько всего кубиков?`;
    }),
    sSum('sum-3', 'rybka', 'Сосчитай вместе старых и новых рыбок.', (rng, a, b, f) => `В аквариуме ${ch(a, f)}. Пустили ещё ${chv(b, f)}. Сколько рыбок стало?`),
    sSum('sum-4', 'listik', 'Объедини обе кучки листиков одним действием.', (rng, a, b, f) => {
      const [n, g] = pick(rng, DETI);
      return `${n} ${GLAG[g].sob} ${chv(a, f)}, а потом ещё ${chv(b, f)}. Сколько всего листиков?`;
    }),
    sSum('sum-5', 'sharik', 'Шариков стало больше, когда добавили новые.', (rng, a, b, f) => {
      const [[n1], [n2, g2]] = pickTwo(rng, DETI);
      return `У ${ROD[n1]} ${ch(a, f)}. ${n2} ${GLAG[g2].dal} ${DAT[n1]} ещё ${chv(b, f)}. Сколько шариков стало?`;
    }),
    sSum('sum-6', 'grusha', 'Новые груши добавили к тем, что уже лежали.', (rng, a, b, f) => `На тарелке ${ch(a, f)}. Положили ещё ${chv(b, f)}. Сколько груш стало?`),
    sSum('sum-7', 'cvetok', 'Сложи первые и новые цветы.', (rng, a, b, f) => {
      const [n, g] = pick(rng, DETI);
      return `${n} ${GLAG[g].naris} ${chv(a, f)}, а потом ещё ${chv(b, f)}. Сколько всего цветов?`;
    }),
    sSum('sum-8', 'konfeta', 'Чтобы узнать «всего», объедини конфеты обоих детей.', (rng, a, b, f) => {
      const [[n1], [n2]] = pickTwo(rng, DETI);
      return `У ${ROD[n1]} ${ch(a, f)}, а у ${ROD[n2]} ${ch(b, f)}. Сколько всего конфет?`;
    }),
    sSum('sum-9', 'kubik', 'Кубиков на полке стало больше.', (rng, a, b, f) => `На полке ${ch(a, f)}. Поставили ещё ${chv(b, f)}. Сколько кубиков стало?`),
    sSum('sum-10', 'zvezda', 'К первым звёздочкам прибавь те, что вырезали потом.', (rng, a, b, f) => {
      const [n, g] = pick(rng, DETI);
      return `${n} ${GLAG[g].vyrez} ${chv(a, f)}, потом ещё ${chv(b, f)}. Сколько всего звёздочек?`;
    }),
    sSum('sum-11', 'krug', 'Сосчитай все кружки, которые оказались на столе.', (rng, a, b, f) => `На столе ${ch(a, f)}. Положили ещё ${chv(b, f)}. Сколько кружков стало?`),
    sSum('sum-12', 'yabloko', 'Яблок в корзине стало больше. Объедини две части.', (rng, a, b, f) => {
      const [n, g] = pick(rng, DETI);
      return `В корзине ${ch(a, f)}. ${n} ${GLAG[g].pol} ещё ${chv(b, f)}. Сколько яблок стало?`;
    }),
    sSum('sum-13', 'cvetok', 'Посмотри на две группы цветов и объедини их.', (rng, a, b, f) => `В вазе ${ch(a, f)}. Поставили ещё ${chv(b, f)}. Сколько цветов в вазе?`),
    sSum('sum-14', 'zvezda', '«Всего» – значит обе части вместе.', (rng, a, b, f) => {
      const [[n1, g1], [n2]] = pickTwo(rng, DETI);
      return `${n1} ${GLAG[g1].prin} ${chv(a, f)}, а ${n2} – ${chv(b, f)}. Сколько всего звёздочек?`;
    }),
  ],

  ostatok: [
    sOst('ost-1', 'yabloko', 'Яблок стало меньше. Убери те, что съели.', (rng, a, b, f) => {
      const [n, g] = pick(rng, DETI);
      return `У ${ROD[n]} было ${ch(a, f)}. ${n} ${GLAG[g].siel} ${chv(b, f)}. Сколько яблок осталось?`;
    }),
    sOst('ost-2', 'konfeta', 'Часть конфет отдали. Убери их из того, что было.', (rng, a, b, f) => {
      const [[n1, g1], [n2]] = pickTwo(rng, DETI);
      return `У ${ROD[n1]} было ${ch(a, f)}. ${Cap(on(g1))} ${GLAG[g1].otd} ${DAT[n2]} ${chv(b, f)}. Сколько конфет осталось?`;
    }),
    sOst('ost-3', 'grusha', 'Зачеркни столько груш, сколько взяли.', (rng, a, b, f) => `На тарелке лежало ${ch(a, f)}. Взяли ${chv(b, f)}. Сколько груш осталось?`),
    sOst('ost-4', 'kubik', 'Из того, что было, вычти то, что достали.', (rng, a, b, f) => `В коробке было ${ch(a, f)}. Достали ${chv(b, f)}. Сколько кубиков осталось?`),
    sOst('ost-5', 'sharik', 'Шариков стало меньше, потому что часть улетела.', (rng, a, b, f) => {
      const [n] = pick(rng, DETI);
      return `У ${ROD[n]} было ${ch(a, f)}. ${vg(b, f, 'Улетел', 'Улетела', 'Улетело')} ${ch(b, f)}. Сколько шариков осталось?`;
    }),
    sOst('ost-6', 'rybka', 'Убери тех рыбок, которых пересадили.', (rng, a, b, f) => `В аквариуме было ${ch(a, f)}. Пересадили ${chv(b, f)}. Сколько рыбок осталось?`),
    sOst('ost-7', 'cvetok', 'Подумай, сколько цветов не завяло.', (rng, a, b, f) => `В вазе было ${ch(a, f)}. ${vg(b, f, 'Завял', 'Завяла', 'Завяло')} ${ch(b, f)}. Сколько цветов осталось?`),
    sOst('ost-8', 'listik', 'Убери опавшие листики.', (rng, a, b, f) => `На ветке было ${ch(a, f)}. ${vg(b, f, 'Упал', 'Упала', 'Упало')} ${ch(b, f)}. Сколько листиков осталось?`),
    sOst('ost-9', 'zvezda', 'Вычти звёздочки, которые уже наклеили.', (rng, a, b, f) => {
      const [n, g] = pick(rng, DETI);
      return `${n} ${GLAG[g].vyrez} ${chv(a, f)}. Потом ${GLAG[g].nakl} в тетрадь ${chv(b, f)}. Сколько звёздочек осталось наклеить?`;
    }),
    sOst('ost-10', 'krug', 'Посчитай, сколько кружков не убрали.', (rng, a, b, f) => `На парте лежало ${ch(a, f)}. Убрали ${chv(b, f)}. Сколько кружков осталось?`),
    sOst('ost-11', 'yabloko', 'Было больше, часть отдали. Какое это действие?', (rng, a, b) => {
      const [n, g] = pick(rng, DETI);
      return `У ${ROD[n]} было ${ch(a, P.yabloko.f)}. ${n} ${GLAG[g].otd} ${b}. Сколько яблок осталось?`;
    }),
    sOst('ost-12', 'konfeta', 'Убери съеденные конфеты.', (rng, a, b, f) => `В вазочке было ${ch(a, f)}. Съели ${chv(b, f)}. Сколько конфет осталось?`),
    sOst('ost-13', 'kubik', 'Убери кубики, которые упали.', (rng, a, b, f) => {
      const [n, g] = pick(rng, DETI);
      return `${n} ${GLAG[g].slozh} башню из ${a} кубиков. ${vg(b, f, 'Упал', 'Упала', 'Упало')} ${ch(b, f)}. Сколько кубиков осталось в башне?`;
    }),
    sOst('ost-14', 'sharik', 'Вычти те шарики, которые лопнули.', (rng, a, b, f) => `У окна было ${ch(a, f)}. ${vg(b, f, 'Лопнул', 'Лопнула', 'Лопнуло')} ${ch(b, f)}. Сколько шариков осталось?`),
  ],

  bolshe: [
    sBol('bol-1', 'yabloko', '«На больше» – это столько же и ещё немного.', (rng, a, b, f) => {
      const [[n1], [n2]] = pickTwo(rng, DETI);
      return `У ${ROD[n1]} ${ch(a, f)}, а у ${ROD[n2]} на ${b} больше. Сколько яблок у ${ROD[n2]}?`;
    }),
    sBol('bol-2', 'kubik', 'Во второй коробке кубиков больше. Значит, прибавляй.', (rng, a, b, f) => `В первой коробке ${ch(a, f)}, во второй на ${b} больше. Сколько кубиков во второй?`),
    sBol('bol-3', 'grusha', 'Столько же, сколько сверху, и ещё несколько.', (rng, a, b, f) => `На верхней полке ${ch(a, f)}, на нижней на ${b} больше. Сколько груш на нижней?`),
    sBol('bol-4', 'sharik', 'К числу шариков прибавь то, на сколько больше.', (rng, a, b, f) => {
      const [[n1], [n2]] = pickTwo(rng, DETI);
      return `У ${ROD[n1]} ${ch(a, f)}, у ${ROD[n2]} на ${b} больше. Сколько шариков у ${ROD[n2]}?`;
    }),
    sBol('bol-5', 'rybka', 'Слова «на … больше» подсказывают сложение.', (rng, a, b, f) => `В одном аквариуме ${ch(a, f)}, в другом на ${b} больше. Сколько рыбок в другом?`),
    sBol('bol-6', 'cvetok', 'Нарисуй столько же цветов и добавь ещё.', (rng, a, b, f) => `В синей вазе ${ch(a, f)}, в белой на ${b} больше. Сколько цветов в белой?`),
    sBol('bol-7', 'konfeta', 'Представь столько же конфет и добавь ещё.', (rng, a, b, f) => {
      const [[n1], [n2]] = pickTwo(rng, DETI);
      return `У ${ROD[n1]} ${ch(a, f)}, у ${ROD[n2]} на ${b} больше. Сколько конфет у ${ROD[n2]}?`;
    }),
    sBol('bol-8', 'listik', 'Листиков справа больше, чем слева.', (rng, a, b, f) => `На левой ветке ${ch(a, f)}, на правой на ${b} больше. Сколько листиков на правой?`),
    sBol('bol-9', 'zvezda', 'У второго звёздочек больше. Какой знак нужен?', (rng, a, b, f) => {
      const [[n1, g1], [n2]] = pickTwo(rng, DETI);
      return `${n1} ${GLAG[g1].vyrez} ${chv(a, f)}, а ${n2} на ${b} больше. Сколько звёздочек у ${ROD[n2]}?`;
    }),
    sBol('bol-10', 'krug', 'Во втором ряду кружков больше, чем в первом.', (rng, a, b, f) => `В первом ряду ${ch(a, f)}, во втором на ${b} больше. Сколько кружков во втором?`),
    sBol('bol-11', 'yabloko', 'В большой корзине столько же яблок и ещё несколько.', (rng, a, b, f) => `В малой корзине ${ch(a, f)}, в большой на ${b} больше. Сколько яблок в большой?`),
    sBol('bol-12', 'konfeta', 'Конфет в зелёном пакете больше. Прибавь.', (rng, a, b, f) => `В красном пакете ${ch(a, f)}, в зелёном на ${b} больше. Сколько конфет в зелёном?`),
    sBol('bol-13', 'cvetok', 'У двери цветов больше, чем у окна.', (rng, a, b, f) => `У окна ${ch(a, f)}, у двери на ${b} больше. Сколько цветов у двери?`),
    sBol('bol-14', 'kubik', 'На полу столько же кубиков и ещё несколько.', (rng, a, b, f) => `На столе ${ch(a, f)}, на полу на ${b} больше. Сколько кубиков на полу?`),
  ],

  menshe: [
    sMen('men-1', 'yabloko', '«На меньше» – это столько же, но без нескольких.', (rng, a, b, f) => {
      const [[n1], [n2]] = pickTwo(rng, DETI);
      return `У ${ROD[n1]} ${ch(a, f)}, а у ${ROD[n2]} на ${b} меньше. Сколько яблок у ${ROD[n2]}?`;
    }),
    sMen('men-2', 'kubik', 'Во второй коробке кубиков меньше. Значит, вычитай.', (rng, a, b, f) => `В первой коробке ${ch(a, f)}, во второй на ${b} меньше. Сколько кубиков во второй?`),
    sMen('men-3', 'grusha', 'Убери столько, на сколько меньше.', (rng, a, b, f) => `На верхней полке ${ch(a, f)}, на нижней на ${b} меньше. Сколько груш на нижней?`),
    sMen('men-4', 'sharik', 'Нарисуй столько же шариков и зачеркни лишние.', (rng, a, b, f) => {
      const [[n1], [n2]] = pickTwo(rng, DETI);
      return `У ${ROD[n1]} ${ch(a, f)}, у ${ROD[n2]} на ${b} меньше. Сколько шариков у ${ROD[n2]}?`;
    }),
    sMen('men-5', 'rybka', 'В малом аквариуме рыбок меньше.', (rng, a, b, f) => `В большом аквариуме ${ch(a, f)}, в малом на ${b} меньше. Сколько рыбок в малом?`),
    sMen('men-6', 'cvetok', 'В синей вазе цветов меньше, чем в белой.', (rng, a, b, f) => `В белой вазе ${ch(a, f)}, в синей на ${b} меньше. Сколько цветов в синей?`),
    sMen('men-7', 'konfeta', 'Из большего числа вычти то, на сколько меньше.', (rng, a, b, f) => {
      const [[n1], [n2]] = pickTwo(rng, DETI);
      return `У ${ROD[n1]} ${ch(a, f)}, у ${ROD[n2]} на ${b} меньше. Сколько конфет у ${ROD[n2]}?`;
    }),
    sMen('men-8', 'listik', 'Подумай, какое действие уменьшает число.', (rng, a, b, f) => `На правой ветке ${ch(a, f)}, на левой на ${b} меньше. Сколько листиков на левой?`),
    sMen('men-9', 'zvezda', 'У второго звёздочек меньше. Какой знак нужен?', (rng, a, b, f) => {
      const [[n1, g1], [n2]] = pickTwo(rng, DETI);
      return `${n1} ${GLAG[g1].vyrez} ${chv(a, f)}, а ${n2} на ${b} меньше. Сколько звёздочек у ${ROD[n2]}?`;
    }),
    sMen('men-10', 'krug', 'В нижнем ряду кружков меньше, чем в верхнем.', (rng, a, b, f) => `В верхнем ряду ${ch(a, f)}, в нижнем на ${b} меньше. Сколько кружков в нижнем?`),
    sMen('men-11', 'yabloko', 'В малой корзине яблок меньше. Убери лишние.', (rng, a, b, f) => `В большой корзине ${ch(a, f)}, в малой на ${b} меньше. Сколько яблок в малой?`),
    sMen('men-12', 'konfeta', 'Конфет в синем пакете меньше. Вычти.', (rng, a, b, f) => `В жёлтом пакете ${ch(a, f)}, в синем на ${b} меньше. Сколько конфет в синем?`),
    sMen('men-13', 'cvetok', 'Слова «на … меньше» подсказывают вычитание.', (rng, a, b, f) => `У двери ${ch(a, f)}, у окна на ${b} меньше. Сколько цветов у окна?`),
    sMen('men-14', 'kubik', 'На столе кубиков меньше, чем на полу.', (rng, a, b, f) => `На полу ${ch(a, f)}, на столе на ${b} меньше. Сколько кубиков на столе?`),
  ],

  sravnenie: [
    sSrav('srav-1', 'yabloko', 'больше', 'Чтобы сравнить два числа, из большего вычти меньшее.', uDetey('yabloko')),
    sSrav('srav-2', 'kubik', 'меньше', 'Из большего числа вычти меньшее.', vMestah('kubik', 'В первой коробке', 'во второй', 'в первой коробке', 'во второй коробке')),
    sSrav('srav-3', 'grusha', 'больше', 'Поставь груши парами. Сколько осталось без пары?', () => ({
      tekst: (a, b) => `Жёлтых груш ${a}, а зелёных ${b}.`,
      vopros: (i, slovo) => `На сколько ${['жёлтых', 'зелёных'][i]} груш ${slovo}?`,
    })),
    sSrav('srav-4', 'sharik', 'больше', 'Сколько шариков без пары?', uDetey('sharik')),
    sSrav('srav-5', 'rybka', 'меньше', 'Из большего числа рыбок вычти меньшее.', vMestah('rybka', 'В первом аквариуме', 'во втором', 'в первом аквариуме', 'во втором аквариуме')),
    sSrav('srav-6', 'cvetok', 'больше', 'Узнай разницу вычитанием.', vMestah('cvetok', 'В белой вазе', 'в синей', 'в белой вазе', 'в синей вазе')),
    sSrav('srav-7', 'konfeta', 'меньше', 'Сравни два ряда и сосчитай лишние конфеты.', uDetey('konfeta')),
    sSrav('srav-8', 'listik', 'больше', 'Из большего числа листиков вычти меньшее.', vMestah('listik', 'На левой ветке', 'на правой', 'на левой ветке', 'на правой ветке')),
    sSrav('srav-9', 'zvezda', 'больше', 'Соедини звёздочки в пары. Сколько без пары?', () => ({
      tekst: (a, b) => `Жёлтых звёздочек ${a}, а оранжевых ${b}.`,
      vopros: (i, slovo) => `На сколько ${['жёлтых', 'оранжевых'][i]} звёздочек ${slovo}?`,
    })),
    sSrav('srav-10', 'krug', 'меньше', 'Чтобы узнать «на сколько», нужно вычитание.', vMestah('krug', 'В верхнем ряду', 'в нижнем', 'в верхнем ряду', 'в нижнем ряду')),
    sSrav('srav-11', 'yabloko', 'больше', 'Составь пары из яблока и груши. Что осталось без пары?', () => ({
      tekst: (a, b) => `На столе ${ch(a, P.yabloko.f)} и ${ch(b, P.grusha.f)}.`,
      vopros: (i) => (i ? 'На сколько груш больше, чем яблок?' : 'На сколько яблок больше, чем груш?'),
    }), 'grusha'),
    sSrav('srav-12', 'konfeta', 'больше', 'Из большего числа вычти меньшее.', vMestah('konfeta', 'На первой тарелке', 'на второй', 'на первой тарелке', 'на второй тарелке')),
    sSrav('srav-13', 'cvetok', 'меньше', 'Сравни два числа вычитанием.', vMestah('cvetok', 'У дома', 'у забора', 'у дома', 'у забора')),
    sSrav('srav-14', 'kubik', 'больше', 'От большего числа отними меньшее.', vMestah('kubik', 'В коробке', 'на ковре', 'в коробке', 'на ковре')),
  ],
};
