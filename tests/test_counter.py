"""Unit tests for the counting module."""

from wcount.counter import count_lines, count_words, count_chars, compute_counts


class TestCountLines:
    def test_empty_input(self):
        assert count_lines("") == 0

    def test_single_line_no_newline(self):
        assert count_lines("hello") == 0

    def test_single_line_with_newline(self):
        assert count_lines("hello\n") == 1

    def test_multiple_lines(self):
        assert count_lines("one\ntwo\nthree\n") == 3

    def test_only_newlines(self):
        assert count_lines("\n\n\n") == 3

    def test_no_trailing_newline(self):
        assert count_lines("one\ntwo") == 1


class TestCountWords:
    def test_empty_input(self):
        assert count_words("") == 0

    def test_whitespace_only(self):
        assert count_words("   \t\n  ") == 0

    def test_single_word(self):
        assert count_words("hello") == 1

    def test_multiple_words(self):
        assert count_words("hello world foo") == 3

    def test_mixed_whitespace_delimiters(self):
        assert count_words("one\ttwo\nthree   four") == 4

    def test_leading_and_trailing_whitespace(self):
        assert count_words("  hello world  ") == 2

    def test_unicode_whitespace(self):
        # Non-breaking space (U+00A0) is Unicode whitespace
        assert count_words("hello world") == 2


class TestCountChars:
    def test_empty_input(self):
        assert count_chars("") == 0

    def test_ascii(self):
        assert count_chars("hello") == 5

    def test_multibyte_characters(self):
        # Each emoji is one code point regardless of byte length
        assert count_chars("\U0001f600") == 1

    def test_mixed_ascii_and_multibyte(self):
        assert count_chars("hi é") == 4

    def test_newlines_count_as_chars(self):
        assert count_chars("a\nb\n") == 4


class TestComputeCounts:
    def test_integration(self):
        text = "hello world\nfoo bar baz\n"
        counts = compute_counts(text)
        assert counts.lines == 2
        assert counts.words == 5
        assert counts.chars == 24
