import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  estSamoperesechenie,
  fmt,
  parseChislo,
  perevestiPloshchad,
  schitatChetyreh,
  schitatFiguru,
  schitatKomnatu,
  schitatUchastok,
  triPloshchad,
  triangulyaciya,
} from '../site/js/engine/plosch.js';
import { ZADACHI_TREN } from '../site/js/engine/plosch-slova.js';

const close = (a, b, eps = 1e-6) => {
  assert.ok(Math.abs(a - b) <= eps * Math.max(1, Math.abs(b)), `expected ${a} ≈ ${b}`);
};

// Детерминированный генератор (LCG) для воспроизводимых 500 проверок
function rng(seed = 123456) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

test('500 случайных фигур двумя способами (формула vs деление на треугольники)', () => {
  const rand = rng(2026);
  for (let i = 0; i < 500; i++) {
    const k = i % 5;
    if (k === 0) {
      // Прямоугольник через диагональ = 2 треугольника
      const a = 0.5 + rand() * 50;
      const b = 0.5 + rand() * 50;
      const r = schitatFiguru('pryam', [a, b], 'm2');
      const sTri = triPloshchad([0, 0], [a, 0], [a, b]) + triPloshchad([0, 0], [a, b], [0, b]);
      close(r.S, sTri, 1e-9);
    } else if (k === 1) {
      // Треугольник по 3 сторонам (Герон) vs координаты (векторное произведение)
      const a = 2 + rand() * 20;
      const b = 2 + rand() * 20;
      const ang = 0.2 + rand() * (Math.PI - 0.4);
      const cx = b * Math.cos(ang);
      const cy = b * Math.sin(ang);
      const c = Math.hypot(a - cx, cy);
      const r = schitatFiguru('tri3', [a, b, c], 'm2');
      const sCoord = triPloshchad([0, 0], [a, 0], [cx, cy]);
      close(r.S, sCoord, 1e-6);
    } else if (k === 2) {
      // Трапеция = 2 треугольника
      const a = 2 + rand() * 30;
      const b = 1 + rand() * 25;
      const h = 1 + rand() * 15;
      const r = schitatFiguru('trap', [a, b, h], 'm2');
      const sTri = triPloshchad([0, 0], [a, 0], [b, h]) + triPloshchad([0, 0], [b, h], [0, h]);
      close(r.S, sTri, 1e-9);
    } else if (k === 3) {
      // Ромб = 4 прямоугольных треугольника
      const d1 = 1 + rand() * 20;
      const d2 = 1 + rand() * 20;
      const r = schitatFiguru('romb', [d1, d2], 'm2');
      const s4 = 4 * triPloshchad([0, 0], [d1 / 2, 0], [0, d2 / 2]);
      close(r.S, s4, 1e-9);
    } else {
      // Выпуклый многоугольник: Гаусс vs триангуляция от первой вершины
      const n = 3 + (i % 6);
      const R = 5 + rand() * 20;
      const pts = Array.from({ length: n }, (_, j) => {
        const t = (2 * Math.PI * j) / n + (rand() - 0.5) * 0.25;
        return [R * Math.cos(t), R * Math.sin(t)];
      });
      const r = schitatUchastok(pts, 'm2');
      close(r.S, triangulyaciya(pts), 1e-7);
    }
  }
});

test('15 вручную решённых эталонных задач', () => {
  close(schitatFiguru('pryam', ['4,5', '3,2']).S, 14.4);
  close(schitatFiguru('kvad', ['7']).S, 49);
  close(schitatFiguru('triah', ['10', '6']).S, 30);
  close(schitatFiguru('tri3', ['3', '4', '5']).S, 6);
  close(schitatFiguru('tri3', ['13', '14', '15']).S, 84);
  close(schitatFiguru('triab', ['6', '8', '30']).S, 12);
  close(schitatFiguru('krug', ['2']).S, Math.PI * 4);
  close(schitatFiguru('polukrug', ['4']).S, Math.PI * 8);
  close(schitatFiguru('sektor', ['10', '90']).S, Math.PI * 25);
  close(schitatFiguru('kolco', ['5', '3']).S, Math.PI * 16);
  close(schitatFiguru('trap', ['8', '4', '3']).S, 18);
  close(schitatFiguru('paral', ['7', '4', '5']).S, 28);
  close(schitatFiguru('romb', ['8', '6']).S, 24);
  close(schitatFiguru('mnog', ['4', '5']).S, 25);
  close(schitatFiguru('oval', ['5', '3']).S, Math.PI * 15);
});

