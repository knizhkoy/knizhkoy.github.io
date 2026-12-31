// Движок расписания звонков: расчёт смен, статус «сейчас урок или перемена», проверка по СП 2.4.3648-20 и СанПиН 1.2.3685-21.

export const MIN_NACHALO = 8 * 60; // 8:00
export const MAX_KONEC_SMENA2 = 19 * 60; // 19:00
export const MAX_SUTKI = 23 * 60 + 59; // 23:59

/** Склонение единиц: okno(3, 'минута', 'минуты', 'минут') → '3 минуты'. */
export function okno(n, f1, f2, f5) {
  const a = Math.abs(Math.trunc(n)) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 19) return `${n}\u00a0${f5}`;
  if (b === 1) return `${n}\u00a0${f1}`;
  if (b >= 2 && b <= 4) return `${n}\u00a0${f2}`;
  return `${n}\u00a0${f5}`;
}

/** Разбор строки времени «8:30», «08.30», «8 30» → минуты от полуночи или null. */
export function vMin(v) {
  if (typeof v === 'number' && Number.isFinite(v)) {
    const m = Math.round(v);
    return m >= 0 && m <= MAX_SUTKI ? m : null;
  }
  const s = String(v ?? '').trim().replace(/[.,\s]+/g, ':');
  const m = s.match(/^(\d{1,2}):(\d{1,2})$/);
  if (!m) return null;
  const h = Number(m[1]);
  const mn = Number(m[2]);
  if (h < 0 || h > 23 || mn < 0 || mn > 59) return null;
  return h * 60 + mn;
}

/** Минуты от полуночи → строка «8:30» или «13:05». */
export function izMin(m) {
  const t = Math.round(m);
  const h = Math.floor(t / 60);
  const mn = t % 60;
  return `${h}:${String(mn).padStart(2, '0')}`;
}

/** Формат «1 ч 25 мин» или «40 мин». */
export function dlitSlovo(m) {
  const t = Math.max(0, Math.round(m));
  const h = Math.floor(t / 60);
  const mn = t % 60;
  if (!h) return okno(mn, 'минута', 'минуты', 'минут');
  if (!mn) return okno(h, 'час', 'часа', 'часов');
  return `${h}\u00a0ч\u00a0${mn}\u00a0мин`;
}

/** Готовые заготовки (9 штук). */
export const ZAGOTOVKI = [
  { id: 'u40-800', nazv: '40 минут с 8:00', nachalo: '8:00', dlina: 40, chislo: 7, peremena: 10, bolshayaPosle: 2, bolshayaDlina: 20, bolshaya2: true, klass: '2-11', smena2: false },
  { id: 'u40-830', nazv: '40 минут с 8:30', nachalo: '8:30', dlina: 40, chislo: 7, peremena: 10, bolshayaPosle: 2, bolshayaDlina: 20, bolshaya2: true, klass: '2-11', smena2: false },
  { id: 'u40-900', nazv: '40 минут с 9:00', nachalo: '9:00', dlina: 40, chislo: 6, peremena: 10, bolshayaPosle: 2, bolshayaDlina: 20, bolshaya2: true, klass: '2-11', smena2: false },
  { id: 'u45-800', nazv: '45 минут с 8:00', nachalo: '8:00', dlina: 45, chislo: 7, peremena: 10, bolshayaPosle: 2, bolshayaDlina: 20, bolshaya2: true, klass: '2-11', smena2: false },
  { id: 'u45-830', nazv: '45 минут с 8:30', nachalo: '8:30', dlina: 45, chislo: 7, peremena: 10, bolshayaPosle: 2, bolshayaDlina: 20, bolshaya2: true, klass: '2-11', smena2: false },
  { id: 'sok30', nazv: 'Сокращённые по 30 мин', nachalo: '8:00', dlina: 30, chislo: 6, peremena: 10, bolshayaPosle: 3, bolshayaDlina: 20, bolshaya2: false, klass: '2-11', smena2: false },
  { id: 'kl1-35', nazv: '1 класс по 35 минут', nachalo: '8:30', dlina: 35, chislo: 4, peremena: 10, bolshayaPosle: 2, bolshayaDlina: 40, bolshaya2: false, klass: '1-sen', smena2: false },
  { id: 'dve', nazv: 'Две смены', nachalo: '8:00', dlina: 40, chislo: 6, peremena: 10, bolshayaPosle: 3, bolshayaDlina: 20, bolshaya2: false, klass: '2-11', smena2: true, s2Nachalo: '13:30', s2Dlina: 40, s2Chislo: 6, s2Peremena: 10, s2BolshayaPosle: 3, s2BolshayaDlina: 20, s2Bolshaya2: false },
  { id: 'subbota', nazv: 'Суббота', nachalo: '8:30', dlina: 40, chislo: 5, peremena: 10, bolshayaPosle: 2, bolshayaDlina: 20, bolshaya2: false, klass: '2-11', smena2: false },
];

