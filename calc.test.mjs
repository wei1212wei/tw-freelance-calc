import test from "node:test";
import assert from "node:assert/strict";
import { calculateForward, calculateReverseQuote } from "./calc.js";

test("personal_tw below NT$20,000 triggers zero withholding and zero NHI", () => {
  const r = calculateForward({ grossAmount: 19999, mode: "personal_tw", hasUnionExemption: false, hours: 10 });
  assert.equal(r.taxWithheld, 0);
  assert.equal(r.nhiWithheld, 0);
  assert.equal(r.netTakeHome, 19999);
  assert.equal(r.effectiveHourly, 2000);
});

test("personal_tw at NT$20,000 triggers NHI only; at NT$30,000 triggers 10% tax + 2.11% NHI", () => {
  const r20k = calculateForward({ grossAmount: 20000, mode: "personal_tw", hasUnionExemption: false });
  assert.equal(r20k.taxWithheld, 0);
  assert.equal(r20k.nhiWithheld, 422);
  assert.equal(r20k.netTakeHome, 19578);

  const r30k = calculateForward({ grossAmount: 30000, mode: "personal_tw", hasUnionExemption: false, hours: 20 });
  assert.equal(r30k.taxWithheld, 3000);
  assert.equal(r30k.nhiWithheld, 633);
  assert.equal(r30k.netTakeHome, 26367);
  assert.equal(r30k.effectiveHourly, 1318);
});

test("occupational union exemption removes 2.11% NHI cleanly", () => {
  const r = calculateForward({ grossAmount: 30000, mode: "personal_tw", hasUnionExemption: true });
  assert.equal(r.taxWithheld, 3000);
  assert.equal(r.nhiWithheld, 0);
  assert.equal(r.netTakeHome, 27000);
});

test("company_vat adds 5% VAT without personal withholding", () => {
  const r = calculateForward({ grossAmount: 50000, mode: "company_vat" });
  assert.equal(r.vatAdded, 2500);
  assert.equal(r.clientPays, 52500);
  assert.equal(r.netTakeHome, 50000);
});

test("reverse quote computes exact minimum gross so net >= targetNet", () => {
  const rev = calculateReverseQuote({ targetNet: 30000, mode: "personal_tw", hasUnionExemption: false });
  assert.ok(rev.netTakeHome >= 30000);
  const oneLess = calculateForward({ grossAmount: rev.gross - 1, mode: "personal_tw", hasUnionExemption: false });
  assert.ok(oneLess.netTakeHome < 30000);
});
