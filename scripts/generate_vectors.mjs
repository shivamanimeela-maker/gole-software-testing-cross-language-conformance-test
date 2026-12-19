import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const g = require("@gole-number-system/gole-core");

// Generate canonical language-neutral vectors using official @gole-number-system/gole-core@1.0.0.
const vectors = [];

// 1. All 100 pair values (00..99) in identifier mode
for (let i = 0; i < 100; i++) {
  const input = String(i).padStart(2, "0");
  const expectedPairs = g.golePairs(input);
  vectors.push({
    id: `VEC-PAIR-${input}`,
    req: "REQ-01",
    description: `Exhaustive pair value ${input} (1 Gole symbol)`,
    mode: "identifier",
    input,
    minPairs: null,
    expectedPairs,
    expectedLigature: g.toGole(input),
    expectedCount: g.goleCount(input),
    expectedErrorCode: null
  });
}

// 2. Integer mode boundaries & odd/even lengths
const intBoundaries = [
  ["VEC-BND-000", "REQ-02", "Zero boundary", "0", null],
  ["VEC-BND-007", "REQ-02", "Single-digit odd length", "7", null],
  ["VEC-BND-099", "REQ-02", "Upper single-pair boundary", "99", null],
  ["VEC-BND-100", "REQ-02", "Lower two-pair boundary (odd length 3)", "100", null],
  ["VEC-BND-101", "REQ-02", "Two-pair boundary + 1", "101", null],
  ["VEC-BND-999", "REQ-03", "Odd length 3 upper", "999", null],
  ["VEC-BND-1000", "REQ-02", "Even length 4 lower", "1000", null],
  ["VEC-BND-9999", "REQ-02", "Upper two-pair boundary", "9999", null],
  ["VEC-BND-10000", "REQ-03", "Odd length 5 lower", "10000", null],
  ["VEC-BND-123456", "REQ-02", "Canonical example from spec", "123456", null],
  ["VEC-ODD-1", "REQ-03", "Odd length 1 digit", "1", null],
  ["VEC-ODD-123", "REQ-03", "Odd length 3 digits", "123", null],
  ["VEC-ODD-12345", "REQ-03", "Odd length 5 digits", "12345", null],
  ["VEC-ODD-1234567", "REQ-03", "Odd length 7 digits", "1234567", null],
  ["VEC-INT-LEADZERO", "REQ-04", "Integer mode strips redundant leading zeros", "000123", null],
  ["VEC-INT-MINPAIRS", "REQ-04", "Integer mode honors minPairs=3", "7", 3]
];

for (const [id, req, description, rawInput, minPairs] of intBoundaries) {
  const canonicalInt = rawInput.replace(/^0+(?=\d)/, "");
  const opts = minPairs ? { minPairs } : undefined;
  vectors.push({
    id,
    req,
    description,
    mode: "integer",
    input: rawInput,
    minPairs,
    expectedPairs: g.golePairs(canonicalInt, opts),
    expectedLigature: g.toGole(canonicalInt, opts),
    expectedCount: g.goleCount(canonicalInt, opts),
    expectedErrorCode: null
  });
}

// 3. Identifier mode (leading zeros preserved) + minPairs
const idCases = [
  ["VEC-ID-00", "REQ-05", "All-zero 2-digit identifier", "00", null],
  ["VEC-ID-000", "REQ-05", "All-zero 3-digit identifier pads left", "000", null],
  ["VEC-ID-0007", "REQ-05", "4-digit ID with 3 leading zeros", "0007", null],
  ["VEC-ID-00123", "REQ-05", "5-digit ID with leading zeros pads to 6", "00123", null],
  ["VEC-ID-000000", "REQ-05", "6-digit all-zero identifier", "000000", null],
  ["VEC-ID-MINP2", "REQ-05", "Identifier '7' padded with minPairs=2", "7", 2],
  ["VEC-ID-MINP4", "REQ-05", "Identifier '0042' padded with minPairs=4", "0042", 4]
];

for (const [id, req, description, input, minPairs] of idCases) {
  const opts = minPairs ? { minPairs } : undefined;
  vectors.push({
    id,
    req,
    description,
    mode: "identifier",
    input,
    minPairs,
    expectedPairs: g.golePairs(input, opts),
    expectedLigature: g.toGole(input, opts),
    expectedCount: g.goleCount(input, opts),
    expectedErrorCode: null
  });
}

// 4. Huge 50+ digit strings (kept strictly as strings to avoid IEEE-754 precision loss)
const big50 = "12345678901234567890123456789012345678901234567890";
const big51 = "912345678901234567890123456789012345678901234567890";
const big64Id = "0000" + "1234567890".repeat(6);
for (const [id, req, description, mode, input] of [
  ["VEC-BIG-50", "REQ-06", "50-digit even-length integer string", "integer", big50],
  ["VEC-BIG-51", "REQ-06", "51-digit odd-length integer string", "integer", big51],
  ["VEC-BIG-64-ID", "REQ-06", "64-digit identifier string with 4 leading zeros", "identifier", big64Id]
]) {
  vectors.push({
    id,
    req,
    description,
    mode,
    input,
    minPairs: null,
    expectedPairs: g.golePairs(input),
    expectedLigature: g.toGole(input),
    expectedCount: g.goleCount(input),
    expectedErrorCode: null
  });
}

