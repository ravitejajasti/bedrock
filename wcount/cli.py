"""CLI orchestration: read, validate, count, format, and handle errors."""

import sys

from .reader import read_stdin, InvalidUTF8Error
from .counter import compute_counts


EXIT_SUCCESS = 0
EXIT_INVALID_INPUT = 1


def format_output(lines: int, words: int, chars: int) -> str:
    """Format counts as a single space-separated line with trailing newline."""
    return f"{lines} {words} {chars}\n"


def run() -> int:
    """Execute the tool. Returns the process exit code."""
    try:
        text = read_stdin()
    except InvalidUTF8Error as exc:
        sys.stderr.write(f"wcount: error: {exc}\n")
        return EXIT_INVALID_INPUT

    counts = compute_counts(text)
    sys.stdout.write(format_output(counts.lines, counts.words, counts.chars))
    return EXIT_SUCCESS


def main() -> None:
    """Entry point for the console_scripts wrapper."""
    sys.exit(run())
