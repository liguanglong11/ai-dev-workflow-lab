#!/usr/bin/env python3
"""Read-only digest of the AI-DOS current-state ledger.

Usage:
    python tools/status_digest.py
    python tools/status_digest.py --json
    python tools/status_digest.py --ledger PATH

The ledger is a snapshot of recorded state. This CLI validates that snapshot
and compares only two recorded expectations with live GitHub refs:
  * the project's recorded main HEAD; and
  * the latest delivery branch HEAD.

It never writes, updates the ledger, grants authorization, or calls a GitHub
write API. An authorization entry is RECORDED data, not proof of authority.
Only an AUTHORIZED entry with allowed=true is currently executable; COMPLETED
or CONSUMED entries are historical and must have allowed=false.

Exit codes:
  0  both recorded remote expectations are VERIFIED
  1  a recorded expectation MISMATCHES the live remote ref
  2  the ledger is missing, malformed, or fails schema/semantic validation
  3  at least one critical expectation is UNKNOWN because it was not readable
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import urllib.error
import urllib.request
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Optional
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_LEDGER = ROOT / "state" / "current.json"
API_BASE = "https://api.github.com"
API_VERSION = "2026-03-10"
TIMEOUT_SECONDS = 30

SHA_RE = re.compile(r"^[0-9a-fA-F]{40}(?:[0-9a-fA-F]{24})?$")
SHA256_RE = re.compile(r"^[0-9a-f]{64}$")
REPO_RE = re.compile(r"^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$")

REQUIRED_TOP_LEVEL = (
    "schema_version",
    "as_of",
    "project",
    "current_phase",
    "objective",
    "completed_milestones",
    "current_status",
    "next_action",
    "authorization",
    "forbidden_actions",
    "open_items",
    "latest_delivery",
    "evidence",
)
AUTHORIZATION_FIELDS = ("matter", "source", "reference", "scope", "status", "allowed")
AUTHORIZATION_STATUSES = {"AUTHORIZED", "COMPLETED", "CONSUMED", "NOT_AUTHORIZED"}
FILE_FIELDS = ("path", "status", "bytes", "sha256")


class LedgerError(ValueError):
    """The ledger is not a valid current-state record."""


class FetchError(RuntimeError):
    """A required read-only GitHub request failed or returned unusable data."""


class GitHubClient:
    """Minimal read-only public GitHub GET client.

    This follows the same read-only endpoint contract as MVP-01's verifier
    client. The MVP-01 verifier is not present on the authorized main
    baseline, so this module cannot import it without adding an out-of-scope
    file. This client performs GET requests only.
    """

    def json(self, path: str) -> Any:
        url = API_BASE + path
        request = urllib.request.Request(url, headers={
            "Accept": "application/vnd.github+json",
            "User-Agent": "ai-dos-status-digest/1.0",
            "X-GitHub-Api-Version": API_VERSION,
        })
        try:
            with urllib.request.urlopen(request, timeout=TIMEOUT_SECONDS) as response:
                raw = response.read()
        except urllib.error.HTTPError as exc:
            raise FetchError(f"HTTP {exc.code} for {url}") from exc
        except (urllib.error.URLError, OSError) as exc:
            raise FetchError(f"request failed for {url}: {exc}") from exc
        try:
            return json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError) as exc:
            raise FetchError(f"invalid JSON from {url}") from exc


def _need(condition: bool, message: str) -> None:
    if not condition:
        raise LedgerError(message)


def _text(value: Any) -> bool:
    return isinstance(value, str) and bool(value.strip())


def _sha(value: Any) -> bool:
    return isinstance(value, str) and bool(SHA_RE.fullmatch(value))


def validate_ledger(data: Any) -> None:
    """Validate the required structure and authorization invariants."""
    _need(isinstance(data, dict), "ledger must be a JSON object")
    missing = [key for key in REQUIRED_TOP_LEVEL if key not in data]
    _need(not missing, "missing required field(s): " + ", ".join(missing))

    _need(_text(data["schema_version"]), "schema_version must be a non-empty string")
    _need(_text(data["as_of"]), "as_of must be an ISO-8601 date/time string")
    try:
        datetime.fromisoformat(data["as_of"].replace("Z", "+00:00"))
    except (TypeError, ValueError) as exc:
        raise LedgerError("as_of must be an ISO-8601 date/time string") from exc

    project = data["project"]
    _need(isinstance(project, dict), "project must be an object")
    _need(_text(project.get("name")), "project.name is required")
    _need(_text(project.get("repository")) and bool(REPO_RE.fullmatch(project["repository"])),
          "project.repository must be owner/repo")
    _need(_text(project.get("default_branch")), "project.default_branch is required")
    _need(_sha(project.get("recorded_main_head")), "project.recorded_main_head must be a commit SHA")
    _need(_sha(project.get("recorded_main_tree")), "project.recorded_main_tree must be a commit SHA")

    for field in ("current_phase", "objective", "next_action"):
        _need(_text(data[field]), field + " must be a non-empty string")

    milestones = data["completed_milestones"]
    _need(isinstance(milestones, list) and bool(milestones), "completed_milestones must be a non-empty array")
    for index, item in enumerate(milestones):
        _need(isinstance(item, dict), f"completed_milestones[{index}] must be an object")
        _need(_text(item.get("id")), f"completed_milestones[{index}].id is required")
        _need(_text(item.get("status")), f"completed_milestones[{index}].status is required")

    status = data["current_status"]
    _need(isinstance(status, dict), "current_status must be an object")
    _need(_text(status.get("state")), "current_status.state is required")
    _need(_text(status.get("summary")), "current_status.summary is required")

    authorization = data["authorization"]
    _need(isinstance(authorization, dict), "authorization must be an object")
    _need(_text(authorization.get("note")), "authorization.note is required")
    entries = authorization.get("entries")
    _need(isinstance(entries, list) and bool(entries), "authorization.entries must be a non-empty array")
    for index, entry in enumerate(entries):
        prefix = f"authorization.entries[{index}]"
        _need(isinstance(entry, dict), prefix + " must be an object")
        missing_fields = [f for f in AUTHORIZATION_FIELDS if f not in entry]
        _need(not missing_fields, prefix + " missing required field(s): " + ", ".join(missing_fields))
        for field in AUTHORIZATION_FIELDS[:-1]:
            _need(_text(entry[field]), prefix + "." + field + " must be non-empty")
        _need(isinstance(entry["allowed"], bool), prefix + ".allowed must be boolean")
        _need(entry["status"] in AUTHORIZATION_STATUSES,
              prefix + ".status must be one of " + ", ".join(sorted(AUTHORIZATION_STATUSES)))
        _need(entry["allowed"] is (entry["status"] == "AUTHORIZED"),
              prefix + ": allowed=true is valid only for status AUTHORIZED; "
              "COMPLETED, CONSUMED and NOT_AUTHORIZED require allowed=false")
        _need(not entry["allowed"] or (_text(entry["source"]) and _text(entry["reference"])),
              prefix + " requires non-empty source and reference")

    forbidden = data["forbidden_actions"]
    _need(isinstance(forbidden, list) and bool(forbidden), "forbidden_actions must be a non-empty array")
    _need(all(_text(item) for item in forbidden), "forbidden_actions entries must be non-empty strings")

    open_items = data["open_items"]
    _need(isinstance(open_items, list) and bool(open_items), "open_items must be a non-empty array")
    for index, item in enumerate(open_items):
        _need(isinstance(item, dict), f"open_items[{index}] must be an object")
        _need(_text(item.get("id")), f"open_items[{index}].id is required")
        _need(_text(item.get("status")), f"open_items[{index}].status is required")
        _need(_text(item.get("summary")), f"open_items[{index}].summary is required")

    delivery = data["latest_delivery"]
    _need(isinstance(delivery, dict), "latest_delivery must be an object")
    for field in ("id", "branch"):
        _need(_text(delivery.get(field)), "latest_delivery." + field + " is required")
    for field in ("commit", "parent", "tree"):
        _need(_sha(delivery.get(field)), "latest_delivery." + field + " must be a commit SHA")
    _need(isinstance(delivery.get("merged_to_main"), bool), "latest_delivery.merged_to_main must be boolean")
    files = delivery.get("files")
    _need(isinstance(files, list) and bool(files), "latest_delivery.files must be a non-empty array")
    for index, item in enumerate(files):
        _need(isinstance(item, dict), f"latest_delivery.files[{index}] must be an object")
        for field in FILE_FIELDS:
            _need(field in item, f"latest_delivery.files[{index}].{field} is required")
        _need(_text(item["path"]) and _text(item["status"]), f"latest_delivery.files[{index}] lacks path/status")
        _need(type(item["bytes"]) is int and item["bytes"] >= 0,
              f"latest_delivery.files[{index}].bytes must be a non-negative integer")
        _need(isinstance(item["sha256"], str) and bool(SHA256_RE.fullmatch(item["sha256"])),
              f"latest_delivery.files[{index}].sha256 must be 64 hex")
    _need(delivery["parent"] == project["recorded_main_head"],
          "latest_delivery.parent must equal the recorded main head")

    evidence = data["evidence"]
    _need(isinstance(evidence, list) and bool(evidence), "evidence must be a non-empty array")
    for index, item in enumerate(evidence):
        _need(isinstance(item, dict), f"evidence[{index}] must be an object")
        _need(_text(item.get("id")), f"evidence[{index}].id is required")
        _need(_text(item.get("type")), f"evidence[{index}].type is required")


def load_ledger(path: Path) -> Any:
    """Load JSON without mutating the ledger."""
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except OSError as exc:
        raise LedgerError(f"cannot read ledger {path}: {exc}") from exc
    except json.JSONDecodeError as exc:
        raise LedgerError(f"ledger {path} is not valid JSON: {exc}") from exc


def _get_ref(client: Any, repository: str, branch: str) -> str:
    """Read one branch head using the Verifier's read-only JSON client."""
    path = f"/repos/{repository}/git/ref/heads/{quote(branch, safe='/')}"
    try:
        payload = client.json(path)
    except FetchError as exc:
        raise FetchError(str(exc)) from exc
    if not isinstance(payload, dict):
        raise FetchError("malformed ref response for " + branch)
    obj = payload.get("object")
    sha = obj.get("sha") if isinstance(obj, dict) else None
    if not isinstance(sha, str) or not SHA_RE.fullmatch(sha):
        raise FetchError("malformed ref SHA for " + branch)
    return sha


