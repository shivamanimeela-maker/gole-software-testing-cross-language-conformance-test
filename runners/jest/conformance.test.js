const fs = require("node:fs");
const path = require("node:path");
const fc = require("fast-check");
const adapter = require("../../adapters/js/gole_adapter");

const VECTORS_PATH = path.resolve(__dirname, "../../vectors/gole_conformance_vectors.json");
const spec = JSON.parse(fs.readFileSync(VECTORS_PATH, "utf8"));
const FC_RUNS = Number(process.env.FC_NUM_RUNS || 200);

describe(`Gole Cross-Language Conformance — Jest Runner (${spec.vectorCount} vectors)`, () => {
  for (const vec of spec.vectors) {
    test(`${vec.id} [${vec.req}]: ${vec.description}`, () => {
      if (vec.expectedErrorCode) {
        try {
          adapter.toGole(vec.input, { mode: vec.mode, minPairs: vec.minPairs });
          throw new Error(`Expected error ${vec.expectedErrorCode} for ${JSON.stringify(vec.input)}`);
        } catch (err) {
          expect(err.code).toBe(vec.expectedErrorCode);
        }
      } else {
        const opts = { mode: vec.mode, minPairs: vec.minPairs };
        const pairs = adapter.golePairs(vec.input, opts);
        const ligature = adapter.toGole(vec.input, opts);
        const count = adapter.goleCount(vec.input, opts);

        expect(pairs).toEqual(vec.expectedPairs);
        expect(ligature).toBe(vec.expectedLigature);
        expect(count).toBe(vec.expectedCount);

        // Lossless PUA round-trip (especially critical for >15-digit IDs)
        const pua = adapter.toGolePUA(vec.input, opts);
        expect(adapter.fromGolePUA(pua)).toBe(vec.expectedLigature);
      }
    });
  }

  test("PROP-01 [REQ-08]: fast-check identifier round-trip & length rule (1..60 digits)", () => {
    const idArb = fc
      .array(fc.constantFrom("0", "1", "2", "3", "4", "5", "6", "7", "8", "9"), {
        minLength: 1,
        maxLength: 60
      })
      .map((a) => a.join(""));

    fc.assert(
      fc.property(idArb, (id) => {
        const pairs = adapter.golePairs(id, { mode: "identifier" });
        const count = adapter.goleCount(id, { mode: "identifier" });
        const pua = adapter.toGolePUA(id, { mode: "identifier" });
        const expected = id.length % 2 === 1 ? "0" + id : id;

        expect(count).toBe(Math.ceil(id.length / 2));
        expect(pairs.length).toBe(count);
        expect(pairs.join("")).toBe(expected);
        expect(adapter.fromGolePUA(pua)).toBe(expected);
      }),
      { numRuns: FC_RUNS }
    );
  });

  test("PROP-02 [REQ-08]: fast-check integer round-trip for safe non-negative ints", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 999999999999 }), (n) => {
        const s = String(n);
        expect(adapter.fromGole(adapter.toGole(s, { mode: "integer" }))).toBe(n);
        expect(adapter.fromGole(adapter.toGolePUA(s, { mode: "integer" }))).toBe(n);
      }),
      { numRuns: FC_RUNS }
    );
  });
});
