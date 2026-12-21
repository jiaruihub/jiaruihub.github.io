"""Run with python3 tests/check.py. Checks local files without making requests."""

import json
import re
import xml.etree.ElementTree as ET
from html import unescape
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://jiaruihub.github.io/"
NAV_PAGES = [ROOT / folder / "index.html" for folder in ("", "research", "project", "personal")]
URLS = {p: SITE + p.relative_to(ROOT).as_posix().removesuffix("index.html") for p in NAV_PAGES}
EMAIL = re.compile(r"[\w.+-]+@[\w.-]+\.[a-z]{2,}", re.I)
pages = {}
references = []
errors = []


def report(path, message, line=None):
    location = str(path.relative_to(ROOT)) + (f":{line}" if line else "")
    errors.append(f"{location}: {message}")


def local_target(source, url):
    if url.scheme or url.netloc:
        return None
    base = ROOT if url.path.startswith("/") else source.parent
    target = (base / unquote(url.path).lstrip("/")).resolve() if url.path else source
    return target / "index.html" if target.is_dir() else target


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
        self.ids = set()
        self.lang = self.title = ""
        self.in_title = self.body_started = self.redirect = False
        self.in_nav = False
        self.nav_links = []
        self.headings = 0
        self.canonicals = []
        self.policy = self.referrer = self.description = ""
        self.structured = False
        self.profiles = []
        self.contacts = []

    def handle_starttag(self, tag, attrs):
        attrs = {key: value or "" for key, value in attrs}
        line = self.getpos()[0]
        if tag == "meta":
            name = attrs.get("name", "").lower()
            content = attrs.get("content", "")
            if attrs.get("http-equiv", "").lower() == "content-security-policy":
                self.policy = content
            if name == "referrer":
                self.referrer = content
            if name == "description":
                self.description = content.strip()
            if name in ("robots", "googlebot") and re.search(r"\b(noindex|none)\b", content, re.I):
                report(self.path, "Indexing is blocked", line)
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonicals.append(attrs.get("href"))
        if tag == "script":
            self.structured = attrs.get("type") == "application/ld+json"
            if not self.structured and not attrs.get("src"):
                report(self.path, "Move inline script to a local file", line)
        if tag in ("link", "script", "img") and not self.policy:
            report(self.path, "Set the content policy before loading resources", line)
        if tag == "style" or "style" in attrs or any(key.startswith("on") for key in attrs):
            report(self.path, "Remove inline CSS or event handlers", line)
        if attrs.get("target") == "_blank" and "noopener" not in attrs.get("rel", "").split():
            report(self.path, "Isolate new tabs with noopener", line)
        if "data-contact" in attrs:
            self.contacts.append(attrs["data-contact"])
            if not attrs.get("href", "").endswith("#contact"):
                report(self.path, "Contact link needs a fallback", line)
        if tag == "html":
            self.lang = attrs.get("lang", "").strip()
        if tag == "title" and not self.body_started:
            self.in_title = True
        if tag == "body":
            self.body_started = True
        if tag == "meta" and attrs.get("http-equiv", "").lower() == "refresh":
            self.redirect = True
            match = re.fullmatch(r"\s*\d+(?:\.\d*)?\s*;\s*url\s*=\s*(.+)", attrs.get("content", ""), re.I)
            if match:
                references.append((self.path, line, match[1].strip().strip("\"'")))
            else:
                report(self.path, "Expected a refresh URL", line)
        if tag == "nav":
            self.in_nav = True
        if self.in_nav and tag == "a" and "href" in attrs:
            target = local_target(self.path, urlsplit(attrs["href"].strip()))
            self.nav_links.append((target, attrs.get("aria-current") == "page"))
        if tag == "h1":
            self.headings += 1
        if tag == "img" and "alt" not in attrs:
            report(self.path, "Missing img alt attribute", line)
        if "id" in attrs:
            if attrs["id"] in self.ids:
                report(self.path, f"Duplicate id {attrs['id']!r}", line)
            self.ids.add(attrs["id"])
        for key in ("href", "src"):
            if key in attrs:
                references.append((self.path, line, attrs[key]))

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        if self.structured:
            graph = json.loads(data)["@graph"]
            self.profiles.extend(item["mainEntity"] for item in graph if item["@type"] == "ProfilePage")

    def handle_endtag(self, tag):
        if tag == "script":
            self.structured = False
        if tag == "nav":
            self.in_nav = False
        if tag == "title":
            self.in_title = False


