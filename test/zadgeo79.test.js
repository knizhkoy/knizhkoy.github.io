import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  DOKAZATELSTVA,
  generirovat,
  IMENA,
  KLASSY,
  OSHIBKI,
  PAMYATKA,
  parseNum,
  sobratNabor,
  spisokTem,
  VOPROSY,
} from '../site/js/engine/zadgeo79.js';
import { listyZadachGeo } from '../site/js/engine/zadgeo79-list.js';
import { extractTextBoxes } from '../site/js/engine/zadgeo79-svg.js';

const ALLOWED_TAGS = new Set(['svg', 'rect', 'line', 'polyline', 'polygon', 'circle', 'path', 'text']);

function independentCheck(task) {
  const g = task.geom;
  switch (g.kind) {
    case 'segment_sum': return Math.abs(g.ab + g.bc - task.otvet) < 1e-6;
    case 'angle_sum': return Math.abs(g.a1 + g.a2 - task.otvet) < 1e-6;
    case 'supplementary': return Math.abs(180 - g.a - task.otvet) < 1e-6;
    case 'vertical_supp': return Math.abs(180 - g.a - task.otvet) < 1e-6;
    case 'isosceles_base': return Math.abs(g.p - 2 * g.side - task.otvet) < 1e-6 && g.side * 2 > g.base;
    case 'isosceles_side': return Math.abs((g.p - g.base) / 2 - task.otvet) < 1e-6 && g.side * 2 > g.base;
    case 'congruence': {
      // из четырёх вариантов названный признак получается только с одним
      const vsego = [...g.given, ...g.variants];
      if (new Set(vsego).size !== 6 || task.varianti.length !== 4) return false;
      const podhodit = g.variants.map((v, i) => [v, i]).filter(([v]) => {
        const e = [...g.given, v];
        const st = e.filter((x) => x.length === 2);
        const ug = e.filter((x) => x.length === 1);
        if (g.priznak === 3) return st.length === 3;
        if (g.priznak === 1) return st.length === 2 && ug.length === 1 && st.every((x) => x.includes(ug[0]));
        return st.length === 1 && ug.length === 2 && ug.every((x) => st[0].includes(x));
      });
      return podhodit.length === 1 && podhodit[0][1] === task.otvet;
    }
    case 'parallel': return Math.abs((g.type === 0 ? g.a : 180 - g.a) - task.otvet) < 1e-6;
    case 'triangle_sum': return Math.abs(180 - g.A - g.B - task.otvet) < 1e-6 && task.otvet > 0;
    case 'exterior_angle': return Math.abs(g.A + g.B - task.otvet) < 1e-6;
    case 'right_triangle_angle': return Math.abs(90 - g.a - task.otvet) < 1e-6;
    case 'angle30_hyp': return Math.abs(g.kat * 2 - task.otvet) < 1e-6;
    case 'angle30_kat': return Math.abs(g.hyp / 2 - task.otvet) < 1e-6;
    case 'triangle_ineq': {
      const [s0, s1, s2] = [...g.sides].sort((x, y) => x - y);
      return (s0 + s1 > s2) === (task.otvet === 0);
    }
    case 'para_perimeter': return Math.abs(2 * (g.a + g.b) - task.otvet) < 1e-6;
    case 'para_angle': return Math.abs(180 - g.alpha - task.otvet) < 1e-6;
    case 'rhombus_area': return Math.abs((g.d1 * g.d2) / 2 - task.otvet) < 1e-6;
    case 'square_perim': return Math.abs(4 * g.side - task.otvet) < 1e-6;
    case 'trapezoid_area': return Math.abs(((g.a + g.b) * g.h) / 2 - task.otvet) < 1e-6;
    case 'triangle_area': return Math.abs((g.base * g.h) / 2 - task.otvet) < 1e-6;
    case 'pythagoras_hyp': return Math.abs(Math.hypot(g.a, g.b) - task.otvet) < 1e-6;
    case 'pythagoras_kat': return Math.abs(Math.sqrt(g.c * g.c - g.b * g.b) - task.otvet) < 1e-6;
    case 'similar': return Math.abs((g.b1 * g.a2) / g.a1 - task.otvet) < 1e-6;
    case 'midline_tri': return Math.abs(g.ac / 2 - task.otvet) < 1e-6;
    case 'midline_trap': return Math.abs((g.a + g.b) / 2 - task.otvet) < 1e-6;
    case 'trig_acute': {
      const exp = g.fn === 'sin' ? g.a / g.c : g.fn === 'cos' ? g.b / g.c : g.a / g.b;
      return Math.abs(exp - task.otvet) < 0.015;
    }
    case 'tangent': return Math.abs(Math.hypot(g.R, g.tang) - task.otvet) < 1e-6;
    case 'inscribed_angle': return Math.abs(g.cent / 2 - task.otvet) < 1e-6;
    case 'central_angle': return Math.abs(g.ins * 2 - task.otvet) < 1e-6;
    case 'law_of_sines': {
      const sA = Math.sin((g.A * Math.PI) / 180);
      const sB = Math.sin((g.B * Math.PI) / 180);
      return Math.abs((g.a * sB) / sA - task.otvet) < 0.02;
    }
    case 'law_of_cosines': {
      const cA = Math.cos((g.A * Math.PI) / 180);
      return Math.abs(Math.sqrt(g.b * g.b + g.c * g.c - 2 * g.b * g.c * cA) - task.otvet) < 0.02;
    }
    case 'square_side': return g.p / 4 === task.otvet;
    case 'rect_perim': return 2 * (g.a + g.b) === task.otvet;
    case 'rect_diag': return g.d / 2 === task.otvet;
    case 'rect_aob': return 180 - 2 * g.alpha === task.otvet;
    case 'rect_cad': return 90 - g.alpha === task.otvet;
    case 'tri_sin': {
      const rad = Math.PI / 180;
      const ac = (g.k * Math.sqrt(g.rBC) * Math.sin(g.B * rad)) / Math.sin(g.A * rad);
      return Math.abs(ac - task.otvet * Math.sqrt(g.rAC)) < 1e-6;
    }
    case 'tri_cos': {
      const x = g.b * Math.sqrt(g.rb);
      const y = g.c * Math.sqrt(g.rc);
      const bc = Math.sqrt(x * x + y * y - 2 * x * y * Math.cos((g.A * Math.PI) / 180));
      return Math.abs(bc - task.otvet * Math.sqrt(g.ra)) < 1e-6;
    }
    case 'tri_ang': return Math.abs((Math.acos((g.b * g.b + g.c * g.c - g.a * g.a) / (2 * g.b * g.c)) * 180) / Math.PI - task.otvet) < 1e-6;
    case 'tri_area': return Math.abs(0.5 * g.b * g.c * Math.sin((g.A * Math.PI) / 180) - task.otvet * Math.sqrt(g.r)) < 1e-6;
    case 'circle_area': return g.R ** 2 === task.otvet;
    case 'circle_area_d': return (g.d / 2) ** 2 === task.otvet;
    case 'radius_by_area': return Math.sqrt(g.koef) === task.otvet;
    case 'ring': return g.R ** 2 - g.m ** 2 === task.otvet && g.m < g.R;
    case 'motion': {
      const { x, y } = g;
      const res = g.vid === 'os' ? (g.os === 'Ox' ? [x, -y] : [-x, y])
        : g.vid === 'centr' ? [-x, -y]
          : g.vid === 'perenos' ? [x + g.dx, y + g.dy]
            : g.poChasam ? [y, -x] : [-y, x];
      return task.otvet === res.join(';') && task.proverit(res.join('; ')) && !task.proverit(`${res[0] + 1}; ${res[1]}`);
    }
    case 'vector_len': return Math.abs(Math.hypot(g.x2 - g.x1, g.y2 - g.y1) - task.otvet) < 1e-6;
    case 'regular_polygon': return Math.abs((180 * (g.n - 2)) / g.n - task.otvet) < 0.02;
    case 'arc_len': return Math.abs((g.R * g.alpha) / 180 - task.otvet) < 0.02;
    case 'sector_area': return Math.abs((g.R * g.R * g.alpha) / 360 - task.otvet) < 0.02;
    default: return false;
  }
}

