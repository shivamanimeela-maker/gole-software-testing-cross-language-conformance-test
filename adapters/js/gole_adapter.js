/**
 * Strict conformance adapter wrapping the official @gole-number-system/gole-core (1.0.0).
 * All decimal <-> Gole conversions delegate strictly to @gole-number-system/gole-core.
 * Standardized ERR_* input validation is applied here because gole-core@1.0.0 itself is
 * intentionally permissive for mixed-text rendering (e.g. "" -> "", "١٢٣" -> "١٢٣").
 */
const g = require("@gole-number-system/gole-core");

class GoleConformanceError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "GoleConformanceError";
    this.code = code;
  }
}

const UNICODE_DIGIT_RE = /[\u0660-\u0669\u06F0-\u06F9\u0966-\u096F\u09E6-\u09EF\uFF10-\uFF19]/;

function validateInput(input, mode = "integer") {
  if (typeof input !== "string") {
    throw new GoleConformanceError("ERR_NON_NUMERIC", "Input must be a language-neutral string");
  }
  if (input.length === 0) {
    throw new GoleConformanceError("ERR_EMPTY_INPUT", "Input string cannot be empty");
  }
  if (/\s/.test(input)) {
    throw new GoleConformanceError("ERR_WHITESPACE", `Whitespace is not allowed: ${JSON.stringify(input)}`);
  }
  if (input.startsWith("+") || input.startsWith("-") || input.startsWith("\u2212")) {
    throw new GoleConformanceError("ERR_SIGN_NOT_ALLOWED", `Signs are not allowed in ${mode} mode`);
  }
  if (input.includes(".")) {
    throw new GoleConformanceError("ERR_DECIMAL_NOT_ALLOWED", `Decimal points are not allowed in ${mode} mode`);
  }
  if (UNICODE_DIGIT_RE.test(input)) {
    throw new GoleConformanceError("ERR_UNICODE_LOOKALIKE_DIGIT", "Only ASCII digits 0-9 are allowed");
  }
  if (!/^[0-9]+$/.test(input)) {
    throw new GoleConformanceError("ERR_NON_NUMERIC", `Invalid characters in input: ${JSON.stringify(input)}`);
  }
  if (mode === "integer") {
    return input.replace(/^0+(?=\d)/, "");
  }
  if (mode === "identifier") {
    return input;
  }
  throw new GoleConformanceError("ERR_INVALID_MODE", `Unknown mode: ${mode}`);
}

function toGole(input, { mode = "integer", minPairs = null } = {}) {
  const normalized = validateInput(input, mode);
  return g.toGole(normalized, minPairs ? { minPairs } : undefined);
}

function toGolePUA(input, { mode = "integer", minPairs = null } = {}) {
  const normalized = validateInput(input, mode);
  return g.toGolePUA(normalized, minPairs ? { minPairs } : undefined);
}

function golePairs(input, { mode = "integer", minPairs = null } = {}) {
  const normalized = validateInput(input, mode);
  return g.golePairs(normalized, minPairs ? { minPairs } : undefined);
}

function goleCount(input, { mode = "integer", minPairs = null } = {}) {
  const normalized = validateInput(input, mode);
  return g.goleCount(normalized, minPairs ? { minPairs } : undefined);
}

function fromGole(text) {
  return g.fromGole(text);
}

function fromGolePUA(puaText) {
  return g.fromGolePUA(puaText);
}

module.exports = {
  GoleConformanceError,
  validateInput,
  toGole,
  toGolePUA,
  golePairs,
  goleCount,
  fromGole,
  fromGolePUA
};
