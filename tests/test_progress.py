import unittest

from scripts.check_progress import DOCS, validate

GUIDE = (DOCS / "IMPLEMENTATION_GUIDE.md").read_text()
TEMPLATE = """## Step {n}: Test
Status: NOT STARTED
Needs: {dep}
- [ ] {n}.1 Task
- [ ] Exit check: Verified
"""
PROGRESS = "".join(TEMPLATE.format(n=i, dep=i-1 if i > 1 else "none")
                   for i in range(1, 16))
SPEC = "".join(f"When: Test Needs: {i-1 if i > 1 else 'none'}\n    {i}.1 Task\n"
               for i in range(1, 16))


class ProgressTests(unittest.TestCase):
    def test_repository(self):
        self.assertEqual(validate((DOCS / "PROGRESS.md").read_text(), GUIDE), [])

    def test_evidence(self):
        changed = PROGRESS.replace("[ ]", "[x]", 1)
        self.assertIn("Step 1 missing evidence", validate(changed, SPEC))
        self.assertEqual(validate(changed.replace("Task", "Task Evidence: file", 1)
                                  .replace("NOT STARTED", "IN PROGRESS", 1), SPEC), [])

    def test_open(self):
        self.assertIn("Step 1 has open tasks",
                      validate(PROGRESS.replace("NOT STARTED", "COMPLETE", 1), SPEC))

    def test_order(self):
        changed = PROGRESS.replace("NOT STARTED\nNeeds: 1\n", "IN PROGRESS\nNeeds: 1\n")
        self.assertIn("Step 2 started before step 1", validate(changed, SPEC))

    def test_missing(self):
        self.assertTrue(validate("", SPEC))
