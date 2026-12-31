import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EDINICY, generirovat, KLASSY, OBRAZCY, otvetStrokoy, proveritOtvet, razborHTML,
  razobratChislo, sobratNabor, TEMY, vseSyuzhety,
} from '../site/js/engine/zadfiz78.js';
import { listyZadachFiz, listZadachFiz } from '../site/js/engine/zadfiz78-list.js';
import { shirina } from '../site/js/engine/shirina.js';

/** «s₁ = 1 200 м» → { 's₁': 1200 }. Значения берутся только из «Дано», не из движка. */
function dano(z) {
  const d = {};
  for (const syroe of z.dano) {
    const s = syroe.replace(/\u00a0/g, ' ');
    const i = s.indexOf(' = ');
    const chislo = s.slice(i + 3).replace(/(\d) (?=\d{3})/g, '$1').replace(/−/g, '-').match(/^-?\d+(,\d+)?/);
    assert.ok(i > 0 && chislo, `${z.syuzhetId}: не читается «${s}»`);
    d[s.slice(0, i).replace(/\u00a0/g, ' ')] = Number(chislo[0].replace(',', '.'));
  }
  return d;
}

const cena = (d) => (d.b - d.a) / d.n;
/** Независимое решение каждого сюжета по числам из «Дано» (единицы – как в «Дано»). */
const RESHENIE = {
  // 7 класс
  'cd-1': cena, 'cd-2': cena, 'cd-3': cena, 'cd-4': cena, 'cd-5': cena,
  'cd-6': (d) => d.a + d.k * cena(d),
  'sk-1': (d) => d.v * d.t, 'sk-2': (d) => d.s / d.t, 'sk-3': (d) => d.v * 1000 / 3600,
  'sk-4': (d) => (d['s₁'] + d['s₂']) / (d['t₁'] + d['t₂']),
  'sk-5': (d) => (d['v₁'] * d['t₁'] + d['v₂'] * d['t₂']) / (d['t₁'] + d['t₂']),
  'sk-6': (d) => d.s / d.v,
  'mp-1': (d) => d['ρ'] * d.V, 'mp-2': (d) => d['ρ'] * d.V / 1000,
  'mp-3': (d) => (d.m / 1000) / (d.V / 1e6), 'mp-4': (d) => d.m / d['ρ'] * 1000,
  'mp-5': (d) => d['ρ'] * d.a * d.b * d.c / 1e6, 'mp-6': (d) => d['ρ'] * 1000,
  'st-1': (d) => d.m * d.g, 'st-2': (d) => d.P / d.g, 'st-3': (d) => d.m / 1000 * d.g,
  'st-4': (d) => d['ρ'] * d.V / 1000 * d.g, 'st-5': (d) => d.m * d.g, 'st-6': (d) => d['ρ'] * d.V * d.g,
  'zg-1': (d) => d.k * d.x / 100, 'zg-2': (d) => d['F_упр'] / (d.x / 100), 'zg-3': (d) => d['F_упр'] / d.k * 100,
  'zg-4': (d) => d.m * d.g / d.k * 100, 'zg-5': (d) => d.k * (d.l - d['l₀']) / 100, 'zg-6': (d) => d.k * d.x / 100 / d.g,
  'ss-1': (d) => d['F₁'] + d['F₂'], 'ss-2': (d) => d['F₁'] - d['F₂'], 'ss-3': (d) => Math.abs(d['F₁'] + d['F₂'] - d['F₃']),
  'ss-4': (d) => d.R - d['F₁'], 'ss-5': (d) => d.F - d.m * d.g, 'ss-6': (d) => d['F₁'] + d['F₂'],
  'tr-1': (d) => d['μ'] * d.N, 'tr-2': (d) => d['μ'] * d.m * d.g, 'tr-3': (d) => d.F / (d.m * d.g),
  'tr-4': (d) => d['F_тр'] / (d['μ'] * d.g), 'tr-5': (d) => d['μ'] * d.m * d.g, 'tr-6': (d) => d.F - d['μ'] * d.m * d.g,
  'dt-1': (d) => d.F / d.S, 'dt-2': (d) => d.m * d.g / d.S / 1000, 'dt-3': (d) => d.p * d.S,
  'dt-4': (d) => d.F / (d.S / 1e4) / 1000, 'dt-5': (d) => d.F / d.p, 'dt-6': (d) => d.m * d.g / (2 * d['S₁']),
  'dz-1': (d) => d['ρ'] * d.g * d.h, 'dz-2': (d) => d.p * 1000 / (d['ρ'] * d.g), 'dz-3': (d) => d['ρ'] * d.g * d.h / 100,
  'dz-4': (d) => d.p / (d.g * d.h), 'dz-5': (d) => d['ρ'] * d.g * d.h * d.S,
  'dz-6': (d) => d['ρ'] * d.g * (d['h₂'] - d['h₁']) / 100,
  'sp-1': (d) => d['F₁'] * d['S₂ : S₁'], 'sp-2': (d) => d['F₁'] * d['S₂'] / d['S₁'],
  'sp-3': (d) => d['ρ₁'] * d['h₁'] / d['ρ₂'], 'sp-4': (d) => d['F₂'] / d['S₂ : S₁'],
  'sp-5': (d) => d['S₁'] * d['F₂'] / d['F₁'], 'sp-6': (d) => d['ρ₁'] * d['h₁'] / d['ρ₂'],
  'sa-1': (d) => d['ρ_ж'] * d.g * d.V, 'sa-2': (d) => d['ρ_ж'] * d.g * d.V, 'sa-3': (d) => d['P₁'] - d['P₂'],
  'sa-4': (d) => d['F_А'] / (d['ρ_ж'] * d.g) * 1000, 'sa-5': (d) => d['ρ_ж'] * d.g * d.V * d['V_погр'] / 1000,
  'sa-6': (d) => d['F_А'] / (d.g * d.V),
  'pl-1': (d) => d.m * d.g, 'pl-2': (d) => d['ρ_т'] / d['ρ_ж'] * 100, 'pl-3': (d) => (1 - d['ρ_т'] / d['ρ_ж']) * 100,
  'pl-4': (d) => d.V * d['ρ_т'] / d['ρ_ж'] * 1000, 'pl-5': (d) => d['F_А'] / d.g, 'pl-6': (d) => (d['ρ_ж'] - d['ρ_т']) * d.V,
  'rm-1': (d) => d.F * d.s, 'rm-2': (d) => d.A / d.t, 'rm-3': (d) => d.m * d.g * d.h, 'rm-4': (d) => d.N * d.t,
  'rm-5': (d) => d.F * d.v, 'rm-6': (d) => d.m * d.g * d.h / d.t,
  'ry-1': (d) => d['F₁'] * d['l₁'] / d['l₂'], 'ry-2': (d) => d.F * d.l / 100, 'ry-3': (d) => d['F₁'] * d['l₁'] / d['F₂'],
  'ry-4': (d) => d['m₁'] * d['l₁'] / d['l₂'], 'ry-5': (d) => d['F₂'] * d['l₂ : l₁'], 'ry-6': (d) => d['F₂'] * (d.l - d['l₁']) / d['l₁'],
  'kpd-1': (d) => d['A_п'] / d['A_з'] * 100, 'kpd-2': (d) => d['A_з'] * d['η'] / 100,
  'kpd-3': (d) => d.m * 10 * d.h / d['A_з'] * 100, 'kpd-4': (d) => d['A_п'] / d['η'] * 100,
  'kpd-5': (d) => d.m * d.g * d.h / (d.F * d.s) * 100, 'kpd-6': (d) => (d['A_з'] - d['A_пот']) / d['A_з'] * 100,
  'en-1': (d) => d.m * d.v ** 2 / 2, 'en-2': (d) => d.m * d.g * d.h, 'en-3': (d) => d.m * (d.v / 3.6) ** 2 / 2000,
  'en-4': (d) => d.m * d.g * d.h, 'en-5': (d) => Math.sqrt(2 * d['E_к'] / d.m), 'en-6': (d) => d['E_п'] / (d.m * d.g),
  // 8 класс
  'kt-1': (d) => d.c * d.m * d['Δt'] / 1000, 'kt-2': (d) => d.c * d.m * (d['t₂'] - d['t₁']) / 1000,
  'kt-3': (d) => d.Q * 1000 / (d.c * d.m), 'kt-4': (d) => d.Q * 1000 / (d.c * d['Δt']),
  'kt-5': (d) => d.Q * 1000 / (d.m * d['Δt']), 'kt-6': (d) => d.c * d['ρ'] * d.V / 1000 * (d['t₂'] - d['t₁']) / 1000,
  'tb-1': (d) => (d['m₁'] * d['t₁'] + d['m₂'] * d['t₂']) / (d['m₁'] + d['m₂']),
  'tb-2': (d) => (d['m₁'] * d['t₁'] + d['m₂'] * d['t₂']) / (d['m₁'] + d['m₂']),
  'tb-3': (d) => d['m₁'] * (d.t - d['t₁']) / (d['t₂'] - d.t),
  'tb-4': (d) => (d['V₁'] * d['t₁'] + d['V₂'] * d['t₂']) / (d['V₁'] + d['V₂']),
  'tb-5': (d) => d.c * d['m₁'] * ((d['m₁'] * d['t₁'] + d['m₂'] * d['t₂']) / (d['m₁'] + d['m₂']) - d['t₁']) / 1000,
  'tb-6': (d) => (d['c₁'] * d['m₁'] * d['t₁'] + d['c₂'] * d['m₂'] * d['t₂']) / (d['c₁'] * d['m₁'] + d['c₂'] * d['m₂']),
  'sg-1': (d) => d.q * d.m, 'sg-2': (d) => d.q * d.m / 1000, 'sg-3': (d) => d.Q / d.q, 'sg-4': (d) => d.Q / d.m,
  'sg-5': (d) => (d['q₁'] - d['q₂']) * d.m, 'sg-6': (d) => d.q * d['ρ'] * d.V / 1000,
  'pv-1': (d) => d['λ'] * d.m, 'pv-2': (d) => d['λ'] * d.m, 'pv-3': (d) => d.Q / d['λ'],
  'pv-4': (d) => (d.c * d.m * (d['t₂'] - d['t₁']) + d['λ'] * 1000 * d.m) / 1000,
  'pv-5': (d) => d.Q / d.m, 'pv-6': (d) => d['λ'] * d.m / 1000,
  'po-1': (d) => d.L * d.m, 'po-2': (d) => d.L * d.m, 'po-3': (d) => d.Q / d.L,
  'po-4': (d) => (d.c * d.m * (d['t₂'] - d['t₁']) + d.L * 1000 * d.m) / 1000,
  'po-5': (d) => d.L * d.m / 1000, 'po-6': (d) => d.Q / d.m,
  'vl-1': (d) => d['ρ'] / d['ρ_н'] * 100, 'vl-2': (d) => d['ρ_н'] * d['φ'] / 100, 'vl-3': (d) => d['ρ'] * d.V,
  'vl-4': (d) => d.m / d.V, 'vl-5': (d) => d['ρ_н'] * d['φ'] / 100 * d.V, 'vl-6': (d) => d.m / d['ρ'],
  'kd-1': (d) => d.A / d['Q₁'] * 100, 'kd-2': (d) => (d['Q₁'] - d['Q₂']) / d['Q₁'] * 100,
  'kd-3': (d) => d['Q₁'] * d['η'] / 100, 'kd-4': (d) => d['η'] / 100 * d.q * d.m,
  'kd-5': (d) => d.A / d['η'] * 100, 'kd-6': (d) => d.A / (d.A + d['Q₂']) * 100,
  'iu-1': (d) => d.q / d.t, 'iu-2': (d) => d.A / d.q, 'iu-3': (d) => d.I * d.t, 'iu-4': (d) => d.U * d.q,
  'iu-5': (d) => d.q / d.I, 'iu-6': (d) => d.U / d.I,
  'om-1': (d) => d.U / d.R, 'om-2': (d) => d.I * d.R, 'om-3': (d) => d.U / d.I, 'om-4': (d) => d.U / (d.I / 1000),
  'om-5': (d) => d.U / d.R, 'om-6': (d) => d.I * d.R,
  'us-1': (d) => d['ρ'] * d.l / d.S, 'us-2': (d) => d.R * d.S / d['ρ'], 'us-3': (d) => d['ρ'] * d.l / d.R,
  'us-4': (d) => d['ρ'] * d.l / d.S, 'us-5': (d) => d.U / (d['ρ'] * d.l / d.S), 'us-6': (d) => d.R * d.S / d.l,
  'sd-1': (d) => d['R₁'] + d['R₂'], 'sd-2': (d) => 1 / (1 / d['R₁'] + 1 / d['R₂']), 'sd-3': (d) => d.U / (d['R₁'] + d['R₂']),
  'sd-4': (d) => d.U / d['R₁'] + d.U / d['R₂'], 'sd-5': (d) => d.n * d['R₁'], 'sd-6': (d) => d['R₁'] / d.n,
  'rmt-1': (d) => d.U * d.I, 'rmt-2': (d) => d.U * d.I * d.t, 'rmt-3': (d) => d.P / d.U,
  'rmt-4': (d) => d.P * d.t * 60 / 1000, 'rmt-5': (d) => d.I ** 2 * d.R, 'rmt-6': (d) => d.U ** 2 / d.R / 1000,
  'dl-1': (d) => d.I ** 2 * d.R * d.t, 'dl-2': (d) => d.I ** 2 * d.R * d.t * 60 / 1000,
  'dl-3': (d) => d.Q / (d.I ** 2 * d.t), 'dl-4': (d) => d.U ** 2 / d.R * d.t * 60 / 1000,
  'dl-5': (d) => d.Q / (d.I ** 2 * d.R), 'dl-6': (d) => Math.sqrt(d.Q / (d.R * d.t)),
  'lz-1': (d) => 1 / d.F, 'lz-2': (d) => 100 / d.D, 'lz-3': (d) => 100 / d.F, 'lz-4': (d) => 2 * d['α'],
  'lz-5': (d) => d['D₁'] + d['D₂'], 'lz-6': (d) => 1 / (d.D - 100 / d.d) * 100,
};

