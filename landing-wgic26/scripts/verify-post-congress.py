"""Read-only checks against a local running WGIC26 build; no external API writes.

Usage: python scripts/verify-post-congress.py http://localhost:3100 [report.json]
"""
import concurrent.futures
from html import unescape
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys
from urllib.parse import quote, unquote, urljoin, urlsplit
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
LOCALES = ('en', 'es', 'ca', 'fr', 'pt')
CONTACT_URL = 'mailto:wgic26.economics@udl.cat'
BASE = sys.argv[1].rstrip('/') if len(sys.argv) > 1 else 'http://localhost:3100'
if urlsplit(BASE).hostname not in ('localhost', '127.0.0.1', '::1'):
    raise SystemExit('This check only targets a local preview.')


class Document(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.links, self.images, self.ids, self.text = [], [], set(), []
        self.background_images, self.footer_emails = [], []
        self.in_footer = False
        self.lang, self.forms, self.ignored = None, 0, 0
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in ('script', 'style'):
            self.ignored += 1
        if tag == 'html':
            self.lang = a.get('lang')
        if tag == 'footer':
            self.in_footer = True
        if tag == 'a' and a.get('href'):
            self.links.append(a['href'])
            if self.in_footer and a['href'].startswith('mailto:'):
                self.footer_emails.append(a['href'])
        for src in re.findall(r'url\(([^)]+)\)', a.get('style', '')):
            self.background_images.append(src.strip('\'"'))
        if tag == 'img' and a.get('src'):
            self.images.append(a['src'])
        if a.get('id'):
            self.ids.add(a['id'])
        if tag == 'form':
            self.forms += 1

    def handle_endtag(self, tag):
        if tag in ('script', 'style'):
            self.ignored -= 1
        if tag == 'footer':
            self.in_footer = False

    def handle_data(self, data):
        if not self.ignored:
            self.text.append(data)


def leaves(v, prefix=''):
    if isinstance(v, dict):
        return set().union(*(leaves(x, prefix + '.' + k) for k, x in v.items()))
    if isinstance(v, list):
        return set().union(*(leaves(x, prefix + '.' + str(i)) for i, x in enumerate(v))) if v else {prefix}
    return {prefix}


messages = {lang: json.loads((ROOT / 'src/messages' / (lang + '.json')).read_text('utf-8')) for lang in LOCALES}
# Check every leaf for the newly maintained namespaces, including raw workshop arrays.
for ns in ('home', 'navigation', 'footer', 'contactPage', 'blogPage', 'workshopsPage', 'sponsorsPage'):
    expected = leaves(messages['en'][ns])
    for lang in LOCALES:
        actual = leaves(messages[lang][ns])
        assert actual == expected, (lang, ns, 'missing', expected - actual, 'extra', actual - expected)

routes = set()
for page in (ROOT / 'src/app').rglob('page.tsx'):
    route = '/' + page.parent.relative_to(ROOT / 'src/app').as_posix()
    if '[' not in route:
        routes.add(route.replace('/.', '/'))
for post in (ROOT / 'content/blog').glob('*.md'):
    slug = re.sub(r'\.(es|ca|fr|pt)$', '', post.stem)
    routes.add('/blog/' + slug)
    for lang in LOCALES:
        suffix = '' if lang == 'en' else '.' + lang
        assert (ROOT / 'content/blog' / (slug + suffix + '.md')).is_file(), ('missing article translation', slug, lang)

redirects = {
    '/plan-your-stay': '/about/locations', '/travel': '/about/locations',
    '/key-note-speakers': '/program/speakers', '/program/speakers-test': '/program/speakers',
    '/test-iframe': '/registration',
}
errors, documents, image_urls, link_targets = [], {}, set(), set()


def fetch(route, lang):
    req = Request(BASE + route, headers={
        'Cookie': f'NEXT_LOCALE={lang}; NEXT_LOCALE_MANUAL=1', 'Accept-Language': lang,
    })
    with urlopen(req, timeout=90) as response:
        return response.status, urlsplit(response.url).path, response.read().decode('utf-8')


def check_page(task):
    route, lang = task
    try:
        status, final_path, html = fetch(route, lang)
        assert status == 200, status
        assert final_path == redirects.get(route, route), ('redirect', final_path)
        doc = Document(html)
        assert doc.lang == lang, ('language', doc.lang)
        text = ' '.join(doc.text)
        assert not re.search(r'MISSING_MESSAGE|IntlError|TranslationError', html), 'translation error'
        assert not doc.forms, 'unexpected public form'
        assert doc.footer_emails == [CONTACT_URL], ('footer contact', doc.footer_emails)
        assert '/contact' in doc.links, 'missing contact page link'
        if route == '/contact':
            assert messages[lang]['contactPage']['notice'] in text, 'missing contact notice'
            assert doc.links.count(CONTACT_URL) == 2, 'missing main contact link'
        for obsolete in ('Register now', 'Inscríbete ahora', 'Inscriu-te ara', 'Inscreva-se agora',
                         'Inscrivez-vous maintenant', 'Become a Sponsor', 'Conviértete en sponsor'):
            assert obsolete.casefold() not in text.casefold(), ('obsolete CTA', obsolete)
        for href in doc.links:
            target = urlsplit(urljoin(BASE + route, unescape(href)))
            assert not re.search(r'helice\.app', target.netloc), ('registration platform', href)
            assert target.path != '/registration' or route in ('/registration', '/test-iframe'), ('registration CTA', href)
            if target.netloc == urlsplit(BASE).netloc:
                assert target.path != '/plan-your-stay', ('retired navigation', href)
        if route == '/':
            home = messages[lang]['home']
            for value in [home['closingTitle'], home['closingText'], *[home['socialProof'][k] for k in ('registrations','speakers','posterAuthors','institutionsAndSponsors')]]:
                assert value in text, ('missing closing copy', value)
            for value in ('400', '142', '32', '41'):
                assert value in text, ('missing figure', value)
            assert not re.search(r'1000\+|120\+|35\+|137 |98 |507|722', text), 'unvalidated home statistic'
        if route == '/blog':
            assert messages[lang]['blogPage']['subtitle'] in text, 'blog language'
        assert not any('@wgic26.org' in href.lower() for href in doc.links), 'retired contact address'
        if route in ('/', '/sponsors', '/exhibitors'):
            assert sum('/img/logos/FARM.jpg' in src for src in doc.images) == 1, 'missing or duplicate FARM'
        if route == '/sponsors':
            assert '41+' not in text, 'computed sponsor total'
            assert messages[lang]['sponsorsPage']['statsLabel'] in text
        if route.startswith('/blog/'):
            suffix = '' if lang == 'en' else '.' + lang
            source = (ROOT / 'content/blog' / (route.removeprefix('/blog/') + suffix + '.md')).read_text('utf-8')
            title = json.loads(re.search(r'^title: (".*")$', source, re.M)[1])
            assert title in text, ('article language', title)
            assert messages[lang]['blogPage']['archiveNotice'] in text, 'missing historical notice'
        return route, lang, doc, None
    except Exception as exc:
        return route, lang, None, str(exc)


tasks = [(route, lang) for lang in LOCALES for route in sorted(routes)]
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
    for route, lang, doc, error in pool.map(check_page, tasks):
        if error:
            errors.append([lang, route, error])
            continue
        documents[(lang, route)] = doc
        for src in doc.images + doc.background_images:
            target = urlsplit(urljoin(BASE + route, src))
            if target.netloc == urlsplit(BASE).netloc:
                image_urls.add(target.path)
        for href in doc.links:
            target = urlsplit(urljoin(BASE + route, unescape(href)))
            if target.netloc == urlsplit(BASE).netloc:
                link_targets.add((target.path, target.fragment))


def check_asset(path):
    try:
        # Match browser/encodeURI path escaping, including literal apostrophes and parentheses.
        with urlopen(Request(BASE + quote(path, safe="/%:@'()!*+,;=$&~"), method='HEAD'), timeout=30) as response:
            if response.status != 200:
                return [path, response.status]
    except Exception as exc:
        return [path, str(exc)]
    return None


asset_paths = image_urls | {p for p, _ in link_targets if p not in routes}
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
    errors.extend(['asset', *error] for error in pool.map(check_asset, sorted(asset_paths)) if error)
for path, fragment in sorted(link_targets):
    if fragment and ('en', path) in documents:
        if unquote(fragment) not in documents[('en', path)].ids:
            errors.append(['anchor', path, fragment])

# The editorial scaffold must never appear as a published post.
try:
    fetch('/blog/wgic26-closing', 'en')
    errors.append(['draft', 'unapproved closing article is public'])
except Exception as exc:
    if getattr(exc, 'code', None) != 404:
        errors.append(['draft', str(exc)])

report = {
    'locales': list(LOCALES), 'routes_per_locale': len(routes), 'page_checks': len(tasks),
    'successful_pages': len(documents), 'local_images': len(image_urls),
    'internal_link_targets': len(link_targets), 'additional_asset_checks': len(asset_paths),
    'translation_namespaces_checked': 6, 'errors': errors,
    'limits': ['HTTP/source checks only; no interactive browser or visual viewport checks.',
               'External partner destinations and upstream programme APIs are not validated by this local crawler.'],
}
if len(sys.argv) > 2:
    Path(sys.argv[2]).write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps(report, ensure_ascii=False, indent=2))
raise SystemExit(bool(errors))