test('300 задач на каждую тему (7, 8, 9 классы): точные ответы и чистые SVG', () => {
  for (const k of KLASSY) {
    for (const tm of spisokTem(k)) {
      for (let i = 0; i < 300; i++) {
        const z = generirovat(k, tm.id, k * 10000 + i * 7 + 13);
        assert.ok(independentCheck(z), `Ошибка математики: ${k} класс, ${tm.id}, seed=${z.seed}`);
        assert.ok(z.podskazka && z.podskazka.length > 10, `Нет подсказки: ${tm.id}`);
        assert.ok(Array.isArray(z.reshenie) && z.reshenie.length >= 1, `Нет решения: ${tm.id}`);
        assert.ok(!/—/.test(z.uslovie), `Длинное тире в условии: ${tm.id}`);
        assert.ok(!/—/.test(z.podskazka), `Длинное тире в подсказке: ${tm.id}`);
        assert.ok(!/NaN|undefined|null/.test(z.svg), `Мусор в SVG: ${tm.id}`);
        assert.ok(!/<ellipse/i.test(z.svg), `Запрещённый тег ellipse: ${tm.id}`);
        for (const m of z.svg.matchAll(/<([a-z][a-z0-9]*)\b/gi)) {
          assert.ok(ALLOWED_TAGS.has(m[1].toLowerCase()), `Недопустимый тег SVG <${m[1]}> в ${tm.id}`);
        }
        const boxes = extractTextBoxes(z.svg);
        for (const b of boxes) {
          assert.ok(b.x1 >= -5 && b.x2 <= 325 && b.y1 >= -5 && b.y2 <= 225, `Подпись «${b.text}» за рамкой SVG в ${tm.id}`);
        }
      }
    }
  }
});

