"""Облегчает PDF: потоки страниц проходят через szhat-potok.mjs (короткие числа, слитые кривые) и сжимаются заново.
python -X utf8 -W ignore scripts/szhat-pdf.py proba|delo <процессов> <папка или pdf> ...
Нужны Python с PyMuPDF и Pillow. Обработанный файл помечен ключом KNLEG и второй раз не трогается.
Вид сверяется: до и после рисуются на 72 точки на дюйм, при заметной разнице файл не трогается."""
import re, sys, zlib, os, struct, subprocess, shutil
from multiprocessing import Pool
import fitz
from PIL import Image, ImageChops
fitz.TOOLS.mupdf_display_errors(False)
fitz.TOOLS.mupdf_display_warnings(False)
TUT = os.path.dirname(os.path.abspath(__file__))
NODE = shutil.which('node')
rab = None


class Slozhno(Exception):
    pass


def potok(t, baza):
    global rab
    if rab is None or rab.poll() is not None:
        rab = subprocess.Popen([NODE, os.path.join(TUT, 'szhat-potok.mjs')], stdin=subprocess.PIPE, stdout=subprocess.PIPE)
    rab.stdin.write(struct.pack('<Id', len(t), baza) + t)
    rab.stdin.flush()
    n = struct.unpack('<I', rab.stdout.read(4))[0]
    if n == 0xFFFFFFFF:
        m = struct.unpack('<I', rab.stdout.read(4))[0]
        raise Slozhno(rab.stdout.read(m).decode('utf8'))
    return rab.stdout.read(n)


def raznica(a, b):
    """доля точек, заметно отличающихся на листах 72 dpi"""
    hud = 0
    for i in range(a.page_count):
        p, q = (d[i].get_pixmap(dpi=72, colorspace=fitz.csGRAY) for d in (a, b))
        if (p.width, p.height) != (q.width, q.height):
            return 1
        if p.samples != q.samples:
            p, q = (Image.frombytes('L', (x.width, x.height), x.samples) for x in (p, q))
            g = ImageChops.difference(p, q).histogram()
            hud = max(hud, sum(g[90:]) / (p.width * p.height))
    return hud


def odin(arg):
    p, delo = arg
    byl = os.path.getsize(p)
    try:
        ish = open(p, 'rb').read()
        d = fitz.open(stream=ish, filetype='pdf')
        if d.xref_get_key(d.pdf_catalog(), 'KNLEG')[0] != 'null':
            return p, byl, byl, ''
        izm = 0
        for s in range(d.page_count):
            xs = d[s].get_contents()
            if len(xs) != 1:
                continue
            x = xs[0]
            raw, t = d.xref_stream_raw(x), d.xref_stream(x)
            n = potok(t, 1.0)
            q = zlib.compress(n, 9)
            if len(q) + 16 < len(raw):
                izm += len(raw) - len(q)
                d.update_stream(x, n)
        glify = set()
        for x in range(1, d.xref_length()):
            try:
                o = d.xref_object(x, compressed=True)
            except Exception:
                continue
            if '/Subtype/Type3' in o:
                cp = d.xref_get_key(x, 'CharProcs')
                src = d.xref_object(int(cp[1].split()[0]), compressed=True) if cp[0] == 'xref' else cp[1]
                glify |= {int(g) for g in re.findall(r'/\S+?\s*(\d+) 0 R', src)}
        for x in glify:
            raw, t = d.xref_stream_raw(x), d.xref_stream(x)
            n = potok(t, 0.06)
            q = zlib.compress(n, 9)
            if len(q) + 16 < len(raw):
                izm += len(raw) - len(q)
                d.update_stream(x, n)
        d.xref_set_key(d.pdf_catalog(), 'KNLEG', '1')
        dan = d.tobytes(garbage=3, deflate=True, deflate_images=False, deflate_fonts=False, use_objstms=1)
        if len(dan) > byl - 300:
            return p, byl, byl, ''
        r = raznica(fitz.open(stream=ish, filetype='pdf'), fitz.open(stream=dan, filetype='pdf'))
        if r > 0.0004:
            return p, byl, byl, 'вид изменился: %.4f' % r
        if delo:
            with open(p, 'wb') as h:
                h.write(dan)
        return p, byl, len(dan), ''
    except Slozhno as e:
        return p, byl, byl, str(e)
    except Exception as e:
        return p, byl, byl, 'ОШИБКА ' + repr(e)


if __name__ == '__main__':
    rezhim, n = sys.argv[1], int(sys.argv[2])
    vse = []
    for a in sys.argv[3:]:
        if os.path.isdir(a):
            for r, _, ff in os.walk(a):
                vse += [os.path.join(r, x) for x in ff if x.endswith('.pdf')]
        else:
            vse.append(a)
    vse.sort(key=lambda p: -os.path.getsize(p))
    A = B = 0
    papki, beda = {}, {}
    with Pool(n) as pool:
        for p, a, b, e in pool.imap_unordered(odin, [(p, rezhim == 'delo') for p in vse], chunksize=4):
            A += a
            B += b
            k = os.path.basename(os.path.dirname(p))
            u = papki.setdefault(k, [0, 0, 0])
            u[0] += a; u[1] += b; u[2] += 1
            if e:
                beda.setdefault(e[:18], []).append(p + '  ' + e)
            if len(vse) < 16:
                print(os.path.basename(p), a // 1024, '->', b // 1024, 'КБ', e)
    print('файлов', len(vse), 'было', round(A / 1e6, 1), 'стало', round(B / 1e6, 1), 'МБ')
    if len(papki) > 1:
        for k, u in sorted(papki.items(), key=lambda q: q[1][1] - q[1][0])[:25]:
            print('  %-34s %4d шт  %6.1f -> %6.1f' % (k, u[2], u[0] / 1e6, u[1] / 1e6))
    for e, l in beda.items():
        print('НЕ ТРОНУТО:', e, len(l), l[0], '|', os.path.basename(l[-1]))