def build_digest(data: Dict[str, Any], client: Any) -> Dict[str, Any]:
    """Validate a ledger and compare its recorded remote expectations to GitHub."""
    validate_ledger(data)
    project = data["project"]
    delivery = data["latest_delivery"]
    repository = project["repository"]
    targets = [
        ("main_head", "main HEAD", project["default_branch"], project["recorded_main_head"]),
        ("delivery_branch_head", "delivery branch HEAD", delivery["branch"], delivery["commit"]),
    ]
    checks: List[Dict[str, Any]] = []
    warnings: List[str] = []
    unknown: List[str] = []
    for key, label, branch, expected in targets:
        try:
            actual = _get_ref(client, repository, branch)
        except Exception as exc:  # NOQA: BLE001 - an unreachable ref must remain UNKNOWN
            checks.append({"check": key, "label": label, "branch": branch,
                           "recorded": expected, "actual": None,
                           "status": "UNKNOWN", "error": str(exc)})
            unknown.append(key)
            warnings.append(f"{label} could not be verified: {exc}")
            continue
        status = "VERIFIED" if actual == expected else "MISMATCH"
        checks.append({"check": key, "label": label, "branch": branch,
                       "recorded": expected, "actual": actual,
                       "status": status, "error": None})
        if status == "MISMATCH":
            warnings.append(
                f"{label}: recorded {expected} but GitHub reports {actual}")

    if any(check["status"] == "MISMATCH" for check in checks):
        result = "FAIL"
    elif unknown:
        result = "UNKNOWN"
    else:
        result = "PASS"

    return {
        "digest_version": "1.0",
        "as_of": data["as_of"],
        "project": project,
        "current_phase": data["current_phase"],
        "objective": data["objective"],
        "current_status": data["current_status"],
        "completed_milestones": data["completed_milestones"],
        "next_action": data["next_action"],
        "authorization": data["authorization"],
        "current_authorizations": [
            entry for entry in data["authorization"]["entries"]
            if entry["allowed"] is True and entry["status"] == "AUTHORIZED"
        ],
        "forbidden_actions": data["forbidden_actions"],
        "open_items": data["open_items"],
        "latest_delivery": delivery,
        "recorded": {
            "main_branch": project["default_branch"],
            "main_head": project["recorded_main_head"],
            "delivery_branch": delivery["branch"],
            "delivery_branch_head": delivery["commit"],
            "delivery_parent": delivery["parent"],
        },
        "checks": checks,
        "unknown": unknown,
        "warnings": warnings,
        "result": result,
    }


