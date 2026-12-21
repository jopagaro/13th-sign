"""Exercise every Friday story step in a single headless Godot session."""

import argparse
import json
from pathlib import Path
import re
import shutil
import subprocess
from tempfile import TemporaryDirectory


TOOLS = Path(__file__).resolve().parent
ENGINE = TOOLS.parent
FIXTURES = ("school-to-keep-up.txt", "altair-to-siberia.txt", "siberia-to-ending.txt")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--godot",
        default=shutil.which("godot") or "/Applications/Godot.app/Contents/MacOS/Godot",
        help="path to the Godot 4.8 executable",
    )
    options = parser.parse_args()

    story = ENGINE / "assets/story/friday.json"
    if not story.is_file():
        parser.error("export assets/story/friday.json with tools/export_story.mjs first")
    if not Path(options.godot).is_file() and not shutil.which(options.godot):
        parser.error("Godot not found. Pass --godot with the executable path.")
    expected = [step["id"] for step in json.loads(story.read_text())["steps"]]
    route = "\n".join((TOOLS / "fixtures" / name).read_text() for name in FIXTURES)

    with TemporaryDirectory(prefix="godot-friday-") as temp:
        directory = Path(temp)
        walk_file = directory / "route.txt"
        walk_file.write_text(route)
        command = [
            options.godot, "--headless", "--fixed-fps", "60", "--disable-render-loop",
            "--log-file", str(directory / "godot.log"), "--path", str(ENGINE),
            "--", "from=classroom",
            f"walk_file={walk_file}", "pilot=1", "follow=1", "strict=1",
            "until=ending", "quit_after=1600",
        ]
        try:
            result = subprocess.run(command, capture_output=True, text=True, timeout=240)
        except subprocess.TimeoutExpired:
            parser.exit(1, "Godot did not finish within 240 seconds.\n")

    print(result.stdout, end="")
    # The macOS sandbox can deny access to the system keychain. Gameplay uses local assets.
    diagnostics = re.sub(
        r'^ERROR: Condition "ret != noErr" is true\. Returning: ""\n'
        r" +at: get_system_ca_certificates \(platform/macos/os_macos\.mm:\d+\)\n",
        "",
        result.stderr,
        flags=re.MULTILINE,
    )
    if diagnostics:
        print(diagnostics, end="")
    visited = re.findall(r"^STEP (\S+)", result.stdout, re.MULTILINE)
    ended = re.search(r"^REACHED ending\b", result.stdout, re.MULTILINE)
    if result.returncode or not ended or visited != expected or "ERROR:" in diagnostics:
        parser.exit(1, f"Friday continuity failed. Visited {visited}, expected {expected}.\n")
    print(f"Friday continuity verified across all {len(expected)} steps.")


if __name__ == "__main__":
    main()
