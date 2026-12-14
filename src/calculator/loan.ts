/**
 * Compute monthly repayment amount.
 * @return total principal + interest payment, monthly
 * @see https://www.businessinsider.com/personal-finance/how-to-calculate-mortgage-payment
 */
export function monthlyLoanPayment(
  totalPrincipal: number,
  annualInterestRate: number,
  termYears: number,
): number {
  const monthlyRate = annualInterestRate / 12; // convert to months
  const payments = termYears * 12; // convert to months

  const x = (1 + monthlyRate) ** payments;
  return (totalPrincipal * (monthlyRate * x)) / (x - 1);
}

/**
 * Compute the initial principal from the monthly repayment amount.
 * @return total loan principal
 * @see https://www.businessinsider.com/personal-finance/how-to-calculate-mortgage-payment
 */
export function principalFromMonthlyLoanPayment(
  monthlyPayment: number,
  annualInterestRate: number,
  termYears: number,
): number {
  const monthlyRate = annualInterestRate / 12; // convert to months
  const payments = termYears * 12; // convert to months

  const x = (1 + monthlyRate) ** payments;
  return (monthlyPayment * (x - 1)) / (monthlyRate * x);
}
