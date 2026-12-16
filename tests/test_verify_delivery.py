#!/usr/bin/env python3
"""Offline tests for tools/verify_delivery.py."""

import copy
import hashlib
import io
import json
import sys
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
import verify_delivery as vd  # noqa: E402

REPO = "owner/repo"
COMMIT = "a" * 40
PARENT = "b" * 40
ALT = "c" * 40
MAIN = "d" * 40
BRANCH = "review/example"
FILE = "docs/example.md"
DATA = b"delivery evidence\n"
DIGEST = hashlib.sha256(DATA).hexdigest()


def make_manifest():
    return {
        "repository": REPO,
        "commit": COMMIT,
        "parent": PARENT,
        "branch": BRANCH,
        "expected_changes": [
            {"path": FILE, "status": "modified", "sha256": DIGEST, "size": len(DATA)}
        ],
        "unchanged_refs": [{"ref": "refs/heads/main", "sha": MAIN}],
    }


class FakeClient:
    def __init__(self, parents=None, files=None, branch_head=None,
                 refs=None, data=None):
        self.parents = [PARENT] if parents is None else parents
        self.files = [{"filename": FILE, "status": "modified"}] if files is None else files
        self.branch_head = COMMIT if branch_head is None else branch_head
        self.refs = {"refs/heads/main": MAIN} if refs is None else refs
        self.data = DATA if data is None else data

    def json(self, path):
        if path == f"/repos/{REPO}/commits/{COMMIT}":
            return {"sha": COMMIT, "parents": [{"sha": p} for p in self.parents]}
        if path == f"/repos/{REPO}/compare/{PARENT}...{COMMIT}":
            return {"ahead_by": 1, "behind_by": 0, "files": self.files}
        if path == f"/repos/{REPO}/git/ref/heads/{BRANCH}":
            return {"object": {"sha": self.branch_head}}
        for ref, sha in self.refs.items():
            if path == f"/repos/{REPO}/git/ref/{ref[len('refs/'):]}":
                return {"object": {"sha": sha}}
        raise AssertionError("unexpected JSON path: " + path)

    def bytes(self, path):
        if path == f"/{REPO}/{COMMIT}/{FILE}":
            return self.data
        raise AssertionError("unexpected bytes path: " + path)


