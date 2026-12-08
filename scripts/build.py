"""Build the English and Greek WordPress Playground bundles."""
from argparse import ArgumentParser
from io import BytesIO
import json
import os
import re
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
LOCALES = {
    "en": (
        Path("blueprint.json"),
        Path("content/home.html"),
        Path("dist/algarve-surf-schools.zip"),
    ),
    "el": (
        Path("blueprint-el.json"),
        Path("content/home-el.html"),
        Path("dist/algarve-surf-schools-el.zip"),
    ),
}


def add_file(archive, name, data):
    # Stable timestamps keep the bundle identical when the sources are unchanged.
    entry = ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
    entry.compress_type = ZIP_DEFLATED
    entry.external_attr = 0o100644 << 16
    archive.writestr(entry, data)


def build(output=None, locale="en", test_runtime=False):
    blueprint, homepage, default_output = LOCALES[locale]
    output = output or default_output
    theme = ROOT / "theme"
    theme_zip = BytesIO()
    with ZipFile(theme_zip, "w") as archive:
        for path in sorted(theme.rglob("*")):
            if path.is_file() and not any(part.startswith(".") for part in path.relative_to(theme).parts):
                name = "algarve-surf-schools/" + path.relative_to(theme).as_posix()
                add_file(archive, name, path.read_bytes())

    blueprint_data = (ROOT / blueprint).read_bytes()
    version = os.getenv("DIRECTORY_TEST_WP_VERSION")
    if test_runtime and version:
        if not re.fullmatch(r"[0-9]+(?:\.[0-9]+){1,2}", version):
            raise ValueError("Expected a WordPress release number")
        manifest = json.loads(blueprint_data)
        manifest["preferredVersions"]["wp"] = version
        blueprint_data = json.dumps(manifest, ensure_ascii=False).encode()

    output_path = ROOT / output
    output_path.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(output_path, "w") as archive:
        add_file(archive, "blueprint.json", blueprint_data)
        add_file(archive, homepage.as_posix(), (ROOT / homepage).read_bytes())
        add_file(archive, "install-home.php", (ROOT / "blueprints/install-home.php").read_bytes())
        add_file(archive, "algarve-theme.zip", theme_zip.getvalue())
    print(output)


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--locale", choices=LOCALES, help="Build one language instead of both.")
    parser.add_argument(
        "--output",
        type=Path,
        help="Set the output path for one bundle. Defaults to English without --locale.",
    )
    parser.add_argument("--test-runtime", action="store_true", help="Use DIRECTORY_TEST_WP_VERSION in test bundles.")
    args = parser.parse_args()
    if args.locale or args.output:
        build(args.output, args.locale or "en", args.test_runtime)
    else:
        for locale in LOCALES:
            build(locale=locale)
