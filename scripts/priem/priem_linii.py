# -*- coding: utf-8 -*-
"""Приёмка работы авторов. У каждого своя линия (ветка), список – linii.json. Запускает .github/workflows/priem.yml;
эта папка всегда берётся из main, не из линий.

  priem_linii.py sobrat      взять новое из линий, проверить, собрать один общий выпуск и положить в ветку priem
  priem_linii.py vypustit    полные проверки прошли: priem → main, main → линии
  priem_linii.py otkaz       полные проверки не прошли: причину – в линии

Из линий ничего не запускается: файлы оттуда – только данные. Ответ автору – vedenie/<линия>/OTVETY.md в его линии."""
import hashlib, json, os, re, shutil, subprocess, sys, tempfile, urllib.request
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8', line_buffering=True)
T = Path(__file__).resolve().parent
KN = T.parent.parent
PDF = KN.parent / 'knizhkoy-pdf'
VREM = Path(tempfile.gettempdir()) / 'priem'
MSK = timezone(timedelta(hours=3))
SEYCHAS = datetime.now(MSK)
NODE = shutil.which('node')
LINII = json.loads((T / 'linii.json').read_text('utf-8'))
ZANYATO = 'vedenie/ZANYATO.md'
OTVETY = lambda liniya: f'vedenie/{liniya}/OTVETY.md'
SREDA = {**os.environ, 'KN': KN.as_posix() + '/', 'SBORKA': (T / 'sborka').as_posix() + '/', 'PYTHONIOENCODING': 'utf-8', 'NODE_NO_WARNINGS': '1', 'PORT': '8917'}
SLUG = r'[a-z0-9]+(?:-[a-z0-9]+)*'
# Эти файлы собирает сама программа, или от них зависит адрес и доступ к сайту
NELZYA = re.compile(r'site/(?:sw\.js|robots\.txt|sitemap\.xml|CNAME|\.nojekyll|yandex_\w+\.html|[0-9a-f]{32}\.txt|manifest\.webmanifest|shablony/katalog\.json|vendor/.*|fonts/.*)')
RASSHIRENIYA = {'.html': 400, '.js': 700, '.css': 300, '.webp': 300, '.jpg': 400, '.png': 400, '.svg': 100, '.json': 300, '.pdf': 3000}


class Otkaz(Exception):
    """strany – страницы, из-за которых отказ; остальные ни при чём"""
    def __init__(self, slova, strany=()):
        super().__init__(slova)
        self.strany = set(strany)


def zapusk(slova, mozhno=(0,), srok=1800, vhod=None, syroe=False, papka=KN):
    r = subprocess.run([str(x) for x in slova], cwd=papka, env=SREDA, capture_output=True, timeout=srok, input=vhod)
    if r.returncode not in mozhno:
        raise RuntimeError(f"{' '.join(map(str, slova[:6]))}: код {r.returncode}\n{(r.stdout + r.stderr).decode('utf-8', 'replace')[-2500:]}")
    if syroe:
        return r.stdout
    return r.returncode, (r.stdout + b'\n' + r.stderr).decode('utf-8', 'replace').strip()


def git(*slova, **k):
    return zapusk(['git', '-c', 'core.quotepath=false', *slova], **k)[1]


def fajl(kommit, put):
    """Содержимое файла в коммите или None"""
    r = subprocess.run(['git', 'cat-file', 'blob', f'{kommit}:{put}'], cwd=KN, capture_output=True)
    return None if r.returncode else r.stdout


def otlichiya(a, b):
    """путь → A, M или D"""
    ch = zapusk(['git', 'diff', '--name-status', '--no-renames', '-z', a, b], syroe=True).decode('utf-8').split('\0')
    return dict(zip(ch[1::2], ch[0::2]))


def vyhod(**k):
    for a, b in k.items():
        print(f'{a}={b}')
        if os.environ.get('GITHUB_OUTPUT'):
            with open(os.environ['GITHUB_OUTPUT'], 'a', encoding='utf-8') as f:
                f.write(f'{a}={b}\n')


# ───────── ответ автору
def v_liniyu(liniya, derevo, soobshchenie, *roditeli):
    """Новый коммит в линии из готового дерева. Автор успел записать своё – отправка откажет (RuntimeError), нужно взять свежее и повторить"""
    k = zapusk(['git', 'commit-tree', derevo, *[x for r in roditeli for x in ('-p', r)], '-F', '-'], vhod=soobshchenie.encode('utf-8'), syroe=True).decode().strip()
    git('push', '-q', 'origin', f'{k}:refs/heads/{liniya}')
    return k


def derevo_s(osnova, zameny):
    """Дерево коммита osnova с заменами: путь → байты или None (убрать)"""
    ind = VREM / 'index-dot'
    ind.unlink(missing_ok=True)
    sreda = {**SREDA, 'GIT_INDEX_FILE': str(ind)}

    def g(*s, vhod=None):
        return subprocess.run(['git', *s], cwd=KN, env=sreda, input=vhod, capture_output=True, check=True).stdout
    g('read-tree', osnova)
    stroki = []
    for put, b in zameny.items():
        if b is None:
            stroki.append(f'0 {"0" * 40}\t{put}')
        else:
            stroki.append(f"100644 {g('hash-object', '-w', '--stdin', vhod=b).decode().strip()}\t{put}")
    if stroki:
        g('update-index', '-z', '--index-info', vhod=('\0'.join(stroki) + '\0').encode('utf-8'))
    return g('write-tree', '--missing-ok').decode().strip()


