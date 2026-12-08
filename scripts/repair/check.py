"""Run an existing verification command and identify reproducible assertion failures."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile

ANSI = re.compile(r"\x1b\[[0-9;]*m")
COMMANDS = {"all": "verify", "proof": "verify:filters", "php": "test:php", "browser": "test:e2e"}


def browser_assertions(suite):
    for spec in suite.get("specs", []):
        for test in spec["tests"]:
            for result in test["results"]:
                if result["status"] != "failed":
                    continue
                for error in result["errors"]:
                    message = ANSI.sub("", error.get("message", ""))
                    matcher = re.search(r"expect\(.*?\)\.(?:not\.)?(to\w+)\(", message)
                    location = error.get("location", {})
                    line = location.get("line")
                    if not line:
                        frame = re.search(r"at [^\n]*?\.spec\.mjs:(\d+):\d+", error.get("stack", ""))
                        line = frame[1] if frame else None
                    if matcher and line:
                        yield [test["projectName"], spec["file"], spec["title"], line, matcher[1]]
    for child in suite.get("suites", []):
        yield from browser_assertions(child)


def identify(log, evidence):
    proofs = sorted(re.findall(r"^Could not prove (.+) \(sat\)$", log, re.M))
    if proofs:
        return "proof", proofs
    if re.search(r"There (?:was 1 failure|were \d+ failures):", log):
        failures = re.findall(r"^\d+\) (\w+Test::\w+).*?\n(/directory-tests/[^\n]+:\d+)", log, re.M | re.S)
        if failures:
            return "php", sorted(failures)
    report = evidence / "playwright.json"
    if report.exists():
        data = json.loads(report.read_text())
        assertions = sorted(browser_assertions(data), key=str)
        if assertions and not data.get("errors"):
            return "browser", assertions
    return None


def run(stage, evidence, root=Path.cwd(), args=()):
    evidence = evidence.resolve()
    evidence.mkdir(parents=True, exist_ok=True)
    env = dict(os.environ, REPAIR_EVIDENCE=str(evidence), FORCE_COLOR="0")
    command = ["npm", "run", COMMANDS[stage]]
    if args:
        command.extend(["--", *args])
    # Playwright can terminate Playground before its process-exit cleanup runs.
    with tempfile.TemporaryDirectory(prefix="directory-check-") as scratch, (evidence / "check.log").open("w") as log:
        env["TMPDIR"] = scratch
        process = subprocess.Popen(command, cwd=root, env=env, stdout=subprocess.PIPE,
                                   stderr=subprocess.STDOUT, text=True, errors="replace")
        for line in process.stdout:
            print(line, end="", flush=True)
            log.write(ANSI.sub("", line))
        code = process.wait()
    match = identify((evidence / "check.log").read_text(), evidence) if code else None
    if match:
        if match[0] == "browser":
            last_run = evidence / "browser/.last-run.json"
            if last_run.is_file():
                shutil.copyfile(last_run, evidence / "failed-tests.json")
        data = json.dumps(match, ensure_ascii=False)
        (evidence / "failure.json").write_text(data + "\n")
        if output := os.getenv("GITHUB_OUTPUT"):
            with open(output, "a") as out:
                print("signature=" + hashlib.sha256(data.encode()).hexdigest(), file=out)
                print("stage=" + match[0], file=out)
    elif code:
        print("No reproducible assertion identified. See check.log for diagnostics.")
    return code


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("stage", choices=COMMANDS)
    parser.add_argument("evidence", type=Path)
    parser.add_argument("--replay", type=Path, help="Record passing traces for the same failed Playwright tests.")
    args = parser.parse_args()
    extra = []
    if args.replay:
        if args.stage != "browser":
            parser.error("--replay requires the browser stage")
        extra = ["--last-failed", "--last-failed-file", str(args.replay.resolve()), "--trace", "on"]
    sys.exit(run(args.stage, args.evidence, args=extra))
