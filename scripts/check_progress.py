"""Validate pilot progress and dependencies using the implementation guide."""
import re
import sys
from pathlib import Path

DOCS = Path(__file__).resolve().parents[1] / "docs"


def validate(progress, guide):
    errors = []
    done = set()
    blocks = re.split(r"^## Step (\d+):", progress, flags=re.M)
    needs = re.findall(r"^When: .*Needs: (.+)$", guide, re.M)
    if len(needs) != 15 or blocks[1::2] != list(map(str, range(1, 16))):
        return ["Expected steps 1 through 15 in order"]
    for n, (body, required) in enumerate(zip(blocks[2::2], needs), 1):
        status = re.findall(r"^Status: (.+)$", body, re.M)
        if len(status) != 1 or status[0] not in {
            "NOT STARTED", "IN PROGRESS", "BLOCKED", "COMPLETE"
        }:
            errors.append(f"Step {n} has invalid status")
            continue
        if re.findall(r"^Needs: (.+)$", body, re.M) != [required]:
            errors.append(f"Step {n} dependencies differ from guide")
        expected = re.findall(rf"^ +({n}\.\d+) ", guide, re.M) + ["Exit check:"]
        items = re.findall(r"^- \[([ x])\] (\d+\.\d+|Exit check:) ", body, re.M)
        if [label for _, label in items] != expected:
            errors.append(f"Step {n} checklist differs from guide")
        for item in re.split(r"^- \[x\] ", body, flags=re.M)[1:]:
            if not any(re.search(r"Evidence:\s*\S", line) for line in item.splitlines()[:2]):
                errors.append(f"Step {n} missing evidence")
        if status[0] != "NOT STARTED" or "[x]" in body:
            for dep in map(int, re.findall(r"\d+", required)):
                if dep not in done:
                    errors.append(f"Step {n} started before step {dep}")
        if status == ["COMPLETE"]:
            if "[ ]" in body:
                errors.append(f"Step {n} has open tasks")
            done.add(n)
    return errors


if __name__ == "__main__":
    progress = (DOCS / "PROGRESS.md").read_text()
    errors = validate(progress, (DOCS / "IMPLEMENTATION_GUIDE.md").read_text())
    if errors:
        sys.exit("\n".join(errors))
    print(f"OK: {progress.count('Status: COMPLETE')}/15 steps complete")
