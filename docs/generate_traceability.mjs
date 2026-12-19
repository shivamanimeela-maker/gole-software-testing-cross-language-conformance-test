import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const vectorsPath = path.join(__dirname, "..", "vectors", "gole_conformance_vectors.json");
const spec = JSON.parse(fs.readFileSync(vectorsPath, "utf8"));

const reqDescriptions = {
  "REQ-01": "All 100 base-100 digit pairs (00..99) map uniquely to 1 Gole symbol",
  "REQ-02": "Integer mode handles canonical boundaries (0, 99, 100, 101, 1000, 9999, 123456)",
  "REQ-03": "Odd-length whole numbers left-pad with '0' to even length",
  "REQ-04": "Integer mode strips redundant leading zeros and honors minPairs",
  "REQ-05": "Identifier mode preserves leading zeros and honors minPairs",
  "REQ-06": "50+ digit strings convert losslessly without IEEE-754 precision loss",
  "REQ-07": "Strict validation rejects invalid inputs with standardized ERR_* codes",
  "REQ-08": "Property-based tests verify round-trip and ceil(len/2) length invariants"
};

const grouped = new Map();
for (const v of spec.vectors) {
  if (!grouped.has(v.req)) grouped.set(v.req, []);
  grouped.get(v.req).push(v.id);
}

const rows = [];
for (const [req, desc] of Object.entries(reqDescriptions)) {
  const ids = grouped.get(req) || [];
  const range =
    ids.length > 5 ? `${ids[0]} .. ${ids[ids.length - 1]} (${ids.length} vectors)` : ids.join("; ") || "Property generator";
  const jestRef = req === "REQ-08" ? "PROP-01, PROP-02 (fast-check)" : `conformance.test.js [${req}]`;
  const pytestRef =
    req === "REQ-08"
      ? "test_prop_identifier_roundtrip, test_prop_integer_roundtrip (hypothesis)"
      : "test_conformance_vector (parametrized)";
  rows.push([req, desc, range, jestRef, pytestRef]);
}

const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
const header = ["Requirement ID", "Requirement Summary", "Vector IDs", "Jest Runner Test", "Pytest Runner Test"];
const csv = [header.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\n");
const outPath = path.join(__dirname, "traceability_matrix.csv");
fs.writeFileSync(outPath, "\uFEFF" + csv, "utf8");
console.log(`Wrote ${rows.length} requirement rows -> ${outPath}`);