const SHAG = { 0: 'целых', 1: 'десятых', 2: 'сотых', 3: 'тысячных' };

function proverit(z) {
  const id = `${z.klass}/${z.syuzhetId}: ${z.uslovie}`;
  assert.ok(RESHENIE[z.syuzhetId], `${id}: нет решения в тесте`);
  const otvet = RESHENIE[z.syuzhetId](dano(z));
  assert.ok(Math.abs(otvet - z.otvetChislo) <= Math.abs(otvet) * 1e-7 + 1e-9, `${id}: ${otvet} != ${z.otvetChislo}`);
  assert.ok(otvet > 0, `${id}: ответ не положителен`);
  // Напечатанный ответ – это тот же ответ, округлённый как сказано в условии.
  const napechatan = razobratChislo(z.otvetTekst.replace(/\u00a0/g, ' ').replace(/^(−?\d[\d ]*(,\d+)?).*$/, '$1'));
  assert.ok(Math.abs(napechatan - otvet) <= 0.5 * 10 ** -z.dec + 1e-9, `${id}: напечатано ${z.otvetTekst}`);
  const tochno = Math.abs(napechatan - otvet) < 1e-8;
  assert.equal(z.otvetZnak, tochno ? '' : '≈', `${id}: знак`);
  assert.equal(z.uslovie.includes(`округлите до ${SHAG[z.dec]}`), !tochno, `${id}: оговорка об округлении`);
  if (!tochno) assert.ok(!z.podstanovka.replace(/\u00a0/g, ' ').includes(`= ${z.otvetTekst.replace(/\u00a0/g, ' ').split(z.otvetEd || '~')[0].trim()} ${z.otvetEd}`), `${id}: «=» перед округлённым`);
  // Числа из «Дано» есть в условии.
  const usl = z.uslovie.replace(/\u00a0/g, '').replace(/ (?=\d{3})/g, '');
  for (const s of z.dano) {
    if (s.startsWith('V_погр')) { assert.ok(usl.includes('наполовину'), id); continue; }
    for (const n of s.replace(/\u00a0/g, '').replace(/^.*? = /, '').replace(/ (?=\d{3})/g, '').match(/\d+(,\d+)?/) ?? []) {
      if (n !== undefined && !/^,/.test(n)) assert.ok(usl.includes(n), `${id}: в условии нет «${s}»`);
    }
  }
  assert.ok(EDINICY.some(([k]) => k === z.otvetEd), `${id}: единицы «${z.otvetEd}» нет в списке`);
  const tekst = [z.uslovie, z.podskazka, z.podstanovka, z.si, z.formula, ...z.dano].join(' | ');
  assert.ok(!/NaN|undefined|null|Infinity|\u2014|\d\.\d|\u041a\u0440\u0430\u0441\u043d\u043e\u0434\u0430\u0440/.test(tekst), `${id}: мусор в тексте: ${tekst}`);
  // Верный ответ принимается, заметно неверный и чужая единица – нет.
  const vvod = String(Number(otvet.toFixed(z.dec))).replace('.', ',');
  assert.equal(proveritOtvet(z, vvod, z.otvetEd).ok, true, `${id}: не принят ${vvod}`);
  assert.equal(proveritOtvet(z, String(otvet * 1.02 + 2 * 10 ** -z.dec), z.otvetEd).ok, false, `${id}: принят неверный`);
  assert.equal(proveritOtvet(z, vvod, '?').ok, false, `${id}: принят без единицы`);
}