def otvetit(liniya, dot, stroki, shapka):
    """Свежий ответ сверху, хранится последних двадцать"""
    prezhnee = (fajl(dot, OTVETY(liniya)) or b'').decode('utf-8', 'replace')
    bloki = re.split(r'(?m)^(?=## )', prezhnee)[1:]
    nov = f'## {SEYCHAS:%d.%m.%Y %H:%M} – {shapka}\nПроверено до записи {dot[:12]}.\n' + '\n'.join(stroki)[:12000] + '\n\n'
    return ('# Ответы программы приёмки\nПишет программа, руками не менять. Свежее – сверху.\n\n' + nov + ''.join(bloki[:19])).encode('utf-8')


def svezhaya(liniya):
    """Взять линию с GitHub заново: проверка идёт долго, автор тем временем пишет"""
    git('fetch', '-q', 'origin', f'+refs/heads/{liniya}:refs/remotes/origin/{liniya}')
    return kommit_linii(liniya)


def zapisat_otvet(liniya, proveren, otvet, shapka, dop=None):
    """Ответ – поверх самой свежей записи автора. proveren – запись, которую проверяли"""
    for _ in range(5):
        dot = svezhaya(liniya)
        b = otvetit(liniya, dot, otvet, shapka + (', есть непроверенное' if dot != proveren else '')).replace(f'до записи {dot[:12]}'.encode(), f'до записи {proveren[:12]}'.encode(), 1)
        try:
            return v_liniyu(liniya, derevo_s(dot, {OTVETY(liniya): b, **(dop or {})}), 'Приёмка: ответ', dot)
        except RuntimeError as e:
            print(f'{liniya}: пока писали ответ, линия ушла вперёд, повтор.', str(e).split('\n')[0])
    print(f'::error::{liniya}: ответ записать не удалось, остальное идёт дальше')
    return ''


def verh(liniya, dot):
    """Заголовок последнего ответа"""
    return (re.split(r'(?m)^(?=## )', (fajl(dot, OTVETY(liniya)) or b'').decode('utf-8', 'replace')) + [''])[1].split('\n')[0]


def uzhe_provereno(liniya, dot):
    """После последнего ответа в линию никто ничего не писал"""
    return git('log', '-1', '--format=%an', dot) == 'Приёмка' and 'есть непроверенное' not in verh(liniya, dot)


# ───────── правки прежних страниц
KOD = [(r'\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon', 'обращение в сеть'), (r'\beval\s*\(|new\s+Function|\.constructor\b', 'исполнение строки'), (r'document\.(?:cookie|write)', 'cookie или document.write'),
       (r'importScripts|serviceWorker', 'служебный работник'), (r'geolocation|getUserMedia|clipboard\.read', 'доступ к устройству'), (r'\(\?<[=!]', 'просмотр назад: старые телефоны не понимают'),
       (r'createElement\(\s*[\'"](?:script|iframe|form)', 'создаёт скрипт, рамку или форму'), (r'(?:window|self|globalThis|document|top|parent)\s*\[', 'обращение по имени в скобках'),
       (r'\batob\b|fromCharCode', 'спрятанный текст'), (r'location\s*=|location\.(?:assign|replace|href\s*=)|window\.open\b', 'уводит на другую страницу'), (r'postMessage', 'разговор с другим окном'),
       (r'mc\.yandex|metrika|googletagmanager|gtag\(', 'счётчик')]
RAZMETKA = [(r'<(?:iframe|object|embed|form|base)\b', 'рамка или форма'), (r'<[^>]*\son[a-z]+\s*=', 'обработчик в разметке'), (r'javascript:', 'ссылка javascript:'), (r'http-equiv|noindex', 'запрет индексации или перенаправление')]


def adresa(t):
    return {x.lower() for x in re.findall(r'(?:https?:)?//([a-z0-9.-]+\.[a-z0-9-]{2,})', t, re.I)} - {'xn--f1adebcpk.xn--p1ai', 'www.w3.org', 'schema.org'}


def scripty(t):
    """Скрипты страницы: адреса и содержимое, кроме данных для поиска"""
    return Counter((re.sub(r'\s+', ' ', a).strip(), re.sub(r'\s+', '', telo)) for a, telo in re.findall(r'<script([^>]*)>(.*?)</script', t, re.S | re.I) if 'ld+json' not in a)


def proverit_pravku(put, bylo, stalo, beda):
    r = Path(put).suffix
    if r not in RASSHIRENIYA or len(stalo) > RASSHIRENIYA[r] * 1024:
        return beda.append(f'{put}: такой файл не принимаем или он больше {RASSHIRENIYA.get(r, 0)} КБ')
    if r in ('.webp', '.jpg', '.png', '.pdf'):
        nach = {'.webp': b'RIFF', '.jpg': b'\xff\xd8', '.png': b'\x89PNG', '.pdf': b'%PDF-'}[r]
        if not stalo.startswith(nach) or (r == '.pdf' and re.search(rb'/(JavaScript|Launch|EmbeddedFile|OpenAction)\b', stalo)):
            beda.append(f'{put}: внутри не то, что обещает имя, или файл испорчен при записи')
        return None
    try:
        b, t = (bylo or b'').decode('utf-8'), stalo.decode('utf-8')
    except UnicodeDecodeError:
        return beda.append(f'{put}: не UTF-8')
    for h in sorted(adresa(t) - adresa(b)):
        beda.append(f'{put}: новый чужой адрес {h}')
    for vyr, chto in KOD + (RAZMETKA if r in ('.html', '.svg') else []):
        if len(re.findall(vyr, t, re.I)) > len(re.findall(vyr, b, re.I)):
            beda.append(f'{put}: добавлено – {chto}')
    if r == '.html':
        for (a, telo), _ in (scripty(t) - scripty(b)).items():
            if telo or not re.search(rf'src="(?:\.\./)*js/[\w/-]+\.js"', a):
                beda.append(f'{put}: новый скрипт в странице: {a[:80]}')
        for vyr, chto in ((r'<link rel="canonical" href="[^"]*"', 'canonical'), (r'<script type="importmap">.*?</script>', 'importmap')):
            if bylo is not None and re.findall(vyr, b, re.S) != re.findall(vyr, t, re.S):
                beda.append(f'{put}: изменён {chto}')
        if '—' in t and '—' not in b:
            beda.append(f'{put}: длинное тире, у нас короткое «–»')
    if r == '.css' and len(re.findall(r'url\(|@import', t)) > len(re.findall(r'url\(|@import', b)):
        beda.append(f'{put}: в стилях новая ссылка на файл')
    return None