// 5. Invalid inputs with standardized expected error codes
const invalidCases = [
  ["VEC-ERR-EMPTY", "Empty string input", ""],
  ["VEC-ERR-WS-ONLY", "Whitespace-only string", "   "],
  ["VEC-ERR-WS-LEAD", "Leading whitespace", " 123"],
  ["VEC-ERR-WS-TRAIL", "Trailing whitespace", "123 "],
  ["VEC-ERR-WS-MID", "Embedded space", "12 34"],
  ["VEC-ERR-PLUS", "Leading plus sign (+)", "+123"],
  ["VEC-ERR-MINUS", "Leading ASCII minus sign (-)", "-123"],
  ["VEC-ERR-UMINUS", "Leading Unicode minus sign (U+2212)", "\u2212123"],
  ["VEC-ERR-DEC", "Decimal point inside input", "12.5"],
  ["VEC-ERR-DEC-LEAD", "Leading decimal point", ".5"],
  ["VEC-ERR-DEC-TRAIL", "Trailing decimal point", "12."],
  ["VEC-ERR-ARABIC", "Arabic-Indic digits", "١٢٣"],
  ["VEC-ERR-FULLWIDTH", "Full-width Unicode digits", "１２３"],
  ["VEC-ERR-DEVANAGARI", "Devanagari digits", "१२३"],
  ["VEC-ERR-BENGALI", "Bengali digits", "০১২"],
  ["VEC-ERR-ALPHA", "Alphabetic text", "abc"],
  ["VEC-ERR-ALNUM", "Mixed alphanumeric", "12a34"],
  ["VEC-ERR-COMMA", "Comma separator inside input", "12,345"],
  ["VEC-ERR-NAN", "Literal NaN string", "NaN"],
  ["VEC-ERR-INF", "Literal Infinity string", "Infinity"]
];

const errorCodeMap = {
  "VEC-ERR-EMPTY": "ERR_EMPTY_INPUT",
  "VEC-ERR-WS-ONLY": "ERR_WHITESPACE",
  "VEC-ERR-WS-LEAD": "ERR_WHITESPACE",
  "VEC-ERR-WS-TRAIL": "ERR_WHITESPACE",
  "VEC-ERR-WS-MID": "ERR_WHITESPACE",
  "VEC-ERR-PLUS": "ERR_SIGN_NOT_ALLOWED",
  "VEC-ERR-MINUS": "ERR_SIGN_NOT_ALLOWED",
  "VEC-ERR-UMINUS": "ERR_SIGN_NOT_ALLOWED",
  "VEC-ERR-DEC": "ERR_DECIMAL_NOT_ALLOWED",
  "VEC-ERR-DEC-LEAD": "ERR_DECIMAL_NOT_ALLOWED",
  "VEC-ERR-DEC-TRAIL": "ERR_DECIMAL_NOT_ALLOWED",
  "VEC-ERR-ARABIC": "ERR_UNICODE_LOOKALIKE_DIGIT",
  "VEC-ERR-FULLWIDTH": "ERR_UNICODE_LOOKALIKE_DIGIT",
  "VEC-ERR-DEVANAGARI": "ERR_UNICODE_LOOKALIKE_DIGIT",
  "VEC-ERR-BENGALI": "ERR_UNICODE_LOOKALIKE_DIGIT",
  "VEC-ERR-ALPHA": "ERR_NON_NUMERIC",
  "VEC-ERR-ALNUM": "ERR_NON_NUMERIC",
  "VEC-ERR-COMMA": "ERR_NON_NUMERIC",
  "VEC-ERR-NAN": "ERR_NON_NUMERIC",
  "VEC-ERR-INF": "ERR_NON_NUMERIC"
};

for (const [id, description, input] of invalidCases) {
  vectors.push({
    id,
    req: "REQ-07",
    description,
    mode: "integer",
    input,
    minPairs: null,
    expectedPairs: null,
    expectedLigature: null,
    expectedCount: null,
    expectedErrorCode: errorCodeMap[id]
  });
}

const out = {
  specVersion: "1.0.0",
  generatedBy: "@gole-number-system/gole-core@1.0.0",
  generatedAt: new Date().toISOString(),
  attribution: "Gole Number System™ by eSetu Solutions Pvt. Ltd. – https://esetu.in",
  vectorCount: vectors.length,
  vectors
};

const outPath = path.join(__dirname, "..", "vectors", "gole_conformance_vectors.json");
fs.writeFileSync(outPath, JSON.stringify(out, null, 2), "utf8");
console.log(`Generated ${vectors.length} conformance vectors -> ${outPath}`);
