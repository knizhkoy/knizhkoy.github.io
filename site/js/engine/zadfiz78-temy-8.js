// 14 тем по физике для 8 класса (по 6 сюжетов на тему, уровни 1–3).
import { cel, fmt, IMENA, NAS_PAR, PAROOBRAZ, PLAVLENIE, SGORANIE, TEPLOEMKOST, UDEL_SOPR, sobratZadachu, vybrat, znakRavno } from './zadfiz78-tablicy.js';
import { svgCep, svgLinza } from './zadfiz78-svg.js';

const imya = (r) => vybrat(r, IMENA);

const z = (meta) => sobratZadachu(8, meta);

export const TEMY_8_LIST = [
  ['kolichestvo-teploty', 'Количество теплоты'],
  ['teplovoy-balans', 'Тепловой баланс'],
  ['sgoranie-topliva', 'Сгорание топлива'],
  ['plavlenie', 'Плавление'],
  ['paroobrazovanie', 'Парообразование'],
  ['vlazhnost', 'Влажность'],
  ['kpd-dvigatelya', 'КПД теплового двигателя'],
  ['tok-napryazhenie-soprotivlenie', 'Сила тока, напряжение, сопротивление'],
  ['zakon-oma', 'Закон Ома'],
  ['udelnoe-soprotivlenie', 'Удельное сопротивление'],
  ['soedinenie-provodnikov', 'Соединение проводников'],
  ['rabota-moshchnost-toka', 'Работа и мощность тока'],
  ['dzhoul-lenc', 'Закон Джоуля – Ленца'],
  ['prelomlenie-linza', 'Отражение света и линзы'],
];

const KOL_TEPL = [
  (r) => {
    const m = cel(r, 1, 5);
    const dt = vybrat(r, [10, 20, 30, 40, 50]);
    const q = 4200 * m * dt;
    return z({
      tema: 'kolichestvo-teploty', temaNazv: 'Количество теплоты', syuzhetId: 'kt-1', uroven: 1,
      uslovie: `Сколько килоджоулей теплоты нужно, чтобы нагреть ${m} кг воды на ${dt} °C (c = 4 200 Дж/(кг·°C))?`,
      dano: [`m = ${m} кг`, `Δt = ${dt} °C`, 'c = 4 200 Дж/(кг·°C)'], nayti: 'Q (кДж)',
      formula: 'Q = c · m · Δt', podstanovka: `Q = 4 200 · ${m} · ${dt} = ${fmt(q, 0)} Дж = ${fmt(q / 1000)} кДж`,
      otvetChislo: q / 1000, otvetEd: 'кДж',
      podskazka: 'Умножьте удельную теплоёмкость на массу и изменение температуры, затем разделите на 1 000 для перевода в кДж.',
    });
  },
  (r) => {
    const vesh = vybrat(r, TEPLOEMKOST.slice(5, 13));
    const m = vybrat(r, [2, 3, 4, 5]);
    const t1 = 20;
    const t2 = t1 + vybrat(r, [20, 30, 50]);
    const q = vesh.c * m * (t2 - t1);
    return z({
      tema: 'kolichestvo-teploty', temaNazv: 'Количество теплоты', syuzhetId: 'kt-2', uroven: 1,
      uslovie: `Тело массой ${m} кг (материал – ${vesh.name}, c = ${vesh.c} Дж/(кг·°C)) нагрели от ${t1} °C до ${t2} °C. Найдите количество теплоты в кДж.`,
      dano: [`m = ${m} кг`, `c = ${vesh.c} Дж/(кг·°C)`, `t₁ = ${t1} °C`, `t₂ = ${t2} °C`], nayti: 'Q (кДж)',
      formula: 'Q = c · m · (t₂ − t₁)', podstanovka: `Q = ${vesh.c} · ${m} · ${t2 - t1} = ${fmt(q, 0)} Дж = ${fmt(q / 1000)} кДж`,
      otvetChislo: q / 1000, otvetEd: 'кДж',
      podskazka: 'Сначала найдите разность температур Δt = t₂ − t₁.',
    });
  },
  (r) => {
    const m = vybrat(r, [2, 4, 5]);
    const dt = vybrat(r, [10, 20, 25]);
    const qKj = (4200 * m * dt) / 1000;
    const calcDt = (qKj * 1000) / (4200 * m);
    return z({
      tema: 'kolichestvo-teploty', temaNazv: 'Количество теплоты', syuzhetId: 'kt-3', uroven: 2,
      uslovie: `Воде массой ${m} кг передали ${fmt(qKj, 0)} кДж теплоты. На сколько градусов нагрелась вода (c = 4 200 Дж/(кг·°C))?`,
      dano: [`m = ${m} кг`, `Q = ${fmt(qKj, 0)} кДж`, 'c = 4 200 Дж/(кг·°C)'], nayti: 'Δt',
      si: `Q = ${fmt(qKj * 1000, 0)} Дж`, formula: 'Δt = Q : (c · m)',
      podstanovka: `Δt = ${fmt(qKj * 1000, 0)} : (4 200 · ${m}) = ${fmt(calcDt)} °C`,
      otvetChislo: calcDt, otvetEd: '°C',
      podskazka: 'Переведите кДж в Дж и разделите на произведение c · m.',
    });
  },
  (r) => {
    const c = vybrat(r, [400, 460, 500, 920]);
    const dt = 50;
    const m = vybrat(r, [1, 2, 3, 4]);
    const qKj = (c * m * dt) / 1000;
    const calcM = (qKj * 1000) / (c * dt);
    return z({
      tema: 'kolichestvo-teploty', temaNazv: 'Количество теплоты', syuzhetId: 'kt-4', uroven: 2,
      uslovie: `При нагревании металлического бруска (c = ${c} Дж/(кг·°C)) на ${dt} °C затратили ${fmt(qKj, 1)} кДж теплоты. Найдите массу бруска.`,
      dano: [`c = ${c} Дж/(кг·°C)`, `Δt = ${dt} °C`, `Q = ${fmt(qKj, 1)} кДж`], nayti: 'm',
      si: `Q = ${fmt(qKj * 1000, 0)} Дж`, formula: 'm = Q : (c · Δt)',
      podstanovka: `m = ${fmt(qKj * 1000, 0)} : (${c} · ${dt}) = ${fmt(calcM)} кг`,
      otvetChislo: calcM, otvetEd: 'кг',
      podskazka: 'Выразите массу из формулы Q = c · m · Δt.',
    });
  },
  (r) => {
    const vesh = vybrat(r, TEPLOEMKOST.slice(5, 13));
    const m = 2;
    const dt = 25;
    const q = vesh.c * m * dt;
    return z({
      tema: 'kolichestvo-teploty', temaNazv: 'Количество теплоты', syuzhetId: 'kt-5', uroven: 3,
      uslovie: `Тело массой ${m} кг при охлаждении на ${dt} °C отдало ${fmt(q / 1000, 1)} кДж теплоты. Найдите удельную теплоёмкость вещества.`,
      dano: [`m = ${m} кг`, `Δt = ${dt} °C`, `Q = ${fmt(q / 1000, 1)} кДж`], nayti: 'c',
      si: `Q = ${fmt(q, 0)} Дж`, formula: 'c = Q : (m · Δt)',
      podstanovka: `c = ${fmt(q, 0)} : (${m} · ${dt}) = ${fmt(vesh.c, 0)} Дж/(кг·°C)`,
      otvetChislo: vesh.c, otvetEd: 'Дж/(кг·°C)',
      podskazka: 'Разделите количество теплоты в джоулях на произведение массы и изменения температуры.',
    });
  },
  (r) => {
    const vL = vybrat(r, [1, 2, 3, 5]);
    const t1 = 20;
    const t2 = 100;
    const qKj = (4200 * vL * (t2 - t1)) / 1000;
    return z({
      tema: 'kolichestvo-teploty', temaNazv: 'Количество теплоты', syuzhetId: 'kt-6', uroven: 3,
      uslovie: `${imya(r)} греет ${vL} л воды в чайнике от 20 °C до кипения (100 °C). Сколько кДж теплоты получит вода (ρ = 1 000 кг/м³, c = 4 200 Дж/(кг·°C))? Потерями тепла пренебречь.`,
      dano: [`V = ${vL} л`, 'ρ = 1 000 кг/м³', 't₁ = 20 °C', 't₂ = 100 °C', 'c = 4 200 Дж/(кг·°C)'], nayti: 'Q (кДж)',
      si: `m = ${vL} кг`, formula: 'Q = c · m · (t₂ − t₁)',
      podstanovka: `Q = 4 200 · ${vL} · 80 = ${fmt(qKj * 1000, 0)} Дж = ${fmt(qKj, 0)} кДж`,
      otvetChislo: qKj, otvetEd: 'кДж',
      podskazka: 'Масса 1 л воды равна 1 кг.',
    });
  },
];