def osoboe():
    """То же выражение, что у проверки пакетов"""
    return re.compile(re.search(r"OSOBOE = re\.compile\(r'(.*?)', re\.I\)", (T / 'proverit_paket.py').read_text('utf-8'))[1], re.I)


def osobaya(t, vyr):
    glavnoe = re.sub(r'<[^>]+>', ' ', re.sub(r'<(script|style)[^>]*>.*?</\1>', '', (re.findall(r'<main.*?</main>', t, re.S) or [''])[0], flags=re.S))
    shapka = ' '.join(re.findall(r'<title>([^<]*)', t) + re.findall(r'name="description" content="([^"]*)', t))
    return bool(vyr.search(shapka)) or len(vyr.findall(glavnoe)) > 5


def slit(put, osnova, dot, seychas):
    """Правка Дота поверх сегодняшнего файла. None – не сошлось"""
    bylo, nov, tut = fajl(osnova, put), fajl(dot, put), fajl(seychas, put)
    if tut == bylo or tut == nov:
        return nov
    if tut is None or bylo is None or b'\0' in nov[:4000]:
        return None
    L = []
    for i, x in enumerate((tut, bylo, nov)):
        f = VREM / f'slit{i}'
        f.write_bytes(x)
        L.append(f)
    r = subprocess.run(['git', 'merge-file', '-p', *map(str, L)], cwd=KN, capture_output=True)
    return r.stdout if r.returncode == 0 else None


# ───────── сборка
def karta_na_mesto(put, b):
    """importmap.json хранит карту строкой, и её вписывают в страницу прямо в кавычках. Та же самая карта – снимаем кавычки"""
    if not put.endswith('.html') or b is None:
        return b
    nado = json.loads((T / 'importmap.json').read_text('utf-8'))

    def snyat(m):
        try:
            t = json.loads(m[2])
        except ValueError:
            return m[0]
        return m[1] + nado.encode() + m[3] if isinstance(t, str) and re.sub(r'\s', '', t) == re.sub(r'\s', '', nado) else m[0]
    return re.sub(rb'(<script type="importmap">)\s*(".*?")\s*(</script>)', snyat, b, flags=re.S)


def stil_na_mesto(put, b):
    """Всё между отметками head-extras sync-layout.js пишет заново: стиль страницы, подключённый там, пропал бы. Ставим его перед отметкой"""
    if not put.endswith('.html') or b is None:
        return b
    do, metka, posle = b.partition(b'<!-- head-extras -->')
    shapka, konec, telo = posle.partition(b'<!-- /head-extras -->')
    stili = re.findall(rb'<link rel="stylesheet" href="[^"]*">', shapka)
    if not konec or not stili:
        return b
    for s in stili:
        shapka = re.sub(re.escape(s) + rb'\r?\n?', b'', shapka)
    return do + b''.join(s + b'\n' for s in stili if s not in do) + metka + shapka + konec + telo


def razobrat(osnova, dot):
    """Что изменилось в dot: пакеты по ключам, правки, отложенное, лишнее"""
    izm = otlichiya(osnova, dot)
    pakety, pravki, otlozheno, beda, vzyato = {}, {}, [], [], set()
    for put in izm:
        m = re.fullmatch(r'podklyuchenie/([a-z][a-z0-9]{2,15})\.json', put)
        if m and izm[put] != 'D':
            try:
                papki = {str(z['papka']) for z in json.loads(fajl(dot, put))}
                assert papki and all(re.fullmatch(SLUG, p) for p in papki)
            except (ValueError, KeyError, TypeError, AssertionError):
                beda.append(f'{put}: не читается, нужен список страниц с полем papka')
                continue
            vyr = '|'.join(map(re.escape, sorted(papki, key=len, reverse=True)))
            k = re.escape(m[1])
            svoi = re.compile(rf'site/shablony/(?:{vyr})/[^/]+|pdf/(?:{vyr})/[^/]+|proverka/otvety-(?:{vyr})\.json|site/og/shablony-(?:{vyr})\.jpg|site/js/(?:engine/)?{k}(?:-[a-z0-9-]+)?\.js|site/css/{k}\.css|podklyuchenie/{k}\.json')
            pakety[m[1]] = [p for p in izm if izm[p] == 'A' and svoi.fullmatch(p)] + ([put] if izm[put] != 'A' else [])
            vzyato |= set(pakety[m[1]])
    for put, vid in izm.items():
        if put in vzyato or put.startswith(('vedenie/', 'ishodniki/')):
            continue
        if re.fullmatch(r'(?:proverka|podklyuchenie|pdf)/.+', put) and vid == 'D' and put not in ('pdf',):
            pravki[put] = vid
        elif re.fullmatch(rf'proverka/otvety-{SLUG}\.json', put):
            continue                                          # ответы к правкам прежних страниц: автору на память, сайту не нужны
        elif not put.startswith(('site/', 'pdf/')):
            (otlozheno if not put.startswith(('podklyuchenie/', 'proverka/')) else beda).append(put if not put.startswith(('podklyuchenie/', 'proverka/')) else f'{put}: не относится ни к одной новой странице')
        elif NELZYA.fullmatch(put):
            beda.append(f'{put}: этот файл ведёт программа, верни его как в main')
        elif vid == 'A' and re.match(rf'site/shablony/({SLUG})/index\.html$', put):
            beda.append(f'{put}: новая страница без карточки podklyuchenie/<ключ>.json')
        else:
            pravki[put] = vid
    return izm, pakety, pravki, otlozheno, beda


