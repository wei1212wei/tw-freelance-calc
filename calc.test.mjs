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

test("tax fractions, NHI half dollars, and the single-payment cap", () => {
  const calc = grossAmount => calculateForward({ grossAmount });
  assert.equal(calc(20009).taxWithheld, 0);
  assert.equal(calc(20010).taxWithheld, 2001);
  assert.equal(calc(30005).taxWithheld, 3000);
  assert.equal(calc(105000).nhiWithheld, 2216);
  assert.equal(calc(11000000).nhiWithheld, 211000);
  const high = calculateReverseQuote({ targetNet: 10000000 });
  assert.equal(high.gross, 11345555);
  assert.equal(high.netTakeHome, 10000000);
  assert.equal(calc(high.gross - 1).netTakeHome, 9999999);
});

test("reverse quotes find the first solution even when net pay drops", () => {
  for (const mode of ["personal_tw", "part_time_tw"]) {
    for (const hasUnionExemption of [false, true]) {
      const options = { mode, paymentYear: 2026, hasUnionExemption, hours: 10 };
      const targets = [0, 19578, 19999, 20000, 20009, 20010, 29499, 29500, 30000, 88591, 90500, 90501, 100000];
      let i = 0;
      for (let grossAmount = 0; grossAmount <= 120000 && i < targets.length; grossAmount++) {
        const actual = calculateForward({ ...options, grossAmount });
        while (i < targets.length && actual.netTakeHome >= targets[i]) {
          const result = calculateReverseQuote({ ...options, targetNet: targets[i++] });
          assert.equal(result.gross, grossAmount);
          assert.equal(result.effectiveHourly, actual.effectiveHourly);
        }
      }
      assert.equal(i, targets.length);
    }
  }
});

test("part-time salary, invoicing and overseas assumptions stay separate", () => {
  const part = (paymentYear, grossAmount) => calculateForward({ mode: "part_time_tw", paymentYear, grossAmount });
  assert.equal(part(2025, 90000).taxWithheld, 4500);
  assert.equal(part(2026, 45000).netTakeHome, 44050);
  assert.equal(part(2027, 30000).nhiWithheld, 0);
  assert.equal(part(2027, 30900).nhiWithheld, 652);
  assert.equal(part(2027, 90500).taxWithheld, 0);
  assert.equal(part(2027, 90501).taxWithheld, 4525);
  assert.throws(() => part(2028, 90000), RangeError);
  assert.equal(calculateReverseQuote({ mode: "company_vat", targetNet: 50010 }).clientPays, 52511);
  assert.equal(calculateReverseQuote({ mode: "overseas", targetNet: 30000 }).gross, 30000);
  assert.throws(() => calculateReverseQuote({ targetNet: Infinity }), RangeError);
});
