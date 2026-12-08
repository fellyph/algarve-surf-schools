"""Reproduce the lost level, apply a candidate, and record a local PR preview."""
import argparse
import json
import os
from pathlib import Path
import subprocess
import tempfile

from candidate import apply, make_prompt
from check import run

ROOT = Path(__file__).resolve().parents[2]
RULE = "theme/directory-rules.js"


def demo(rehearsed):
    revision = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    results = ROOT / "repair-results"
    results.mkdir(exist_ok=True)
    evidence = Path(tempfile.mkdtemp(prefix="demo-", dir=results))
    print(f"Evidence: {evidence}", flush=True)
    os.environ.setdefault("DIRECTORY_TEST_WP_VERSION", "7.2")
    with tempfile.TemporaryDirectory(prefix="directory-repair-") as work:
        site = Path(work).resolve()
        archive = site / "source.tar"
        subprocess.run(["git", "archive", "-o", archive, revision], cwd=ROOT, check=True)
        subprocess.run(["tar", "-xf", archive, "-C", site], check=True)
        archive.unlink()
        for directory in ["node_modules", "vendor"]:
            (site / directory).symlink_to(ROOT / directory, target_is_directory=True)
        source = (site / RULE).read_text()
        expected = "return action === 'area' ? level :"
        if source.count(expected) != 1:
            raise ValueError("The rehearsed regression no longer matches the filter rule")
        (site / RULE).write_text(source.replace(expected, "return action === 'area' ? 'all' :"))
        spec = [r"directory-repair\.spec\.mjs$", "--project=en"]
        before = evidence / "before"
        exit_code = run("browser", before, site, spec)
        if exit_code != 1 or not (before / "failure.json").is_file() or not (before / "sagres-before.png").is_file():
            raise RuntimeError("The expected Sagres regression did not reproduce")
        proof = evidence / "proof"
        if run("proof", proof, site) != 1 or json.loads((proof / "failure.json").read_text()) != ["proof", ["area transition"]]:
            raise RuntimeError("Expected the seeded area transition to fail verification")
        if rehearsed:
            proposal = {"edits": [{"path": RULE, "content": source}]}
        else:
            subprocess.run([
                "codex", "exec", "--skip-git-repo-check", "--sandbox", "read-only",
                "--output-schema", str(site / "scripts/repair/proposal.schema.json"),
                "--output-last-message", str(evidence / "proposal.json"), "-"
            ], input=make_prompt((before / "check.log").read_text()), text=True, cwd=site, check=True)
            proposal = json.loads((evidence / "proposal.json").read_text())
            if any(edit["path"] != RULE for edit in proposal["edits"]):
                raise ValueError("The presenter demo accepts only a filter-rule repair")
        (evidence / "repair.diff").write_text(apply(site, proposal))
        if run("browser", evidence / "after", site, spec) or run("all", evidence / "verified", site):
            raise RuntimeError(f"Candidate failed verification. See {evidence}")
        subprocess.run(["python3", "scripts/build.py"], cwd=site, check=True)
    origin = "rehearsed" if rehearsed else "local Codex"
    report = evidence / "preview.md"
    report.write_text(
        f"# Preserve Advanced when the area changes\n\n"
        f"Base `{revision}`, with a seeded area-transition regression. Patch source: {origin}.\n\n"
        "Select Advanced and change the area to Sagres. The broken rule clears Advanced and "
        "shows the beginner lesson. The repaired screen keeps Advanced selected and shows zero schools.\n\n"
        "![Failing Sagres directory](before/sagres-before.png)\n\n"
        "![Passing Sagres directory](after/sagres-after.png)\n\n"
        "[Failing assertion](before/check.log) · [Z3 counterexample](proof/check.log) · "
        "[Candidate diff](repair.diff) · [Passing assertion](after/check.log) · "
        "[Full verification](verified/check.log)\n"
    )
    print(report, flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--rehearsed", action="store_true")
    demo(parser.parse_args().rehearsed)