const BALANS = [
  (r) => {
    const m1 = vybrat(r, [2, 3, 4]);
    const m2 = m1;
    const t1 = vybrat(r, [10, 20]);
    const t2 = vybrat(r, [60, 80]);
    const t = (m1 * t1 + m2 * t2) / (m1 + m2);
    return z({
      tema: 'teplovoy-balans', temaNazv: 'Тепловой баланс', syuzhetId: 'tb-1', uroven: 1,
      uslovie: `Смешали ${m1} кг воды при ${t1} °C и ${m2} кг воды при ${t2} °C. Найдите установившуюся температуру (потерями пренебречь).`,
      dano: [`m₁ = ${m1} кг`, `t₁ = ${t1} °C`, `m₂ = ${m2} кг`, `t₂ = ${t2} °C`], nayti: 't',
      formula: 't = (m₁·t₁ + m₂·t₂) : (m₁ + m₂)',
      podstanovka: `t = (${m1}·${t1} + ${m2}·${t2}) : (${m1} + ${m2}) = ${fmt(t)} °C`,
      otvetChislo: t, otvetEd: '°C',
      podskazka: 'Удельная теплоёмкость воды одинакова, поэтому она сокращается в уравнении теплового баланса.',
    });
  },
  (r) => {
    const m1 = vybrat(r, [1, 2, 3]);
    const m2 = vybrat(r, [3, 4, 6]);
    const t1 = 20;
    const t2 = 60;
    const t = (m1 * t1 + m2 * t2) / (m1 + m2);
    return z({
      tema: 'teplovoy-balans', temaNazv: 'Тепловой баланс', syuzhetId: 'tb-2', uroven: 2,
      uslovie: `${imya(r)} доливает к ${m1} кг холодной воды (${t1} °C) ${m2} кг горячей воды (${t2} °C). Какая температура установится в ведре?`,
      dano: [`m₁ = ${m1} кг`, `t₁ = ${t1} °C`, `m₂ = ${m2} кг`, `t₂ = ${t2} °C`], nayti: 't',
      formula: 'm₁(t − t₁) = m₂(t₂ − t)',
      podstanovka: `t = (${m1}·${t1} + ${m2}·${t2}) : ${m1 + m2} ${znakRavno(t)} ${fmt(t)} °C`,
      otvetChislo: t, otvetEd: '°C',
      podskazka: 'Количество теплоты, полученное холодной водой, равно количеству теплоты, отданному горячей.',
    });
  },
  (r) => {
    const m1 = vybrat(r, [2, 3, 4, 6]);
    const t = vybrat(r, [30, 40, 50, 60]);
    const m2 = (m1 * (t - 20)) / (80 - t);
    return z({
      tema: 'teplovoy-balans', temaNazv: 'Тепловой баланс', syuzhetId: 'tb-3', uroven: 2,
      uslovie: `К ${m1} кг воды при 20 °C добавили горячую воду при 80 °C и получили воду при ${t} °C. Сколько кг горячей воды добавили? Потерями тепла пренебречь.`,
      dano: [`m₁ = ${m1} кг`, 't₁ = 20 °C', 't₂ = 80 °C', `t = ${t} °C`], nayti: 'm₂',
      formula: 'm₂ = m₁ · (t − t₁) : (t₂ − t)',
      podstanovka: `m₂ = ${m1} · (${t} − 20) : (80 − ${t}) ${znakRavno(m2)} ${fmt(m2)} кг`,
      otvetChislo: m2, otvetEd: 'кг',
      podskazka: 'Приравняйте теплоту нагрева холодной воды и охлаждения горячей.',
    });
  },
  (r) => {
    const [m1, m2] = vybrat(r, [[4, 1], [3, 1], [3, 2], [2, 3]]);
    const t1 = vybrat(r, [10, 15, 20]);
    const t2 = vybrat(r, [65, 70, 80]);
    const t = (m1 * t1 + m2 * t2) / (m1 + m2);
    return z({
      tema: 'teplovoy-balans', temaNazv: 'Тепловой баланс', syuzhetId: 'tb-4', uroven: 1,
      uslovie: `В ${m1} л воды при ${t1} °C влили ${m2} л горячей воды при ${t2} °C. Найдите температуру смеси. Плотность воды считайте равной 1 000 кг/м³, потерями тепла пренебречь.`,
      dano: [`V₁ = ${m1} л`, `t₁ = ${t1} °C`, `V₂ = ${m2} л`, `t₂ = ${t2} °C`], nayti: 't', si: `m₁ = ${m1} кг; m₂ = ${m2} кг`,
      formula: 't = (m₁·t₁ + m₂·t₂) : (m₁ + m₂)', podstanovka: `t = (${m1}·${t1} + ${m2}·${t2}) : (${m1} + ${m2}) ${znakRavno(t)} ${fmt(t)} °C`,
      otvetChislo: t, otvetEd: '°C',
      podskazka: 'Масса 1 л воды равна 1 кг. Приравняйте отданную и полученную теплоту.',
    });
  },
  (r) => {
    const [m1, m2, t1, t2] = vybrat(r, [[2, 3, 20, 70], [3, 2, 20, 70], [4, 1, 10, 60], [1, 4, 15, 65], [3, 3, 20, 60]]);
    const t = (m1 * t1 + m2 * t2) / (m1 + m2);
    const qKj = (4200 * m1 * (t - t1)) / 1000;
    return z({
      tema: 'teplovoy-balans', temaNazv: 'Тепловой баланс', syuzhetId: 'tb-5', uroven: 3,
      uslovie: `Смешали ${m1} кг воды при ${t1} °C и ${m2} кг воды при ${t2} °C. Какое количество теплоты (в кДж) получила холодная вода (c = 4 200 Дж/(кг·°C))? Потерями тепла пренебречь.`,
      dano: [`m₁ = ${m1} кг`, `t₁ = ${t1} °C`, `m₂ = ${m2} кг`, `t₂ = ${t2} °C`, 'c = 4 200 Дж/(кг·°C)'], nayti: 'Q (кДж)',
      formula: 't = (m₁·t₁ + m₂·t₂) : (m₁ + m₂); Q = c·m₁·(t − t₁)',
      podstanovka: `t = ${fmt(t)} °C; Q = 4 200 · ${m1} · (${fmt(t)} − ${t1}) = ${fmt(qKj * 1000, 0)} Дж = ${fmt(qKj)} кДж`,
      otvetChislo: qKj, otvetEd: 'кДж',
      podskazka: 'Сначала найдите общую температуру смеси, затем вычислите Q для холодной воды.',
    });
  },
  (r) => {
    const [nazv, cM] = vybrat(r, [['медную', 400], ['железную', 460], ['алюминиевую', 920]]);
    const mV = vybrat(r, [1, 2]);
    const mM = vybrat(r, [0.5, 1, 2]);
    const t = (4200 * mV * 20 + cM * mM * 100) / (4200 * mV + cM * mM);
    return z({
      tema: 'teplovoy-balans', temaNazv: 'Тепловой баланс', syuzhetId: 'tb-6', uroven: 3,
      uslovie: `В ${mV} кг воды при 20 °C опустили ${nazv} деталь массой ${fmt(mM)} кг при 100 °C. Удельная теплоёмкость воды 4 200, металла ${cM} Дж/(кг·°C). Найдите температуру, которая установится. Потерями тепла пренебречь.`,
      dano: [`m₁ = ${mV} кг`, 't₁ = 20 °C', 'c₁ = 4 200 Дж/(кг·°C)', `m₂ = ${fmt(mM)} кг`, 't₂ = 100 °C', `c₂ = ${cM} Дж/(кг·°C)`], nayti: 't',
      formula: 't = (c₁m₁t₁ + c₂m₂t₂) : (c₁m₁ + c₂m₂)',
      podstanovka: `t = (${fmt(4200 * mV * 20, 0)} + ${fmt(cM * mM * 100, 0)}) : (${fmt(4200 * mV, 0)} + ${fmt(cM * mM, 0)}) ${znakRavno(t, 1)} ${fmt(t, 1)} °C`,
      otvetChislo: t, otvetEd: '°C', dec: 1,
      podskazka: 'Учтите разные удельные теплоёмкости воды и металла.',
    });
  },
];

const SGOR = [
  (r) => {
    const top = vybrat(r, SGORANIE);
    const m = vybrat(r, [2, 3, 4, 5]);
    const qMj = (top.q * m) / 1e6;
    return z({
      tema: 'sgoranie-topliva', temaNazv: 'Сгорание топлива', syuzhetId: 'sg-1', uroven: 1,
      uslovie: `Сколько мегаджоулей теплоты выделится при полном сгорании ${m} кг топлива (${top.name}, q = ${top.q / 1e6} МДж/кг)?`,
      dano: [`m = ${m} кг`, `q = ${top.q / 1e6} МДж/кг`], nayti: 'Q (МДж)',
      formula: 'Q = q · m', podstanovka: `Q = ${top.q / 1e6} · ${m} = ${fmt(qMj, 0)} МДж`,
      otvetChislo: qMj, otvetEd: 'МДж',
      podskazka: 'Умножьте удельную теплоту сгорания на массу топлива.',
    });
  },
  (r) => {
    const top = vybrat(r, SGORANIE.slice(0, 5));
    const mG = vybrat(r, [100, 200, 500]);
    const qMj = (top.q * (mG / 1000)) / 1e6;
    return z({
      tema: 'sgoranie-topliva', temaNazv: 'Сгорание топлива', syuzhetId: 'sg-2', uroven: 2,
      uslovie: `Сколько МДж теплоты выделится при полном сгорании ${mG} г топлива (${top.name}, q = ${top.q / 1e6} МДж/кг)?`,
      dano: [`m = ${mG} г`, `q = ${top.q / 1e6} МДж/кг`], nayti: 'Q (МДж)',
      si: `m = ${fmt(mG / 1000, 2)} кг`, formula: 'Q = q · m',
      podstanovka: `Q = ${top.q / 1e6} · ${fmt(mG / 1000, 2)} = ${fmt(qMj)} МДж`,
      otvetChislo: qMj, otvetEd: 'МДж',
      podskazka: 'Сначала переведите массу топлива из граммов в килограммы.',
    });
  },
  (r) => {
    const m = vybrat(r, [2, 3, 4]);
    const qMj = m * 10;
    const calcM = qMj / 10;
    return z({
      tema: 'sgoranie-topliva', temaNazv: 'Сгорание топлива', syuzhetId: 'sg-3', uroven: 1,
      uslovie: `Сколько кг сухих дров (q = 10 МДж/кг) нужно сжечь, чтобы получить ${qMj} МДж теплоты?`,
      dano: [`Q = ${qMj} МДж`, 'q = 10 МДж/кг'], nayti: 'm',
      formula: 'm = Q : q', podstanovka: `m = ${qMj} : 10 = ${fmt(calcM, 0)} кг`,
      otvetChislo: calcM, otvetEd: 'кг',
      podskazka: 'Разделите количество теплоты на удельную теплоту сгорания.',
    });
  },
  (r) => {
    const q = vybrat(r, [10, 14, 27, 44, 46]);
    const m = vybrat(r, [2, 3, 5]);
    const qTot = q * m;
    return z({
      tema: 'sgoranie-topliva', temaNazv: 'Сгорание топлива', syuzhetId: 'sg-4', uroven: 2,
      uslovie: `При полном сгорании ${m} кг неизвестного топлива выделилось ${qTot} МДж теплоты. Найдите удельную теплоту сгорания (в МДж/кг).`,
      dano: [`m = ${m} кг`, `Q = ${qTot} МДж`], nayti: 'q',
      formula: 'q = Q : m', podstanovka: `q = ${qTot} : ${m} = ${q} МДж/кг`,
      otvetChislo: q, otvetEd: 'МДж/кг',
      podskazka: 'Разделите выделившееся тепло на массу топлива.',
    });
  },
  (r) => {
    const m = vybrat(r, [2, 3, 4, 5]);
    const q1 = 27 * m;
    const q2 = 10 * m;
    const diff = q1 - q2;
    return z({
      tema: 'sgoranie-topliva', temaNazv: 'Сгорание топлива', syuzhetId: 'sg-5', uroven: 3,
      uslovie: `На сколько больше МДж теплоты выделится при сгорании ${m} кг каменного угля (27 МДж/кг), чем ${m} кг сухих дров (10 МДж/кг)?`,
      dano: [`m = ${m} кг`, 'q₁ = 27 МДж/кг', 'q₂ = 10 МДж/кг'], nayti: 'ΔQ',
      formula: 'ΔQ = (q₁ − q₂) · m', podstanovka: `ΔQ = (27 − 10) · ${m} = ${diff} МДж`,
      otvetChislo: diff, otvetEd: 'МДж',
      podskazka: 'Вычтите теплоту сгорания дров из теплоты сгорания угля.',
    });
  },
  (r) => {
    const vL = vybrat(r, [5, 10, 20]);
    const m = (vL * 710) / 1000;
    const qMj = m * 46;
    return z({
      tema: 'sgoranie-topliva', temaNazv: 'Сгорание топлива', syuzhetId: 'sg-6', uroven: 3,
      uslovie: `Сколько МДж теплоты выделится при полном сгорании ${vL} л бензина (ρ = 710 кг/м³, q = 46 МДж/кг)?`,
      dano: [`V = ${vL} л`, 'ρ = 710 кг/м³', 'q = 46 МДж/кг'], nayti: 'Q (МДж)',
      si: `V = ${fmt(vL / 1000, 3)} м³; m = ρ · V = 710 · ${fmt(vL / 1000, 3)} = ${fmt(m)} кг`, formula: 'Q = q · ρ · V',
      podstanovka: `Q = 46 · ${fmt(m)} ${znakRavno(qMj, 1)} ${fmt(qMj, 1)} МДж`,
      otvetChislo: qMj, otvetEd: 'МДж', dec: 1,
      podskazka: 'Сначала найдите массу бензина через плотность и объём.',
    });
  },
];