export const zagotovka = (id) => ZAGOTOVKI.find((z) => z.id === id) ?? ZAGOTOVKI[0];

function sdelatSmenu(cfg, nomerSmeny) {
  const nach = vMin(cfg.nachalo);
  if (nach === null) return { oshibka: `Смена ${nomerSmeny}: укажите время начала в формате ЧЧ:ММ, например 8:00.` };
  const dlina = Number(cfg.dlina);
  if (!Number.isFinite(dlina) || dlina < 10 || dlina > 120 || Math.floor(dlina) !== dlina) {
    return { oshibka: `Смена ${nomerSmeny}: длительность урока – целое число от 10 до 120 минут.` };
  }
  const chislo = Number(cfg.chislo);
  if (!Number.isFinite(chislo) || chislo < 1 || chislo > 10 || Math.floor(chislo) !== chislo) {
    return { oshibka: `Смена ${nomerSmeny}: число уроков – целое от 1 до 10.` };
  }
  const obPeremena = Number(cfg.peremena ?? 10);
  if (!Number.isFinite(obPeremena) || obPeremena < 0 || obPeremena > 90 || Math.floor(obPeremena) !== obPeremena) {
    return { oshibka: `Смена ${nomerSmeny}: перемена – целое число от 0 до 90 минут.` };
  }
  const bPosle = Number(cfg.bolshayaPosle ?? 0);
  const bDlina = Number(cfg.bolshayaDlina ?? obPeremena);
  const b2 = Boolean(cfg.bolshaya2);

  const uroki = [];
  let t = nach;
  let vsegoPeremen = 0;
  for (let i = 1; i <= chislo; i++) {
    const start = t;
    const end = t + dlina;
    if (end > MAX_SUTKI) {
      return { oshibka: `Смена ${nomerSmeny}: урок ${i} заканчивается после 23:59. Сдвиньте начало раньше или уменьшите число уроков.` };
    }
    let per = 0;
    let bolshaya = false;
    if (i < chislo) {
      if (Array.isArray(cfg.peremeny) && cfg.peremeny.length >= i) {
        const pVal = Number(cfg.peremeny[i - 1]);
        if (!Number.isFinite(pVal) || pVal < 0 || pVal > 120 || Math.floor(pVal) !== pVal) {
          return { oshibka: `Смена ${nomerSmeny}: перемена после урока ${i} – целое от 0 до 120 минут.` };
        }
        per = pVal;
        bolshaya = pVal >= 20;
      } else if (bPosle === i || (b2 && bPosle === i - 1 && i === 3)) {
        if (!Number.isFinite(bDlina) || bDlina < 0 || bDlina > 120 || Math.floor(bDlina) !== bDlina) {
          return { oshibka: `Смена ${nomerSmeny}: большая перемена – целое число от 0 до 120 минут.` };
        }
        per = bDlina;
        bolshaya = true;
      } else {
        per = obPeremena;
      }
      if (end + per > MAX_SUTKI) {
        return { oshibka: `Смена ${nomerSmeny}: перемена после урока ${i} выходит за 23:59.` };
      }
    }
    uroki.push({
      n: i,
      nach: start,
      kon: end,
      nachStr: izMin(start),
      konStr: izMin(end),
      dlina,
      peremena: per,
      bolshaya,
    });
    vsegoPeremen += per;
    t = end + per;
  }
  const konec = uroki[uroki.length - 1].kon;
  return {
    oshibka: '',
    nomer: nomerSmeny,
    nachalo: nach,
    nachaloStr: izMin(nach),
    konec,
    konecStr: izMin(konec),
    dlina,
    chislo,
    uroki,
    vsegoUrokov: chislo * dlina,
    vsegoPeremen,
    vsegoMin: konec - nach,
  };
}

