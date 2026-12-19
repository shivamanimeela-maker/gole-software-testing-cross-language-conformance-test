# Gole Cross-Language Conformance Test Suite

Shared, language-neutral JSON conformance vectors (`146` vectors), pluggable adapters, Jest + `fast-check` runner, `pytest` + `hypothesis` runner, and requirements traceability matrix for the **Gole Number System**.

> **Attribution:** `Gole Number System™ by eSetu Solutions Pvt. Ltd. – https://esetu.in`

## What Was Built
- **`vectors/gole_conformance_vectors.json`:** **146** language-neutral vectors generated against official `@gole-number-system/gole-core@1.0.0` covering:
  - All 100 base-100 pairs (`VEC-PAIR-00` .. `VEC-PAIR-99`)
  - Integer mode boundaries (`0, 7, 99, 100, 101, 999, 1000, 9999, 10000, 123456`) and odd lengths (`1, 123, 12345, 1234567`)
  - Identifier mode leading-zero preservation (`"00"`, `"000"`, `"0007"`, `"00123"`, `"000000"`, `minPairs: 2/4`)
  - Large 50-, 51-, and 64-digit strings kept as strings (zero IEEE-754 precision loss)
  - 20 invalid-input vectors with standardized error codes (`ERR_EMPTY_INPUT`, `ERR_WHITESPACE`, `ERR_SIGN_NOT_ALLOWED`, `ERR_DECIMAL_NOT_ALLOWED`, `ERR_UNICODE_LOOKALIKE_DIGIT`, `ERR_NON_NUMERIC`)
- **`adapters/js/gole_adapter.js`:** Strict conformance adapter delegating all decimal↔Gole conversions to official `@gole-number-system/gole-core@1.0.0` while enforcing `ERR_*` validation codes (since raw `gole-core@1.0.0` is intentionally permissive for mixed-text rendering).
- **`adapters/py/gole_adapter.py`:** Temporary swap-in Python adapter mirroring `gole-core`'s function names (`toGole`, `toGolePUA`, `golePairs`, `goleCount`, `fromGole`, `fromGolePUA`) using the documented `U+E441..U+E4A4` range (**no official Python package is listed on PyPI as of December 2026**). Ready to swap once eSetu releases an official Python package.
- **`runners/jest/conformance.test.js`:** Jest + `fast-check` conformance runner (`146` vector tests + `2` property-based tests).
- **`runners/pytest/test_conformance.py`:** `pytest` + `hypothesis` parametrized runner mirroring the Jest suite.
- **`docs/traceability_matrix.csv` & `docs/Gole_Cross_Language_Conformance_Report.pdf`:** Full requirement-to-vector-to-test traceability matrix and 2-page Test Plan & Measured Report.

## Official Packages & Versions Used
| Package | Version | Licence |
| --- | --- | --- |
| `@gole-number-system/gole-core` | `1.0.0` | MIT (code only) |
| `@esetu-solutions/gole-number-system-fonts` | `1.0.2` (bundled) | Gole Number System Community Licence v1.0 |
| `jest` | `^29.7.0` | MIT |
| `fast-check` | `3.23.2` | MIT |
| Python (`pytest` + `hypothesis`) | Not executed locally | MIT / MPL-2.0 |

## Setup & Run Steps
```bash
# Node.js / Jest
npm install
npm run generate:vectors
npm run generate:matrix
npm test

# Python / pytest (in a Python 3.10+ environment with pytest & hypothesis installed)
pip install pytest hypothesis
pytest runners/pytest/test_conformance.py
```

## Measured Results (`docs/jest_results.json`, Executed Dec 19, 2026)
- **Measured (Jest + `fast-check` on Node `v26.14.0`, Windows 11):**
  - `Test Suites: 1 passed, 1 total`
  - `Tests: 148 passed, 148 total` (`146` conformance vectors + `2` `fast-check` property tests × `200` runs each)
  - `Time: 7.135 s`
- **Not Executed Locally (Stated Explicitly):** Python / `pytest` / `hypothesis` were not installed in this Windows test environment, so `runners/pytest/test_conformance.py` is provided ready to run rather than claimed as executed.

## Known Limits, Assumptions & AI Disclosure
- **Permissive Core vs Strict Conformance Spec:** Official `@gole-number-system/gole-core@1.0.0` does not define standardized error codes for empty strings, signs, or Unicode lookalikes in single-value integer/identifier mode (it passes them through or formats mixed text). Our conformance spec defines explicit `ERR_*` codes in the adapter layer so cross-language libraries behave identically on invalid inputs.
- **No Official PyPI Package Yet:** `adapters/py/gole_adapter.py` is a small swap-in adapter implementing the documented base-100 pairing and `U+E441..U+E4A4` PUA formula; replace with the official package once released.
- **AI Disclosure:** AI assistance was used to draft the test plan, vectors script, adapters, and documentation; all Jest/`fast-check` runs, vector generation, and pass counts were executed and measured locally.

## Sources
- eSetu Gole Integration Docs: https://www.esetu.in/gole-number-system/technology-integration
- Gole Fonts Repo (`fonts/PUA` for Pillow rendering in Python): https://github.com/esetu-solutions/gole-number-system-fonts
- Community Licence v1.0: https://www.esetu.in/gole-number-system/licence
- Installed `@gole-number-system/gole-core@1.0.0` README & TypeScript definitions

## Licence
Code is under the **MIT License** (see `LICENSE`). The `GoleStandard` font and Gole Number System are licensed under the **Gole Number System Community Licence v1.0** (`https://www.esetu.in/gole-number-system/licence`).
