from __future__ import annotations

import re
import sys
from collections import deque
from pathlib import Path
from urllib.parse import quote, urljoin, urlparse, unquote, urldefrag
from urllib.request import Request, urlopen


BASE_URL = "http://127.0.0.1:32767/"
OUTPUT_DIR = Path("apps/web/public/prototype-mirror")

REF_PATTERNS = [
    re.compile(r"""(?:src|href)\s*=\s*["']([^"'#?][^"']*)["']""", re.IGNORECASE),
    re.compile(r"""url\((['"]?)([^)'"]+)\1\)""", re.IGNORECASE),
]
PAGE_PATTERN = re.compile(r'"[^"]+?\.html"')


def fetch_text(url: str) -> str:
    request = Request(encode_url(url), headers={"User-Agent": "Codex Mirror"})
    with urlopen(request) as response:
        return response.read().decode("utf-8", errors="ignore")


def fetch_bytes(url: str) -> bytes:
    request = Request(encode_url(url), headers={"User-Agent": "Codex Mirror"})
    with urlopen(request) as response:
        return response.read()


def encode_url(url: str) -> str:
    parsed = urlparse(url)
    path = quote(unquote(parsed.path), safe="/-_.~")
    query = quote(unquote(parsed.query), safe="=&-_.~")
    if query:
        return f"{parsed.scheme}://{parsed.netloc}{path}?{query}"
    return f"{parsed.scheme}://{parsed.netloc}{path}"


def same_origin(url: str) -> bool:
    parsed = urlparse(url)
    base = urlparse(BASE_URL)
    return parsed.scheme == base.scheme and parsed.netloc == base.netloc


def normalize_url(url: str) -> str:
    clean, _ = urldefrag(url)
    return clean


def local_path_for(url: str) -> Path:
    parsed = urlparse(url)
    relative = unquote(parsed.path.lstrip("/"))
    if not relative:
        relative = "index.html"
    return OUTPUT_DIR / relative


def extract_refs(url: str, text: str) -> list[str]:
    refs: set[str] = set()
    for pattern in REF_PATTERNS:
        for match in pattern.finditer(text):
            ref = match.group(2) if len(match.groups()) > 1 else match.group(1)
            ref = ref.strip()
            if not ref or ref.startswith(("javascript:", "data:", "mailto:", "tel:")):
                continue
            absolute = normalize_url(urljoin(url, ref))
            if same_origin(absolute):
                refs.add(absolute)
    return sorted(refs)


def main() -> int:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    document_js = fetch_text(urljoin(BASE_URL, "data/document.js"))
    page_urls = sorted(
        {
            normalize_url(urljoin(BASE_URL, unquote(token.strip('"'))))
            for token in PAGE_PATTERN.findall(document_js)
            if not token.startswith('"http')
        }
    )

    seed_urls = [
        normalize_url(urljoin(BASE_URL, "start.html")),
        normalize_url(urljoin(BASE_URL, "data/document.js")),
        *page_urls,
    ]

    visited: set[str] = set()
    queue = deque(seed_urls)

    while queue:
        current = queue.popleft()
        if current in visited:
            continue
        visited.add(current)

        try:
            payload = fetch_bytes(current)
        except Exception as exc:  # pragma: no cover - used as a task script
            print(f"[skip] {current} -> {exc}", file=sys.stderr)
            continue

        target = local_path_for(current)
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(payload)
        print(f"[saved] {target}")

        suffix = target.suffix.lower()
        if suffix not in {".html", ".css", ".js"}:
            continue

        text = payload.decode("utf-8", errors="ignore")
        for ref in extract_refs(current, text):
            if ref not in visited:
                queue.append(ref)

    print(f"Mirrored {len(visited)} URLs into {OUTPUT_DIR}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
