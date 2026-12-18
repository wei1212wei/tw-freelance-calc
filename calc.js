// Taiwan resident individuals. Rates apply to a single payment, in whole NT dollars.
// Part-time pay uses the first taxable row for zero dependents, not the regular
// monthly 5% election. The second threshold follows the monthly minimum wage.
export const PART_TIME = Object.freeze({
  2025: Object.freeze({ taxThreshold: 88501, nhiThreshold: 28590 }),
  2026: Object.freeze({ taxThreshold: 90501, nhiThreshold: 29500 }),
  2027: Object.freeze({ taxThreshold: 90501, nhiThreshold: 30900 })
});
export const NHI_CAP = 10000000;
export const NHI_RATE = 0.0211;
export const TAX_THRESHOLD = 20010;
export const NHI_THRESHOLD = 20000;

export function taiwanDate(date = new Date()) {
  return new Date(date.getTime() + 8 * 3600000).toISOString().slice(0, 10);
}

function wholeDollars(value) {
  const amount = Math.max(0, Math.round(Number(value) || 0));
  if (!Number.isSafeInteger(amount)) throw new RangeError("報酬金額超出可計算範圍");
  return amount;
}

function deductions(gross, partTime, paymentYear, exempt) {
  const rules = partTime ? PART_TIME[Number(paymentYear)] : {
    taxThreshold: TAX_THRESHOLD, nhiThreshold: NHI_THRESHOLD
  };
  if (!rules) throw new RangeError("查無該年度的兼職薪資扣繳與最低工資資料");
  const { taxThreshold, nhiThreshold } = rules;
  // Tax drops fractions of a dollar. NHI rounds to the nearest dollar.
  const taxWithheld = gross >= taxThreshold ? Math.floor(gross / (partTime ? 20 : 10)) : 0;
  const base = !exempt && gross >= nhiThreshold ? Math.min(gross, NHI_CAP) : 0;
  const nhiWithheld = Math.floor((base * 211 + 5000) / 10000);
  return { taxThreshold, nhiThreshold, taxWithheld, nhiWithheld };
}

export const TAX_RATE = 0.10;
export const VAT_RATE = 0.05;

export function calculateForward({
  grossAmount = 0, mode = "personal_tw", hasUnionExemption = false,
  paymentYear = Number(taiwanDate().slice(0, 4)), hours = 0
} = {}) {
  const gross = wholeDollars(grossAmount);
  const hrs = Math.max(0, Number(hours) || 0);
  let values = { taxWithheld: 0, nhiWithheld: 0 };
  let vatAdded = 0;
  if (mode === "personal_tw" || mode === "part_time_tw") {
    values = deductions(gross, mode === "part_time_tw", paymentYear, hasUnionExemption);
  } else if (mode === "company_vat") {
    vatAdded = Math.round(gross / 20);
  } else if (mode !== "overseas") {
    throw new RangeError("未支援的收款方式");
  }
  const netTakeHome = gross - values.taxWithheld - values.nhiWithheld;
  const clientPays = wholeDollars(gross + vatAdded);
  return {
    gross, ...values, vatAdded, clientPays, netTakeHome,
    effectiveHourly: hrs > 0 ? Math.round(netTakeHome / hrs) : 0,
    totalDeductionRate: gross > 0 ? (gross - netTakeHome) / gross : 0
  };
}

// Net pay can drop when a threshold is crossed. Deductions never decrease, so
// any quote smaller than the current quote plus its shortfall cannot suffice.
export function calculateReverseQuote({ targetNet = 0, ...options } = {}) {
  const target = wholeDollars(Math.ceil(Number(targetNet) || 0));
  let grossAmount = target;
  for (;;) {
    const result = calculateForward({ ...options, grossAmount });
    if (result.netTakeHome >= target) return result;
    grossAmount = wholeDollars(grossAmount + (target - result.netTakeHome));
  }
}
