"""Run with python3 tests/check.py. Checks local files without making requests."""

import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
pages = {}
references = []
errors = []


def report(path, message, line=None):
    location = str(path.relative_to(ROOT)) + (f":{line}" if line else "")
    errors.append(f"{location}: {message}")


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
        self.ids = set()
        self.lang = self.title = ""
        self.in_title = self.body_started = self.redirect = False
        self.headings = 0

    def handle_starttag(self, tag, attrs):
        attrs = {key: value or "" for key, value in attrs}
        line = self.getpos()[0]
        if tag == "html":
            self.lang = attrs.get("lang", "").strip()
        if tag == "title" and not self.body_started:
            self.in_title = True
        if tag == "body":
            self.body_started = True
        if tag == "meta" and attrs.get("http-equiv", "").lower() == "refresh":
            self.redirect = True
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

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False


if not (ROOT / "index.html").is_file():
    errors.append("Missing index.html")
for path in sorted(ROOT.rglob("*")):
    if path.suffix not in (".html", ".css") or not path.is_file():
        continue
    if any(part.startswith(".") for part in path.relative_to(ROOT).parts):
        continue
    text = path.read_text(encoding="utf-8")
    if path.suffix == ".css":
        for match in re.finditer(r"""/\*.*?\*/|url\(\s*(['"]?)(.*?)\1\s*\)""", text, re.I | re.S):
            if match[2] is not None:
                references.append((path, text.count("\n", 0, match.start()) + 1, match[2]))
        continue
    page = pages[path] = Page(path)
    page.feed(text)
    page.close()
    if not page.lang or not page.title.strip():
        report(path, "Provide html lang and a nonempty title")
    if not page.redirect and page.headings != 1:
        report(path, f"Expected one h1, found {page.headings}")

# Resolve links only after collecting IDs from every destination page.
for source, line, raw in references:
    url = urlsplit(raw.strip())
    if url.scheme or url.netloc:
        continue
    base = ROOT if url.path.startswith("/") else source.parent
    target = (base / unquote(url.path).lstrip("/")).resolve() if url.path else source
    if target.is_dir():
        target /= "index.html"
    if not raw.strip() or not target.is_relative_to(ROOT) or not target.is_file():
        report(source, f"Broken local reference {raw!r}", line)
    elif url.fragment and target in pages and unquote(url.fragment) not in pages[target].ids:
        report(source, f"Missing fragment in {raw!r}", line)

if errors:
    raise SystemExit("\n".join(errors))
print(f"Checked {len(pages)} HTML page(s) and {len(references)} references.")
