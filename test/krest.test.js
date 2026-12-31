import test from 'node:test';
import assert from 'node:assert/strict';
import {
  drugoy,
  hodII,
  izStroki,
  liniyaPobedy,
  novoePole,
  podschetPartiy3x3,
  razbor3x3,
  sdelatHod,
  skolkoLiniy,
  srazuPobeda,
  statusIgry,
} from '../site/js/engine/krest.js';
import { VOPROSY_TRENAZHER, ZADACHI_VYIGRYSH } from '../site/js/engine/krest-slova.js';

const bruteLines = (r, k) => {
  let n = 0;
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let i = 0; i < r; i++) {
    for (let j = 0; j < r; j++) {
      for (const [dr, dc] of dirs) {
        const ei = i + (k - 1) * dr;
        const ej = j + (k - 1) * dc;
        if (ei >= 0 && ei < r && ej >= 0 && ej < r) n++;
      }
    }
  }
  return n;
};

test('число выигрышных линий совпадает с перебором отрезков', () => {
  for (const [r, k] of [[3, 3], [4, 4], [5, 5], [6, 5], [7, 5], [10, 5], [15, 5], [20, 5], [4, 3]]) {
    assert.equal(skolkoLiniy(r, k), bruteLines(r, k), `поле ${r}×${r}, ${k} в ряд`);
  }
});

test('победа по горизонтали, вертикали, диагонали и ничья', () => {
  assert.equal(statusIgry(izStroki('XXX/OO./...').pole, 3, 3).pobeditel, 'X');
  assert.equal(statusIgry(izStroki('O../OX./O.X').pole, 3, 3).pobeditel, 'O');
  assert.equal(statusIgry(izStroki('X../.X./..X').pole, 3, 3).pobeditel, 'X');
  assert.equal(statusIgry(izStroki('..O/.O./O..').pole, 3, 3).pobeditel, 'O');
  assert.equal(statusIgry(izStroki('XOX/XOO/OXX').pole, 3, 3).pobeditel, 'nichya');
  assert.equal(statusIgry(izStroki('XOX/XOO/OX.').pole, 3, 3).konec, false);
});

test('перевёрнутые крестики-нолики меняют победителя', () => {
  const st = statusIgry(izStroki('XXX/OO./...').pole, 3, 3, 'perevernutaya');
  assert.equal(st.konec, true);
  assert.equal(st.pobeditel, 'O');
});

test('режим «три фишки» убирает самый старый знак на четвёртом ходе игрока', () => {
  let pole = novoePole(3);
  let och = { X: [], O: [] };
  const moves = [
    [0, 'X'], [4, 'O'],
    [1, 'X'], [3, 'O'],
    [5, 'X'], [8, 'O'],
    [6, 'X'], // 4-й ход крестиков: должен убрать клетку 0
  ];
  let last;
  for (const [idx, h] of moves) {
    last = sdelatHod(pole, och, idx, h, 'tri');
    pole = last.pole;
    och = last.ochered;
  }
  assert.equal(last.ubrano, 0);
  assert.equal(pole[0], '');
  assert.equal(pole[6], 'X');
  assert.equal(pole.filter((x) => x === 'X').length, 3);
  assert.equal(pole.filter((x) => x === 'O').length, 3);
});

test('полный перебор партий 3 × 3: 255 168 партий и 5 478 позиций', () => {
  const c = podschetPartiy3x3();
  assert.equal(c.vsego, 255168);
  assert.equal(c.pobX, 131184);
  assert.equal(c.pobO, 77904);
  assert.equal(c.nich, 46080);
  assert.equal(c.pozicii, 5478);
  assert.equal(c.bezKonca, 4520);
});

test('сильный ИИ на 3 × 3 не проигрывает ни за X, ни за O (полный обход дерева)', () => {
  const proverit = (aiZnak) => {
    function obhod(pole, hod) {
      const st = statusIgry(pole, 3, 3, 'obychnaya');
      if (st.konec) {
        assert.notEqual(st.pobeditel, drugoy(aiZnak), `ИИ за ${aiZnak} проиграл на ${pole.join('')}`);
        return;
      }
      if (hod === aiZnak) {
        const idx = hodII([...pole], 3, 3, hod, 'silnyy', 'obychnaya', null, () => 0);
        assert.equal(pole[idx], '', 'ИИ выбрал занятую клетку');
        const next = [...pole];
        next[idx] = hod;
        obhod(next, drugoy(hod));
      } else {
        for (let i = 0; i < 9; i++) {
          if (pole[i]) continue;
          const next = [...pole];
          next[i] = hod;
          obhod(next, drugoy(hod));
        }
      }
    }
    obhod(novoePole(3), 'X');
  };
  proverit('X');
  proverit('O');
});