/**
 * Собирает расписание одной или двух смен.
 * cfg: { nachalo, dlina, chislo, peremena, peremeny?, bolshayaPosle?, bolshayaDlina?, bolshaya2?, klass?, smena2?, s2Nachalo?, s2Dlina?, s2Chislo?, s2Peremena?, s2Peremeny?, s2BolshayaPosle?, s2BolshayaDlina?, s2Bolshaya2? }
 */
export function sostavit(cfg = {}) {
  const s1 = sdelatSmenu(cfg, 1);
  if (s1.oshibka) return { oshibka: s1.oshibka };
  let s2 = null;
  if (cfg.smena2) {
    s2 = sdelatSmenu({
      nachalo: cfg.s2Nachalo ?? '13:30',
      dlina: cfg.s2Dlina ?? cfg.dlina,
      chislo: cfg.s2Chislo ?? cfg.chislo,
      peremena: cfg.s2Peremena ?? cfg.peremena,
      peremeny: cfg.s2Peremeny,
      bolshayaPosle: cfg.s2BolshayaPosle ?? cfg.bolshayaPosle,
      bolshayaDlina: cfg.s2BolshayaDlina ?? cfg.bolshayaDlina,
      bolshaya2: cfg.s2Bolshaya2 ?? false,
    }, 2);
    if (s2.oshibka) return { oshibka: s2.oshibka };
  }
  const pereryvMezhdu = s2 ? s2.nachalo - s1.konec : null;
  return {
    oshibka: '',
    ...s1,
    klass: cfg.klass ?? '2-11',
    smena2: s2,
    pereryvMezhdu,
  };
}

