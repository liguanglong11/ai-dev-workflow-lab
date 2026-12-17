#!/usr/bin/env python3
"""Offline tests for tools/status_digest.py."""

import copy
import io
import json
import sys
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path
from unittest import mock
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
import status_digest as sd  # noqa: E402

LEDGER_PATH = ROOT / "state" / "current.json"
BASE_LEDGER = json.loads(LEDGER_PATH.read_text(encoding="utf-8"))
REPO = BASE_LEDGER["project"]["repository"]
MAIN_BRANCH = BASE_LEDGER["project"]["default_branch"]
DELIVERY_BRANCH = BASE_LEDGER["latest_delivery"]["branch"]
MAIN_SHA = BASE_LEDGER["project"]["recorded_main_head"]
DELIVERY_SHA = BASE_LEDGER["latest_delivery"]["commit"]
ALT = "f" * 40
MAIN_PATH = f"/repos/{REPO}/git/ref/heads/{quote(MAIN_BRANCH, safe='/')}"
DELIVERY_PATH = f"/repos/{REPO}/git/ref/heads/{quote(DELIVERY_BRANCH, safe='/')}"


def ledger():
    return copy.deepcopy(BASE_LEDGER)


class FakeClient:
    def __init__(self, main_sha=MAIN_SHA, delivery_sha=DELIVERY_SHA):
        self.values = {MAIN_PATH: main_sha, DELIVERY_PATH: delivery_sha}

    def json(self, path):
        if path in self.values:
            return {"object": {"sha": self.values[path]}}
        raise AssertionError("unexpected JSON path: " + path)


class FailingNetworkClient:
    def json(self, path):
        raise sd.FetchError("network unavailable")


def run_cli(data, client, *extra):
    """Write a temporary ledger and call sd.main offline."""
    with tempfile.TemporaryDirectory() as folder:
        path = Path(folder) / "ledger.json"
        path.write_text(json.dumps(data), encoding="utf-8")
        with mock.patch.object(sd, "GitHubClient", return_value=client):
            out = io.StringIO()
            err = io.StringIO()
            with redirect_stdout(out), redirect_stderr(err):
                code = sd.main(["--ledger", str(path), *extra])
        return code, out.getvalue(), err.getvalue()


class LedgerValidationTests(unittest.TestCase):
    def test_valid_ledger(self):
        sd.validate_ledger(ledger())

    def test_ledger_records_required_current_facts(self):
        data = ledger()
        self.assertEqual(data["project"]["recorded_main_head"], MAIN_SHA)
        self.assertEqual(data["latest_delivery"]["commit"], DELIVERY_SHA)
        self.assertEqual(data["latest_delivery"]["branch"], DELIVERY_BRANCH)
        self.assertEqual(data["latest_delivery"]["unit_tests"]["passed"], 15)
        self.assertEqual(data["latest_delivery"]["unit_tests"]["status"], "PASS")
        self.assertFalse(data["current_status"]["main_contains_mvp01"])
        self.assertFalse(data["latest_delivery"]["merged_to_main"])
        ids = {x["id"] for x in data["completed_milestones"]}
        self.assertTrue({"W1-08", "MVP-01", "MVP-02", "MVP-03", "MVP-04", "MVP-05"} <= ids)
        mvp04 = next(x for x in data["completed_milestones"] if x["id"] == "MVP-04")
        self.assertEqual(mvp04["scope"], "external_validation_case_not_ai_dos_delivery")
        w1 = next(x for x in data["completed_milestones"] if x["id"] == "W1-08")
        self.assertEqual(w1["closure_record_review_status"], "AWAITING INDEPENDENT REVIEW")
        self.assertIn("NOT_AUTHORIZED", data["current_status"]["w2_status"])
        w2 = next(x for x in data["open_items"] if x["id"] == "W2")
        self.assertEqual(w2["authorization"], "NOT_AUTHORIZED")
        self.assertIn("MVP-06", data["current_phase"])
        entry = data["authorization"]["entries"][0]
        self.assertEqual(entry["status"], "COMPLETED")
        self.assertFalse(entry["allowed"])
        self.assertEqual(entry["source"], "Human message in the current conversation")
        self.assertIn("MVP-06", entry["reference"])
        self.assertIn("state/current.json", entry["scope"])

    def test_missing_required_field(self):
        for field in sd.REQUIRED_TOP_LEVEL:
            with self.subTest(field=field):
                data = ledger()
                del data[field]
                with self.assertRaises(sd.LedgerError):
                    sd.validate_ledger(data)

    def test_invalid_commit_sha(self):
        data = ledger()
        data["project"]["recorded_main_head"] = "abc123"
        with self.assertRaises(sd.LedgerError):
            sd.validate_ledger(data)

    def test_invalid_delivery_sha(self):
        data = ledger()
        data["latest_delivery"]["commit"] = "not-a-commit"
        with self.assertRaises(sd.LedgerError):
            sd.validate_ledger(data)

    def test_missing_authorization_source(self):
        data = ledger()
        data["authorization"]["entries"][0]["source"] = ""
        with self.assertRaises(sd.LedgerError):
            sd.validate_ledger(data)

    def test_missing_authorization_reference(self):
        data = ledger()
        data["authorization"]["entries"][0]["reference"] = "   "
        with self.assertRaises(sd.LedgerError):
            sd.validate_ledger(data)

    def test_unauthorized_entry_cannot_be_allowed(self):
        data = ledger()
        data["authorization"]["entries"][0]["status"] = "NOT_AUTHORIZED"
        data["authorization"]["entries"][0]["allowed"] = True
        with self.assertRaises(sd.LedgerError):
            sd.validate_ledger(data)

    def test_authorized_entry_must_be_allowed(self):
        data = ledger()
        data["authorization"]["entries"][0]["status"] = "AUTHORIZED"
        data["authorization"]["entries"][0]["allowed"] = False
        with self.assertRaises(sd.LedgerError):
            sd.validate_ledger(data)

    def test_completed_authorization_is_valid(self):
        data = ledger()
        entry = data["authorization"]["entries"][0]
        self.assertEqual(entry["status"], "COMPLETED")
        self.assertFalse(entry["allowed"])
        sd.validate_ledger(data)

    def test_completed_authorization_cannot_be_allowed(self):
        data = ledger()
        data["authorization"]["entries"][0]["allowed"] = True
        with self.assertRaises(sd.LedgerError):
            sd.validate_ledger(data)


