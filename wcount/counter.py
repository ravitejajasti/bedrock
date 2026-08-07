"""Counting logic matching wc -l -w -m semantics."""

import re
from dataclasses import dataclass


@dataclass(frozen=True)
class Counts:
    lines: int
    words: int
    chars: int


# wc uses iswspace() from glibc in a UTF-8 locale. On C.UTF-8 the whitespace set is:
# U+0009-U+000D (TAB, LF, VT, FF, CR), U+0020 SPACE, U+00A0 NO-BREAK SPACE,
# U+1680 OGHAM SPACE MARK, U+2000-U+200A (various typographic spaces),
# U+202F NARROW NO-BREAK SPACE, U+205F MEDIUM MATHEMATICAL SPACE,
# U+3000 IDEOGRAPHIC SPACE.
#
# Python str.split() additionally treats U+001C-U+001F, U+0085, U+2028, U+2029
# as whitespace, which wc does NOT. We use a regex with the exact wc set.
_WC_WHITESPACE_RE = re.compile(
    "[" +
    "\u0009-\u000d" +
    "\u0020" +
    "\u00a0" +
    "\u1680" +
    "\u2000-\u200a" +
    "\u202f" +
    "\u205f" +
    "\u3000" +
    "]+"
)


def count_lines(text: str) -> int:
    return text.count("\n")


def count_words(text: str) -> int:
    if not text:
        return 0
    tokens = _WC_WHITESPACE_RE.split(text)
    return sum(1 for t in tokens if t)


def count_chars(text: str) -> int:
    return len(text)


def compute_counts(text: str) -> Counts:
    return Counts(
        lines=count_lines(text),
        words=count_words(text),
        chars=count_chars(text),
    )