/** Определить, что идёт сейчас по времени устройства (минуты и секунды от полуночи). */
export function seychas(rasp, tekMin, tekSek = 0) {
  if (!rasp || rasp.oshibka) return { vid: 'oshibka', zagolovok: 'Сначала исправьте настройки расписания', podrobno: '', doZvonkaSek: 0, doZvonkaStr: '0:00', progress: 0 };
  const t = tekMin * 60 + tekSek;
  const formatOst = (sek) => {
    const s = Math.max(0, Math.round(sek));
    const ch = Math.floor(s / 3600);
    const mn = Math.floor((s % 3600) / 60);
    const sk = s % 60;
    if (ch) return `${ch}:${String(mn).padStart(2, '0')}:${String(sk).padStart(2, '0')}`;
    return `${mn}:${String(sk).padStart(2, '0')}`;
  };
  const smeny = rasp.smena2 ? [rasp, rasp.smena2] : [rasp];
  const s1Start = smeny[0].nachalo * 60;
  if (t < s1Start) {
    const ost = s1Start - t;
    return {
      vid: 'do',
      smena: 1,
      nomer: 1,
      doZvonkaSek: ost,
      doZvonkaStr: formatOst(ost),
      zagolovok: 'Уроки ещё не начались',
      podrobno: `Первый урок в ${smeny[0].uroki[0].nachStr}`,
      progress: 0,
    };
  }
  for (let si = 0; si < smeny.length; si++) {
    const sm = smeny[si];
    for (let i = 0; i < sm.uroki.length; i++) {
      const u = sm.uroki[i];
      const uStart = u.nach * 60;
      const uEnd = u.kon * 60;
      if (t >= uStart && t < uEnd) {
        const ost = uEnd - t;
        return {
          vid: 'urok',
          smena: si + 1,
          nomer: u.n,
          nachStr: u.nachStr,
          konStr: u.konStr,
          doZvonkaSek: ost,
          doZvonkaStr: formatOst(ost),
          zagolovok: smeny.length > 1 ? `Смена ${si + 1}, урок ${u.n}` : `Сейчас ${u.n}-й урок`,
          podrobno: `${u.nachStr}–${u.konStr}, до перемены`,
          progress: Math.min(1, Math.max(0, (t - uStart) / (uEnd - uStart))),
        };
      }
      if (u.peremena > 0) {
        const pEnd = (u.kon + u.peremena) * 60;
        if (t >= uEnd && t < pEnd) {
          const ost = pEnd - t;
          const next = sm.uroki[i + 1];
          return {
            vid: 'peremena',
            smena: si + 1,
            nomer: u.n,
            nachStr: u.konStr,
            konStr: next ? next.nachStr : izMin(u.kon + u.peremena),
            doZvonkaSek: ost,
            doZvonkaStr: formatOst(ost),
            zagolovok: u.bolshaya ? `Большая перемена после ${u.n}-го` : `Перемена после ${u.n}-го урока`,
            podrobno: next ? `Урок ${next.n} начнётся в ${next.nachStr}` : 'До следующего звонка',
            progress: Math.min(1, Math.max(0, (t - uEnd) / (pEnd - uEnd))),
          };
        }
      }
    }
    if (si === 0 && smeny.length === 2) {
      const s2Start = smeny[1].nachalo * 60;
      if (t >= sm.konec * 60 && t < s2Start) {
        const ost = s2Start - t;
        return {
          vid: 'mezhdu',
          smena: 2,
          nomer: 1,
          doZvonkaSek: ost,
          doZvonkaStr: formatOst(ost),
          zagolovok: 'Перерыв между сменами',
          podrobno: `Вторая смена начнётся в ${smeny[1].nachaloStr}`,
          progress: 0,
        };
      }
    }
  }
  const posl = smeny[smeny.length - 1];
  return {
    vid: 'posle',
    smena: smeny.length,
    nomer: posl.chislo,
    doZvonkaSek: 0,
    doZvonkaStr: '0:00',
    zagolovok: 'Уроки на сегодня закончились',
    podrobno: `Последний звонок прозвенел в ${posl.konecStr}`,
    progress: 1,
  };
}

