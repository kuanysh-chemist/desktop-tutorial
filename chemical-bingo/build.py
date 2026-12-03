#!/usr/bin/env python3
"""Химиялық бинго: src/ бөліктерін бір HTML файлға жинайды.

Нәтиже:
  dist/chemical-bingo.html  — толық құжат, интернетсіз ашылады (флешка, браузер).
  --artifact PATH           — claude.ai Artifact үшін қаңқасыз нұсқа (қосымша).
"""
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / "src"
TITLE = "Химиялық бинго"


def read(name: str) -> str:
    return (SRC / name).read_text(encoding="utf-8")


def parts():
    css = read("fonts.css") + "\n" + read("styles.css")
    js = "\n".join(read(n) for n in ("data.js", "i18n.js", "icons.js", "guide.js", "app.js"))
    return css, read("body.html"), js


def build_full() -> str:
    css, body, js = parts()
    return (
        "<!doctype html>\n<html lang=\"kk\">\n<head>\n<meta charset=\"utf-8\">\n"
        "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n"
        f"<title>{TITLE}</title>\n<style>\n{css}</style>\n</head>\n<body>\n{body}\n"
        f"<script>\n{js}\n</script>\n</body>\n</html>\n"
    )


def build_artifact() -> str:
    css, body, js = parts()
    return (
        f"<title>{TITLE}</title>\n<meta name=\"claude:viewport-fit-sides\" content=\"cover\">\n"
        f"<style>\n{css}</style>\n{body}\n<script>\n{js}\n</script>\n"
    )


def main():
    dist = ROOT / "dist"
    dist.mkdir(exist_ok=True)
    out = dist / "chemical-bingo.html"
    out.write_text(build_full(), encoding="utf-8")
    print(f"{out} ({out.stat().st_size // 1024} KB)")
    if "--artifact" in sys.argv:
        path = pathlib.Path(sys.argv[sys.argv.index("--artifact") + 1])
        path.write_text(build_artifact(), encoding="utf-8")
        print(f"{path} ({path.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