def papka_paketa(liniya, dot, klyuch, spisok):
    """Файлы одного пакета – в новую пустую папку, опись считаем сами"""
    p = VREM / 'paket' / klyuch
    shutil.rmtree(p, ignore_errors=True)
    opis = []
    for put in sorted(spisok):
        b = karta_na_mesto(put, fajl(dot, put))
        f = p / put
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_bytes(b)
        opis.append((put, b))
    zapiska = fajl(dot, f'vedenie/{liniya}/zapiski/{klyuch}.md') or b''
    (p / 'zapiska.md').write_bytes(zapiska)
    opis.append(('zapiska.md', zapiska))
    (p / 'opis.txt').write_text(''.join(f'{hashlib.sha256(b).hexdigest()}  {a}\n' for a, b in opis), 'utf-8', newline='\n')
    return p


def proverit_paket(p, zanyatye, ryadom=()):
    S = {'papki': sorted(zanyatye), 'ryadom': sorted(ryadom), 'fajly': [f.relative_to(KN).as_posix() for d in ('js', 'css', 'vendor', 'fonts', 'icons') for f in (KN / 'site' / d).rglob('*') if f.is_file()] + ['site/manifest.webmanifest'],
         'importmap': json.loads((T / 'importmap.json').read_text('utf-8'))}
    spiski = VREM / f'spiski-{p.name}.json'
    spiski.write_text(json.dumps(S), 'utf-8')
    kod, o = zapusk([sys.executable, '-I', '-X', 'utf8', T / 'proverit_paket.py', p, spiski], (0, 1, 2), papka=VREM)
    kod2, o2 = zapusk([sys.executable, '-I', '-X', 'utf8', T / 'listy.py', p], (0, 1), papka=VREM)
    plohie = [x[6:].strip() for x in (o + '\n' + o2).split('\n') if x.startswith('ОШИБКА')]
    if kod == 1 or kod2 or plohie:
        raise Otkaz('\n'.join(plohie) or (o + o2)[-1500:])
    return kod == 2


def vernut(k):
    git('reset', '-q', '--hard', k)
    git('clean', '-qfd', '-e', 'node_modules')


def svoi_shagi(nov, pravl, proshli):
    """Шаги «proverka» новых страниц и проверки сайта, где названа правленая страница, – те же, что в конце остановили бы весь выпуск. Не прошёл – ждёт одна страница"""
    spec = (KN / 'e2e/site.spec.js').read_text('utf-8')
    imena = {m[1].replace("\\'", "'"): m[2] for m in re.finditer(rf"test\('(школьная страница: (?:[^'\\\n]|\\.)*)', async[^\n]*\n  await page\.goto\('shablony/({SLUG})/'", spec)}
    zhdut = {n: {p} for n, p in imena.items() if p in nov and f'~{p}' not in proshli}
    for m in re.finditer(r"^test\('((?:[^'\\\n]|\\.)*)', async.*?^\}\);", spec, re.M | re.S):
        if strany := {p for p in re.findall(rf'shablony/({SLUG})/', m[0]) if p in pravl}:
            if any(f'~{p}' not in proshli for p in strany):
                zhdut[m[1].replace("\\'", "'")] = strany
    if not zhdut:
        return
    o = zapusk([NODE, 'node_modules/@playwright/test/cli.js', 'test', '--reporter=json', '-g', '(?:' + '|'.join(map(re.escape, zhdut)) + ')$'], (0, 1), 3600, syroe=True).decode('utf-8', 'replace')
    otchet = json.loads(o[o.index('{'):])
    plohie, upali = {}, set()

    def obhod(s):
        for x in s.get('specs', []):
            if not x['ok'] and x['title'] in zhdut:
                e = next((r['error'].get('message', '') for z in x['tests'] for r in z['results'] if r.get('error')), 'не прошла')
                e = re.sub(r'\s+', ' ', re.sub(r'\x1b\[[0-9;]*m', '', e))[:330]
                vse = zhdut[x['title']]
                upali.add(x['title'])
                for p in {p for p in vse if f'shablony/{p}/' in e} or vse:
                    plohie[p] = (f'проверка сайта «{x["title"]}»: ' if p in pravl else '') + e
        for x in s.get('suites', []):
            obhod(x)
    for s in otchet['suites']:
        obhod(s)
    if not plohie and (otchet.get('errors') or not otchet['stats']['expected']):
        raise RuntimeError(f"проверки новых страниц не запустились: {str(otchet.get('errors'))[:800]}")
    # Упавшая проверка до остальных своих страниц не дошла: без виноватой она пройдёт ещё раз
    proshli.update({f'~{p}' for s in zhdut.values() for p in s} - {f'~{p}' for n in upali for p in zhdut[n]})
    if plohie:
        raise Otkaz('проверки в браузере не прошли. Для шагов «proverka»: текст в шаге zhdat должен дословно быть внутри указанного блока:\n' + '\n'.join(f'{p}: {e}' for p, e in sorted(plohie.items())), plohie)