const PLAVL = [
  (r) => {
    const m = vybrat(r, [1, 2, 3, 5]);
    const qKj = (340000 * m) / 1000;
    return z({
      tema: 'plavlenie', temaNazv: 'Плавление', syuzhetId: 'pv-1', uroven: 1,
      uslovie: `Сколько кДж теплоты требуется, чтобы расплавить ${m} кг льда при 0 °C (λ = 340 кДж/кг)?`,
      dano: [`m = ${m} кг`, 'λ = 340 кДж/кг'], nayti: 'Q (кДж)',
      formula: 'Q = λ · m', podstanovka: `Q = 340 · ${m} = ${fmt(qKj, 0)} кДж`,
      otvetChislo: qKj, otvetEd: 'кДж',
      podskazka: 'Умножьте удельную теплоту плавления льда на его массу.',
    });
  },
  (r) => {
    const vesh = vybrat(r, PLAVLENIE.slice(2));
    const m = vybrat(r, [2, 3, 4]);
    const qKj = (vesh.lam * m) / 1000;
    return z({
      tema: 'plavlenie', temaNazv: 'Плавление', syuzhetId: 'pv-2', uroven: 2,
      uslovie: `Сколько кДж теплоты выделится при отвердевании ${m} кг расплавленного металла (${vesh.name}, λ = ${vesh.lam / 1000} кДж/кг), взятого при температуре плавления?`,
      dano: [`m = ${m} кг`, `λ = ${vesh.lam / 1000} кДж/кг`], nayti: 'Q (кДж)',
      formula: 'Q = λ · m', podstanovka: `Q = ${vesh.lam / 1000} · ${m} = ${fmt(qKj, 0)} кДж`,
      otvetChislo: qKj, otvetEd: 'кДж',
      podskazka: 'При отвердевании выделяется ровно столько же теплоты, сколько требуется для плавления.',
    });
  },
  (r) => {
    const m = vybrat(r, [2, 3, 5]);
    const qKj = m * 390;
    return z({
      tema: 'plavlenie', temaNazv: 'Плавление', syuzhetId: 'pv-3', uroven: 1,
      uslovie: `Сколько кг алюминия при температуре плавления можно расплавить, затратив ${qKj} кДж (λ = 390 кДж/кг)?`,
      dano: [`Q = ${qKj} кДж`, 'λ = 390 кДж/кг'], nayti: 'm',
      formula: 'm = Q : λ', podstanovka: `m = ${qKj} : 390 = ${m} кг`,
      otvetChislo: m, otvetEd: 'кг',
      podskazka: 'Разделите количество теплоты на удельную теплоту плавления.',
    });
  },
  (r) => {
    const m = vybrat(r, [1, 2, 3]);
    const t0 = vybrat(r, [-10, -20]);
    const q = m * (2100 * -t0 + 340000);
    const temp = `−${-t0}`;
    return z({
      tema: 'plavlenie', temaNazv: 'Плавление', syuzhetId: 'pv-4', uroven: 3,
      uslovie: `Сколько кДж теплоты нужно, чтобы нагреть ${m} кг льда от ${temp} °C до 0 °C и полностью расплавить его (c = 2 100 Дж/(кг·°C), λ = 340 кДж/кг)?`,
      dano: [`m = ${m} кг`, `t₁ = ${temp} °C`, 't₂ = 0 °C', 'c = 2 100 Дж/(кг·°C)', 'λ = 340 кДж/кг'], nayti: 'Q (кДж)', si: 'λ = 340 000 Дж/кг',
      formula: 'Q = c·m·(t₂ − t₁) + λ·m', podstanovka: `Q = 2 100 · ${m} · ${-t0} + 340 000 · ${m} = ${fmt(q, 0)} Дж = ${fmt(q / 1000)} кДж`,
      otvetChislo: q / 1000, otvetEd: 'кДж',
      podskazka: 'Сложите теплоту на нагревание льда до 0 °C и теплоту на его плавление.',
    });
  },
  (r) => {
    const m = vybrat(r, [2, 3, 4, 5]);
    const lam = vybrat(r, [25, 59, 87, 210, 390]);
    const q = m * lam;
    return z({
      tema: 'plavlenie', temaNazv: 'Плавление', syuzhetId: 'pv-5', uroven: 2,
      uslovie: `Для плавления ${m} кг металла, взятого при температуре плавления, потребовалось ${q} кДж. Найдите удельную теплоту плавления (в кДж/кг).`,
      dano: [`m = ${m} кг`, `Q = ${q} кДж`], nayti: 'λ',
      formula: 'λ = Q : m', podstanovka: `λ = ${q} : ${m} = ${lam} кДж/кг`,
      otvetChislo: lam, otvetEd: 'кДж/кг',
      podskazka: 'Разделите затраченную теплоту на массу.',
    });
  },
  (r) => {
    const mG = vybrat(r, [200, 500]);
    const qKj = (340 * mG) / 1000;
    return z({
      tema: 'plavlenie', temaNazv: 'Плавление', syuzhetId: 'pv-6', uroven: 2,
      uslovie: `Сколько кДж теплоты поглотится при плавлении ${mG} г льда при 0 °C (λ = 340 кДж/кг)?`,
      dano: [`m = ${mG} г`, 'λ = 340 кДж/кг'], nayti: 'Q (кДж)', si: `m = ${fmt(mG / 1000, 2)} кг`,
      formula: 'Q = λ · m', podstanovka: `Q = 340 · ${fmt(mG / 1000, 2)} = ${fmt(qKj, 0)} кДж`,
      otvetChislo: qKj, otvetEd: 'кДж',
      podskazka: 'Переведите граммы в килограммы перед умножением.',
    });
  },
];

const PAR = [
  (r) => {
    const m = vybrat(r, [1, 2, 3]);
    const qMj = 2.3 * m;
    return z({
      tema: 'paroobrazovanie', temaNazv: 'Парообразование', syuzhetId: 'po-1', uroven: 1,
      uslovie: `Сколько МДж теплоты требуется, чтобы превратить в пар ${m} кг воды при температуре кипения 100 °C (L = 2,3 МДж/кг)?`,
      dano: [`m = ${m} кг`, 'L = 2,3 МДж/кг'], nayti: 'Q (МДж)',
      formula: 'Q = L · m', podstanovka: `Q = 2,3 · ${m} = ${fmt(qMj, 2)} МДж`,
      otvetChislo: qMj, otvetEd: 'МДж',
      podskazka: 'Умножьте удельную теплоту парообразования на массу воды.',
    });
  },
  (r) => {
    const vesh = vybrat(r, PAROOBRAZ);
    const m = vybrat(r, [2, 4]);
    const qKj = (vesh.L * m) / 1000;
    return z({
      tema: 'paroobrazovanie', temaNazv: 'Парообразование', syuzhetId: 'po-2', uroven: 2,
      uslovie: `Сколько кДж теплоты выделится при конденсации ${m} кг пара при температуре кипения (вещество – ${vesh.name}, L = ${vesh.L / 1000} кДж/кг)?`,
      dano: [`m = ${m} кг`, `L = ${vesh.L / 1000} кДж/кг`], nayti: 'Q (кДж)',
      formula: 'Q = L · m', podstanovka: `Q = ${vesh.L / 1000} · ${m} = ${fmt(qKj, 0)} кДж`,
      otvetChislo: qKj, otvetEd: 'кДж',
      podskazka: 'При конденсации выделяется столько же теплоты, сколько поглощается при кипении.',
    });
  },
  (r) => {
    const m = vybrat(r, [0.5, 1, 2, 3]);
    const qKj = 2300 * m;
    return z({
      tema: 'paroobrazovanie', temaNazv: 'Парообразование', syuzhetId: 'po-3', uroven: 1,
      uslovie: `Воде при 100 °C сообщили ${fmt(qKj, 0)} кДж теплоты. Какая масса воды превратится в пар (L = 2 300 кДж/кг)?`,
      dano: [`Q = ${fmt(qKj, 0)} кДж`, 'L = 2 300 кДж/кг'], nayti: 'm',
      formula: 'm = Q : L', podstanovka: `m = ${fmt(qKj, 0)} : 2 300 = ${fmt(m)} кг`,
      otvetChislo: m, otvetEd: 'кг',
      podskazka: 'Разделите количество теплоты на удельную теплоту парообразования.',
    });
  },
  (r) => {
    const m = vybrat(r, [0.5, 1, 2]);
    const qKj = (m * (4200 * 80 + 2300000)) / 1000;
    return z({
      tema: 'paroobrazovanie', temaNazv: 'Парообразование', syuzhetId: 'po-4', uroven: 3,
      uslovie: `Сколько кДж теплоты нужно, чтобы нагреть ${fmt(m)} кг воды от 20 °C до 100 °C и полностью превратить её в пар (c = 4 200 Дж/(кг·°C), L = 2 300 кДж/кг)?`,
      dano: [`m = ${fmt(m)} кг`, 't₁ = 20 °C', 't₂ = 100 °C', 'c = 4 200 Дж/(кг·°C)', 'L = 2 300 кДж/кг'], nayti: 'Q (кДж)', si: 'L = 2 300 000 Дж/кг',
      formula: 'Q = c·m·(t₂ − t₁) + L·m', podstanovka: `Q = 4 200 · ${fmt(m)} · 80 + 2 300 000 · ${fmt(m)} = ${fmt(qKj * 1000, 0)} Дж = ${fmt(qKj)} кДж`,
      otvetChislo: qKj, otvetEd: 'кДж',
      podskazka: 'Сложите теплоту нагревания воды до 100 °C и теплоту парообразования.',
    });
  },
  (r) => {
    const mG = vybrat(r, [100, 200, 500]);
    const qKj = (900 * mG) / 1000;
    return z({
      tema: 'paroobrazovanie', temaNazv: 'Парообразование', syuzhetId: 'po-5', uroven: 2,
      uslovie: `Сколько кДж теплоты нужно для испарения ${mG} г спирта при температуре кипения (L = 900 кДж/кг)?`,
      dano: [`m = ${mG} г`, 'L = 900 кДж/кг'], nayti: 'Q (кДж)', si: `m = ${fmt(mG / 1000, 2)} кг`,
      formula: 'Q = L · m', podstanovka: `Q = 900 · ${fmt(mG / 1000, 2)} = ${fmt(qKj, 0)} кДж`,
      otvetChislo: qKj, otvetEd: 'кДж',
      podskazka: 'Переведите массу спирта в килограммы.',
    });
  },
  (r) => {
    const m = vybrat(r, [2, 3, 4, 5]);
    const l = vybrat(r, [300, 400, 900, 2300]);
    const q = m * l;
    return z({
      tema: 'paroobrazovanie', temaNazv: 'Парообразование', syuzhetId: 'po-6', uroven: 2,
      uslovie: `Чтобы превратить в пар ${m} кг жидкости, взятой при температуре кипения, понадобилось ${q} кДж. Найдите удельную теплоту парообразования (в кДж/кг).`,
      dano: [`m = ${m} кг`, `Q = ${q} кДж`], nayti: 'L',
      formula: 'L = Q : m', podstanovka: `L = ${q} : ${m} = ${l} кДж/кг`,
      otvetChislo: l, otvetEd: 'кДж/кг',
      podskazka: 'Разделите количество теплоты на массу жидкости.',
    });
  },
];