for path in sorted(ROOT.rglob("*")):
    if path.suffix not in (".html", ".css", ".js", ".svg", ".txt", ".xml") or not path.is_file():
        continue
    if any(part.startswith(".") for part in path.relative_to(ROOT).parts):
        continue
    text = path.read_text(encoding="utf-8")
    decoded = unquote(unescape(text))
    if EMAIL.search(decoded) or (path.suffix == ".html" and "mailto:" in decoded.lower()):
        report(path, "Remove the exposed email address or static email link")
    if path.suffix not in (".html", ".css"):
        continue
    if path.suffix == ".css":
        for match in re.finditer(r"""/\*.*?\*/|url\(\s*(['"]?)(.*?)\1\s*\)""", text, re.I | re.S):
            if match[2] is not None:
                references.append((path, text.count("\n", 0, match.start()) + 1, match[2]))
        continue
    page = pages[path] = Page(path)
    page.feed(text)
    page.close()
    policy = "default-src 'none'; base-uri 'none'; form-action 'none'"
    if not page.redirect:
        policy += "; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'"
    if page.policy != policy or page.referrer != "no-referrer":
        report(path, "Check the resource and referrer policies")
    if len(page.canonicals) != 1 or page.canonicals[0] not in URLS.values():
        report(path, "Expected one canonical link to a public page")
    if path in URLS and (page.canonicals != [URLS[path]] or not page.description or page.redirect):
        report(path, "Check the page description, canonical URL and redirects")
    if not page.lang or not page.title.strip():
        report(path, "Provide html lang and a nonempty title")
    if not page.redirect and page.headings != 1:
        report(path, f"Expected one h1, found {page.headings}")

for path in NAV_PAGES:
    if path not in pages:
        report(path, "Missing navigation page")
        continue
    links = pages[path].nav_links
    missing = set(NAV_PAGES).difference(target for target, _ in links)
    for destination in sorted(missing):
        report(path, f"Missing navigation link to {destination.relative_to(ROOT)}")
    if [target for target, current in links if current] != [path]:
        report(path, 'Set aria-current="page" on exactly one navigation link to this page')

home = NAV_PAGES[0]
profiles = pages[home].profiles
if len(profiles) != 1 or profiles[0].get("@type") != "Person" or profiles[0].get("url") != SITE:
    report(home, "Expected a single Person profile for the homepage")
if sorted(pages[home].contacts) != ["cv", "email"]:
    report(home, "Keep both contact options")
sitemap = ROOT / "sitemap.xml"
locations = ET.parse(sitemap).findall("{*}url/{*}loc")
if sorted(item.text for item in locations) != sorted(URLS.values()):
    report(sitemap, "List each public page exactly once")
robots = ROOT / "robots.txt"
if robots.read_text().split() != ["User-agent:", "*", "Allow:", "/", "Sitemap:", SITE + "sitemap.xml"]:
    report(robots, "Allow crawling and point to the sitemap")

# Resolve links only after collecting IDs from every destination page.
for source, line, raw in references:
    url = urlsplit(raw.strip())
    target = local_target(source, url)
    if target is None:
        continue
    if not raw.strip() or not target.is_relative_to(ROOT) or not target.is_file():
        report(source, f"Broken local reference {raw!r}", line)
    elif url.fragment and target in pages and unquote(url.fragment) not in pages[target].ids:
        report(source, f"Missing fragment in {raw!r}", line)

if errors:
    raise SystemExit("\n".join(errors))
print(f"Checked {len(pages)} HTML page(s) and {len(references)} references.")
