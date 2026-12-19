"""
Pytest cross-language conformance runner for Gole Number System vectors.
Usage:
    pytest runners/pytest/test_conformance.py
Requires: pytest, hypothesis (optional for property-based tests)
"""

from __future__ import annotations

import json
import math
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

from adapters.py import gole_adapter as adapter  # noqa: E402

VECTORS_DATA = json.loads((ROOT / "vectors" / "gole_conformance_vectors.json").read_text(encoding="utf-8"))
VECTORS = VECTORS_DATA["vectors"]


@pytest.mark.parametrize("vec", VECTORS, ids=[v["id"] for v in VECTORS])
def test_conformance_vector(vec: dict) -> None:
    mode = vec["mode"]
    raw_input = vec["input"]
    min_pairs = vec.get("minPairs")

    if vec["expectedErrorCode"]:
        with pytest.raises(adapter.GoleConformanceError) as exc_info:
            adapter.toGole(raw_input, mode=mode, minPairs=min_pairs)
        assert exc_info.value.code == vec["expectedErrorCode"]
    else:
        pairs = adapter.golePairs(raw_input, mode=mode, minPairs=min_pairs)
        ligature = adapter.toGole(raw_input, mode=mode, minPairs=min_pairs)
        count = adapter.goleCount(raw_input, mode=mode, minPairs=min_pairs)

        assert pairs == vec["expectedPairs"]
        assert ligature == vec["expectedLigature"]
        assert count == vec["expectedCount"]

        pua = adapter.toGolePUA(raw_input, mode=mode, minPairs=min_pairs)
        assert adapter.fromGolePUA(pua) == vec["expectedLigature"]


try:
    from hypothesis import given, settings
    from hypothesis import strategies as st

    @settings(max_examples=200)
    @given(st.text(alphabet="0123456789", min_size=1, max_size=60))
    def test_prop_identifier_roundtrip(id_str: str) -> None:
        expected = ("0" + id_str) if len(id_str) % 2 == 1 else id_str
        pairs = adapter.golePairs(id_str, mode="identifier")
        count = adapter.goleCount(id_str, mode="identifier")
        assert count == math.ceil(len(id_str) / 2)
        assert len(pairs) == count
        assert "".join(pairs) == expected
        assert adapter.fromGolePUA(adapter.toGolePUA(id_str, mode="identifier")) == expected

    @settings(max_examples=200)
    @given(st.integers(min_value=0, max_value=10**12))
    def test_prop_integer_roundtrip(n: int) -> None:
        s = str(n)
        assert adapter.fromGole(adapter.toGole(s, mode="integer")) == n
        assert adapter.fromGole(adapter.toGolePUA(s, mode="integer")) == n

except ImportError:
    pass
