"""Bundle the theme and homepage for WordPress Playground using only Python 3."""
from io import BytesIO
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "dist" / "algarve-surf-schools.zip"


def add_file(archive, name, data):
    # Stable timestamps keep the bundle identical when the sources are unchanged.
    entry = ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
    entry.compress_type = ZIP_DEFLATED
    entry.external_attr = 0o100644 << 16
    archive.writestr(entry, data)


def build():
    theme = ROOT / "theme"
    theme_zip = BytesIO()
    with ZipFile(theme_zip, "w") as archive:
        for path in sorted(theme.rglob("*")):
            if path.is_file() and not any(part.startswith(".") for part in path.relative_to(theme).parts):
                name = "algarve-surf-schools/" + path.relative_to(theme).as_posix()
                add_file(archive, name, path.read_bytes())

    OUTPUT.parent.mkdir(exist_ok=True)
    with ZipFile(OUTPUT, "w") as archive:
        for name in ("blueprint.json", "content/home.html"):
            add_file(archive, name, (ROOT / name).read_bytes())
        add_file(archive, "algarve-theme.zip", theme_zip.getvalue())
    print(OUTPUT.relative_to(ROOT))


if __name__ == "__main__":
    build()
