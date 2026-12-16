#!/usr/bin/env python3
"""Read-only verifier for a fixed GitHub delivery commit.

Usage:
    python3 tools/verify_delivery.py MANIFEST.json [--json]

The manifest is JSON with this shape:

    {
      "repository": "owner/repo",
      "commit": "<full commit SHA>",
      "parent": "<full expected parent SHA>",
      "branch": "review/example",                  # optional
      "expected_changes": [
        {"path": "notes/example.md", "status": "modified",
         "sha256": "<64 lowercase hex>", "size": 123}
      ],
      "unchanged_refs": [
        {"ref": "refs/heads/main", "sha": "<full commit SHA>"}
      ]
    }

Supported change statuses are added, modified and removed. Removed entries
must have null sha256 and size; every other entry must specify both.

The check is deliberately split into two independent parts:
  * immutable_commit: the fixed commit's parent, exact changed-path set,
    and hashes of the file bytes at that commit; and
  * branch_head: the optional, mutable check that the named branch currently
    points to that same commit.

A passed fixed-commit check remains meaningful after a branch moves, but the
overall result is FAIL when a requested branch-head equality check no longer
holds.

No credentials are read. Only public read-only HTTPS endpoints are used:
GitHub REST API for commit/compare/ref metadata, and commit-pinned Raw URLs
for file bytes. This tool never writes to GitHub.

Exit codes: 0 = PASS, 1 = verification FAIL, 2 = invalid input, 3 = fetch error.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Dict, List, Optional

API_BASE = "https://api.github.com"
RAW_BASE = "https://raw.githubusercontent.com"
API_VERSION = "2026-03-10"
TIMEOUT_SECONDS = 30
ALLOWED_STATUSES = {"added", "modified", "removed"}
SHA_RE = re.compile(r"^(?:[0-9a-f]{40}|[0-9a-f]{64})$")
REPO_RE = re.compile(r"^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$")
SHA256_RE = re.compile(r"^[0-9a-f]{64}$")


class InputError(ValueError):
    """The manifest or argument is invalid."""


class FetchError(RuntimeError):
    """A required read-only request failed or returned unusable data."""


class GitHubClient:
    """Small read-only urllib client for public GitHub data."""

    def __init__(self, api_base: str = API_BASE, raw_base: str = RAW_BASE,
                 timeout: int = TIMEOUT_SECONDS) -> None:
        self.api_base = api_base.rstrip("/")
        self.raw_base = raw_base.rstrip("/")
        self.timeout = timeout

    def _get(self, url: str, accept: str) -> bytes:
        request = urllib.request.Request(url, headers={
            "Accept": accept,
            "User-Agent": "ai-dos-delivery-verifier/1.0",
            "X-GitHub-Api-Version": API_VERSION,
        })
        try:
            with urllib.request.urlopen(request, timeout=self.timeout) as response:
                return response.read()
        except urllib.error.HTTPError as exc:
            raise FetchError(f"HTTP {exc.code} for {url}") from exc
        except (urllib.error.URLError, OSError) as exc:
            raise FetchError(f"request failed for {url}: {exc}") from exc

    def json(self, path: str) -> Any:
        raw = self._get(self.api_base + path, "application/vnd.github+json")
        try:
            return json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError) as exc:
            raise FetchError(f"invalid JSON from {self.api_base + path}") from exc

    def bytes(self, path: str) -> bytes:
        return self._get(self.raw_base + path, "*/*")


def _sha(value: Any, label: str) -> str:
    if not isinstance(value, str) or not SHA_RE.fullmatch(value.lower()):
        raise InputError(f"{label} must be a full 40- or 64-hex commit SHA")
    return value.lower()


def _validate_path(value: Any) -> str:
    if not isinstance(value, str) or not value:
        raise InputError("expected change path must be a non-empty string")
    if value.startswith("/") or "\\" in value or "\x00" in value:
        raise InputError(f"unsafe repository path: {value!r}")
    parts = value.split("/")
    if any(part in ("", ".", "..") for part in parts):
        raise InputError(f"unsupported repository path: {value!r}")
    return value


def validate_manifest(value: Any) -> Dict[str, Any]:
    """Validate and normalize a manifest without doing any I/O."""
    if not isinstance(value, dict):
        raise InputError("manifest must be a JSON object")
    allowed = {"repository", "commit", "parent", "branch",
               "expected_changes", "unchanged_refs"}
    unknown = set(value) - allowed
    if unknown:
        raise InputError("unknown manifest field(s): " + ", ".join(sorted(unknown)))

    repository = value.get("repository")
    if not isinstance(repository, str) or not REPO_RE.fullmatch(repository):
        raise InputError("repository must be owner/repo")
    owner, name = repository.split("/", 1)
    if owner in (".", "..") or name in (".", ".."):
        raise InputError("invalid repository name")

    commit = _sha(value.get("commit"), "commit")
    parent = _sha(value.get("parent"), "parent")
    if commit == parent:
        raise InputError("commit and parent must differ")

    branch = value.get("branch")
    if branch is not None:
        if not isinstance(branch, str) or not branch.strip():
            raise InputError("branch must be a non-empty string when supplied")
        branch = branch.strip()
        if branch.startswith("refs/heads/"):
            branch = branch[len("refs/heads/"):]
        elif branch.startswith("refs/"):
            raise InputError("branch must be a branch name or refs/heads/...")
        if not branch or ".." in branch or branch.endswith(".lock"):
            raise InputError("invalid branch name")

    changes = value.get("expected_changes")
    if not isinstance(changes, list) or not changes:
        raise InputError("expected_changes must be a non-empty array")
    normalized_changes: List[Dict[str, Any]] = []
    seen = set()
    for index, item in enumerate(changes):
        if not isinstance(item, dict):
            raise InputError(f"expected_changes[{index}] must be an object")
        if set(item) - {"path", "status", "sha256", "size"}:
            raise InputError(f"expected_changes[{index}] has unknown fields")
        path = _validate_path(item.get("path"))
        if path in seen:
            raise InputError(f"duplicate expected path: {path}")
        seen.add(path)
        status = item.get("status")
        if status not in ALLOWED_STATUSES:
            raise InputError(
                f"expected_changes[{index}].status must be one of "
                "added, modified, removed")
        digest = item.get("sha256")
        size = item.get("size")
        if status == "removed":
            if digest is not None or size is not None:
                raise InputError("removed entries require null sha256 and size")
        else:
            if not isinstance(digest, str) or not SHA256_RE.fullmatch(digest.lower()):
                raise InputError(f"expected_changes[{index}].sha256 must be 64 hex")
            if type(size) is not int or size < 0:
                raise InputError(f"expected_changes[{index}].size must be a non-negative integer")
            digest = digest.lower()
        normalized_changes.append(
            {"path": path, "status": status, "sha256": digest, "size": size})

    refs = value.get("unchanged_refs", [])
    if not isinstance(refs, list):
        raise InputError("unchanged_refs must be an array when supplied")
    normalized_refs: List[Dict[str, str]] = []
    seen_refs = set()
    for index, item in enumerate(refs):
        if not isinstance(item, dict) or set(item) != {"ref", "sha"}:
            raise InputError(f"unchanged_refs[{index}] must have exactly ref and sha")
        ref = item.get("ref")
        if not isinstance(ref, str) or not (
                ref.startswith("refs/heads/") or ref.startswith("refs/tags/")):
            raise InputError("unchanged_refs[].ref must start with refs/heads/ or refs/tags/")
        if ref in seen_refs:
            raise InputError(f"duplicate unchanged ref: {ref}")
        seen_refs.add(ref)
        normalized_refs.append({"ref": ref, "sha": _sha(item.get("sha"), "unchanged_ref.sha")})

    return {"repository": repository, "commit": commit, "parent": parent,
            "branch": branch, "expected_changes": normalized_changes,
            "unchanged_refs": normalized_refs}


def _ref_path(ref: str) -> str:
    """Convert refs/heads/x or refs/tags/x to the Git ref API path."""
    if not ref.startswith("refs/"):
        raise InputError("ref must start with refs/")
    return urllib.parse.quote(ref[len("refs/"):], safe="/")


def verify_manifest(manifest: Any, client: Any) -> Dict[str, Any]:
    """Verify a manifest using a client with json(path) and bytes(path) methods."""
    m = validate_manifest(manifest)
    repository = m["repository"]
    commit = m["commit"]
    parent = m["parent"]

    immutable: Dict[str, Any] = {
        "ok": False,
        "commit": commit,
        "expected_parent": parent,
        "parents": [],
        "changed_files": [],
        "expected_changes": m["expected_changes"],
        "content": [],
        "errors": [],
    }
    branch_result: Dict[str, Any] = {
        "checked": False, "ok": None, "branch": m["branch"],
        "expected": commit, "actual": None, "errors": [],
    }
    refs_result: Dict[str, Any] = {
        "checked": 0, "ok": None, "entries": [], "errors": [],
    }

    # Immutable commit identity and parent relationship.
    commit_obj = client.json(f"/repos/{repository}/commits/{commit}")
    if commit_obj.get("sha") != commit:
        immutable["errors"].append("commit response SHA does not equal requested commit")
    parents = [p.get("sha") for p in commit_obj.get("parents", [])
               if isinstance(p, dict)]
    immutable["parents"] = parents
    if len(parents) != 1:
        immutable["errors"].append(
            f"commit must have exactly one parent; found {len(parents)}")
    if parent not in parents:
        immutable["errors"].append(
            f"requested parent {parent} is not parent of the commit")

    # Exact changed-path/status set comes from the pinned parent->commit diff.
    compare = client.json(
        f"/repos/{repository}/compare/{parent}...{commit}")
    if compare.get("ahead_by") != 1:
        immutable["errors"].append(
            f"parent->commit compare ahead_by is {compare.get('ahead_by')!r}, expected 1")
    files = compare.get("files")
    if not isinstance(files, list):
        immutable["errors"].append("compare response has no files list")
        files = []
    if len(files) >= 300:
        immutable["errors"].append(
            "compare returned the 300-file boundary; completeness is not proven")
    immutable["changed_files"] = [
        {"path": f.get("filename"), "status": f.get("status")} for f in files
        if isinstance(f, dict)
    ]
    actual_pairs = sorted(
        (f.get("filename"), f.get("status")) for f in files if isinstance(f, dict))
    expected_pairs = sorted(
        (c["path"], c["status"]) for c in m["expected_changes"])
    if actual_pairs != expected_pairs:
        immutable["errors"].append(
            "changed paths/statuses do not exactly match expected_changes: "
            f"expected={expected_pairs!r} actual={actual_pairs!r}")

    # Content is fetched at the fixed commit, never from the mutable branch.
    actual_paths = {f.get("filename") for f in files if isinstance(f, dict)}
    for expected in m["expected_changes"]:
        path = expected["path"]
        if expected["status"] == "removed":
            continue
        if path not in actual_paths:
            continue  # already reported as a changed-set mismatch
        data = client.bytes(
            f"/{repository}/{commit}/{urllib.parse.quote(path, safe='/')}")
        actual_digest = hashlib.sha256(data).hexdigest()
        actual_size = len(data)
        item = {
            "path": path,
            "ok": actual_digest == expected["sha256"] and actual_size == expected["size"],
            "expected_sha256": expected["sha256"],
            "actual_sha256": actual_digest,
            "expected_size": expected["size"],
            "actual_size": actual_size,
        }
        immutable["content"].append(item)
        if not item["ok"]:
            immutable["errors"].append(
                f"content mismatch for {path} at fixed commit "
                f"(sha256 {actual_digest}, size {actual_size})")

    immutable["ok"] = not immutable["errors"]

    # Mutable branch-head consistency is deliberately separate.
    if m["branch"] is not None:
        branch_result["checked"] = True
        branch_obj = client.json(
            f"/repos/{repository}/git/ref/heads/{urllib.parse.quote(m['branch'], safe='/')}")
        actual_head = branch_obj.get("object", {}).get("sha")
        branch_result["actual"] = actual_head
        if actual_head != commit:
            branch_result["errors"].append(
                "branch HEAD does not point at the verified fixed commit")
        branch_result["ok"] = actual_head == commit

    # Optional unchanged-ref invariants (for example main/history branches).
    for ref_entry in m["unchanged_refs"]:
        actual = client.json(
            f"/repos/{repository}/git/ref/{_ref_path(ref_entry['ref'])}")
        actual_sha = actual.get("object", {}).get("sha")
        entry = {"ref": ref_entry["ref"], "expected": ref_entry["sha"],
                 "actual": actual_sha, "ok": actual_sha == ref_entry["sha"]}
        refs_result["entries"].append(entry)
        if not entry["ok"]:
            refs_result["errors"].append(
                f"{ref_entry['ref']} is {actual_sha!r}, expected {ref_entry['sha']!r}")
    refs_result["checked"] = len(refs_result["entries"])
    if refs_result["checked"]:
        refs_result["ok"] = not refs_result["errors"]

    overall = (immutable["ok"] and
               (not branch_result["checked"] or bool(branch_result["ok"])) and
               (refs_result["checked"] == 0 or bool(refs_result["ok"])))
    return {"ok": overall, "repository": repository, "commit": commit,
            "expected_parent": parent, "immutable_commit": immutable,
            "branch_head": branch_result, "unchanged_refs": refs_result}


def render(result: Dict[str, Any]) -> str:
    """Render a compact human-readable report; the JSON mode has all fields."""
    immutable = result["immutable_commit"]
    branch = result["branch_head"]
    refs = result["unchanged_refs"]
    lines = [
        f"FIXED_COMMIT_INTEGRITY: {'PASS' if immutable['ok'] else 'FAIL'}",
        f"  commit: {result['commit']}",
        f"  expected_parent: {result['expected_parent']}",
        f"  parents: {immutable['parents']}",
    ]
    for error in immutable["errors"]:
        lines.append(f"  ERROR: {error}")
    if branch["checked"]:
        lines.append(f"MUTABLE_BRANCH_HEAD: {'PASS' if branch['ok'] else 'FAIL'}")
        lines.append(f"  branch: {branch['branch']}")
        lines.append(f"  head: {branch['actual']}")
        for error in branch["errors"]:
            lines.append(f"  ERROR: {error}")
    else:
        lines.append("MUTABLE_BRANCH_HEAD: NOT_CHECKED")
    if refs["checked"]:
        lines.append(f"UNCHANGED_REFS: {'PASS' if refs['ok'] else 'FAIL'}")
        for entry in refs["entries"]:
            lines.append(
                f"  {entry['ref']}: {entry['actual']} ({'OK' if entry['ok'] else 'MISMATCH'})")
    else:
        lines.append("UNCHANGED_REFS: NOT_CHECKED")
    lines.append(f"VERDICT: {'PASS' if result['ok'] else 'FAIL'}")
    return "\n".join(lines)


def main(argv: Optional[List[str]] = None) -> int:
    parser = argparse.ArgumentParser(
        description="Read-only verification of a fixed GitHub delivery commit.")
    parser.add_argument("manifest", help="path to a JSON manifest, or - for stdin")
    parser.add_argument("--json", action="store_true", dest="json_output")
    args = parser.parse_args(argv)

    try:
        if args.manifest == "-":
            raw = sys.stdin.read()
        else:
            with open(args.manifest, "r", encoding="utf-8") as handle:
                raw = handle.read()
        manifest = json.loads(raw)
        result = verify_manifest(manifest, GitHubClient())
    except (OSError, json.JSONDecodeError, InputError) as exc:
        print(f"INPUT_ERROR: {exc}", file=sys.stderr)
        return 2
    except FetchError as exc:
        print(f"FETCH_ERROR: {exc}", file=sys.stderr)
        return 3

    print(json.dumps(result, indent=2, sort_keys=True) if args.json_output
          else render(result))
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
