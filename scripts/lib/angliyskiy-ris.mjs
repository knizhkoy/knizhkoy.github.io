// Картинки к английским словам: из набора ребусов, из азбуки и десять своих. Поле 100 × 100, части как в alfavit-ris.mjs.
import { ABC } from '../../site/js/engine/angliyskiy.js';
import { RVSE } from './alfavit-ris.mjs';

const krug = (x, y, r) => `M${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}Z`;
const [KRASN, ZHELT, SIN, ZEL, ORANZH, FIOL, KORICH] = ['#e0354a', '#ffd34d', '#4a86cf', '#5aa845', '#f0932b', '#9b7fd1', '#b9824f'];
const LOSKUTY = [KRASN, ZHELT, SIN, ZEL, FIOL, ORANZH, ZHELT, SIN, KRASN, ZEL, ORANZH, FIOL, SIN, ZEL, KRASN, ZHELT];

const SVOI = {
  иглу: { x: [4, 96], ch: [
    { d: 'M6 82C6 42 26 22 50 22C74 22 94 42 94 82Z', c: '#dff0fb' },
    { d: 'M13 60H87M20 42H80M35 27V42M65 27V42M50 42V60M26 42V60M74 42V60' },
    { d: 'M32 86V68C32 56 40 50 50 50C60 50 68 56 68 68V86Z', c: '#c3e0f4' },
    { d: 'M39 86V70C39 62 44 58 50 58C56 58 61 62 61 70V86Z', c: '#3f5f80' },
    { d: 'M4 86H96' },
  ] },
  'воздушный змей': { x: [14, 88], ch: [
    { d: 'M40 62C46 72 30 78 40 88C46 94 58 92 62 98', lc: '#8a5a2e' },
    { d: 'M52 4L84 34L40 64L22 24Z', c: ZHELT },
    { d: 'M52 4L84 34L46 33Z', c: KRASN },
    { d: 'M22 24L46 33L40 64Z', c: SIN },
    { d: 'M34 70L26 66V75ZM34 70L42 65V74Z', c: KRASN }, { d: 'M42 89L35 84L34 93ZM42 89L50 85L49 95Z', c: ZEL },
  ] },
  апельсин: { x: [10, 90], ch: [
    { d: krug(50, 57, 38), c: '#ff9f2e' },
    { d: 'M50 19C56 6 70 4 80 9C74 20 62 24 50 19Z', c: ZEL },
    { d: 'M50 19V24M44 22L50 25L56 22' },
    { d: 'M24 46C27 38 33 32 40 30', lc: '#ffd9a6' },
    { d: 'M62 74H62.500M70 64H70.500M56 82H56.500M72 50H72.500', lc: '#c26a10' },
  ] },
  королева: { x: [14, 86], ch: [
    { d: 'M22 52C18 74 22 90 28 96H72C78 90 82 74 78 52Z', c: '#8a5a2e' },
    { d: 'M28 96C28 82 38 78 50 78C62 78 72 82 72 96Z', c: FIOL },
    { d: krug(50, 57, 24), c: '#ffdfc4' },
    { d: 'M27 48C36 50 46 44 50 38C54 44 64 50 73 48C72 36 62 30 50 30C38 30 28 36 27 48Z', c: '#8a5a2e' },
    { d: 'M28 32L24 8L38 20L50 4L62 20L76 8L72 32Z', c: ZHELT },
    { d: krug(50, 24, 3.500), c: KRASN }, { d: krug(36, 26, 2.500), c: SIN }, { d: krug(64, 26, 2.500), c: SIN },
    { d: krug(42, 58, 2.800), ch: true }, { d: krug(58, 58, 2.800), ch: true }, { d: krug(41.2, 57, 1), blik: true }, { d: krug(57.2, 57, 1), blik: true },
    { d: 'M44 68Q50 74 56 68', lc: KRASN },
    { d: krug(36, 66, 3), c: '#ffb3a8', cvet: true }, { d: krug(64, 66, 3), c: '#ffb3a8', cvet: true },
  ] },
  'лоскутное одеяло': { x: [8, 92], ch: [
    ...LOSKUTY.map((c, i) => ({ d: `M${10 + (i % 4) * 20} ${10 + Math.floor(i / 4) * 20}h20v20h-20Z`, c })),
    { d: 'M20 14V26M14 20H26M60 34V46M54 40H66M40 74V86M34 80H46M80 54V66M74 60H86' },
    { d: 'M6 6H94V94H6ZM10 10V90H90V10Z', c: '#fff4dc' },
  ] },
  моноцикл: { x: [18, 82], ch: [
    { d: krug(50, 68, 29), c: '#3d4450' }, { d: krug(50, 68, 22.500), c: '#eef2f6' },
    { d: 'M50 46V90M28 68H72M34 52L66 84M66 52L34 84' },
    { d: 'M46 68L47 20H53L54 68Z', c: KRASN },
    { d: krug(50, 68, 5.500), c: ZHELT },
    { d: 'M50 68L64 74M58 74H72V79H58ZM50 68L36 62M28 57H42V62H28Z', c: '#8a94a3' },
    { d: 'M30 10C36 6 44 12 50 12C56 12 64 6 70 10C74 14 68 22 58 21H42C32 22 26 14 30 10Z', c: '#6b4a34' },
  ] },
  вулкан: { x: [4, 96], ch: [
    { d: 'M42 30C30 26 30 12 42 12C44 2 60 2 62 11C74 10 76 26 62 30Z', c: '#c9ccd4' },
    { d: 'M4 92L36 36H66L96 92Z', c: '#8b6a55' },
    { d: 'M36 36H66L72 47C68 46 66 58 61 58C56 58 57 48 52 49C47 50 50 70 44 70C38 70 41 50 36 50C33 50 32 46 30 46Z', c: '#ff7a33' },
    { d: 'M46 34C44 26 48 20 50 14C54 20 58 26 56 34Z', c: '#ffd34d' },
    { d: 'M20 78L28 84M74 72L82 82M58 78L62 86' },
  ] },
  коробка: { x: [6, 94], ch: [
    { d: 'M14 40L50 52V94L14 80Z', c: '#d9a465' }, { d: 'M86 40L50 52V94L86 80Z', c: '#c58d4e' },
    { d: 'M14 40L50 28L86 40L50 52Z', c: '#8d6233' },
    { d: 'M14 40L50 52L40 66L4 52Z', c: '#e8ba80' }, { d: 'M86 40L50 52L60 66L96 52Z', c: '#e0ae70' },
    { d: 'M14 40L50 28L42 16L8 28ZM86 40L50 28L58 16L92 28Z', c: '#e8ba80' },
  ] },
  ксилофон: { x: [4, 96], ch: [
    { d: 'M10 30L90 40V48L10 40ZM10 70L90 60V52L10 60Z', c: KORICH },
    ...[KRASN, ORANZH, ZHELT, ZEL, SIN, FIOL].map((c, i) => ({ d: `M${10 + i * 14} ${20 + i * 3}h10v${60 - i * 6}h-10Z`, c })),
    { d: 'M52 92L84 66M84 66L86 68', lc: '#8a5a2e' }, { d: krug(86, 64, 5), c: KRASN },
    { d: 'M20 94L48 72', lc: '#8a5a2e' }, { d: krug(50, 70, 5), c: SIN },
  ] },
  молния: { x: [26, 74], ch: [
    { d: 'M28 4H46V40L30 96H28ZM72 4H54V40L70 96H72Z', c: SIN },
    { d: 'M46 8H52V12H46ZM48 14H54V18H48ZM46 20H52V24H46ZM48 26H54V30H48ZM46 32H52V36H46Z', c: '#c9d3dc' },
    { d: 'M44 50L36 80M56 50L64 80' },
    { d: 'M42 36H58V48C58 52 54 54 50 54C46 54 42 52 42 48Z', c: ZHELT },
    { d: 'M47 54H53V72C53 76 47 76 47 72Z', c: ZHELT },
  ] },
};
const VSE = { ...RVSE, ...SVOI };
/** Русские подписи картинок в наборе ребусов: там слово другое. */
const KLYUCHI = {};
export const kart = (ru) => KLYUCHI[ru] ?? ru;
export const R = Object.fromEntries(ABC.flatMap((q) => q.slova).map(({ ru }) => { if (!VSE[kart(ru)]) throw new Error(`нет картинки «${ru}»`); return [ru, VSE[kart(ru)]]; }));
export const SVOI_EN = SVOI;
export const RVSE_EN = VSE;
