"""Read raw bytes from stdin and validate UTF-8 encoding."""

import sys


class InvalidUTF8Error(Exception):
    """Raised when stdin contains bytes that are not valid UTF-8."""

    def __init__(self, position: int, byte_value: int):
        self.position = position
        self.byte_value = byte_value
        super().__init__(
            f"invalid UTF-8 byte 0x{byte_value:02x} at position {position}"
        )


def read_stdin() -> str:
    """Read all of stdin as raw bytes and decode as UTF-8.

    Returns the decoded text on success.
    Raises InvalidUTF8Error if the input is not valid UTF-8.
    """
    raw = sys.stdin.buffer.read()

    try:
        return raw.decode("utf-8")
    except UnicodeDecodeError as exc:
        raise InvalidUTF8Error(
            position=exc.start,
            byte_value=raw[exc.start],
        ) from exc