const VLAZH = [
  (r) => {
    const row = vybrat(r, NAS_PAR.slice(2));
    const phi = vybrat(r, [30, 40, 50, 60, 70, 80]);
    const ro = (row.ro * phi) / 100;
    return z({
      tema: 'vlazhnost', temaNazv: 'Влажность', syuzhetId: 'vl-1', uroven: 1,
      uslovie: `При ${row.t} °C плотность насыщенного пара равна ${fmt(row.ro, 1)} г/м³. Абсолютная влажность воздуха ${fmt(ro, 2)} г/м³. Найдите относительную влажность (в %).`,
      dano: [`ρ = ${fmt(ro, 2)} г/м³`, `ρ_н = ${fmt(row.ro, 1)} г/м³`], nayti: 'φ (%)',
      formula: 'φ = (ρ : ρ_н) · 100%', podstanovka: `φ = (${fmt(ro, 2)} : ${fmt(row.ro, 1)}) · 100% ${znakRavno(phi, 1)} ${fmt(phi, 1)}%`,
      otvetChislo: phi, otvetEd: '%', dec: 1,
      podskazka: 'Разделите абсолютную влажность на плотность насыщенного пара и умножьте на 100%.',
    });
  },
  (r) => {
    const row = vybrat(r, NAS_PAR.slice(4));
    const phi = vybrat(r, [40, 50, 60, 80]);
    const ro = (row.ro * phi) / 100;
    return z({
      tema: 'vlazhnost', temaNazv: 'Влажность', syuzhetId: 'vl-2', uroven: 1,
      uslovie: `Относительная влажность воздуха при ${row.t} °C равна ${phi}%. Плотность насыщенного пара при этой температуре ${fmt(row.ro, 1)} г/м³. Найдите абсолютную влажность.`,
      dano: [`φ = ${phi}%`, `ρ_н = ${fmt(row.ro, 1)} г/м³`], nayti: 'ρ',
      formula: 'ρ = ρ_н · φ : 100%', podstanovka: `ρ = ${fmt(row.ro, 1)} · ${phi} : 100 = ${fmt(ro, 2)} г/м³`,
      otvetChislo: ro, otvetEd: 'г/м³', dec: 2,
      podskazka: 'Умножьте плотность насыщенного пара на влажность в долях единицы.',
    });
  },
  (r) => {
    const v = vybrat(r, [20, 40, 50]);
    const ro = vybrat(r, [8, 10, 12]);
    const m = v * ro;
    return z({
      tema: 'vlazhnost', temaNazv: 'Влажность', syuzhetId: 'vl-3', uroven: 2,
      uslovie: `В комнате объёмом ${v} м³ абсолютная влажность воздуха равна ${ro} г/м³. Сколько граммов водяного пара в комнате?`,
      dano: [`V = ${v} м³`, `ρ = ${ro} г/м³`], nayti: 'm',
      formula: 'm = ρ · V', podstanovka: `m = ${ro} · ${v} = ${m} г`,
      otvetChislo: m, otvetEd: 'г',
      podskazka: 'Абсолютная влажность показывает массу пара в 1 м³ воздуха.',
    });
  },
  (r) => {
    const v = vybrat(r, [20, 25, 40, 50]);
    const m = vybrat(r, [150, 200, 250, 300]);
    const ro = m / v;
    return z({
      tema: 'vlazhnost', temaNazv: 'Влажность', syuzhetId: 'vl-4', uroven: 2,
      uslovie: `В помещении объёмом ${v} м³ содержится ${m} г водяного пара. Найдите абсолютную влажность воздуха.`,
      dano: [`V = ${v} м³`, `m = ${m} г`], nayti: 'ρ',
      formula: 'ρ = m : V', podstanovka: `ρ = ${m} : ${v} = ${fmt(ro)} г/м³`,
      otvetChislo: ro, otvetEd: 'г/м³',
      podskazka: 'Разделите массу водяного пара на объём помещения.',
    });
  },
  (r) => {
    const row = vybrat(r, NAS_PAR.slice(4));
    const phi = vybrat(r, [40, 50, 60]);
    const v = vybrat(r, [30, 40, 50, 60]);
    const m = (row.ro * phi * v) / 100;
    return z({
      tema: 'vlazhnost', temaNazv: 'Влажность', syuzhetId: 'vl-5', uroven: 3,
      uslovie: `Объём комнаты ${v} м³, температура ${row.t} °C, относительная влажность ${phi}%. Плотность насыщенного пара при этой температуре ${fmt(row.ro, 1)} г/м³. Сколько граммов водяного пара в воздухе комнаты?`,
      dano: [`V = ${v} м³`, `t = ${row.t} °C`, `φ = ${phi}%`, `ρ_н = ${fmt(row.ro, 1)} г/м³`], nayti: 'm',
      formula: 'ρ = ρ_н · φ : 100%; m = ρ · V', podstanovka: `ρ = ${fmt(row.ro, 1)} · ${phi} : 100 = ${fmt((row.ro * phi) / 100)} г/м³; m = ${fmt((row.ro * phi) / 100)} · ${v} ${znakRavno(m)} ${fmt(m)} г`,
      otvetChislo: m, otvetEd: 'г',
      podskazka: 'Сначала найдите абсолютную влажность, затем умножьте на объём комнаты.',
    });
  },
  (r) => {
    const ro = vybrat(r, [8, 10, 12]);
    const v = vybrat(r, [20, 30, 40, 50]);
    const m = ro * v;
    return z({
      tema: 'vlazhnost', temaNazv: 'Влажность', syuzhetId: 'vl-6', uroven: 3,
      uslovie: `В воздухе комнаты содержится ${m} г водяного пара, абсолютная влажность равна ${ro} г/м³. Найдите объём комнаты.`,
      dano: [`m = ${m} г`, `ρ = ${ro} г/м³`], nayti: 'V',
      formula: 'V = m : ρ', podstanovka: `V = ${m} : ${ro} = ${v} м³`,
      otvetChislo: v, otvetEd: 'м³',
      podskazka: 'Разделите массу пара на абсолютную влажность.',
    });
  },
];

