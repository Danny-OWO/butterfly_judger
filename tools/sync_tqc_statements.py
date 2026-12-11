#!/usr/bin/env python3
"""Sync TQC problem statements from an exported HackMD document."""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path


SECTION_PATTERN = re.compile(
    r'^### .*?Python (?P<id>\d{3}):.*?\n(?P<body>.*?)'
    r'(?=^<a id="Python-\d{3}-|^## 第|\Z)',
    re.MULTILINE | re.DOTALL,
)
CONTENT_END_PATTERN = re.compile(
    r'^\s*(?:!\[\]\(|\*\*原碼重點：\*\*|```|#### 解法|\*\*解法)',
    re.MULTILINE,
)


def extract_statements(markdown: str) -> dict[str, str]:
    statements: dict[str, str] = {}
    for match in SECTION_PATTERN.finditer(markdown):
        problem_id = match.group("id")
        body = match.group("body")
        content_end = CONTENT_END_PATTERN.search(body)
        if content_end:
            body = body[: content_end.start()]

        lines = [line.rstrip() for line in body.strip().splitlines()]
        if lines and lines[0] == "2. 設計說明：":
            lines = lines[1:]
        while lines and not lines[0].strip():
            lines.pop(0)
        while lines and not lines[-1].strip():
            lines.pop()

        statement = "\n".join(lines)
        statement = re.sub(r"\n{3,}", "\n\n", statement).strip()
        if statement:
            statements[problem_id] = statement
    return statements


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("markdown", type=Path)
    parser.add_argument("catalog", type=Path)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()

    statements = extract_statements(args.markdown.read_text(encoding="utf-8"))
    problems = json.loads(args.catalog.read_text(encoding="utf-8"))
    catalog_ids = {problem["id"] for problem in problems}
    unknown_ids = set(statements) - catalog_ids
    if unknown_ids:
        raise SystemExit(f"HackMD contains unknown problem IDs: {sorted(unknown_ids)}")
    if len(statements) != 83:
        raise SystemExit(f"Expected 83 text statements, found {len(statements)}")

    changed = 0
    for problem in problems:
        statement = statements.get(problem["id"])
        if statement and problem["description"] != statement:
            problem["description"] = statement
            changed += 1

    rendered = json.dumps(problems, ensure_ascii=False, indent=2) + "\n"
    current = args.catalog.read_text(encoding="utf-8")
    if args.check:
        if rendered != current:
            raise SystemExit(f"{args.catalog} is out of sync ({changed} statements differ)")
        print(f"{args.catalog}: 83 statements are in sync")
        return

    args.catalog.write_text(rendered, encoding="utf-8")
    print(f"Updated {changed} statements in {args.catalog}")


if __name__ == "__main__":
    main()
