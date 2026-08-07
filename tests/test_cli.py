"""Integration tests that exercise the CLI end-to-end."""

import subprocess
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent


def run_wcount(input_bytes: bytes) -> subprocess.CompletedProcess:
    """Run wcount as a subprocess with the given stdin bytes."""
    return subprocess.run(
        [sys.executable, "-m", "wcount"],
        input=input_bytes,
        capture_output=True,
        cwd=str(PROJECT_ROOT),
    )


class TestValidInput:
    def test_empty_input(self):
        result = run_wcount(b"")
        assert result.returncode == 0
        assert result.stdout == b"0 0 0\n"

    def test_simple_text(self):
        result = run_wcount(b"hello world\n")
        assert result.returncode == 0
        assert result.stdout == b"1 2 12\n"

    def test_multiple_lines(self):
        result = run_wcount(b"one\ntwo\nthree\n")
        assert result.returncode == 0
        assert result.stdout == b"3 3 14\n"

    def test_no_trailing_newline(self):
        result = run_wcount(b"hello")
        assert result.returncode == 0
        assert result.stdout == b"0 1 5\n"

    def test_multibyte_utf8(self):
        # "café" is 5 code points but 6 bytes
        text = "café\n".encode("utf-8")
        result = run_wcount(text)
        assert result.returncode == 0
        assert result.stdout == b"1 1 5\n"

    def test_emoji(self):
        # Emoji U+1F600 is 4 bytes but 1 code point
        text = "\U0001f600\n".encode("utf-8")
        result = run_wcount(text)
        assert result.returncode == 0
        assert result.stdout == b"1 1 2\n"

    def test_only_whitespace(self):
        result = run_wcount(b"   \n\t\n")
        assert result.returncode == 0
        assert result.stdout == b"2 0 6\n"


class TestInvalidUTF8:
    def test_invalid_continuation_byte(self):
        result = run_wcount(b"\x80\x81\x82")
        assert result.returncode != 0
        assert result.stderr != b""
        assert result.stdout == b""

    def test_invalid_start_byte(self):
        result = run_wcount(b"\xff\xfe")
        assert result.returncode != 0
        assert result.stderr != b""
        assert result.stdout == b""

    def test_truncated_multibyte(self):
        # Start of a 2-byte sequence without continuation
        result = run_wcount(b"hello \xc3")
        assert result.returncode != 0
        assert result.stderr != b""
        assert result.stdout == b""

    def test_mixed_valid_and_invalid(self):
        result = run_wcount(b"hello \xfe world")
        assert result.returncode != 0
        assert result.stderr != b""
        assert result.stdout == b""