const KPD_DV = [
  (r) => {
    const q1 = vybrat(r, [200, 400, 500, 1000]);
    const eta = vybrat(r, [25, 30, 40]);
    const a = (q1 * eta) / 100;
    return z({
      tema: 'kpd-dvigatelya', temaNazv: 'КПД теплового двигателя', syuzhetId: 'kd-1', uroven: 1,
      uslovie: `Тепловой двигатель получил от нагревателя ${q1} кДж и совершил полезную работу ${a} кДж. Найдите КПД двигателя.`,
      dano: [`Q₁ = ${q1} кДж`, `A = ${a} кДж`], nayti: 'η (%)',
      formula: 'η = (A : Q₁) · 100%', podstanovka: `η = (${a} : ${q1}) · 100% = ${eta}%`,
      otvetChislo: eta, otvetEd: '%',
      podskazka: 'Разделите полезную работу на теплоту, полученную от нагревателя.',
    });
  },
  (r) => {
    const q1 = vybrat(r, [500, 800, 1000]);
    const etaTarget = vybrat(r, [20, 25, 30, 40]);
    const q2 = Math.round((q1 * (100 - etaTarget)) / 100);
    const eta = ((q1 - q2) / q1) * 100;
    return z({
      tema: 'kpd-dvigatelya', temaNazv: 'КПД теплового двигателя', syuzhetId: 'kd-2', uroven: 2,
      uslovie: `Двигатель получил от нагревателя ${q1} кДж и передал холодильнику ${q2} кДж. Найдите его КПД.`,
      dano: [`Q₁ = ${q1} кДж`, `Q₂ = ${q2} кДж`], nayti: 'η (%)',
      formula: 'η = ((Q₁ − Q₂) : Q₁) · 100%', podstanovka: `η = ((${q1} − ${q2}) : ${q1}) · 100% = ${fmt(eta, 1)}%`,
      otvetChislo: eta, otvetEd: '%', dec: 1,
      podskazka: 'Полезная работа равна разности Q₁ − Q₂.',
    });
  },
  (r) => {
    const eta = vybrat(r, [20, 25, 30, 40]);
    const q1 = vybrat(r, [200, 400, 500]);
    const a = (q1 * eta) / 100;
    return z({
      tema: 'kpd-dvigatelya', temaNazv: 'КПД теплового двигателя', syuzhetId: 'kd-3', uroven: 1,
      uslovie: `КПД двигателя ${eta}%. Какую полезную работу (в кДж) он совершит, получив ${q1} кДж теплоты?`,
      dano: [`η = ${eta}%`, `Q₁ = ${q1} кДж`], nayti: 'A (кДж)',
      formula: 'A = Q₁ · η : 100%', podstanovka: `A = ${q1} · ${eta} : 100 = ${fmt(a, 0)} кДж`,
      otvetChislo: a, otvetEd: 'кДж',
      podskazka: 'Умножьте полученную теплоту на КПД в долях единицы.',
    });
  },
  (r) => {
    const m = vybrat(r, [1, 2, 4, 5]);
    const eta = vybrat(r, [25, 30, 40]);
    const a = (m * 46 * eta) / 100;
    return z({
      tema: 'kpd-dvigatelya', temaNazv: 'КПД теплового двигателя', syuzhetId: 'kd-4', uroven: 3,
      uslovie: `Двигатель с КПД ${eta}% израсходовал ${m} кг бензина (q = 46 МДж/кг). Найдите полезную работу в МДж.`,
      dano: [`m = ${m} кг`, 'q = 46 МДж/кг', `η = ${eta}%`], nayti: 'A (МДж)',
      formula: 'A = η · q · m : 100%', podstanovka: `A = ${eta} · 46 · ${m} : 100 = ${fmt(a, 1)} МДж`,
      otvetChislo: a, otvetEd: 'МДж', dec: 1,
      podskazka: 'Сначала найдите теплоту сгорания топлива, затем умножьте на КПД.',
    });
  },
  (r) => {
    const a = vybrat(r, [120, 150, 200]);
    const eta = vybrat(r, [25, 30, 40]);
    const q1 = (a * 100) / eta;
    return z({
      tema: 'kpd-dvigatelya', temaNazv: 'КПД теплового двигателя', syuzhetId: 'kd-5', uroven: 2,
      uslovie: `Двигатель с КПД ${eta}% совершил работу ${a} кДж. Сколько кДж теплоты он получил от нагревателя?`,
      dano: [`η = ${eta}%`, `A = ${a} кДж`], nayti: 'Q₁',
      formula: 'Q₁ = A · 100% : η', podstanovka: `Q₁ = ${a} · 100 : ${eta} ${znakRavno(q1, 0)} ${fmt(q1, 0)} кДж`,
      otvetChislo: q1, otvetEd: 'кДж', dec: 0,
      podskazka: 'Разделите работу на КПД в долях единицы.',
    });
  },
  (r) => {
    const [a, q2] = vybrat(r, [[150, 350], [200, 600], [100, 400], [300, 700], [120, 280]]);
    const eta = (a / (a + q2)) * 100;
    return z({
      tema: 'kpd-dvigatelya', temaNazv: 'КПД теплового двигателя', syuzhetId: 'kd-6', uroven: 3,
      uslovie: `Тепловая машина совершила работу ${a} кДж и отдала холодильнику ${q2} кДж. Найдите её КПД.`,
      dano: [`A = ${a} кДж`, `Q₂ = ${q2} кДж`], nayti: 'η (%)',
      formula: 'η = (A : (A + Q₂)) · 100%', podstanovka: `η = (${a} : (${a} + ${q2})) · 100% = ${fmt(eta, 0)}%`,
      otvetChislo: eta, otvetEd: '%',
      podskazka: 'Теплота от нагревателя равна сумме полезной работы и теплоты, отданной холодильнику.',
    });
  },
];

const TOK_U_R = [
  (r) => {
    const q = vybrat(r, [12, 24, 36, 60]);
    const t = vybrat(r, [10, 20, 30, 60, 120]);
    const i = q / t;
    return z({
      tema: 'tok-napryazhenie-soprotivlenie', temaNazv: 'Сила тока, напряжение, сопротивление', syuzhetId: 'iu-1', uroven: 1,
      uslovie: `За ${t} с через проводник прошёл заряд ${q} Кл. Найдите силу тока.`,
      dano: [`q = ${q} Кл`, `t = ${t} с`], nayti: 'I',
      formula: 'I = q : t', podstanovka: `I = ${q} : ${t} = ${fmt(i)} А`,
      otvetChislo: i, otvetEd: 'А',
      podskazka: 'Сила тока равна отношению заряда ко времени.',
    });
  },
  (r) => {
    const a = vybrat(r, [24, 48, 60, 120]);
    const q = vybrat(r, [2, 4, 6, 10]);
    const u = a / q;
    return z({
      tema: 'tok-napryazhenie-soprotivlenie', temaNazv: 'Сила тока, напряжение, сопротивление', syuzhetId: 'iu-2', uroven: 1,
      uslovie: `При переносе заряда ${q} Кл по участку цепи ток совершил работу ${a} Дж. Найдите напряжение.`,
      dano: [`q = ${q} Кл`, `A = ${a} Дж`], nayti: 'U',
      formula: 'U = A : q', podstanovka: `U = ${a} : ${q} = ${fmt(u)} В`,
      otvetChislo: u, otvetEd: 'В',
      podskazka: 'Напряжение равно работе тока, делённой на величину заряда.',
    });
  },
  (r) => {
    const i = vybrat(r, [0.5, 1, 2, 3]);
    const t = vybrat(r, [10, 20, 60]);
    const q = i * t;
    return z({
      tema: 'tok-napryazhenie-soprotivlenie', temaNazv: 'Сила тока, напряжение, сопротивление', syuzhetId: 'iu-3', uroven: 2,
      uslovie: `Через лампу идёт ток ${fmt(i, 1)} А. Какой заряд пройдёт через неё за ${t} с?`,
      dano: [`I = ${fmt(i, 1)} А`, `t = ${t} с`], nayti: 'q',
      formula: 'q = I · t', podstanovka: `q = ${fmt(i, 1)} · ${t} = ${fmt(q, 0)} Кл`,
      otvetChislo: q, otvetEd: 'Кл',
      podskazka: 'Умножьте силу тока на время.',
    });
  },
  (r) => {
    const u = vybrat(r, [6, 12, 24]);
    const q = vybrat(r, [5, 10, 20]);
    const a = u * q;
    return z({
      tema: 'tok-napryazhenie-soprotivlenie', temaNazv: 'Сила тока, напряжение, сопротивление', syuzhetId: 'iu-4', uroven: 2,
      uslovie: `Напряжение на участке цепи ${u} В. Какую работу совершит ток при переносе заряда ${q} Кл?`,
      dano: [`U = ${u} В`, `q = ${q} Кл`], nayti: 'A',
      formula: 'A = U · q', podstanovka: `A = ${u} · ${q} = ${fmt(a, 0)} Дж`,
      otvetChislo: a, otvetEd: 'Дж',
      podskazka: 'Умножьте напряжение на заряд.',
    });
  },
  (r) => {
    const i = vybrat(r, [1, 2, 3]);
    const q = vybrat(r, [30, 60, 120]);
    const t = q / i;
    return z({
      tema: 'tok-napryazhenie-soprotivlenie', temaNazv: 'Сила тока, напряжение, сопротивление', syuzhetId: 'iu-5', uroven: 3,
      uslovie: `За какое время через проводник при силе тока ${i} А пройдёт заряд ${q} Кл?`,
      dano: [`I = ${i} А`, `q = ${q} Кл`], nayti: 't',
      formula: 't = q : I', podstanovka: `t = ${q} : ${i} = ${fmt(t, 0)} с`,
      otvetChislo: t, otvetEd: 'с',
      podskazka: 'Разделите заряд на силу тока.',
    });
  },
  (r) => {
    const u = vybrat(r, [12, 24, 36]);
    const i = vybrat(r, [2, 3, 4, 6]);
    const res = u / i;
    return z({
      tema: 'tok-napryazhenie-soprotivlenie', temaNazv: 'Сила тока, напряжение, сопротивление', syuzhetId: 'iu-6', uroven: 2,
      uslovie: `При напряжении ${u} В сила тока в резисторе равна ${i} А. Найдите сопротивление резистора.`,
      dano: [`U = ${u} В`, `I = ${i} А`], nayti: 'R',
      formula: 'R = U : I', podstanovka: `R = ${u} : ${i} = ${fmt(res)} Ом`,
      otvetChislo: res, otvetEd: 'Ом',
      podskazka: 'Разделите напряжение на силу тока.',
      svg: svgCep('odin', 'R = ?'),    });
  },
];

const OMA = [
  (r) => {
    const u = vybrat(r, [6, 12, 18, 24, 36]);
    const res = vybrat(r, [6, 8, 12, 24]);
    const i = u / res;
    return z({
      tema: 'zakon-oma', temaNazv: 'Закон Ома', syuzhetId: 'om-1', uroven: 1,
      uslovie: `К источнику напряжением ${u} В подключили резистор сопротивлением ${res} Ом. Найдите силу тока.`,
      dano: [`U = ${u} В`, `R = ${res} Ом`], nayti: 'I',
      formula: 'I = U : R', podstanovka: `I = ${u} : ${res} = ${fmt(i)} А`,
      otvetChislo: i, otvetEd: 'А',
      podskazka: 'По закону Ома сила тока прямо пропорциональна напряжению и обратно пропорциональна сопротивлению.',
      svg: svgCep('odin', `${res} Ом`),    });
  },
  (r) => {
    const i = vybrat(r, [0.5, 1, 2, 3, 4]);
    const res = vybrat(r, [4, 6, 8, 10]);
    const u = i * res;
    return z({
      tema: 'zakon-oma', temaNazv: 'Закон Ома', syuzhetId: 'om-2', uroven: 1,
      uslovie: `Через спираль сопротивлением ${res} Ом идёт ток ${fmt(i, 1)} А. Найдите напряжение на спирали.`,
      dano: [`R = ${res} Ом`, `I = ${fmt(i, 1)} А`], nayti: 'U',
      formula: 'U = I · R', podstanovka: `U = ${fmt(i, 1)} · ${res} = ${fmt(u)} В`,
      otvetChislo: u, otvetEd: 'В',
      podskazka: 'Умножьте силу тока на сопротивление.',
    });
  },
  (r) => {
    const u = vybrat(r, [12, 24, 36, 48]);
    const i = vybrat(r, [2, 3, 4]);
    const res = u / i;
    return z({
      tema: 'zakon-oma', temaNazv: 'Закон Ома', syuzhetId: 'om-3', uroven: 2,
      uslovie: `Вольтметр показывает ${u} В, а амперметр – ${i} А. Найдите сопротивление участка цепи.`,
      dano: [`U = ${u} В`, `I = ${i} А`], nayti: 'R',
      formula: 'R = U : I', podstanovka: `R = ${u} : ${i} = ${fmt(res)} Ом`,
      otvetChislo: res, otvetEd: 'Ом',
      podskazka: 'Выразите R из закона Ома.',
    });
  },
  (r) => {
    const u = 12;
    const iMa = vybrat(r, [200, 400, 500, 600]);
    const res = u / (iMa / 1000);
    return z({
      tema: 'zakon-oma', temaNazv: 'Закон Ома', syuzhetId: 'om-4', uroven: 2,
      uslovie: `При напряжении 12 В сила тока в лампочке ${iMa} мА. Найдите сопротивление нити лампочки.`,
      dano: ['U = 12 В', `I = ${iMa} мА`], nayti: 'R', si: `I = ${fmt(iMa / 1000, 2)} А`,
      formula: 'R = U : I', podstanovka: `R = 12 : ${fmt(iMa / 1000, 2)} = ${fmt(res)} Ом`,
      otvetChislo: res, otvetEd: 'Ом',
      podskazka: 'Сначала переведите миллиамперы в амперы (разделите на 1 000).',
    });
  },
  (r) => {
    const u = vybrat(r, [220, 12, 24]);
    const res = u === 220 ? vybrat(r, [44, 55, 110]) : vybrat(r, [4, 6, 8, 12]);
    const i = u / res;
    return z({
      tema: 'zakon-oma', temaNazv: 'Закон Ома', syuzhetId: 'om-5', uroven: 3,
      uslovie: `Нагревательный элемент сопротивлением ${res} Ом включён под напряжение ${u} В. Найдите силу тока.`,
      dano: [`U = ${u} В`, `R = ${res} Ом`], nayti: 'I',
      formula: 'I = U : R', podstanovka: `I = ${u} : ${res} = ${fmt(i)} А`,
      otvetChislo: i, otvetEd: 'А',
      podskazka: 'Примените закон Ома для участка цепи.',
    });
  },
  (r) => {
    const res = vybrat(r, [10, 20, 40]);
    const i = vybrat(r, [0.5, 1.5, 2]);
    const u = res * i;
    return z({
      tema: 'zakon-oma', temaNazv: 'Закон Ома', syuzhetId: 'om-6', uroven: 3,
      uslovie: `Какое напряжение нужно подать на резистор ${res} Ом, чтобы сила тока стала ${fmt(i, 1)} А?`,
      dano: [`R = ${res} Ом`, `I = ${fmt(i, 1)} А`], nayti: 'U',
      formula: 'U = I · R', podstanovka: `U = ${fmt(i, 1)} · ${res} = ${fmt(u)} В`,
      otvetChislo: u, otvetEd: 'В',
      podskazka: 'Умножьте силу тока на сопротивление.',
    });
  },
];

