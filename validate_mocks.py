"""Offline publication gate. Run python -B validate_mocks.py [bank directory]."""
from pathlib import Path
import json
import math
import re
import sys
from collections import Counter
from xml.etree import ElementTree as ET


def norm(value):
    return " ".join(value.split()).casefold()


def fingerprint(q):
    prompt = re.sub(r"^\[[^\]]*(?:mock|set|m(?=\d))\s*#?\d+[^\]]*\]\s*", "", q["en"], flags=re.I)
    svg = q.get("circuit_svg", "").strip()
    if svg:
        svg = ET.canonicalize(svg, strip_text=True)
    return norm(prompt), tuple(sorted(map(norm, q["options"]))), svg


def validate(tests):
    questions, sequences, ids, slugs = Counter(), Counter(), set(), set()
    for t in tests:
        rows = t["questions_json"]
        if not rows or t["question_count"] != len(rows) or t["slug"] in slugs:
            raise ValueError(t["slug"])
        slugs.add(t["slug"])
        sequence = tuple(map(fingerprint, rows))
        sequences[sequence] += 1
        questions.update(sequence)
        for q, (prompt, options, _) in zip(rows, sequence):
            if (not prompt or q["id"] in ids or not q["id"] or not q["explanation"].strip()
                    or len(options) < 2 or not all(options) or len(set(options)) != len(options)
                    or type(q["correct"]) is not int or not 0 <= q["correct"] < len(options)
                    or not all(type(q[k]) in (float, int) and math.isfinite(q[k])
                               for k in ("marks", "negativeMarks"))
                    or q["marks"] <= 0 or not 0 <= q["negativeMarks"] <= q["marks"]):
                raise ValueError(q["id"])
            ids.add(q["id"])
        if not math.isclose(sum(q["marks"] for q in rows), t["total_marks"]):
            raise ValueError("Incorrect total for " + t["slug"])
    if not sequences:
        raise ValueError("Empty bank")
    return dict(tests=len(slugs), questions=len(ids), repeated_questions=len(ids)-len(questions),
                repeated_tests=len(slugs)-len(sequences))


if __name__ == "__main__":
    root = Path(sys.argv[1] if len(sys.argv) > 1 else "mocks")
    report = validate(t for f in sorted(root.rglob("*.json"))
                      for t in json.loads(f.read_text(encoding="utf-8-sig")))
    print(report)
    sys.exit(int(bool(report["repeated_questions"] or report["repeated_tests"])))