def shagi(nov, pravl, est_pakety, proshli):
    """Сборка каталога и быстрые проверки доверенными программами. proshli – страницы, которые браузер уже посмотрел"""
    def shag(slova, chto, srok=1800):
        kod, o = zapusk([NODE, *slova], (0, 1), srok)
        if kod:
            plohie = [x for x in o.split('\n') if re.match(r'\s*(ОШИБКА|запрос «|not ok|error:|\+ |- )', x)]
            strany = [m[1] for x in plohie if (m := re.match(rf'ОШИБКА\s+({SLUG}): ', x) or re.search(rf'новая страница ({SLUG})/', x))]
            # Хоть одна ошибка без имени страницы – виноват неизвестно кто
            raise Otkaz(f'{chto}:\n' + ('\n'.join(plohie) or o)[:6000], strany if len(strany) == len(plohie) else ())
        return o
    if est_pakety:
        shag([T / 'sborka/podkl-paket.mjs'], 'карточка подключения не подошла')
        (VREM / 'novye.txt').write_text(' '.join(nov), 'utf-8')
        shag([T / 'sborka/vynos-spisok.mjs', VREM / 'novye.txt'], 'список листов не собрался')
    shag(['scripts/vynesti-pdf.mjs'], 'листы не встали на место')
    shag(['scripts/sync-layout.js'], 'общая шапка не собралась')
    shag(['scripts/make-katalog.mjs'], 'каталог не собрался')
    o = shag([T / 'sborka/ozhidaniya.mjs', *nov], 'поиск по сайту испортился, сузьте слова в «poisk» и «razdely»')
    # Те же две проверки, что в конце остановили бы весь выпуск: здесь из-за них ждёт одна страница
    kod, t = zapusk([NODE, '--test', '--test-skip-pattern=поиск находит', 'test/links.test.js', 'test/katalog.test.js'], (0, 1))
    if kod:
        plohie = sorted({x.strip()[:400] for x in t.split('\n') if re.search(r'нет (?:файла для|якоря) «|AssertionError.*\{"u":', x)})
        strany = {m for x in plohie for m in re.findall(rf"shablony/({SLUG})/index\.html: нет|\"i\":\"({SLUG})/", x) for m in m if m}
        raise Otkaz('ссылки или каталог листов:\n' + ('\n'.join(plohie) or t[-3000:]), strany & {*nov, *pravl})
    smotret = [p for p in [*nov, *[f'={p}' for p in pravl]] if p not in proshli]
    otkazy = []
    try:
        svoi_shagi(nov, pravl, proshli)
    except Otkaz as e:
        otkazy.append(e)
    with ThreadPoolExecutor(4) as vse:
        zadachi = [(c, vse.submit(shag, [T / 'glaza.mjs', KN, VREM / 'snimki', *c], 'в браузере', 3600)) for c in (smotret[i::4] for i in range(4)) if c]
        for chast, r in zadachi:
            try:
                r.result()
                proshli.update(chast)
            except Otkaz as e:
                otkazy.append(e)
                if e.strany:
                    proshli.update(p for p in chast if p.lstrip('=') not in e.strany)
    if otkazy:
        raise Otkaz('\n'.join(map(str, otkazy)), set().union(*(e.strany for e in otkazy)) if all(e.strany for e in otkazy) else ())
    return [x[7:].strip() for x in o.split('\n') if x.startswith('ЗАМЕТКА')]


def ssylki(p):
    """Страницы сайта, на которые ссылается пакет"""
    s = set()
    for f in p.rglob('*.html'):
        s |= set(re.findall(rf'href="(?:\.\./|(?:https://xn--f1adebcpk\.xn--p1ai)?/shablony/)({SLUG})/', f.read_text('utf-8')))
    for f in p.glob('podklyuchenie/*.json'):
        s |= {str(x) for z in json.loads(f.read_text('utf-8')) for x in z.get('sosedi', [])}
    return s


def zanyato_spisok():
    """Общий файл: какие папки уже делает каждый автор. Чужое не брать"""
    stroki = ['# Занятые папки', 'Пишет программа. Эти страницы уже в работе и на сайте могут не появиться ещё день-два: другим авторам их не брать.', '']
    for liniya in LINII:
        k = kommit_linii(liniya)
        if k:
            izm = otlichiya('origin/main', k)
            stroki.append(f'- {liniya}: ' + (', '.join(sorted({p.split('/')[2] for p, v in izm.items() if v == 'A' and re.fullmatch(rf'site/shablony/{SLUG}/index\.html', p)})) or 'пока пусто'))
    return ('\n'.join(stroki) + '\n').encode('utf-8')


def kommit_linii(liniya):
    r = subprocess.run(['git', 'rev-parse', '-q', '--verify', f'origin/{liniya}'], cwd=KN, capture_output=True)
    return r.stdout.decode().strip() if r.returncode == 0 else ''


