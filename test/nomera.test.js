// Раскраски по номерам: у каждого номера есть цвет, у каждого цвета — номер на листе, номера читаемы и внутри рисунка.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const DIR = new URL('../scripts/risunki/nomera/', import.meta.url);

test('по номерам: номера и цвета сходятся', () => {
  const files = readdirSync(DIR).filter((f) => f.endsWith('.json'));
  assert.equal(files.length, 24);
  for (const f of files) {
    const { w, h, ink, colors, nums } = JSON.parse(readFileSync(new URL(f, DIR), 'utf8'));
    assert.ok(ink.length > 1000 && colors.length >= 4 && colors.length <= 11, f);
    assert.equal(new Set(colors.map((c) => c.name)).size, colors.length, f);
    assert.ok(colors.every((c) => c.d && /^#[0-9a-f]{6}$/.test(c.hex) && c.name !== 'белый'), f);
    const used = new Set(nums.map((n) => n[3]));
    assert.deepEqual([...used].sort((a, b) => a - b), colors.map((_, i) => i + 1), `${f}: цвет без номера или номер без цвета`);
    for (const [x, y, size] of nums) assert.ok(x > 0 && x < w && y > 0 && y < h && size >= 11, `${f}: номер ${x},${y}`);
  }
});
