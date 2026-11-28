import argparse
import hashlib
import json
import re
import ssl
import tempfile
import threading
import unittest
from types import SimpleNamespace
from unittest import mock
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import asset_acquisition
from asset_acquisition import assert_redistributable, persistent_download_url, safe_archive_path


class AcquisitionPolicyTests(unittest.TestCase):
    def test_license_must_be_explicitly_verified_for_redistribution(self):
        record = {
            "redistribution_allowed": True,
            "license_verified": True,
            "license_id": "CC0-1.0",
            "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
        }
        self.assertTrue(assert_redistributable(record))
        record["redistribution_allowed"] = False
        with self.assertRaisesRegex(ValueError, "redistribution"):
            assert_redistributable(record)

    def test_unverified_license_label_does_not_authorize_download(self):
        with self.assertRaisesRegex(ValueError, "verified"):
            assert_redistributable({"license_id": "CC0-1.0", "redistribution_allowed": True})

    def test_billiards_parser_keeps_claim_unverified_and_captures_urls(self):
        source = asset_acquisition.LIBRARY / "acquisition" / "source-lists" / "euclidi-billiards-free-asset-manifest.txt"
        rows = asset_acquisition.parse_billiards_manifest(source)
        by_id = {row["id"]: row for row in rows}
        self.assertIn("billiards-BIL-001", by_id)
        self.assertEqual(by_id["billiards-BIL-001"]["source_url"], "https://opengameart.org/content/billiards-pack")
        self.assertFalse(by_id["billiards-BIL-001"]["license_verified"])
        self.assertFalse(by_id["billiards-BIL-001"]["redistribution_allowed"])
        self.assertEqual(len([key for key in by_id if key.startswith("billiards-TECH-")]), 15)

    def test_kinetic_parser_namespaces_sources_and_marks_holds(self):
        source = asset_acquisition.LIBRARY / "acquisition" / "source-lists" / "euclidi-games-asset-acquisition-manifest.txt"
        rows = asset_acquisition.parse_kinetic_manifest(source)
        by_id = {row["id"]: row for row in rows}
        self.assertIn("kinetic-A01", by_id)
        self.assertEqual(by_id["kinetic-A01"]["target_path"], "foundations-3d/quaternius/medieval-village-megakit")
        self.assertEqual(len([key for key in by_id if re.fullmatch(r"kinetic-[A-F]\d\d", key)]), 75)
        self.assertTrue(by_id["kinetic-H07"]["status"].startswith("held"))

    def test_review_verifies_named_quaternius_cc0_packs_but_keeps_unknowns_blocked(self):
        kinetic = asset_acquisition.parse_kinetic_manifest(asset_acquisition.LIBRARY / "acquisition" / "source-lists" / "euclidi-games-asset-acquisition-manifest.txt")
        billiards = asset_acquisition.parse_billiards_manifest(asset_acquisition.LIBRARY / "acquisition" / "source-lists" / "euclidi-billiards-free-asset-manifest.txt")
        rows = kinetic + billiards
        asset_acquisition.apply_source_review(rows)
        by_id = {row["id"]: row for row in rows}
        self.assertTrue(by_id["kinetic-A04"]["redistribution_allowed"])
        self.assertTrue(by_id["kinetic-A01"]["license_verified"])
        self.assertTrue(by_id["kinetic-A01"]["redistribution_allowed"])
        self.assertEqual(by_id["kinetic-A01"]["source_url"], "https://quaternius.com/packs/medievalvillagemegakit.html")
        self.assertTrue(by_id["kinetic-A02"]["redistribution_allowed"])
        self.assertTrue(by_id["kinetic-A03"]["redistribution_allowed"])
        self.assertFalse(by_id["kinetic-A19"]["license_verified"])
        self.assertTrue(by_id["billiards-BIL-001"]["redistribution_allowed"])
        self.assertFalse(by_id["billiards-TECH-002"]["redistribution_allowed"])

    def test_archive_path_rejects_traversal_and_absolute_paths(self):
        self.assertEqual(safe_archive_path("sprites/player.png").as_posix(), "sprites/player.png")
        for unsafe in ("../outside.txt", "C:/outside.txt", "/outside.txt", "sprites/../../outside"):
            with self.subTest(unsafe=unsafe), self.assertRaises(ValueError):
                safe_archive_path(unsafe)

    def test_short_lived_signed_url_is_not_saved_as_manifest_source(self):
        self.assertIsNone(persistent_download_url("https://cdn.example/file.zip?X-Amz-Signature=secret&expires=30"))
        self.assertEqual(persistent_download_url("https://opengameart.org/files/pack.zip"),
                         "https://opengameart.org/files/pack.zip")

    def test_itch_resolver_fallback_requires_one_unambiguous_file(self):
        source = '''
        <a class="button download_btn" data-upload_id="13887750" href="javascript:void(0)">Download</a>
        <strong title="Fantasy Props MegaKit[Standard].zip" class="name">Fantasy Props MegaKit[Standard].zip</strong>
        '''
        self.assertEqual(asset_acquisition.itch_upload_candidates(source), [
            ("13887750", "Fantasy Props MegaKit[Standard].zip")
        ])

        ambiguous = source + '''<strong title="Paid Source.zip">Paid Source.zip</strong>'''
        self.assertEqual(asset_acquisition.itch_upload_candidates(ambiguous), [])

    def test_itch_upload_parser_associates_titles_with_each_upload_row(self):
        source = '''
        <div class="upload_list_widget">
          <div class="upload"><a class="button download_btn" data-upload_id="19113578">Download</a>
            <div class="info_column"><strong class="name" title="Crafting_Mining_Sampler.zip">Crafting_Mining_Sampler.zip</strong></div>
          </div>
          <div class="upload"><a class="button download_btn" data-upload_id="19113579">Download</a>
            <div class="info_column"><strong class="name" title="Preview.wav">Preview.wav</strong></div>
          </div>
        </div>
        '''
        self.assertEqual(asset_acquisition.itch_upload_candidates(source), [
            ("19113578", "Crafting_Mining_Sampler.zip"),
            ("19113579", "Preview.wav"),
        ])

        no_extension = '''
        <div class="upload"><a class="button download_btn" data-upload_id="19083425">Download</a>
          <div class="info_column"><strong class="name" title="25 Crystal &amp; Ore Sprites - PNG sheets, normals + heightmaps">25 Crystal &amp; Ore Sprites - PNG sheets, normals + heightmaps</strong></div>
        </div>
        '''
        self.assertEqual(asset_acquisition.itch_upload_candidates(no_extension), [
            ("19083425", "25 Crystal & Ore Sprites - PNG sheets, normals + heightmaps"),
        ])

    def test_itch_direct_download_uses_product_endpoint_without_purchase_page(self):
        state = {"purchase_gets": 0}
        token = "fixture-csrf-token"

        class Handler(BaseHTTPRequestHandler):
            def do_GET(self):
                if self.path == "/asset":
                    body = f'<meta name="csrf_token" value="{token}"><div class="view_game_page direct_download">CC0 1.0</div>'
                    self.send_response(200)
                    self.send_header("Content-Type", "text/html")
                    self.end_headers()
                    self.wfile.write(body.encode())
                    return
                if self.path == "/asset/purchase":
                    state["purchase_gets"] += 1
                    body = f'<meta name="csrf_token" value="{token}">'
                    self.send_response(200)
                    self.send_header("Content-Type", "text/html")
                    self.end_headers()
                    self.wfile.write(body.encode())
                    return
                if self.path == "/asset/download/token":
                    body = f'''<meta name="csrf_token" value="{token}">
                    <a class="button download_btn" data-upload_id="22">Download</a>
                    <strong title="test.zip">test.zip</strong>'''
                    self.send_response(200)
                    self.send_header("Content-Type", "text/html")
                    self.end_headers()
                    self.wfile.write(body.encode())
                    return
                self.send_error(404)

            def do_POST(self):
                if self.path == "/asset/download_url":
                    body = json.dumps({"url": f"http://127.0.0.1:{self.server.server_port}/asset/download/token"}).encode()
                    self.send_response(200)
                    self.send_header("Content-Type", "application/json")
                    self.end_headers()
                    self.wfile.write(body)
                    return
                if self.path == "/asset/file/22":
                    body = json.dumps({"url": "https://cdn.invalid/test.zip"}).encode()
                    self.send_response(200)
                    self.send_header("Content-Type", "application/json")
                    self.end_headers()
                    self.wfile.write(body)
                    return
                self.send_error(404)

            def log_message(self, *_):
                pass

        server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        url = f"http://127.0.0.1:{server.server_port}/asset"
        try:
            self.assertEqual(asset_acquisition.resolve_itch(url), "https://cdn.invalid/test.zip")
            self.assertEqual(state["purchase_gets"], 0)
        finally:
            server.shutdown()
            server.server_close()
            thread.join(timeout=2)

    def test_audit_preserves_verified_license_id_from_source_record(self):
        test_root = Path(tempfile.mkdtemp(prefix="asset-acquisition-audit-test-", dir=asset_acquisition.LIBRARY))
        pack_root = test_root / "pack"
        pack_root.mkdir()
        payload = b"verified asset payload"
        digest = hashlib.sha256(payload).hexdigest()
        asset_path = pack_root / "sample.bin"
        asset_path.write_bytes(payload)
        (pack_root / "sources.json").write_text(json.dumps({
            "sources": [{
                "source_url": "https://example.invalid/asset-page",
                "license_id": "CC0-1.0",
                "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
                "license_verified": True,
                "redistribution_allowed": True,
                "files": [{"file": "sample.bin", "sha256": digest}],
            }]
        }), encoding="utf-8")
        output = Path(tempfile.gettempdir()) / f"asset-acquisition-audit-{digest}.json"
        try:
            result = asset_acquisition.command_audit(argparse.Namespace(
                roots=[str(test_root)], output=str(output)))
            self.assertEqual(result, 0)
            rows = json.loads(output.read_text(encoding="utf-8"))["assets"]
            row = next(item for item in rows if item["local_path"].endswith("sample.bin"))
            self.assertEqual(row["license_id"], "CC0-1.0")
            self.assertEqual(row["license_url"], "https://creativecommons.org/publicdomain/zero/1.0/")
            self.assertTrue(row["redistribution_allowed"])
            self.assertEqual(row["source_url"], "https://example.invalid/asset-page")
        finally:
            output.unlink(missing_ok=True)
            for item in test_root.rglob("*"):
                if item.is_file():
                    item.unlink()
            for item in sorted((p for p in test_root.rglob("*") if p.is_dir()), reverse=True):
                item.rmdir()
            test_root.rmdir()

    def test_interrupted_download_resumes_and_unchanged_file_is_skipped(self):
        payload = b"asset bytes for a resumable transfer"
        expected = hashlib.sha256(payload).hexdigest()
        stats = {"get": 0, "range": [], "interrupt": True}

        class Handler(BaseHTTPRequestHandler):
            def do_HEAD(self):
                self.send_response(200)
                self.send_header("ETag", '"asset-v1"')
                self.send_header("Content-Length", str(len(payload)))
                self.end_headers()

            def do_GET(self):
                stats["get"] += 1
                start = int(self.headers.get("Range", "bytes=0-").split("=")[1].split("-")[0])
                stats["range"].append(start)
                self.send_response(206 if start else 200)
                self.send_header("ETag", '"asset-v1"')
                self.send_header("Content-Length", str(len(payload) - start))
                if start:
                    self.send_header("Content-Range", f"bytes {start}-{len(payload)-1}/{len(payload)}")
                self.end_headers()
                if stats["interrupt"]:
                    stats["interrupt"] = False
                    self.wfile.write(payload[:8])
                    self.wfile.flush()
                    self.connection.shutdown(1)
                    return
                self.wfile.write(payload[start:])

            def log_message(self, *_):
                pass

        server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        test_root = Path(tempfile.mkdtemp(prefix="asset-acquisition-test-", dir=asset_acquisition.LIBRARY))
        destination = test_root / "sample.bin"
        url = f"http://127.0.0.1:{server.server_port}/asset?signature=first"
        refreshed_url = f"http://127.0.0.1:{server.server_port}/asset?signature=refreshed"
        source_key = "https://example.invalid/source-page"
        try:
            with self.assertRaises(Exception):
                asset_acquisition.download_resumable(url, destination, expected, stable_source=source_key)
            size, digest = asset_acquisition.download_resumable(refreshed_url, destination, expected, stable_source=source_key)
            self.assertEqual((size, digest), (len(payload), expected))
            self.assertEqual(destination.read_bytes(), payload)
            self.assertEqual(stats["range"], [0, 8])
            asset_acquisition.download_resumable(refreshed_url, destination, expected, stable_source=source_key)
            self.assertEqual(stats["get"], 2)
        finally:
            server.shutdown()
            server.server_close()
            thread.join(timeout=2)
            for item in test_root.rglob("*"):
                if item.is_file():
                    item.unlink()
            test_root.rmdir()

    def test_windows_curl_fallback_resumes_and_skips_unchanged_file_with_verified_tls(self):
        payload = b"mining debris VFX source bytes"
        expected = hashlib.sha256(payload).hexdigest()
        source_key = "https://vinish.dev/free-vfx/debris-and-destruction"
        url = "https://vinish-vfx.pages.dev/debris-and-destruction/rock_debris_burst_sheet_512.png"
        test_root = Path(tempfile.mkdtemp(prefix="asset-acquisition-curl-test-", dir=asset_acquisition.LIBRARY))
        destination = test_root / "rock_debris_burst_sheet_512.png"
        partial = destination.with_name(destination.name + ".part")
        partial.write_bytes(payload[:8])
        partial.with_name(partial.name + ".json").write_text(json.dumps({
            "source_key": source_key,
            "expected_sha256": expected,
            "bytes": 8,
        }), encoding="utf-8")
        certificate_error = asset_acquisition.urllib.error.URLError(
            ssl.SSLCertVerificationError(1, "certificate has expired"))
        curl_calls = []

        def fake_run(command, **kwargs):
            curl_calls.append(command)
            self.assertEqual(command[0], "curl.exe")
            self.assertNotIn("--insecure", command)
            self.assertNotIn("-k", command)
            if "--head" in command:
                return SimpleNamespace(returncode=0, stdout=(
                    "HTTP/1.1 200 OK\r\n"
                    f"Content-Length: {len(payload)}\r\n"
                    'ETag: "mining-v1"\r\n'
                    "Last-Modified: Sat, 28 Nov 2026 12:00:00 GMT\r\n\r\n"
                ), stderr="")
            out_index = command.index("--output") + 1
            header_index = command.index("--dump-header") + 1
            target = Path(command[out_index])
            self.assertIn("--continue-at", command)
            self.assertEqual(target.stat().st_size, 8)
            target.write_bytes(payload)
            Path(command[header_index]).write_bytes((
                "HTTP/1.1 206 Partial Content\r\n"
                f"Content-Range: bytes 8-{len(payload)-1}/{len(payload)}\r\n"
                f"Content-Length: {len(payload)-8}\r\n"
                'ETag: "mining-v1"\r\n'
                "Last-Modified: Sat, 28 Nov 2026 12:00:00 GMT\r\n\r\n"
            ).encode("ascii"))
            return SimpleNamespace(returncode=0, stdout="", stderr="")

        try:
            with (mock.patch.object(asset_acquisition, "WINDOWS_CURL_FALLBACK", True),
                  mock.patch.object(asset_acquisition.urllib.request, "urlopen",
                                    side_effect=certificate_error),
                  mock.patch.object(asset_acquisition.subprocess, "run", side_effect=fake_run)):
                size, digest = asset_acquisition.download_resumable(
                    url, destination, expected, stable_source=source_key)
                self.assertEqual((size, digest), (len(payload), expected))
                receipt = json.loads(destination.with_name(destination.name + ".source.json").read_text(encoding="utf-8"))
                self.assertEqual(receipt.get("source_key"), source_key)
                self.assertEqual(receipt.get("etag"), '"mining-v1"')
                self.assertEqual(receipt.get("last_modified"), "Sat, 28 Nov 2026 12:00:00 GMT")
                self.assertEqual(receipt.get("content_length"), str(len(payload)))
                size, digest = asset_acquisition.download_resumable(
                    url, destination, expected, stable_source=source_key)
            self.assertEqual((size, digest), (len(payload), expected))
            self.assertEqual(destination.read_bytes(), payload)
            self.assertEqual(sum("--head" not in call for call in curl_calls), 1)
            self.assertEqual(sum("--head" in call for call in curl_calls), 1)
        finally:
            for item in test_root.rglob("*"):
                if item.is_file():
                    item.unlink()
            test_root.rmdir()


if __name__ == "__main__":
    unittest.main()