const UDEL_S = [
  (r) => {
    const mat = vybrat(r, UDEL_SOPR.filter((x) => x.ro >= 0.1));
    const l = vybrat(r, [10, 20, 40]);
    const s = vybrat(r, [0.5, 1, 2]);
    const res = (mat.ro * l) / s;
    return z({
      tema: 'udelnoe-soprotivlenie', temaNazv: 'Удельное сопротивление', syuzhetId: 'us-1', uroven: 1,
      uslovie: `Найдите сопротивление проволоки длиной ${l} м и сечением ${fmt(s, 1)} мм² (${mat.name}, ρ = ${fmt(mat.ro, 3)} Ом·мм²/м).`,
      dano: [`l = ${l} м`, `S = ${fmt(s, 1)} мм²`, `ρ = ${fmt(mat.ro, 3)} Ом·мм²/м`], nayti: 'R',
      formula: 'R = ρ · l : S', podstanovka: `R = (${fmt(mat.ro, 3)} · ${l}) : ${fmt(s, 1)} = ${fmt(res)} Ом`,
      otvetChislo: res, otvetEd: 'Ом',
      podskazka: 'При ρ в Ом·мм²/м длину подставляйте в м, а сечение в мм².',
    });
  },
  (r) => {
    const res = vybrat(r, [5, 10, 20]);
    const sech = vybrat(r, [0.5, 1, 2]);
    const l = (res * sech) / 0.5;
    return z({
      tema: 'udelnoe-soprotivlenie', temaNazv: 'Удельное сопротивление', syuzhetId: 'us-2', uroven: 2,
      uslovie: `Какой длины проволоку из константана (ρ = 0,5 Ом·мм²/м) сечением ${fmt(sech)} мм² надо взять, чтобы получить сопротивление ${res} Ом?`,
      dano: [`R = ${res} Ом`, 'ρ = 0,5 Ом·мм²/м', `S = ${fmt(sech)} мм²`], nayti: 'l',
      formula: 'l = (R · S) : ρ', podstanovka: `l = (${res} · ${fmt(sech)}) : 0,5 = ${fmt(l, 0)} м`,
      otvetChislo: l, otvetEd: 'м',
      podskazka: 'Выразите длину l из формулы R = ρ · l : S.',
    });
  },
  (r) => {
    const l = vybrat(r, [10, 20]);
    const ro = 0.4;
    const res = vybrat(r, [4, 8, 10]);
    const s = (ro * l) / res;
    return z({
      tema: 'udelnoe-soprotivlenie', temaNazv: 'Удельное сопротивление', syuzhetId: 'us-3', uroven: 2,
      uslovie: `Проволока из никелина (ρ = 0,4 Ом·мм²/м) длиной ${l} м имеет сопротивление ${res} Ом. Найдите площадь её сечения в мм².`,
      dano: [`l = ${l} м`, 'ρ = 0,4 Ом·мм²/м', `R = ${res} Ом`], nayti: 'S (мм²)',
      formula: 'S = (ρ · l) : R', podstanovka: `S = (0,4 · ${l}) : ${res} = ${fmt(s)} мм²`,
      otvetChislo: s, otvetEd: 'мм²',
      podskazka: 'Умножьте удельное сопротивление на длину и разделите на сопротивление.',
    });
  },
  (r) => {
    const l = vybrat(r, [10, 20, 50, 100]);
    const sech = vybrat(r, [1, 2]);
    const mat = vybrat(r, [{ name: 'медь', ro: 0.017 }, { name: 'алюминий', ro: 0.028 }]);
    const res = (mat.ro * l) / sech;
    return z({
      tema: 'udelnoe-soprotivlenie', temaNazv: 'Удельное сопротивление', syuzhetId: 'us-4', uroven: 1,
      uslovie: `Найдите сопротивление провода длиной ${l} м и сечением ${sech} мм² (${mat.name}, ρ = ${fmt(mat.ro, 3)} Ом·мм²/м).`,
      dano: [`l = ${l} м`, `S = ${sech} мм²`, `ρ = ${fmt(mat.ro, 3)} Ом·мм²/м`], nayti: 'R',
      formula: 'R = ρ · l : S', podstanovka: `R = ${fmt(mat.ro, 3)} · ${l} : ${sech} ${znakRavno(res, 3)} ${fmt(res, 3)} Ом`,
      otvetChislo: res, otvetEd: 'Ом', dec: 3,
      podskazka: 'Используйте табличное значение удельного сопротивления.',
    });
  },
  (r) => {
    const l = vybrat(r, [2, 5, 10]);
    const sech = vybrat(r, [0.1, 0.2, 0.5]);
    const res = (1.1 * l) / sech;
    const u = vybrat(r, [12, 24, 36]);
    const i = u / res;
    return z({
      tema: 'udelnoe-soprotivlenie', temaNazv: 'Удельное сопротивление', syuzhetId: 'us-5', uroven: 3,
      uslovie: `Нихромовая проволока (ρ = 1,1 Ом·мм²/м) длиной ${l} м и сечением ${fmt(sech)} мм² подключена к напряжению ${u} В. Найдите силу тока.`,
      dano: [`l = ${l} м`, `S = ${fmt(sech)} мм²`, 'ρ = 1,1 Ом·мм²/м', `U = ${u} В`], nayti: 'I',
      formula: 'R = ρ · l : S; I = U : R', podstanovka: `R = 1,1 · ${l} : ${fmt(sech)} = ${fmt(res)} Ом; I = ${u} : ${fmt(res)} ${znakRavno(i)} ${fmt(i)} А`,
      otvetChislo: i, otvetEd: 'А',
      podskazka: 'Сначала найдите сопротивление проволоки, затем примените закон Ома.',
    });
  },
  (r) => {
    const ro = vybrat(r, [0.028, 0.1, 0.4, 0.5, 1.1]);
    const l = vybrat(r, [10, 20, 50]);
    const sech = vybrat(r, [0.5, 1, 2]);
    const res = (ro * l) / sech;
    return z({
      tema: 'udelnoe-soprotivlenie', temaNazv: 'Удельное сопротивление', syuzhetId: 'us-6', uroven: 3,
      uslovie: `Провод длиной ${l} м и сечением ${fmt(sech)} мм² имеет сопротивление ${fmt(res, 3)} Ом. Найдите удельное сопротивление материала.`,
      dano: [`l = ${l} м`, `S = ${fmt(sech)} мм²`, `R = ${fmt(res, 3)} Ом`], nayti: 'ρ',
      formula: 'ρ = (R · S) : l', podstanovka: `ρ = (${fmt(res, 3)} · ${fmt(sech)}) : ${l} = ${fmt(ro, 3)} Ом·мм²/м`,
      otvetChislo: ro, otvetEd: 'Ом·мм²/м', dec: 3,
      podskazka: 'Умножьте сопротивление на площадь сечения и разделите на длину.',
    });
  },
];