/** Проверка расписания по подтверждённым пунктам СП 2.4.3648-20 и СанПиН 1.2.3685-21. */
export function proveritNormy(rasp) {
  if (!rasp || rasp.oshibka) return { ok: false, zamechaniya: [{ uroven: 'oshibka', punkt: 'Ввод', tekst: rasp?.oshibka || 'Нет данных расписания.' }] };
  const z = [];
  const klass = rasp.klass ?? '2-11';
  const isKl1 = klass === '1-sen' || klass === '1-yan';
  const maxDlina = klass === '1-sen' ? 35 : klass === '1-yan' ? 40 : 45;

  const provSmenu = (sm, label) => {
    // 1. Начало не ранее 8:00
    if (sm.nachalo < MIN_NACHALO) {
      z.push({ uroven: 'oshibka', punkt: 'СП 2.4.3648-20, п. 3.4.15', tekst: `${label}: начало в ${sm.nachaloStr} раньше 8:00. Уроки можно начинать не ранее 8:00, нулевые уроки запрещены.` });
    } else {
      z.push({ uroven: 'ok', punkt: 'СП 2.4.3648-20, п. 3.4.15', tekst: `${label}: начало в ${sm.nachaloStr} – не ранее 8:00.` });
    }

    // 2. Длительность урока
    if (sm.dlina > maxDlina) {
      const prim = klass === '1-sen' ? '1 класс, сентябрь–декабрь' : klass === '1-yan' ? '1 класс, январь–май' : '2–11 классы';
      z.push({ uroven: 'oshibka', punkt: 'СанПиН 1.2.3685-21, табл. 6.6', tekst: `${label}: урок ${sm.dlina} мин дольше нормы ${maxDlina} мин (${prim}).` });
    } else if (sm.dlina < 35) {
      z.push({ uroven: 'sovet', punkt: 'СанПиН 1.2.3685-21, табл. 6.6', tekst: `${label}: урок ${sm.dlina} мин короче обычного. Это сокращённый режим, утверждается школой.` });
    } else {
      z.push({ uroven: 'ok', punkt: 'СанПиН 1.2.3685-21, табл. 6.6', tekst: `${label}: длительность урока ${sm.dlina} мин укладывается в норму (не более ${maxDlina} мин).` });
    }

    // 3. Обычные перемены >= 10 мин
    if (sm.uroki.length > 1) {
      const korotkie = sm.uroki.slice(0, -1).filter((u) => u.peremena < 10);
      if (korotkie.length) {
        z.push({ uroven: 'oshibka', punkt: 'СП 2.4.3648-20, п. 3.4.16', tekst: `${label}: перемена меньше 10 минут после ${korotkie.map((u) => `урока ${u.n}`).join(', ')}. Минимум – 10 минут.` });
      } else {
        z.push({ uroven: 'ok', punkt: 'СП 2.4.3648-20, п. 3.4.16', tekst: `${label}: все перемены между уроками не короче 10 минут.` });
      }

      // 4. Большая перемена (после 2-го или 3-го: 20–30 мин, или две по 20 мин)
      if (sm.uroki.length >= 3) {
        const p2 = sm.uroki[1]?.peremena ?? 0;
        const p3 = sm.uroki[2]?.peremena ?? 0;
        const maxP = Math.max(p2, p3);
        if (isKl1 && sm.nomer === 1) {
          if (sm.uroki.slice(0, -1).some((u) => u.peremena >= 40)) {
            z.push({ uroven: 'ok', punkt: 'СП 2.4.3648-20, п. 3.4.16', tekst: `${label}: динамическая пауза не менее 40 минут для 1 класса предусмотрена.` });
          } else {
            z.push({ uroven: 'oshibka', punkt: 'СП 2.4.3648-20, п. 3.4.16', tekst: `${label}: для 1 класса нужна динамическая пауза не менее 40 минут в середине дня.` });
          }
        } else if (maxP >= 20) {
          if (p2 >= 20 && p3 >= 20) {
            z.push({ uroven: 'ok', punkt: 'СП 2.4.3648-20, п. 3.4.16', tekst: `${label}: две большие перемены после 2-го (${p2} мин) и 3-го (${p3} мин) уроков.` });
          } else {
            z.push({ uroven: 'ok', punkt: 'СП 2.4.3648-20, п. 3.4.16', tekst: `${label}: большая перемена ${maxP} мин после ${p2 >= 20 ? 2 : 3}-го урока.` });
          }
        } else {
          z.push({ uroven: 'oshibka', punkt: 'СП 2.4.3648-20, п. 3.4.16', tekst: `${label}: нет большой перемены. После 2-го или 3-го урока нужна перемена 20–30 минут либо две по 20 минут.` });
        }
      }
    }

    // 5. Конец второй смены <= 19:00
    if (sm.nomer === 2 && sm.konec > MAX_KONEC_SMENA2) {
      z.push({ uroven: 'oshibka', punkt: 'СП 2.4.3648-20, п. 3.4.15', tekst: `${label}: окончание в ${sm.konecStr}. Вторая смена должна заканчиваться не позднее 19:00.` });
    } else if (sm.nomer === 2) {
      z.push({ uroven: 'ok', punkt: 'СП 2.4.3648-20, п. 3.4.15', tekst: `${label}: окончание в ${sm.konecStr} – не позднее 19:00.` });
    }
  };

  provSmenu(rasp, rasp.smena2 ? '1-я смена' : 'Расписание');
  if (rasp.smena2) {
    if (isKl1) {
      z.push({ uroven: 'oshibka', punkt: 'СП 2.4.3648-20, п. 3.4.15', tekst: '1 класс обязан учиться только в первую смену.' });
    }
    if (rasp.pereryvMezhdu < 0) {
      z.push({ uroven: 'oshibka', punkt: 'Логика смен', tekst: `Вторая смена начинается в ${rasp.smena2.nachaloStr}, раньше конца первой (${rasp.konecStr}). Смены пересекаются.` });
    } else if (rasp.pereryvMezhdu < 30) {
      z.push({ uroven: 'sovet', punkt: 'Школьная практика', tekst: `Перерыв между сменами ${rasp.pereryvMezhdu} мин. В СП 2.4.3648-20 точное число минут для школ не задано, но обычно закладывают не менее 30 минут на уборку и проветривание.` });
    } else {
      z.push({ uroven: 'ok', punkt: 'Школьная практика', tekst: `Перерыв между сменами ${rasp.pereryvMezhdu} мин – хватит на уборку и проветривание.` });
    }
    provSmenu(rasp.smena2, '2-я смена');
  }

  return {
    ok: z.every((item) => item.uroven !== 'oshibka'),
    zamechaniya: z,
  };
}

