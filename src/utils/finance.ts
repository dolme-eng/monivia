export interface LoanCalculation {
  monthly: number;
  totalDue: number;
  totalInterest: number;
  taeg: number;
  tan: number;
}

/**
 * Solves, for the monthly rate `i`, the equation
 *   amount = sum_{k=1..months} payment / (1 + i)^k
 * then converts it to an effective annual rate (TAEG): (1 + i)^12 - 1.
 *
 * `payment` is the full fixed monthly outflow (amortizing installment plus
 * the flat insurance premium on the original principal), which is what the
 * borrower actually pays each month, so the resulting rate is the effective
 * cost of credit rather than a nominal figure.
 */
function effectiveAnnualRate(amount: number, months: number, payment: number): number {
  if (amount <= 0 || months <= 0 || payment <= 0) return 0;
  const presentValue = (i: number): number =>
    i === 0
      ? payment * months
      : (payment * (1 - Math.pow(1 + i, -months))) / i;

  // presentValue is monotonically decreasing in `i`; bisect on [0, 100% / month].
  let lo = 0;
  let hi = 1;
  for (let iter = 0; iter < 200; iter += 1) {
    const mid = (lo + hi) / 2;
    if (presentValue(mid) > amount) lo = mid;
    else hi = mid;
  }
  return Math.pow(1 + (lo + hi) / 2, 12) - 1;
}

export function calculateLoan(amount: number, months: number, insurance: boolean, tan = 0.02, insuranceRate = 0.0005): LoanCalculation {
  const monthlyRate = tan / 12;

  if (!Number.isFinite(amount) || !Number.isFinite(months) || amount <= 0 || months <= 0) {
    return { monthly: 0, totalDue: 0, totalInterest: 0, taeg: 0, tan };
  }

  // French amortization (constant installment)
  const x = Math.pow(1 + monthlyRate, months);
  const baseMonthly = monthlyRate === 0 ? amount / months : (amount * x * monthlyRate) / (x - 1);
  // Flat premium on the original principal, constant over the term
  const insuranceCost = insurance ? amount * insuranceRate : 0;
  const totalMonthly = baseMonthly + insuranceCost;

  const monthly = isFinite(totalMonthly) ? totalMonthly : 0;
  const totalDue = monthly * months;
  const totalInsurance = insurance ? insuranceCost * months : 0;
  const totalInterest = totalDue - amount - totalInsurance;

  // TAEG: effective annual rate of the actual cash flows (installments +
  // insurance premiums). Reduces to (1 + tan/12)^12 - 1 without insurance.
  const taeg = effectiveAnnualRate(amount, months, monthly);

  return {
    monthly,
    totalDue,
    totalInterest,
    taeg,
    tan
  };
}