test('темы, образцы и единицы без повторов', () => {
  assert.deepEqual(KLASSY, [7, 8]);
  assert.equal(TEMY[7].length, 16);
  assert.equal(TEMY[8].length, 14);
  for (const k of KLASSY) {
    assert.equal(new Set(TEMY[k].map(([id]) => id)).size, TEMY[k].length);
    assert.equal(OBRAZCY[k].length, 6);
  }
  assert.equal(new Set(EDINICY.map(([k]) => k)).size, EDINICY.length);
});

test('по 600 задач на тему: ответ сходится с независимым решением по «Дано»', () => {
  const byli = new Set();
  for (const k of KLASSY) {
    for (const [tema] of TEMY[k]) {
      const syuzhety = new Set();
      for (let i = 0; i < 600; i++) {
        const u = (i % 3) + 1;
        const z = generirovat(k, tema, u, i * 17 + k * 101);
        assert.equal(z.uroven, u, `${k}/${tema}: не тот уровень`);
        syuzhety.add(z.syuzhetId);
        byli.add(z.syuzhetId);
        proverit(z);
      }
      assert.equal(syuzhety.size, 6, `${k}/${tema}: сюжетов ${syuzhety.size}`);
    }
  }
  assert.equal(byli.size, Object.keys(RESHENIE).length);
});