test('В четырёх составных темах виды задач чередуются', () => {
  const ozhid = [[8, 'pryamougolnik-romb-kvadrat', 7], [9, 'reshenie-treugolnikov', 4], [9, 'ploshchad-kruga-sektora', 5], [9, 'dvizhenie-po-kletkam', 8]];
  for (const [k, tema, vidov] of ozhid) {
    const vidy = sobratNabor(k, tema, vidov, 100).map((z) => `${z.geom.kind}|${z.geom.vid ?? ''}|${z.geom.n ?? ''}`);
    assert.ok(new Set(vidy).size >= Math.min(vidov, 7), `${tema}: ${vidy.join(', ')}`);
  }
});

test('В наборе из шести задач нет одинаковых', () => {
  for (const k of KLASSY) {
    for (const tm of spisokTem(k)) {
      const n = sobratNabor(k, tm.id, 6, 11);
      assert.equal(n.length, 6, tm.id);
      assert.equal(new Set(n.map((z) => `${z.uslovie}|${z.otvetText}`)).size, 6, tm.id);
    }
  }
});

test('Проверка parseNum и proverit()', () => {
  assert.equal(parseNum('4,5'), 4.5);
  assert.equal(parseNum('4.5'), 4.5);
  assert.equal(parseNum('−12'), -12);
  assert.equal(parseNum('15 см'), 15);
  assert.ok(Number.isNaN(parseNum('')));

  const z = generirovat(7, 'summa-uglov', 701);
  assert.equal(z.proverit(String(z.otvet)), true);
  assert.equal(z.proverit(String(z.otvet).replace('.', ',')), true);
  assert.equal(z.proverit(String(z.otvet + 17)), false);
});

test('Структура доказательств, ошибок, вопросов и имён', () => {
  for (const k of KLASSY) {
    assert.equal(DOKAZATELSTVA[k].length, 5, `Нужно 5 доказательств для ${k} класса`);
    assert.equal(OSHIBKI[k].length, 6, `Нужно 6 ошибок для ${k} класса`);
    assert.equal(VOPROSY[k].length, 6, `Нужно 6 вопросов для ${k} класса`);
    assert.ok(PAMYATKA[k].length >= 6);
  }
  assert.equal(OSHIBKI.all.length, 6);
  assert.equal(VOPROSY.all.length, 6);
  assert.deepEqual(IMENA, ['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь']);
});

test('Запрет длинного тире в файлах движка и справочника', () => {
  const files = [
    'site/js/engine/zadgeo79.js',
    'site/js/engine/zadgeo79-slova.js',
    'site/js/engine/zadgeo79-svg.js',
    'site/js/engine/zadgeo79-list.js',
    'site/js/zadgeo79-stranica.js',
  ];
  for (const f of files) {
    const s = readFileSync(f, 'utf8');
    assert.ok(!s.includes('—'), `Найдено длинное тире в ${f}`);
  }
});

test('Генератор печатных листов listyZadachGeo для PDF', () => {
  for (const k of KLASSY) {
    const zad = sobratNabor(k, spisokTem(k)[0].id, 6, k * 100 + 5);
    const pages = listyZadachGeo(zad, `Геометрия, ${k} класс`);
    assert.equal(pages.length, 3, '2 листа заданий + 1 лист ответов');
    for (const pg of pages) {
      assert.ok(pg.length > 10);
      const maxY = Math.max(...pg.filter((e) => e.t).map((e) => e.y));
      assert.ok(maxY <= 286, `Низ текста ${maxY} выходит за А4`);
      const textAll = pg.filter((e) => e.t).map((e) => e.t).join(' ');
      assert.ok(!/книжкой\.рф/i.test(textAll), 'Не должно быть URL внизу листа');
    }
  }
});