def vzyat_liniyu(liniya, dot, main):
    """Проверить новое в одной линии и поставить поверх уже взятого. Вернёт (взятые пути, новые страницы, ответ, все изменения)"""
    tochka = git('rev-parse', 'HEAD')
    osnova = git('merge-base', main, dot)
    izm, pakety, pravki, otlozheno, beda = razobrat(osnova, dot)
    posmotreno = set((T / 'posmotreno.txt').read_text('utf-8').split())
    otvet, vzyato, nov, pravl = [], [], [], []
    zanyatye = {p.name for p in (KN / 'site/shablony').iterdir() if (p / 'index.html').is_file()}

    # Пакеты: каждый сам по себе, несколько сразу
    papki = {k: sorted({x.split('/')[2] for x in spisok if x.startswith('site/shablony/')}) for k, spisok in pakety.items()}
    vse_novye = {p for L in papki.values() for p in L} - zanyatye
    pap = {}

    def odin(k):
        try:
            dvazhdy = [p for p in papki[k] if any(p in papki[x] for x in papki if x < k)]
            if dvazhdy:
                raise Otkaz(f'папка {dvazhdy[0]} есть и в другом пакете')
            pap[k] = papka_paketa(liniya, dot, k, pakety[k])
            return proverit_paket(pap[k], zanyatye, vse_novye - set(papki[k])) and k not in posmotreno
        except Otkaz as e:
            return e
    prinyato = []
    with ThreadPoolExecutor(4) as vse:
        for k, r in zip(sorted(pakety), vse.map(odin, sorted(pakety))):
            if isinstance(r, Otkaz):
                otvet.append(f'- НЕ ПРИНЯТ {k} ({", ".join(papki[k])}):\n' + '\n'.join('  - ' + x for x in str(r).split('\n')[:60]))
            elif r:
                otvet.append(f'- ЖДЁТ ПРОСМОТРА {k} ({", ".join(papki[k])}): ошибок нет, тема особая (здоровье, деньги, законы). Делай следующее.')
            else:
                prinyato.append(k)

    def bez_sosedey():
        """Отложить пакеты, которые ссылаются на не вошедшую страницу"""
        while True:
            est = zanyatye | {p for k in prinyato for p in papki[k]}
            lishnie = {k: net for k in prinyato if (net := (ssylki(pap[k]) & vse_novye) - est)}
            if not lishnie:
                return
            for k, net in lishnie.items():
                prinyato.remove(k)
                otvet.append(f'- ЖДЁТ СОСЕДА {k} ({", ".join(papki[k])}): сама страница годная, но ссылается на {", ".join(sorted(net))}, а та ещё не вошла. Выйдет вместе с ней.')
    bez_sosedey()

    # Правки: каждая прежняя страница отдельно, общие файлы сайта – одной группой ''
    gruppy, godnye = {}, {}
    for put, vid in pravki.items():
        m = re.match(rf'(?:site/shablony|pdf)/({SLUG})/|site/og/shablony-({SLUG})\.jpg$', put)
        gruppy.setdefault((m[1] or m[2]) if m else '', {})[put] = vid
    udaleno = [p for p, v in pravki.items() if v == 'D' and p.endswith('.html')]
    vyr = osoboe()
    plohie_pravki = [f'удаляется {len(udaleno)} страниц, больше 20 за раз нельзя'] if len(udaleno) > 20 else []
    for g, spisok in sorted(gruppy.items()):
        plohie, zhdut, gotovye = [], [], {}
        for put, vid in spisok.items():
            if vid == 'D':
                gotovye[put] = None
                continue
            b = slit(put, osnova, dot, tochka)
            if b is None:
                plohie.append(f'{put}: пока ты правил, файл изменился на сайте. Возьми его из main и внеси правку заново')
                continue
            proverit_pravku(put, fajl(tochka, put), b, plohie)
            if put.endswith('.html') and put not in posmotreno and osobaya(b.decode('utf-8', 'replace'), vyr):
                zhdut.append(put)
            gotovye[put] = b
        if plohie and g == '':
            plohie_pravki += plohie
        elif plohie:
            otvet.append(f'- НЕ ПРИНЯТА ПРАВКА {g}:\n' + '\n'.join('  - ' + x for x in plohie[:30]))
        elif zhdut:
            otvet.append('- ЖДУТ ПРОСМОТРА правки страниц на особую тему: ' + ', '.join(zhdut))
        else:
            godnye[g] = gotovye
    if plohie_pravki:
        godnye = {}
        otvet.append('- НЕ ПРИНЯТЫ ПРАВКИ прежних страниц, все вместе:\n' + '\n'.join('  - ' + x for x in plohie_pravki[:60]))
    if beda:
        otvet.append('- НЕ ПРИНЯТО:\n' + '\n'.join('  - ' + x for x in beda[:60]))
    if otlozheno:
        otvet.append('- ОТЛОЖЕНО до просмотра человеком (программы и проверки сайта): ' + ', '.join(otlozheno[:30]))

    # Сборка. Виновата одна страница – она ждёт, остальные собираются без неё
    proshli = set()
    while prinyato or godnye:
        vernut(tochka)
        shutil.rmtree(VREM / 'vmeste', ignore_errors=True)
        nov = sorted(p for k in prinyato for p in papki[k])
        vzyato = [x for k in prinyato for x in pakety[k]] + [x for g in godnye.values() for x in g]
        for k in prinyato:
            shutil.copytree(pap[k], VREM / 'vmeste', dirs_exist_ok=True)
        for put, b in [(x, fajl(dot, x)) for k in prinyato for x in pakety[k] if x.startswith(('site/', 'pdf/'))] + [x for g in godnye.values() for x in g.items()]:
            if b is None:
                (KN / put).unlink(missing_ok=True)
            else:
                (KN / put).parent.mkdir(parents=True, exist_ok=True)
                (KN / put).write_bytes(stil_na_mesto(put, karta_na_mesto(put, b)))
        pravl = sorted(g for g in godnye if g and (KN / f'site/shablony/{g}/index.html').is_file())
        # Листы страниц, вышедших через линии, лежат в main; программа сборки ждёт их рядом с остальными
        if (KN / 'pdf').is_dir():
            shutil.copytree(KN / 'pdf', PDF, dirs_exist_ok=True)
        SREDA['PAKET'] = (VREM / 'vmeste').as_posix()
        try:
            zametki = shagi(nov, pravl, bool(nov), proshli)
            git('add', '-A', '--', '.')
            udal = [p for p, v in otlichiya_indeksa(tochka).items() if v == 'D' and p.endswith('.html') and p not in pravki]
            if udal:
                raise RuntimeError(f'сборка удалила страницы: {udal[:5]}')
            git('commit', '-q', '-m', f'линия {liniya}')
            if zametki:
                otvet.append('- ЗАМЕЧАНИЯ, выпуску не мешают. В «zaprosy» пиши только запросы, слова которых есть в карточке:\n' + '\n'.join('  - ' + x for x in zametki[:40]))
            break
        except Otkaz as e:
            vernut(tochka)
            vinovaty = e.strany & (set(nov) | set(pravl))
            for p in nov:
                shutil.rmtree(PDF / p, ignore_errors=True)
            for g in godnye:
                if g and (PDF / g).is_dir():
                    zapusk(['git', 'checkout', '-q', '--', g], (0, 1), papka=PDF)
            slova = '\n'.join('  - ' + x for x in str(e).split('\n')[:60])
            vzyato, nov = [], []
            if not vinovaty:
                otvet.insert(0, '- НЕ ПРИНЯТО при сборке, на сайт из этого захода ничего не взято:\n' + slova)
                break
            otvet.append(f'- НЕ ПРИНЯТЫ при сборке: {", ".join(sorted(vinovaty))}. Остальное собрано без них.\n' + slova)
            prinyato = [k for k in prinyato if not vinovaty & set(papki[k])]
            godnye = {g: v for g, v in godnye.items() if g not in vinovaty}
            bez_sosedey()
    return vzyato, nov, otvet, izm


