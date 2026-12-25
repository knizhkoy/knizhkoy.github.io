// Тренажёр страниц о природных зонах: вопросы, «Кто где живёт», «Угадай по описанию».
import { peremeshat } from './engine/alfavit.js';
import { trenazher } from './engine/trenazher.js';
import { KTO, OPIS, VOPROSY, gdeZhivet, ktoZdes, otvety, ugaday, zona } from './engine/zony.js';
import { goal } from './stats.js';

const $ = (id) => document.getElementById(id);
const stranica = document.querySelector('[data-zona]').dataset.zona; // vse или коды зон через пробел
const [nabor, skolko, vybor] = [$('tr-nabor'), $('tr-skolko'), $('tr-zona')];
const KART = '../prirodnye-zony/kartinki/';
const foto = (q, a) => `<img class="zn-kto" src="${KART}${q.k}.webp" width="400" height="400" alt="${a}">`;
const gde = (q) => [q.z, ...(q.e ?? [])].map((id) => zona(id).n.toLowerCase()).join(', ');

const VID = {
  voprosy: {
    vse: VOPROSY,
    shag: (q) => ({ pole: `<p class="cr-slovo"><span>${zona(q.z).n}</span></p>`, vopros: q.v, v: otvety(q).map((x) => ({ ...x, h: 'Подумайте ещё раз.' })) }),
    karta: (q) => `<p>${q.v}</p><p><b>${q.da}.</b> ${q.p}</p>`,
    imya: (q) => `${q.v} <b>${q.da}</b>`,
  },
  kto: {
    vse: KTO,
    shag: (q) => ({ pole: foto(q, 'Животное или растение из вопроса'), vopros: `<b>${q.n}</b>: какая это природная зона?`, v: gdeZhivet(q).map((x) => ({ ...x, h: q.p })) }),
    karta: (q) => `${foto(q, q.n)}<p class="cr-slovo"><b>${q.n}</b></p><p>${q.p}</p><p>${q.e.length ? 'Где встречается' : 'Природная зона'}: ${gde(q)}.</p>`,
    imya: (q) => `${q.n}: ${zona(q.z).n.toLowerCase()}`,
  },
  zdes: {
    vse: KTO,
    shag: (q) => ({ pole: `<img class="zn-kto" src="${KART}zona-${q.z}.webp" width="1000" height="750" alt="${zona(q.z).n}">`, vopros: `<b>${zona(q.z).n}</b>. Кого или что здесь можно встретить?`, v: ktoZdes(q) }),
    karta: (q) => VID.kto.karta(q),
    imya: (q) => `${q.n}: ${zona(q.z).n.toLowerCase()}`,
  },
  opis: {
    vse: OPIS,
    shag: (q) => ({ pole: `<ol class="zn-podskazki">${q.h.map((t) => `<li>${t}.</li>`).join('')}</ol>`, vopros: 'Кто или что это?', v: ugaday(q).map((x) => ({ ...x, h: 'Перечитайте последнюю подсказку, она самая лёгкая.' })) }),
    karta: (q) => { const k = KTO.find((x) => x.n === q.n); return `${k ? foto(k, k.n) : ''}<p class="cr-slovo"><b>${q.n}</b></p><p>${zona(q.z).n}.</p>`; },
    imya: (q) => `${q.n}: ${zona(q.z).n.toLowerCase()}`,
  },
};

let nachato = false;
const nachali = () => { if (!nachato) { nachato = true; goal('play', { igra: 'zony' }); } };
const zony = () => { const k = vybor?.value ?? stranica; return k === 'vse' ? null : k.split(' '); };
const vid = () => VID[nabor.value];
/** Вопрос запоминает свой вид: ряд с ошибками можно повторить и после смены задания. */
const vzyat = () => { const [z, v] = [zony(), vid()]; return peremeshat(v.vse.filter((q) => !z || z.includes(q.z))).slice(0, Number(skolko.value)).map((q) => ({ ...q, vid: v })); };

const novyy = trenazher({
  vzyat, nachali,
  shag: (d) => (d.k ? null : d.v ??= d.q.vid.shag(d.q)),
  karta: (q) => q.vid.karta(q),
  imya: (q) => q.vid.imya(q),
});
for (const x of [nabor, skolko, vybor]) x?.addEventListener('change', () => {
  // На горы описаний нет: вместо них показываем животных.
  if (nabor.value === 'opis' && vybor?.value === 'gory') nabor.value = 'kto';
  novyy();
});
