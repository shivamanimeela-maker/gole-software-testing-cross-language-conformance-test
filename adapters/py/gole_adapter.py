"""
Temporary Python conformance adapter mirroring @gole-number-system/gole-core.

NOTE: No official Gole Python package is listed on PyPI as of December 2026.
This adapter mirrors gole-core's function names (toGole, golePairs, goleCount,
fromGole, toGolePUA, fromGolePUA) and uses the documented PUA base U+E441..U+E4A4
from @gole-number-system/gole-core (1.0.0) without custom glyph artwork.
Swap this module for the official eSetu Python package once released.
"""

from __future__ import annotations

import re
from typing import List, Optional

GOLE_PUA_BASE = 0xE441
GOLE_PUA_END = 0xE4A4

_UNICODE_DIGIT_RE = re.compile(r"[\u0660-\u0669\u06F0-\u06F9\u0966-\u096F\u09E6-\u09EF\uFF10-\uFF19]")
_ASCII_DIGITS_RE = re.compile(r"^[0-9]+$")
_WS_RE = re.compile(r"\s")


class GoleConformanceError(ValueError):
    """Standardized error carrying an ERR_* conformance code."""

    def __init__(self, code: str, message: str) -> None:
        super().__init__(message)
        self.code = code


def validate_input(value: str, mode: str = "integer") -> str:
    if not isinstance(value, str):
        raise GoleConformanceError("ERR_NON_NUMERIC", "Input must be a string")
    if len(value) == 0:
        raise GoleConformanceError("ERR_EMPTY_INPUT", "Input string cannot be empty")
    if _WS_RE.search(value):
        raise GoleConformanceError("ERR_WHITESPACE", f"Whitespace is not allowed: {value!r}")
    if value.startswith(("+", "-", "\u2212")):
        raise GoleConformanceError("ERR_SIGN_NOT_ALLOWED", f"Signs are not allowed in {mode} mode")
    if "." in value:
        raise GoleConformanceError("ERR_DECIMAL_NOT_ALLOWED", f"Decimal points are not allowed in {mode} mode")
    if _UNICODE_DIGIT_RE.search(value):
        raise GoleConformanceError("ERR_UNICODE_LOOKALIKE_DIGIT", "Only ASCII digits 0-9 are allowed")
    if not _ASCII_DIGITS_RE.match(value):
        raise GoleConformanceError("ERR_NON_NUMERIC", f"Invalid characters in input: {value!r}")
    if mode == "integer":
        return value.lstrip("0") or "0"
    if mode == "identifier":
        return value
    raise GoleConformanceError("ERR_INVALID_MODE", f"Unknown mode: {mode}")


def _pad_integer(digits: str, min_pairs: Optional[int] = None) -> str:
    width = len(digits)
    if width % 2 == 1:
        digits = "0" + digits
    if min_pairs is not None and min_pairs > 0:
        target = min_pairs * 2
        if len(digits) < target:
            digits = digits.zfill(target)
    return digits


def toGole(value: str, mode: str = "integer", minPairs: Optional[int] = None) -> str:
    normalized = validate_input(value, mode)
    return _pad_integer(normalized, minPairs)


def golePairs(value: str, mode: str = "integer", minPairs: Optional[int] = None) -> List[str]:
    padded = toGole(value, mode=mode, minPairs=minPairs)
    return [padded[i : i + 2] for i in range(0, len(padded), 2)]


def goleCount(value: str, mode: str = "integer", minPairs: Optional[int] = None) -> int:
    return len(golePairs(value, mode=mode, minPairs=minPairs))


def toGolePUA(value: str, mode: str = "integer", minPairs: Optional[int] = None) -> str:
    pairs = golePairs(value, mode=mode, minPairs=minPairs)
    return "".join(chr(GOLE_PUA_BASE + int(pair)) for pair in pairs)


def fromGolePUA(pua_text: str) -> str:
    out: List[str] = []
    for ch in pua_text:
        cp = ord(ch)
        if GOLE_PUA_BASE <= cp <= GOLE_PUA_END:
            out.append(f"{cp - GOLE_PUA_BASE:02d}")
        else:
            out.append(ch)
    return "".join(out)


def fromGole(text: str) -> int:
    decoded = fromGolePUA(text)
    if not _ASCII_DIGITS_RE.match(decoded):
        raise GoleConformanceError("ERR_NON_NUMERIC", f"Invalid Gole text: {text!r}")
    return int(decoded)