test('невозможный треугольник и некорректный ввод', () => {
  assert.ok(schitatFiguru('tri3', ['1', '2', '10']).oshibka);
  assert.ok(schitatFiguru('tri3', ['3', '3', '6']).oshibka);
  assert.ok(schitatFiguru('pryam', ['', '4']).oshibka);
  assert.ok(schitatFiguru('pryam', ['-3', '4']).oshibka);
  assert.ok(schitatFiguru('pryam', ['0', '4']).oshibka);
  assert.ok(schitatFiguru('pryam', ['абв', '4']).oshibka);
  assert.ok(schitatFiguru('kolco', ['3', '5']).oshibka);
  assert.ok(schitatFiguru('paral', ['7', '8', '5']).oshibka);
  assert.equal(parseChislo('9/2').val, 4.5);
  assert.equal(parseChislo('4,25').val, 4.25);
  assert.equal(parseChislo('1/0').ok, false);
});

test('комната: Г-форма, колонна, проёмы, плинтус, упаковки вверх', () => {
  const r = schitatKomnatu(
    [
      { name: 'Основная', tip: '+', w: '4,5', l: '3,6' },
      { name: 'Ниша', tip: '+', w: '1,2', l: '0,6' },
      { name: 'Колонна', tip: '-', w: '0,4', l: '0,4' },
    ],
    [
      { name: 'Дверь', w: '0,9', h: '2,1', qty: '1', dver: true },
      { name: 'Окно', w: '1,5', h: '1,4', qty: '1', dver: false },
    ],
    '2,7',
    '10',
    '2,1'
  );
  close(r.pol, 16.76);
  close(r.potolok, 16.76);
  close(r.polSZapasom, 16.76 * 1.1);
  assert.equal(r.upakovok, Math.ceil((16.76 * 1.1) / 2.1));
  assert.ok(r.steny < r.stenyBezProemov);
  assert.ok(r.plintus < r.perimVnesh);
});

test('участок: самопересечение и четырёхугольник по диагонали', () => {
  const ok = schitatUchastok([[0, 0], [10, 0], [10, 10], [0, 10]]);
  close(ok.S, 100);
  assert.equal(ok.selfIntersect, false);

  const bow = [[0, 0], [10, 10], [10, 0], [0, 10]];
  assert.equal(estSamoperesechenie(bow), true);
  assert.equal(schitatUchastok(bow).selfIntersect, true);

  const ch = schitatChetyreh('12', '16', '15', '25', '20');
  close(ch.S1, 96);
  close(ch.S2, 150);
  close(ch.S, 246);
  assert.ok(schitatChetyreh('1', '2', '3', '4', '10').oshibka);
});

test('перевод единиц площади: ГОСТ 8.417', () => {
  close(perevestiPloshchad('1', 'ga', 'm2').val, 10000);
  close(perevestiPloshchad('1', 'ga', 'sot').val, 100);
  close(perevestiPloshchad('1', 'sot', 'm2').val, 100);
  close(perevestiPloshchad('1', 'km2', 'ga').val, 100);
  close(perevestiPloshchad('1', 'm2', 'cm2').val, 10000);
  close(perevestiPloshchad('1', 'cm2', 'mm2').val, 100);
  assert.equal(fmt(10000), '10\u00a0000');
});

test('тренажёр: >= 60 уникальных задач, разрешённые имена, нет длинного тире', () => {
  assert.ok(ZADACHI_TREN.length >= 60, `задач: ${ZADACHI_TREN.length}`);
  const qs = ZADACHI_TREN.map((x) => x[0]);
  assert.equal(new Set(qs).size, qs.length, 'повтор вопроса в тренажёре');

  const files = [
    'site/js/engine/plosch.js',
    'site/js/engine/plosch-slova.js',
    'site/js/plosch-stranica.js',
    'scripts/lib/plosch-nabor.mjs',
  ];
  for (const f of files) {
    const txt = readFileSync(f, 'utf8');
    assert.ok(!txt.includes('—'), `длинное тире в ${f}`);
  }
});

test('все импорты plosch-stranica.js существуют в plosch.js', async () => {
  const mod = await import('../site/js/engine/plosch.js');
  const src = readFileSync('site/js/plosch-stranica.js', 'utf8');
  const m = src.match(/import\s*\{([\s\S]*?)\}\s*from\s*'\.\/engine\/plosch\.js'/);
  assert.ok(m, 'не найден import из ./engine/plosch.js');
  const names = m[1].split(',').map((s) => s.trim()).filter(Boolean);
  for (const n of names) {
    assert.ok(n in mod, `экспорт ${n} отсутствует в plosch.js`);
  }
});