/** Текстовая таблица для копирования (TSV). */
export function vTablicu(rasp, { shkola = '', klass = '' } = {}) {
  if (!rasp || rasp.oshibka) return '';
  const out = [];
  if (shkola || klass) out.push([shkola, klass].filter(Boolean).join(' – '));
  const dob = (sm, zag) => {
    if (zag) out.push(zag);
    out.push('Урок\tНачало\tКонец\tПеремена');
    sm.uroki.forEach((u) => {
      out.push(`${u.n}\t${u.nachStr}\t${u.konStr}\t${u.peremena ? `${u.peremena} мин` : '–'}`);
    });
  };
  dob(rasp, rasp.smena2 ? '1-я смена' : '');
  if (rasp.smena2) {
    out.push('');
    dob(rasp.smena2, '2-я смена');
  }
  return out.join('\n');
}

/** Параметры для ссылки (только числа времени, без имени школы и класса). */
export function ssylkaIzCfg(cfg) {
  const p = new URLSearchParams();
  p.set('n', String(cfg.nachalo));
  p.set('d', String(cfg.dlina));
  p.set('k', String(cfg.chislo));
  p.set('p', String(cfg.peremena));
  if (cfg.bolshayaPosle) {
    p.set('bp', String(cfg.bolshayaPosle));
    p.set('bd', String(cfg.bolshayaDlina));
    if (cfg.bolshaya2) p.set('b2', '1');
  }
  if (Array.isArray(cfg.peremeny) && cfg.peremeny.length) {
    p.set('ps', cfg.peremeny.join(','));
  }
  if (cfg.smena2) {
    p.set('s2', '1');
    p.set('n2', String(cfg.s2Nachalo));
    p.set('d2', String(cfg.s2Dlina));
    p.set('k2', String(cfg.s2Chislo));
    p.set('p2', String(cfg.s2Peremena));
  }
  return `?${p.toString()}`;
}

/** Восстановить настройки из query-строки ссылки. */
export function cfgIzSsylki(search) {
  const p = new URLSearchParams(search);
  if (!p.has('n') && !p.has('d')) return null;
  const out = {};
  if (p.get('n') && vMin(p.get('n')) !== null) out.nachalo = izMin(vMin(p.get('n')));
  if (p.get('d')) out.dlina = Number(p.get('d'));
  if (p.get('k')) out.chislo = Number(p.get('k'));
  if (p.get('p')) out.peremena = Number(p.get('p'));
  if (p.get('bp')) out.bolshayaPosle = Number(p.get('bp'));
  if (p.get('bd')) out.bolshayaDlina = Number(p.get('bd'));
  if (p.get('b2') === '1') out.bolshaya2 = true;
  if (p.get('ps')) {
    const arr = p.get('ps').split(',').map(Number).filter((x) => Number.isFinite(x) && x >= 0 && x <= 120);
    if (arr.length) out.peremeny = arr;
  }
  if (p.get('s2') === '1') {
    out.smena2 = true;
    if (p.get('n2') && vMin(p.get('n2')) !== null) out.s2Nachalo = izMin(vMin(p.get('n2')));
    if (p.get('d2')) out.s2Dlina = Number(p.get('d2'));
    if (p.get('k2')) out.s2Chislo = Number(p.get('k2'));
    if (p.get('p2')) out.s2Peremena = Number(p.get('p2'));
  }
  return out;
}