class DigestTests(unittest.TestCase):
    def test_digest_pass(self):
        digest = sd.build_digest(ledger(), FakeClient())
        self.assertEqual(digest["result"], "PASS")
        self.assertEqual([x["status"] for x in digest["checks"]], ["VERIFIED", "VERIFIED"])
        self.assertEqual(digest["unknown"], [])
        self.assertEqual(digest["warnings"], [])

    def test_main_mismatch_fails(self):
        digest = sd.build_digest(ledger(), FakeClient(main_sha=ALT))
        self.assertEqual(digest["result"], "FAIL")
        self.assertEqual(digest["checks"][0]["status"], "MISMATCH")
        self.assertTrue(any("main HEAD" in w for w in digest["warnings"]))

    def test_branch_head_mismatch_fails(self):
        digest = sd.build_digest(ledger(), FakeClient(delivery_sha=ALT))
        self.assertEqual(digest["result"], "FAIL")
        self.assertEqual(digest["checks"][1]["status"], "MISMATCH")
        self.assertEqual(digest["checks"][1]["actual"], ALT)

    def test_network_failure_is_unknown(self):
        digest = sd.build_digest(ledger(), FailingNetworkClient())
        self.assertEqual(digest["result"], "UNKNOWN")
        self.assertEqual([x["status"] for x in digest["checks"]], ["UNKNOWN", "UNKNOWN"])
        self.assertEqual(digest["unknown"], ["main_head", "delivery_branch_head"])
        self.assertTrue(digest["warnings"])

    def test_text_labels_recorded_verified_unknown(self):
        text = sd.render(sd.build_digest(ledger(), FakeClient()))
        self.assertIn("RECORDED", text)
        self.assertIn("VERIFIED", text)
        self.assertIn("UNKNOWN: none", text)
        self.assertIn("RESULT: PASS", text)

    def test_json_is_valid(self):
        code, out, err = run_cli(ledger(), FakeClient(), "--json")
        self.assertEqual(code, 0)
        self.assertEqual(err, "")
        data = json.loads(out)
        self.assertEqual(data["result"], "PASS")
        self.assertIn("recorded", data)
        self.assertIn("authorization", data)
        self.assertEqual(data["current_authorizations"], [])
        self.assertEqual(data["checks"][0]["status"], "VERIFIED")

    def test_cli_text_pass_returns_zero(self):
        code, out, err = run_cli(ledger(), FakeClient())
        self.assertEqual(code, 0)
        self.assertEqual(err, "")
        self.assertIn("RESULT: PASS", out)
        self.assertIn("FORBIDDEN ACTIONS", out)

    def test_cli_mismatch_returns_one(self):
        code, out, err = run_cli(ledger(), FakeClient(main_sha=ALT), "--json")
        self.assertEqual(code, 1)
        self.assertEqual(json.loads(out)["result"], "FAIL")
        self.assertEqual(err, "")

    def test_cli_network_failure_returns_three(self):
        code, out, err = run_cli(ledger(), FailingNetworkClient(), "--json")
        self.assertEqual(code, 3)
        self.assertEqual(json.loads(out)["result"], "UNKNOWN")
        self.assertEqual(err, "")

    def test_cli_invalid_ledger_returns_two(self):
        data = ledger()
        del data["authorization"]
        code, out, err = run_cli(data, FakeClient())
        self.assertEqual(code, 2)
        self.assertEqual(out, "")
        self.assertIn("LEDGER_ERROR", err)

    def test_default_ledger_path_works(self):
        with mock.patch.object(sd, "GitHubClient", return_value=FakeClient()):
            out = io.StringIO()
            with redirect_stdout(out):
                code = sd.main(["--json"])
        self.assertEqual(code, 0)
        self.assertEqual(json.loads(out.getvalue())["result"], "PASS")

    def test_completed_authorization_not_rendered_as_executable(self):
        digest = sd.build_digest(ledger(), FakeClient())
        self.assertEqual(digest["current_authorizations"], [])
        text = sd.render(digest)
        self.assertIn("[COMPLETED | allowed=False]", text)
        self.assertIn("CURRENTLY EXECUTABLE AUTHORIZATIONS (RECORDED; not verified by this CLI):\n  none", text)


if __name__ == "__main__":
    unittest.main()