const SOEDIN = [
  (r) => {
    const r1 = cel(r, 3, 15);
    const r2 = cel(r, 3, 15);
    return z({
      tema: 'soedinenie-provodnikov', temaNazv: 'Соединение проводников', syuzhetId: 'sd-1', uroven: 1,
      uslovie: `Два резистора ${r1} Ом и ${r2} Ом соединены последовательно. Найдите общее сопротивление.`,
      dano: [`R₁ = ${r1} Ом`, `R₂ = ${r2} Ом`], nayti: 'R',
      formula: 'R = R₁ + R₂', podstanovka: `R = ${r1} + ${r2} = ${r1 + r2} Ом`,
      otvetChislo: r1 + r2, otvetEd: 'Ом',
      podskazka: 'При последовательном соединении сопротивления складываются.',
      svg: svgCep('posled', `${r1} Ом`, `${r2} Ом`),    });
  },
  (r) => {
    const [r1, r2] = vybrat(r, [[6, 6], [10, 10], [12, 12], [6, 3], [12, 4], [20, 5]]);
    const res = (r1 * r2) / (r1 + r2);
    return z({
      tema: 'soedinenie-provodnikov', temaNazv: 'Соединение проводников', syuzhetId: 'sd-2', uroven: 1,
      uslovie: `Два резистора ${r1} Ом и ${r2} Ом соединены параллельно. Найдите общее сопротивление.`,
      dano: [`R₁ = ${r1} Ом`, `R₂ = ${r2} Ом`], nayti: 'R',
      formula: 'R = (R₁ · R₂) : (R₁ + R₂)', podstanovka: `R = (${r1} · ${r2}) : (${r1} + ${r2}) = ${fmt(res)} Ом`,
      otvetChislo: res, otvetEd: 'Ом',
      podskazka: 'Для двух параллельных резисторов разделите произведение сопротивлений на их сумму.',
      svg: svgCep('parall', `${r1} Ом`, `${r2} Ом`),    });
  },
  (r) => {
    const [r1, r2] = vybrat(r, [[4, 6], [3, 7], [8, 12], [5, 15], [2, 8]]);
    const u = vybrat(r, [10, 20, 30, 40]);
    const i = u / (r1 + r2);
    return z({
      tema: 'soedinenie-provodnikov', temaNazv: 'Соединение проводников', syuzhetId: 'sd-3', uroven: 2,
      uslovie: `Резисторы ${r1} Ом и ${r2} Ом соединены последовательно и подключены к напряжению ${u} В. Найдите силу тока в цепи.`,
      dano: [`R₁ = ${r1} Ом`, `R₂ = ${r2} Ом`, `U = ${u} В`], nayti: 'I',
      formula: 'R = R₁ + R₂; I = U : R', podstanovka: `R = ${r1} + ${r2} = ${r1 + r2} Ом; I = ${u} : ${r1 + r2} ${znakRavno(i)} ${fmt(i)} А`,
      otvetChislo: i, otvetEd: 'А',
      podskazka: 'Сначала найдите общее сопротивление, затем примените закон Ома.',
      svg: svgCep('posled', `${r1} Ом`, `${r2} Ом`),
    });
  },
  (r) => {
    const [r1, r2, u] = vybrat(r, [[6, 12, 12], [4, 12, 12], [10, 15, 30], [20, 30, 60], [3, 6, 6]]);
    const iTot = u / r1 + u / r2;
    return z({
      tema: 'soedinenie-provodnikov', temaNazv: 'Соединение проводников', syuzhetId: 'sd-4', uroven: 2,
      uslovie: `Резисторы ${r1} Ом и ${r2} Ом соединены параллельно и подключены к напряжению ${u} В. Найдите силу тока в неразветвлённой части цепи.`,
      dano: [`R₁ = ${r1} Ом`, `R₂ = ${r2} Ом`, `U = ${u} В`], nayti: 'I',
      formula: 'I = U : R₁ + U : R₂', podstanovka: `I = ${u} : ${r1} + ${u} : ${r2} = ${u / r1} + ${u / r2} = ${iTot} А`,
      otvetChislo: iTot, otvetEd: 'А',
      podskazka: 'При параллельном соединении напряжение на ветвях одинаковое, а токи складываются.',
      svg: svgCep('parall', `${r1} Ом`, `${r2} Ом`),
    });
  },
  (r) => {
    const r1 = vybrat(r, [4, 5, 8]);
    const n = vybrat(r, [2, 3, 4]);
    const res = r1 * n;
    return z({
      tema: 'soedinenie-provodnikov', temaNazv: 'Соединение проводников', syuzhetId: 'sd-5', uroven: 3,
      uslovie: `${n} одинаковых резистора по ${r1} Ом соединены последовательно. Найдите общее сопротивление.`,
      dano: [`n = ${n}`, `R₁ = ${r1} Ом`], nayti: 'R',
      formula: 'R = n · R₁', podstanovka: `R = ${n} · ${r1} = ${res} Ом`,
      otvetChislo: res, otvetEd: 'Ом',
      podskazka: 'Умножьте сопротивление одного резистора на их количество.',
    });
  },
  (r) => {
    const n = vybrat(r, [2, 3, 4]);
    const res = vybrat(r, [12, 24]);
    const eq = res / n;
    return z({
      tema: 'soedinenie-provodnikov', temaNazv: 'Соединение проводников', syuzhetId: 'sd-6', uroven: 3,
      uslovie: `${n} одинаковых резистора по ${res} Ом соединены параллельно. Найдите общее сопротивление.`,
      dano: [`n = ${n}`, `R₁ = ${res} Ом`], nayti: 'R',
      formula: 'R = R₁ : n', podstanovka: `R = ${res} : ${n} = ${eq} Ом`,
      otvetChislo: eq, otvetEd: 'Ом',
      podskazka: 'Для n одинаковых параллельных резисторов разделите R₁ на n.',
    });
  },
];

const RAB_MOSH_T = [
  (r) => {
    const u = vybrat(r, [12, 24, 220]);
    const i = u === 220 ? vybrat(r, [1, 2, 5]) : vybrat(r, [1, 2, 3]);
    const p = u * i;
    return z({
      tema: 'rabota-moshchnost-toka', temaNazv: 'Работа и мощность тока', syuzhetId: 'rmt-1', uroven: 1,
      uslovie: `Напряжение на приборе ${u} В, сила тока ${i} А. Найдите электрическую мощность.`,
      dano: [`U = ${u} В`, `I = ${i} А`], nayti: 'P',
      formula: 'P = U · I', podstanovka: `P = ${u} · ${i} = ${fmt(p, 0)} Вт`,
      otvetChislo: p, otvetEd: 'Вт',
      podskazka: 'Мощность тока равна произведению напряжения и силы тока.',
    });
  },
  (r) => {
    const u = vybrat(r, [12, 24]);
    const i = vybrat(r, [1, 2, 3]);
    const t = vybrat(r, [10, 20, 30]);
    const a = u * i * t;
    return z({
      tema: 'rabota-moshchnost-toka', temaNazv: 'Работа и мощность тока', syuzhetId: 'rmt-2', uroven: 1,
      uslovie: `Найдите работу тока за ${t} с при напряжении ${u} В и силе тока ${i} А.`,
      dano: [`U = ${u} В`, `I = ${i} А`, `t = ${t} с`], nayti: 'A',
      formula: 'A = U · I · t', podstanovka: `A = ${u} · ${i} · ${t} = ${fmt(a, 0)} Дж`,
      otvetChislo: a, otvetEd: 'Дж',
      podskazka: 'Умножьте напряжение, силу тока и время в секундах.',
    });
  },
  (r) => {
    const p = vybrat(r, [880, 1100, 1320, 2200]);
    const i = p / 220;
    return z({
      tema: 'rabota-moshchnost-toka', temaNazv: 'Работа и мощность тока', syuzhetId: 'rmt-3', uroven: 2,
      uslovie: `Утюг мощностью ${p} Вт включён в сеть 220 В. Найдите силу тока в утюге.`,
      dano: [`P = ${p} Вт`, 'U = 220 В'], nayti: 'I',
      formula: 'I = P : U', podstanovka: `I = ${p} : 220 = ${fmt(i)} А`,
      otvetChislo: i, otvetEd: 'А',
      podskazka: 'Разделите мощность на напряжение.',
    });
  },
  (r) => {
    const p = vybrat(r, [40, 60, 100]);
    const tMin = vybrat(r, [2, 5, 10]);
    const aKj = (p * tMin * 60) / 1000;
    return z({
      tema: 'rabota-moshchnost-toka', temaNazv: 'Работа и мощность тока', syuzhetId: 'rmt-4', uroven: 2,
      uslovie: `Лампа мощностью ${p} Вт горела ${tMin} мин. Найдите работу тока в кДж.`,
      dano: [`P = ${p} Вт`, `t = ${tMin} мин`], nayti: 'A (кДж)', si: `t = ${tMin * 60} с`,
      formula: 'A = P · t', podstanovka: `A = ${p} · ${tMin * 60} = ${fmt(aKj * 1000, 0)} Дж = ${fmt(aKj)} кДж`,
      otvetChislo: aKj, otvetEd: 'кДж',
      podskazka: 'Переведите минуты в секунды, затем умножьте на мощность.',
    });
  },
  (r) => {
    const i = vybrat(r, [2, 3]);
    const res = vybrat(r, [5, 10, 20]);
    const p = i * i * res;
    return z({
      tema: 'rabota-moshchnost-toka', temaNazv: 'Работа и мощность тока', syuzhetId: 'rmt-5', uroven: 3,
      uslovie: `Через резистор сопротивлением ${res} Ом идёт ток ${i} А. Найдите выделяемую мощность.`,
      dano: [`R = ${res} Ом`, `I = ${i} А`], nayti: 'P',
      formula: 'P = I² · R', podstanovka: `P = ${i}² · ${res} = ${fmt(p, 0)} Вт`,
      otvetChislo: p, otvetEd: 'Вт',
      podskazka: 'Подставьте U = I · R в формулу мощности P = U · I.',
    });
  },
  (r) => {
    const res = vybrat(r, [22, 24.2, 44]);
    const p = (220 * 220) / res;
    return z({
      tema: 'rabota-moshchnost-toka', temaNazv: 'Работа и мощность тока', syuzhetId: 'rmt-6', uroven: 3,
      uslovie: `Нагреватель чайника сопротивлением ${fmt(res, 1)} Ом включён в сеть 220 В. Найдите его мощность в кВт.`,
      dano: ['U = 220 В', `R = ${fmt(res, 1)} Ом`], nayti: 'P (кВт)',
      formula: 'P = U² : R', podstanovka: `P = 220² : ${fmt(res, 1)} = ${fmt(p, 0)} Вт = ${fmt(p / 1000, 1)} кВт`,
      otvetChislo: p / 1000, otvetEd: 'кВт', dec: 1,
      podskazka: 'Возведите напряжение в квадрат, разделите на сопротивление и переведите Вт в кВт.',
    });
  },
];

