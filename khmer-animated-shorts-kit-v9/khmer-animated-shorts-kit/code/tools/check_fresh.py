#!/usr/bin/env python3
"""Fail when an episode reuses built-in sets, built-in characters or another episode's characters."""
import re, sys
from pathlib import Path

BUILTIN = set("goldman woman man grandma youngman youngwoman shopper shopper2 kid magee preacher rancher cop".split())
WHO = re.compile(r"""\bwho\s*:\s*['"]([\w-]+)['"]""")

def read(folder):
    return "\n".join(p.read_text(encoding="utf-8") for p in sorted(folder.rglob("*.ts*")))

def main():
    if len(sys.argv) != 2 or not (Path(sys.argv[1]) / "stage.ts").is_file():
        sys.exit("usage: check_fresh.py src/videos/<episode>")
    episode = Path(sys.argv[1]).resolve()
    src, cast, errors = read(episode), set(), []
    cast = set(WHO.findall(src))
    if re.search(r"kits/(grocery|downtown)/", src):
        errors.append("uses a built-in set (grocery/downtown)")
    if cast & BUILTIN:
        errors.append("uses built-in characters: " + ", ".join(sorted(cast & BUILTIN)))
    if not cast:
        errors.append("no literal who: '<id>' found, so the cast cannot be checked")
    for other in episode.parent.iterdir():
        if other.is_dir() and other != episode:
            shared = cast & set(WHO.findall(read(other))) - BUILTIN
            if shared:
                errors.append(f"reuses characters from {other.name}: " + ", ".join(sorted(shared)))
    for e in errors:
        print("FAIL:", e)
    if errors:
        sys.exit(1)
    print("PASS: no built-in sets or reused characters found")

if __name__ == "__main__":
    main()
