"""Regression checks for the boundary between test failures and publishable edits."""
import json
from pathlib import Path
import tempfile
import unittest

from candidate import apply
from check import identify


class RepairTests(unittest.TestCase):
    def setUp(self):
        work = tempfile.TemporaryDirectory()
        self.addCleanup(work.cleanup)
        self.root = Path(work.name).resolve()
        (self.root / "theme").mkdir()
        self.rules = self.root / "theme/directory-rules.js"
        self.rules.write_text("original\n")

    def test_out_of_scope_edit_rejects_the_whole_proposal(self):
        edits = [{"path": "theme/directory-rules.js", "content": "fixed"},
                 {"path": "tests/e2e/directory.spec.mjs", "content": "weakened"}]
        with self.assertRaises(ValueError):
            apply(self.root, {"edits": edits})
        self.assertEqual(self.rules.read_text(), "original\n")

    def test_source_edit_returns_a_diff(self):
        diff = apply(self.root, {"edits": [{"path": "theme/directory-rules.js", "content": "fixed\n"}]})
        self.assertIn("-original\n+fixed\n", diff)
        self.assertEqual(self.rules.read_text(), "fixed\n")

    def test_only_a_solver_counterexample_can_trigger_a_proof_repair(self):
        self.assertIsNone(identify("Could not prove area transition (unknown)", self.root))
        self.assertEqual(identify("Could not prove area transition (sat)", self.root),
                         ("proof", ["area transition"]))

    def test_php_assertion_identifies_the_test_and_line(self):
        log = "There was 1 failure:\n\n1) FilterTest::test_labels\nFailed asserting that ...\n\n/directory-tests/FilterTest.php:24\n"
        self.assertEqual(identify(log, self.root), ("php", [("FilterTest::test_labels", "/directory-tests/FilterTest.php:24")]))

    def test_browser_setup_and_assertion_failures_are_distinguished(self):
        def report(error, status="failed"):
            test = {"projectName": "en", "results": [{"status": status, "errors": [error]}]}
            spec = {"title": "keeps level", "file": "directory.spec.mjs", "tests": [test]}
            (self.root / "playwright.json").write_text(json.dumps({"suites": [{"specs": [spec]}]}))

        report({"message": "browserType.launch: Executable doesn't exist"})
        self.assertIsNone(identify("", self.root))
        error = {"message": "Error: expect(locator).toHaveAttribute(expected) failed", "location": {"line": 31}}
        report(error)
        self.assertEqual(identify("", self.root)[1], [["en", "directory.spec.mjs", "keeps level", 31, "toHaveAttribute"]])
        report(error, "timedOut")
        self.assertIsNone(identify("", self.root))