const DZHOUL = [
  (r) => {
    const i = vybrat(r, [1, 2, 3]);
    const res = vybrat(r, [5, 10, 20]);
    const t = vybrat(r, [10, 20, 30]);
    const q = i * i * res * t;
    return z({
      tema: 'dzhoul-lenc', temaNazv: 'Закон Джоуля – Ленца', syuzhetId: 'dl-1', uroven: 1,
      uslovie: `По проводнику сопротивлением ${res} Ом в течение ${t} с идёт ток ${i} А. Какое количество теплоты выделится?`,
      dano: [`I = ${i} А`, `R = ${res} Ом`, `t = ${t} с`], nayti: 'Q',
      formula: 'Q = I² · R · t', podstanovka: `Q = ${i}² · ${res} · ${t} = ${fmt(q, 0)} Дж`,
      otvetChislo: q, otvetEd: 'Дж',
      podskazka: 'Используйте закон Джоуля – Ленца: квадрат силы тока умножьте на сопротивление и время.',
    });
  },
  (r) => {
    const i = 2;
    const res = vybrat(r, [10, 15, 25]);
    const tMin = vybrat(r, [1, 2, 5]);
    const qKj = (i * i * res * tMin * 60) / 1000;
    return z({
      tema: 'dzhoul-lenc', temaNazv: 'Закон Джоуля – Ленца', syuzhetId: 'dl-2', uroven: 2,
      uslovie: `Спираль сопротивлением ${res} Ом работает при токе 2 А в течение ${tMin} мин. Найдите выделившуюся теплоту в кДж.`,
      dano: ['I = 2 А', `R = ${res} Ом`, `t = ${tMin} мин`], nayti: 'Q (кДж)', si: `t = ${tMin * 60} с`,
      formula: 'Q = I² · R · t', podstanovka: `Q = 4 · ${res} · ${tMin * 60} = ${fmt(qKj * 1000, 0)} Дж = ${fmt(qKj)} кДж`,
      otvetChislo: qKj, otvetEd: 'кДж',
      podskazka: 'Переведите время в секунды перед подстановкой в формулу.',
    });
  },
  (r) => {
    const i = vybrat(r, [2, 3]);
    const t = vybrat(r, [10, 20, 30]);
    const res = vybrat(r, [5, 10, 20]);
    const q = i * i * res * t;
    return z({
      tema: 'dzhoul-lenc', temaNazv: 'Закон Джоуля – Ленца', syuzhetId: 'dl-3', uroven: 2,
      uslovie: `За ${t} с при токе ${i} А в проводнике выделилось ${q} Дж теплоты. Найдите сопротивление проводника.`,
      dano: [`I = ${i} А`, `t = ${t} с`, `Q = ${q} Дж`], nayti: 'R',
      formula: 'R = Q : (I² · t)', podstanovka: `R = ${q} : (${i * i} · ${t}) = ${res} Ом`,
      otvetChislo: res, otvetEd: 'Ом',
      podskazka: 'Разделите количество теплоты на произведение I² · t.',
    });
  },
  (r) => {
    const u = vybrat(r, [12, 24]);
    const res = vybrat(r, [6, 8, 12]);
    const tMin = vybrat(r, [1, 2, 5]);
    const q = ((u * u) / res) * tMin * 60 / 1000;
    return z({
      tema: 'dzhoul-lenc', temaNazv: 'Закон Джоуля – Ленца', syuzhetId: 'dl-4', uroven: 3,
      uslovie: `Резистор ${res} Ом подключён к напряжению ${u} В на ${tMin} мин. Сколько кДж теплоты в нём выделится?`,
      dano: [`U = ${u} В`, `R = ${res} Ом`, `t = ${tMin} мин`], nayti: 'Q (кДж)', si: `t = ${tMin * 60} с`,
      formula: 'Q = (U² : R) · t', podstanovka: `Q = (${u}² : ${res}) · ${tMin * 60} = ${fmt(q * 1000, 0)} Дж = ${fmt(q)} кДж`,
      otvetChislo: q, otvetEd: 'кДж',
      podskazka: 'Переведите время в секунды и примените Q = U² · t : R.',
    });
  },
  (r) => {
    const i = 3;
    const res = 10;
    const q = vybrat(r, [900, 1800, 2700]);
    const t = q / (i * i * res);
    return z({
      tema: 'dzhoul-lenc', temaNazv: 'Закон Джоуля – Ленца', syuzhetId: 'dl-5', uroven: 2,
      uslovie: `За какое время в резисторе 10 Ом при токе 3 А выделится ${q} Дж теплоты?`,
      dano: ['R = 10 Ом', 'I = 3 А', `Q = ${q} Дж`], nayti: 't',
      formula: 't = Q : (I² · R)', podstanovka: `t = ${q} : (9 · 10) = ${t} с`,
      otvetChislo: t, otvetEd: 'с',
      podskazka: 'Разделите количество теплоты на мощность I² · R.',
    });
  },
  (r) => {
    const res = 10;
    const t = 5;
    const q = vybrat(r, [200, 450, 800]);
    const i = Math.sqrt(q / (res * t));
    return z({
      tema: 'dzhoul-lenc', temaNazv: 'Закон Джоуля – Ленца', syuzhetId: 'dl-6', uroven: 3,
      uslovie: `За 5 с в проводнике сопротивлением 10 Ом выделилось ${q} Дж теплоты. Найдите силу тока.`,
      dano: ['t = 5 с', 'R = 10 Ом', `Q = ${q} Дж`], nayti: 'I',
      formula: 'I = √(Q : (R · t))', podstanovka: `I = √(${q} : 50) = ${fmt(i)} А`,
      otvetChislo: i, otvetEd: 'А',
      podskazka: 'Сначала найдите I², затем извлеките квадратный корень.',
    });
  },
];

const LINZA = [
  (r) => {
    const f = vybrat(r, [0.1, 0.2, 0.25, 0.4, 0.5]);
    const d = 1 / f;
    return z({
      tema: 'prelomlenie-linza', temaNazv: 'Отражение света и линзы', syuzhetId: 'lz-1', uroven: 1,
      uslovie: `Фокусное расстояние собирающей линзы равно ${fmt(f, 2)} м. Найдите её оптическую силу.`,
      dano: [`F = ${fmt(f, 2)} м`], nayti: 'D',
      formula: 'D = 1 : F', podstanovka: `D = 1 : ${fmt(f, 2)} = ${fmt(d)} дптр`,
      otvetChislo: d, otvetEd: 'дптр',
      podskazka: 'Оптическая сила равна величине, обратной фокусному расстоянию в метрах.',
      svg: svgLinza(`${fmt(f, 2)} м`),    });
  },
  (r) => {
    const d = vybrat(r, [2, 4, 5, 10]);
    const fCm = (1 / d) * 100;
    return z({
      tema: 'prelomlenie-linza', temaNazv: 'Отражение света и линзы', syuzhetId: 'lz-2', uroven: 1,
      uslovie: `Оптическая сила линзы равна ${d} дптр. Найдите фокусное расстояние в сантиметрах.`,
      dano: [`D = ${d} дптр`], nayti: 'F (см)',
      formula: 'F = 1 : D', podstanovka: `F = 1 : ${d} = ${fmt(1 / d, 2)} м = ${fmt(fCm, 0)} см`,
      otvetChislo: fCm, otvetEd: 'см',
      podskazka: 'Сначала найдите фокусное расстояние в метрах, затем умножьте на 100.',
      svg: svgLinza('F = ?'),    });
  },
  (r) => {
    const fCm = vybrat(r, [20, 25, 40, 50]);
    const d = 1 / (fCm / 100);
    return z({
      tema: 'prelomlenie-linza', temaNazv: 'Отражение света и линзы', syuzhetId: 'lz-3', uroven: 2,
      uslovie: `Фокусное расстояние лупы равно ${fCm} см. Найдите её оптическую силу.`,
      dano: [`F = ${fCm} см`], nayti: 'D', si: `F = ${fmt(fCm / 100, 2)} м`,
      formula: 'D = 1 : F', podstanovka: `D = 1 : ${fmt(fCm / 100, 2)} = ${fmt(d)} дптр`,
      otvetChislo: d, otvetEd: 'дптр',
      podskazka: 'Переведите фокусное расстояние из сантиметров в метры.',
    });
  },
  (r) => {
    const alpha = vybrat(r, [20, 25, 30, 35, 40, 50, 60]);
    return z({
      tema: 'prelomlenie-linza', temaNazv: 'Отражение света и линзы', syuzhetId: 'lz-4', uroven: 1,
      uslovie: `Луч света падает на плоское зеркало под углом ${alpha}° к перпендикуляру. Найдите угол между падающим и отражённым лучами.`,
      dano: [`α = ${alpha}°`], nayti: 'γ',
      formula: 'β = α; γ = α + β', podstanovka: `γ = ${alpha}° + ${alpha}° = ${2 * alpha}°`,
      otvetChislo: 2 * alpha, otvetEd: '°',
      podskazka: 'Угол отражения равен углу падения, оба отсчитываются от перпендикуляра.',
    });
  },
  (r) => {
    const d1 = vybrat(r, [2, 3, 4]);
    const d2 = vybrat(r, [1, 2, 3]);
    return z({
      tema: 'prelomlenie-linza', temaNazv: 'Отражение света и линзы', syuzhetId: 'lz-5', uroven: 3,
      uslovie: `Две тонкие собирающие линзы с оптическими силами ${d1} дптр и ${d2} дптр сложили вплотную. Найдите общую оптическую силу.`,
      dano: [`D₁ = ${d1} дптр`, `D₂ = ${d2} дптр`], nayti: 'D',
      formula: 'D = D₁ + D₂', podstanovka: `D = ${d1} + ${d2} = ${d1 + d2} дптр`,
      otvetChislo: d1 + d2, otvetEd: 'дптр',
      podskazka: 'Оптические силы сложенных вплотную тонких линз складываются.',
    });
  },
  (r) => {
    const fCm = vybrat(r, [10, 20, 25, 50]);
    return z({
      tema: 'prelomlenie-linza', temaNazv: 'Отражение света и линзы', syuzhetId: 'lz-6', uroven: 3,
      uslovie: `Предмет стоит на расстоянии ${2 * fCm} см от собирающей линзы с оптической силой ${fmt(100 / fCm, 2)} дптр – в двойном фокусе. На каком расстоянии от линзы получится изображение? Ответ дайте в сантиметрах.`,
      dano: [`d = ${2 * fCm} см`, `D = ${fmt(100 / fCm, 2)} дптр`], nayti: 'f (см)',
      formula: 'F = 1 : D; при d = 2F изображение на расстоянии f = 2F', podstanovka: `F = ${fCm} см; f = 2 · ${fCm} = ${2 * fCm} см`,
      otvetChislo: 2 * fCm, otvetEd: 'см',
      podskazka: 'Если предмет в двойном фокусе, изображение получается в двойном фокусе по другую сторону линзы.',
      svg: svgLinza('F'),
    });
  },
];

export const SYUZHETY_8 = {
  'kolichestvo-teploty': KOL_TEPL,
  'teplovoy-balans': BALANS,
  'sgoranie-topliva': SGOR,
  'plavlenie': PLAVL,
  'paroobrazovanie': PAR,
  'vlazhnost': VLAZH,
  'kpd-dvigatelya': KPD_DV,
  'tok-napryazhenie-soprotivlenie': TOK_U_R,
  'zakon-oma': OMA,
  'udelnoe-soprotivlenie': UDEL_S,
  'soedinenie-provodnikov': SOEDIN,
  'rabota-moshchnost-toka': RAB_MOSH_T,
  'dzhoul-lenc': DZHOUL,
  'prelomlenie-linza': LINZA,
};