test('наборы для листов: без двойников', () => {
  for (const k of KLASSY) {
    for (const [tema] of TEMY[k]) {
      for (let seed = 1; seed < 40; seed++) {
        const nab = sobratNabor(k, [tema], 8, seed);
        assert.equal(new Set(nab.map((z) => z.uslovie)).size, 8, `${k}/${tema}: двойники`);
      }
      assert.equal(new Set(vseSyuzhety(k, tema, 5).map((z) => z.syuzhetId)).size, 6);
    }
  }
});

function proveritList(elems) {
  for (const e of elems) {
    if (e.t === undefined) continue;
    assert.ok(!/NaN|undefined|null|\[object|\u2014|_[а-я]/.test(e.t), `битый текст: ${e.t}`);
    const w = shirina(e.t, e.size, !!e.zhirno);
    const x = e.sleva ? e.x : e.x - w / 2;
    assert.ok(x >= 8 && x + w <= 202, `текст за краем (${x.toFixed(1)}–${(x + w).toFixed(1)}): ${e.t}`);
    if (e.t !== 'книжкой.рф') {
      assert.ok(e.y <= 282, `текст слишком низко (${e.y.toFixed(1)}): ${e.t}`);
      assert.ok(e.size >= 4, `мелкий текст ${e.size}: ${e.t}`);
    }
  }
}

test('листы PDF: 4–8 задач и ответы помещаются', () => {
  for (const k of KLASSY) {
    for (let seed = 1; seed < 150; seed++) {
      const nab = sobratNabor(k, seed % 3 ? [TEMY[k][seed % TEMY[k].length][0]] : [], 4 + (seed % 5), seed * 13);
      for (const otv of [false, true]) listyZadachFiz(`Задачи по физике, ${k} класс`, 'Реши задачи и запиши ответы', nab, otv).forEach(proveritList);
    }
    for (const [tema, nazv] of TEMY[k]) {
      const nab = vseSyuzhety(k, tema, 77);
      for (const otv of [false, true]) proveritList(listZadachFiz(`${nazv}, ${k} класс`, 'Реши 6 задач', nab, otv));
    }
  }
});

test('разбор ввода и разбор решения', () => {
  assert.equal(razobratChislo('12,5'), 12.5);
  assert.equal(razobratChislo('3/4'), 0.75);
  assert.equal(razobratChislo('1 000'), 1000);
  assert.equal(razobratChislo(''), null);
  assert.equal(razobratChislo('abc'), null);
  const z = generirovat(8, 'zakon-oma', 2, 55);
  const html = razborHTML(z);
  for (const slovo of ['Дано', 'Найти', 'СИ', 'Формула', 'Расчёт', 'Ответ:']) assert.ok(html.includes(slovo));
  assert.ok(html.includes(otvetStrokoy(z)));
});