class VerificationTests(unittest.TestCase):
    def test_pass_fixed_commit_and_branch(self):
        result = vd.verify_manifest(make_manifest(), FakeClient())
        self.assertTrue(result["ok"])
        self.assertTrue(result["immutable_commit"]["ok"])
        self.assertTrue(result["branch_head"]["ok"])
        self.assertTrue(result["unchanged_refs"]["ok"])

    def test_fixed_commit_passes_but_moved_branch_fails(self):
        result = vd.verify_manifest(make_manifest(), FakeClient(branch_head=ALT))
        self.assertFalse(result["ok"])
        self.assertTrue(result["immutable_commit"]["ok"])
        self.assertFalse(result["branch_head"]["ok"])
        self.assertTrue(any("branch HEAD" in e for e in result["branch_head"]["errors"]))

    def test_wrong_parent_fails(self):
        result = vd.verify_manifest(make_manifest(), FakeClient(parents=[ALT]))
        self.assertFalse(result["ok"])
        self.assertFalse(result["immutable_commit"]["ok"])
        self.assertTrue(any("not parent" in e for e in result["immutable_commit"]["errors"]))

    def test_multiple_parents_fails(self):
        result = vd.verify_manifest(make_manifest(), FakeClient(parents=[PARENT, ALT]))
        self.assertFalse(result["ok"])
        self.assertFalse(result["immutable_commit"]["ok"])

    def test_extra_changed_file_fails(self):
        files = [{"filename": FILE, "status": "modified"},
                 {"filename": "extra.txt", "status": "added"}]
        result = vd.verify_manifest(make_manifest(), FakeClient(files=files))
        self.assertFalse(result["ok"])
        self.assertFalse(result["immutable_commit"]["ok"])

    def test_missing_changed_file_fails(self):
        result = vd.verify_manifest(make_manifest(), FakeClient(files=[]))
        self.assertFalse(result["ok"])
        self.assertFalse(result["immutable_commit"]["ok"])

    def test_hash_mismatch_fails(self):
        result = vd.verify_manifest(make_manifest(), FakeClient(data=b"tampered\n"))
        self.assertFalse(result["ok"])
        self.assertFalse(result["immutable_commit"]["ok"])

    def test_size_mismatch_fails(self):
        manifest = make_manifest()
        manifest["expected_changes"][0]["size"] += 1
        result = vd.verify_manifest(manifest, FakeClient())
        self.assertFalse(result["ok"])
        self.assertFalse(result["immutable_commit"]["ok"])

    def test_branch_check_is_optional(self):
        manifest = make_manifest()
        del manifest["branch"]
        result = vd.verify_manifest(manifest, FakeClient())
        self.assertTrue(result["ok"])
        self.assertFalse(result["branch_head"]["checked"])
        self.assertIsNone(result["branch_head"]["ok"])

    def test_unchanged_ref_mismatch_fails(self):
        result = vd.verify_manifest(make_manifest(), FakeClient(refs={"refs/heads/main": ALT}))
        self.assertFalse(result["ok"])
        self.assertTrue(result["immutable_commit"]["ok"])
        self.assertFalse(result["unchanged_refs"]["ok"])

    def test_invalid_manifest_is_rejected(self):
        manifest = make_manifest()
        manifest["expected_changes"] = []
        with self.assertRaises(vd.InputError):
            vd.verify_manifest(manifest, FakeClient())

    def test_fetch_error_propagates(self):
        class FailingClient(FakeClient):
            def json(self, path):
                raise vd.FetchError("offline")

        with self.assertRaises(vd.FetchError):
            vd.verify_manifest(make_manifest(), FailingClient())

    def test_cli_pass_returns_zero_and_json(self):
        with tempfile.TemporaryDirectory() as folder:
            manifest_path = Path(folder) / "manifest.json"
            manifest_path.write_text(json.dumps(make_manifest()), encoding="utf-8")
            with mock.patch.object(vd, "GitHubClient", return_value=FakeClient()):
                output = io.StringIO()
                with redirect_stdout(output):
                    code = vd.main([str(manifest_path), "--json"])
        self.assertEqual(code, 0)
        self.assertTrue(json.loads(output.getvalue())["ok"])
        self.assertIn("immutable_commit", output.getvalue())

    def test_cli_verification_failure_returns_one(self):
        with tempfile.TemporaryDirectory() as folder:
            manifest_path = Path(folder) / "manifest.json"
            manifest_path.write_text(json.dumps(make_manifest()), encoding="utf-8")
            with mock.patch.object(
                    vd, "GitHubClient", return_value=FakeClient(branch_head=ALT)):
                output = io.StringIO()
                with redirect_stdout(output):
                    code = vd.main([str(manifest_path)])
        self.assertEqual(code, 1)
        self.assertIn("FIXED_COMMIT_INTEGRITY: PASS", output.getvalue())
        self.assertIn("MUTABLE_BRANCH_HEAD: FAIL", output.getvalue())
        self.assertIn("VERDICT: FAIL", output.getvalue())

    def test_cli_invalid_input_returns_two(self):
        with tempfile.TemporaryDirectory() as folder:
            manifest_path = Path(folder) / "bad.json"
            manifest_path.write_text("{}", encoding="utf-8")
            error = io.StringIO()
            with redirect_stderr(error):
                code = vd.main([str(manifest_path)])
        self.assertEqual(code, 2)
        self.assertIn("INPUT_ERROR", error.getvalue())


if __name__ == "__main__":
    unittest.main()
