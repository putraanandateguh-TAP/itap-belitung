// Unit test format persen pasar (bug 19 Des 2026: IHSG tampil "2.573%").
// Jalan lokal tanpa network: node --test tests/format-percent.test.ts
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { formatPercent } from "../src/lib/format.ts";

describe("formatPercent", () => {
  it("nilai persen tampil koma desimal Indonesia bertanda", () => {
    assert.equal(formatPercent(2.573), "+2,57%");
    assert.equal(formatPercent(2.28), "+2,28%");
    assert.equal(formatPercent(-0.5), "-0,50%");
    assert.equal(formatPercent(0), "0,00%");
    assert.equal(formatPercent(12.345), "+12,35%");
  });
  it("bahasa Inggris titik desimal", () => {
    assert.equal(formatPercent(2.573, "en"), "+2.57%");
  });
});
