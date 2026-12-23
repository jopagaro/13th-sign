"""Build a self-contained macOS app from the game's packed pages."""
import argparse
import plistlib
import re
import shutil
import subprocess
import tempfile
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent


class MenuFiles(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paths = set()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        key = {"script": "src", "link": "href", "a": "href"}.get(tag)
        if key and attrs.get(key):
            link = urlsplit(attrs[key])
            if not link.scheme and not link.netloc and link.path:
                self.paths.add(link.path)


def build(output):
    menu = MenuFiles()
    menu.feed((ROOT / "PLAY.html").read_text())
    mission_source = "\n".join(line for day in ("friday", "saturday", "sunday") for line in (ROOT / f"systems/{day}.js").read_text().splitlines() if not line.lstrip().startswith(("*", "//")))
    mission_pages = set(re.findall(r"""['"]\.\./([^'"]+\.html)['"]""", mission_source))
    clip = {"cutscenes/opening.mp4"} if (ROOT / "cutscenes/opening.mp4").is_file() else set()
    files = clip | menu.paths | mission_pages | {
        "PLAY.html",
        "altair-one/The-13th-Sign-Altair-One.html",
        "opening/people/LICENSES-school.txt",
    }

    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="sign13-mac-", dir=output.parent) as scratch:
        app = Path(scratch) / output.name
        contents = app / "Contents"
        game = contents / "Resources/Game"
        executable = contents / "MacOS/ThirteenthSign"
        executable.parent.mkdir(parents=True)
        for item in sorted(files):
            source = ROOT / item
            if not source.is_file():
                raise FileNotFoundError(source)
            target = game / item
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(source, target)

        metadata = {
            "CFBundleName": "The 13th Sign",
            "CFBundleDisplayName": "The 13th Sign",
            "CFBundleIdentifier": "com.thirteenthsign.localdemo",
            "CFBundleExecutable": executable.name,
            "CFBundlePackageType": "APPL",
            "CFBundleShortVersionString": "0.2",
            "CFBundleVersion": "2",
            "LSApplicationCategoryType": "public.app-category.games",
            "NSHighResolutionCapable": True,
            "NSSupportsAutomaticGraphicsSwitching": True,
        }
        (contents / "Info.plist").write_bytes(plistlib.dumps(metadata))
        subprocess.run(["xcrun", "swiftc", "-O", "-module-cache-path", str(Path(scratch) / "Modules"),
                        str(HERE / "main.swift"), "-o", str(executable)], check=True)
        subprocess.run(["codesign", "--sign", "-", str(app)], check=True)
        for item in files:
            if not (game / item).is_file():
                raise FileNotFoundError(game / item)
        if output.exists():
            if not (output / "Contents/Info.plist").is_file():
                raise FileExistsError(f"Will not replace {output}")
            old = plistlib.loads((output / "Contents/Info.plist").read_bytes())
            if old.get("CFBundleIdentifier") != metadata["CFBundleIdentifier"]:
                raise FileExistsError(f"Will not replace another app at {output}")
            backup = Path(scratch) / "previous.app"
            output.rename(backup)
            try:
                app.rename(output)
            except OSError:
                backup.rename(output)
                raise
        else:
            app.rename(output)
    print(output)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT.parent / "The 13th Sign.app")
    build(parser.parse_args().output.resolve())
