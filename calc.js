/**
 * Taiwan Freelance Net Take-Home, Withholding Tax (10%), 2nd-Gen NHI (2.11%)
 * & Reverse-Quote Pure Calculation Engine (2026 Practical Reference)
 *
 * Rules (Taiwan individual freelance / professional service income, 勞務報酬):
 * - Income tax withholding (執行業務/稿費預扣): 10% if single payout >= NT$20,010 (tax > NT$2,000)
 * - 2nd-Gen NHI supplementary premium (二代健保補充保費): 2.11% if single payout >= NT$20,000
 *   AND freelancer does NOT provide Occupational Union exemption (職業工會投保證明).
 * - Overseas client wire transfer (海外匯款): 0% local withholding (self-reported).
 * - Optional 5% Taiwan business VAT (公司/行號開發票): invoiceTotal = quote * 1.05, no personal withholding.
 */

export const TAX_THRESHOLD = 20010;
export const TAX_RATE = 0.10;
export const NHI_THRESHOLD = 20000;
export const NHI_RATE = 0.0211;
export const VAT_RATE = 0.05;

export function calculateForward({
  grossAmount = 0,
  mode = "personal_tw", // "personal_tw" | "company_vat" | "overseas"
  hasUnionExemption = false,
  hours = 0
} = {}) {
  const gross = Math.max(0, Number(grossAmount) || 0);
  const hrs = Math.max(0, Number(hours) || 0);

  let taxWithheld = 0;
  let nhiWithheld = 0;
  let vatAdded = 0;
  let clientPays = gross;
  let netTakeHome = gross;

  if (mode === "personal_tw") {
    taxWithheld = gross >= TAX_THRESHOLD ? Math.round(gross * TAX_RATE) : 0;
    nhiWithheld = (!hasUnionExemption && gross >= NHI_THRESHOLD) ? Math.round(gross * NHI_RATE) : 0;
    netTakeHome = Math.max(0, gross - taxWithheld - nhiWithheld);
    clientPays = gross;
  } else if (mode === "company_vat") {
    vatAdded = Math.round(gross * VAT_RATE);
    clientPays = gross + vatAdded;
    netTakeHome = gross;
  } else if (mode === "overseas") {
    clientPays = gross;
    netTakeHome = gross;
  }

  const effectiveHourly = hrs > 0 ? Math.round(netTakeHome / hrs) : 0;
  const totalDeductionRate = gross > 0 ? ((taxWithheld + nhiWithheld) / gross) : 0;

  return {
    gross,
    taxWithheld,
    nhiWithheld,
    vatAdded,
    clientPays,
    netTakeHome,
    effectiveHourly,
    totalDeductionRate
  };
}

/**
 * Reverse-quote: Given a desired net take-home (e.g. NT$30,000),
 * compute the minimum integer gross quote needed so calculateForward(gross).netTakeHome >= targetNet.
 */
export function calculateReverseQuote({
  targetNet = 0,
  mode = "personal_tw",
  hasUnionExemption = false
} = {}) {
  const target = Math.max(0, Math.round(Number(targetNet) || 0));
  if (target === 0 || mode !== "personal_tw") {
    return calculateForward({ grossAmount: target, mode, hasUnionExemption });
  }

  // If target itself is below both thresholds, no withholding triggers!
  const direct = calculateForward({ grossAmount: target, mode, hasUnionExemption });
  if (direct.netTakeHome >= target) return direct;

  // Approximate combined deduction rate and refine to exact minimum integer gross
  const approxRate = TAX_RATE + (hasUnionExemption ? 0 : NHI_RATE);
  let candidate = Math.max(target, Math.floor(target / (1 - approxRate)) - 5);
  while (calculateForward({ grossAmount: candidate, mode, hasUnionExemption }).netTakeHome < target) {
    candidate += 1;
  }
  return calculateForward({ grossAmount: candidate, mode, hasUnionExemption });
}