test('разбор пустых клеток 3 × 3 верно помечает победу, ничью и проигрыш', () => {
  const r = razbor3x3(izStroki('XX./OO./...').pole, 'X', 'obychnaya');
  const winCell = r.find((x) => x.idx === 2);
  assert.equal(winCell.slovo, 'победа');
  assert.equal(winCell.ocenka, 1);
  const rLose = razbor3x3(izStroki('XX./OO./...').pole, 'O', 'obychnaya');
  const blockWin = rLose.find((x) => x.idx === 5);
  assert.equal(blockWin.slovo, 'победа');
});

test('большое поле 15 × 15: ИИ отвечает быстро, выигрывает и закрывает угрозу', () => {
  const p = novoePole(15);
  // 4 крестика подряд -> ИИ за X обязан добить 5-й
  for (let c = 5; c < 9; c++) p[7 * 15 + c] = 'X';
  p[6 * 15 + 5] = 'O';
  const t0 = Date.now();
  const winMove = hodII([...p], 15, 5, 'X', 'silnyy', 'obychnaya', null, () => 0);
  const dt = Date.now() - t0;
  assert.ok(dt < 1000, `ход занял ${dt} мс`);
  assert.ok(winMove === 7 * 15 + 4 || winMove === 7 * 15 + 9);

  // ИИ за O обязан заблокировать 4 крестика
  const pBlock = novoePole(15);
  pBlock[7 * 15 + 4] = 'O';
  for (let c = 5; c < 9; c++) pBlock[7 * 15 + c] = 'X';
  const blockMove = hodII([...pBlock], 15, 5, 'O', 'silnyy', 'obychnaya', null, () => 0);
  assert.equal(blockMove, 7 * 15 + 9);
});

test('40 задач «Найди выигрыш»: без повторов и с единственным решением', () => {
  assert.equal(ZADACHI_VYIGRYSH.length, 40);
  const seen = new Set();
  for (const z of ZADACHI_VYIGRYSH) {
    assert.ok(!seen.has(z.pole), `повтор позиции: ${z.pole}`);
    seen.add(z.pole);
    const { pole, razmer } = izStroki(z.pole);
    assert.equal(razmer, z.razmer);
    assert.equal(liniyaPobedy(pole, z.razmer, z.nado), null);
    assert.equal(pole[z.otvet], '');
    if (z.razmer === 3) {
      const r = razbor3x3(pole, z.hod, 'obychnaya');
      if (z.uroven === 1) {
        const imm = r.filter((x) => srazuPobeda(pole, 3, 3, x.idx, z.hod));
        assert.equal(imm.length, 1, `не единственная победа в 1 ход: ${z.pole}`);
        assert.equal(imm[0].idx, z.otvet);
      } else {
        const wins = r.filter((x) => x.ocenka === 1);
        assert.equal(wins.length, 1, `не единственный выигрышный ход: ${z.pole}`);
        assert.equal(wins[0].idx, z.otvet);
      }
    } else {
      const imm = [];
      for (let i = 0; i < pole.length; i++) {
        if (srazuPobeda(pole, z.razmer, z.nado, i, z.hod)) imm.push(i);
      }
      assert.equal(imm.length, 1, `не единственная победа 5 в ряд: ${z.pole}`);
      assert.equal(imm[0], z.otvet);
    }
  }
});

test('тренажёр: не меньше 50 уникальных вопросов, ровно один верный ответ', () => {
  assert.ok(VOPROSY_TRENAZHER.length >= 50);
  const seen = new Set();
  for (const q of VOPROSY_TRENAZHER) {
    assert.ok(!seen.has(q.vopros), `повтор вопроса: ${q.vopros}`);
    seen.add(q.vopros);
    assert.equal(q.v.length, 3);
    assert.equal(q.v.filter((x) => x.verno).length, 1);
  }
});

test('разрешённые имена в вопросах тренажёра', () => {
  const zapret = ['Вася', 'Саша', 'Дима', 'Аня', 'Маша', 'Юра', 'Таня', 'Настя', 'Иван', 'Алиса', 'Боб'];
  const all = JSON.stringify(VOPROSY_TRENAZHER) + JSON.stringify(ZADACHI_VYIGRYSH);
  for (const im of zapret) {
    assert.ok(!all.includes(im), `найдено запрещённое имя ${im}`);
  }
});