def render(digest: Dict[str, Any]) -> str:
    """Render a compact text digest for the terminal."""
    lines = [
        "AI-DOS CURRENT-STATE DIGEST (read-only)",
        "RECORDED ledger as of: " + digest["as_of"],
        "Project: " + digest["project"]["repository"],
        "Phase: " + digest["current_phase"],
        "Objective: " + digest["objective"],
        "Current status: [" + digest["current_status"]["state"] + "] " +
        digest["current_status"]["summary"],
        "Next action: " + digest["next_action"],
        "",
        "Completed milestones:",
    ]
    for item in digest["completed_milestones"]:
        lines.append(f"  - {item['id']}: {item['status']}")
    lines.append("")
    lines.append("AUTHORIZATION RECORDS (RECORDED; not verified by this CLI):")
    for entry in digest["authorization"]["entries"]:
        lines.append(
            f"  - [{entry['status']} | allowed={entry['allowed']}] {entry['matter']}")
        lines.append(f"    source: {entry['source']}")
        lines.append(f"    reference: {entry['reference']}")
        lines.append(f"    scope: {entry['scope']}")
    lines.append("CURRENTLY EXECUTABLE AUTHORIZATIONS (RECORDED; not verified by this CLI):")
    if digest["current_authorizations"]:
        for entry in digest["current_authorizations"]:
            lines.append("  - " + entry["matter"])
    else:
        lines.append("  none")
    lines.append("")
    lines.append("FORBIDDEN ACTIONS:")
    for action in digest["forbidden_actions"]:
        lines.append("  - " + action)
    lines.append("")
    lines.append("OPEN ITEMS:")
    for item in digest["open_items"]:
        lines.append(f"  - [{item['status']}] {item['id']}: {item['summary']}")
    lines.append("")
    lines.append("RECORDED remote expectations:")
    recorded = digest["recorded"]
    lines.append("  main HEAD (" + recorded["main_branch"] + "): " + recorded["main_head"])
    lines.append("  delivery branch: " + recorded["delivery_branch"])
    lines.append("  delivery HEAD: " + recorded["delivery_branch_head"])
    lines.append("  delivery parent: " + recorded["delivery_parent"])
    lines.append("")
    lines.append("VERIFIED against live GitHub (read-only at this check):")
    for check in digest["checks"]:
        actual = check["actual"] if check["actual"] is not None else "(unavailable)"
        lines.append(
            f"  [{check['status']}] {check['label']}: recorded {check['recorded']} | actual {actual}")
        if check["error"]:
            lines.append("    error: " + check["error"])
    lines.append("")
    lines.append("UNKNOWN: " + (", ".join(digest["unknown"]) if digest["unknown"] else "none"))
    lines.append("WARNINGS:")
    if digest["warnings"]:
        for warning in digest["warnings"]:
            lines.append("  - " + warning)
    else:
        lines.append("  none")
    lines.append("RESULT: " + digest["result"])
    return "\n".join(lines)


def main(argv: Optional[List[str]] = None) -> int:
    parser = argparse.ArgumentParser(
        description="Read-only AI-DOS current-state ledger digest.")
    parser.add_argument("--ledger", default=None,
                        help="ledger path (default: state/current.json)")
    parser.add_argument("--json", action="store_true", dest="json_output",
                        help="print machine-readable JSON")
    args = parser.parse_args(argv)
    path = Path(args.ledger) if args.ledger else DEFAULT_LEDGER

    try:
        data = load_ledger(path)
        validate_ledger(data)
    except LedgerError as exc:
        print("LEDGER_ERROR: " + str(exc), file=sys.stderr)
        return 2

    digest = build_digest(data, GitHubClient())
    print(json.dumps(digest, indent=2, ensure_ascii=False, sort_keys=True)
          if args.json_output else render(digest))
    if digest["result"] == "PASS":
        return 0
    if digest["result"] == "FAIL":
        return 1
    return 3


if __name__ == "__main__":
    raise SystemExit(main())