def sobrat():
    if os.environ.get('ZHDAT_IMENI') and subprocess.run(['getent', 'ahostsv4', 'xn--f1adebcpk.xn--p1ai'], capture_output=True, text=True).stdout.startswith('185.199.'):
        print('имя сайта ещё ведёт на GitHub: до переезда новое не выпускаем')
        return vyhod(sobrano='net')
    shutil.rmtree(VREM, ignore_errors=True)
    VREM.mkdir(parents=True)
    main = git('rev-parse', 'origin/main')
    byl = git('log', '-1', '--grep=^v[0-9]', '--format=%cd', '--date=format-local:%Y-%m-%d', main)
    vypuskat = int(os.environ.get('VYPUSK_S', '2')) <= SEYCHAS.hour < int(os.environ.get('VYPUSK_DO', '12')) and byl != f'{SEYCHAS:%Y-%m-%d}'
    git('checkout', '-q', '-B', 'priem', main, '--force')
    # Ещё один выпуск сегодня по слову владельца: в файле номер уже вышедшей версии. Вышла следующая – разрешение само кончилось
    eshche = fajl(main, 'scripts/priem/eshche_vypusk.txt')
    if eshche and f"'knizhkoy-{eshche.decode('utf-8').strip()}'" in (KN / 'site/sw.js').read_text('utf-8'):
        vypuskat = True
    slova, metki, gotovo = [], [], []
    otvety = {}
    for liniya in LINII:
        dot = kommit_linii(liniya)
        if not dot or (uzhe_provereno(liniya, dot) and not (vypuskat and 'ГОТОВО К ВЫПУСКУ' in verh(liniya, dot))):
            print(f'{liniya}: нового нет')
            continue
        tochka = git('rev-parse', 'HEAD')
        try:
            vzyato, nov, otvet, izm = vzyat_liniyu(liniya, dot, main)
        except (RuntimeError, OSError, subprocess.SubprocessError) as e:      # сбой самой программы на одной линии: остальные выходят без неё
            print(f'::error::{liniya}: сбой программы приёмки, линия пропущена. {type(e).__name__}: {str(e)[:1500]}')
            vernut(tochka)
            git('reset', '-q', '--hard', papka=PDF)
            git('clean', '-qfd', papka=PDF)
            continue
        if not vzyato or not vypuskat:
            if vzyato:
                otvet.insert(0, f'- ПРОВЕРЕНО, ошибок нет: файлов {len(vzyato)}' + (f', новые страницы: {", ".join(nov)}' if nov else '') + '. Выйдет со следующим выпуском, он раз в сутки, в 6 утра. Ждать не нужно, продолжай.')
            if otvet:
                shapka = 'ГОТОВО К ВЫПУСКУ' if vzyato else 'ЕСТЬ ЧТО ИСПРАВИТЬ' if any('НЕ ПРИНЯТ' in x for x in otvet) else 'ЖДЁТ ПРОСМОТРА'
                zapisat_otvet(liniya, dot, otvet, shapka, {ZANYATO: zanyato_spisok()})
            print(liniya, '\n'.join(otvet) or 'нового для сайта нет')
            continue
        gotovo.append(liniya)
        slova.append(f'новые страницы: {", ".join(nov)}' if nov else 'правки страниц')
        metki.append(f'Liniya: {liniya} {dot}')
        metki += [f'Ostalos: {liniya} {p}' for p in izm if p not in vzyato]
        otvety[liniya] = otvet
    if not gotovo:
        return vyhod(sobrano='net')
    sw = KN / 'site/sw.js'
    s = sw.read_text('utf-8')
    n = int(re.search(r"'knizhkoy-v(\d+)'", s)[1]) + 1
    sw.write_text(re.sub(r"'knizhkoy-v\d+'", f"'knizhkoy-v{n}'", s), 'utf-8', newline='\n')
    git('reset', '-q', '--soft', main)      # выпуск – один коммит
    git('add', '-A', '--', '.')
    zapusk(['git', 'commit', '-q', '-F', '-'], vhod=(f'v{n}: {"; ".join(slova)}\n\n' + '\n'.join(metki) + '\n').encode('utf-8'))
    git('push', '-q', '--force', 'origin', 'HEAD:refs/heads/priem')
    (VREM / 'otvet.json').write_text(json.dumps(otvety, ensure_ascii=False), 'utf-8')
    return vyhod(sobrano='da', kommit=git('rev-parse', 'HEAD'), nomer=n)


