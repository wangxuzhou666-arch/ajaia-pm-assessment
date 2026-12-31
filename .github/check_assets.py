from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit


class Assets(HTMLParser):
    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key not in ("src", "href") or not value:
                continue
            url = urlsplit(value)
            if url.scheme or url.netloc or not url.path:
                continue
            if not Path(url.path.lstrip("/")).is_file():
                raise FileNotFoundError(value)


for page in ("index.html", "numbers.html"):
    parser = Assets()
    parser.feed(Path(page).read_text(encoding="utf-8"))
    parser.close()