def otlichiya_indeksa(main):
    ch = zapusk(['git', 'diff', '--cached', '--name-status', '--no-renames', '-z', main], syroe=True).decode('utf-8').split('\0')
    return dict(zip(ch[1::2], ch[0::2]))


# ───────── после полных проверок
def iz_vypuska(k):
    """Какие линии вошли в выпуск, до какой записи и что из них осталось"""
    t = git('log', '-1', '--format=%B', k)
    return t.splitlines()[0], dict(re.findall(r'^Liniya: (\S+) ([0-9a-f]{40})$', t, re.M)), set(re.findall(r'^Ostalos: (\S+) (.+)$', t, re.M))


def vypustit():
    VREM.mkdir(parents=True, exist_ok=True)
    k = os.environ['KOMMIT']
    zagolovok, linii, ostalos = iz_vypuska(k)
    git('push', '-q', 'origin', f'{k}:refs/heads/main')      # main ушёл вперёд – отправка откажет, и это правильно
    git('update-ref', 'refs/remotes/origin/main', k)
    f = VREM / 'otvet.json'
    otvety = json.loads(f.read_text('utf-8')) if f.is_file() else {}
    for liniya, vzyat_iz in linii.items():
        for _ in range(5):
            try:
                svezhaya(liniya)
                svesti(liniya, vzyat_iz, k, zagolovok, {p for l, p in ostalos if l == liniya}, otvety.get(liniya, []))
                break
            except RuntimeError as e:
                print(f'{liniya}: линия ушла вперёд, повтор.', str(e).split('\n')[0])
        else:
            print(f'::error::{liniya}: линию не удалось свести с main, выпуск всё равно вышел')


def svesti(liniya, vzyat_iz, k, zagolovok, ostalos, otvet):
    """Свести main и линию: взятое остаётся только в main, остальное ждёт в линии"""
    dot = kommit_linii(liniya)
    osnova = git('merge-base', k, dot)
    zameny, zanovo = {}, []
    for put, vid in otlichiya(osnova, dot).items():
        if put.startswith('vedenie/') and (put == OTVETY(liniya) or not put.startswith(f'vedenie/{liniya}/')):
            continue                                          # общие правила – всегда из main
        b = fajl(dot, put) if vid != 'D' else None
        if put not in ostalos and b == fajl(vzyat_iz, put):
            continue                                          # это вышло на сайт
        if vid == 'D':
            zameny[put] = None
        elif put.startswith('site/') and fajl(k, put) != fajl(osnova, put):
            s = slit(put, osnova, dot, k)
            if s is None:
                zanovo.append(put)
            else:
                zameny[put] = s
        else:
            zameny[put] = b
    otvet = [f'- НА САЙТЕ, выпуск {zagolovok}', *otvet]
    if zanovo:
        otvet.append('- ВНЕСИ ЗАНОВО, эти файлы успели измениться на сайте: ' + ', '.join(zanovo))
    nomer = zagolovok.split(':')[0]
    zameny[OTVETY(liniya)] = otvetit(liniya, dot, otvet, f'ВЫШЕЛ {nomer}' + (', есть непроверенное' if dot != vzyat_iz else ''))
    zameny[ZANYATO] = zanyato_spisok()
    v_liniyu(liniya, derevo_s(k, zameny), f'Приёмка: вышел {nomer}, линия сведена с main', dot, k)
    print(liniya, '\n'.join(otvet))


def otkaz():
    VREM.mkdir(parents=True, exist_ok=True)
    itog = []
    try:
        def chitat(u):
            z = urllib.request.Request(u, headers={'User-Agent': 'priem', 'Accept': 'application/vnd.github+json', 'Authorization': f"Bearer {os.environ['GITHUB_TOKEN']}"})
            return json.load(urllib.request.urlopen(z, timeout=30))
        api = f"{os.environ['GITHUB_API_URL']}/repos/{os.environ['GITHUB_REPOSITORY']}"
        for j in chitat(f"{api}/actions/runs/{os.environ['GITHUB_RUN_ID']}/jobs?per_page=30")['jobs']:
            if j['conclusion'] == 'failure':
                itog += [f"  - {j['name']}: {x['message'][:400]}" for x in chitat(f"{api}/check-runs/{j['id']}/annotations") if x['annotation_level'] == 'failure'][:5]
    except (OSError, ValueError, KeyError) as e:
        itog.append(f'  - причина не читается: {type(e).__name__}')
    otvet = ['- НЕ ПРИНЯТО: полные проверки сайта не прошли, сайт прежний. Почини и запиши в свою линию, проверка повторится сама.', *itog[:30]]
    for liniya, vzyat_iz in iz_vypuska(os.environ['KOMMIT'])[1].items():
        zapisat_otvet(liniya, vzyat_iz, otvet, 'ЕСТЬ ЧТО ИСПРАВИТЬ')
    print('\n'.join(otvet))


if __name__ == '__main__':
    os.environ['TZ'] = SREDA['TZ'] = 'Europe/Moscow'
    {'sobrat': sobrat, 'vypustit': vypustit, 'otkaz': otkaz}[sys.argv[1]]()
