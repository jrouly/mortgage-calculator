import { z } from "zod";
import { schema } from "./schema.ts";
import { principalFromMonthlyLoanPayment } from "./loan.ts";

export const MaxBudgetInputSchema = z.object({
  annualGrossIncome: schema.annualGrossIncome,
  downPaymentAmount: schema.downPaymentAmount,
  debtIncomeRatio: schema.debtIncomeRatio,
  mortgageRate: schema.mortgageRate,
  mortgageTermYears: schema.mortgageTermYears,
  propertyTaxRate: schema.propertyTaxRate,
});

export type MaxBudgetInput = z.infer<typeof MaxBudgetInputSchema>;

export interface MaxBudgetBreakdown {
  readonly annualGrossIncome: number;
  readonly monthlyGrossIncome: number;
  readonly debtIncomeRatio: number;
  readonly downPaymentAmount: number;
  readonly downPaymentPercent: number;
  readonly monthlyPayment: number;
  readonly monthlyLoanRepayment: number;
  readonly monthlyPropertyTax: number;
  readonly loanPrincipal: number;
  readonly homeValue: number;
  readonly annualMortgageRate: number;
  readonly mortgageTermYears: number;
  readonly annualPropertyTaxRate: number;
  readonly annualPropertyTaxAmount: number;
}

function estimateMonthlyPropertyTax(
  monthlyPayment: number,
  downPayment: number,
  mortgageRate: number,
  mortgageTermYears: number,
  propertyTaxRate: number,
): number {
  const estimates: [number, number][] = Array.from(
    { length: Math.floor(monthlyPayment) + 1 },
    (_, propertyTax) => {
      const loanRepayment = monthlyPayment - propertyTax;
      const principal = principalFromMonthlyLoanPayment(
        loanRepayment,
        mortgageRate,
        mortgageTermYears,
      );
      const homeValue = principal + downPayment;

      const annualPropertyTax = homeValue * propertyTaxRate;
      const monthlyPropertyTax = annualPropertyTax / 12;

      return [propertyTax, Math.abs(monthlyPropertyTax - propertyTax)];
    },
  );

  return estimates.reduce((best, current) =>
    current[1] < best[1] ? current : best,
  )[0];
}

/** Determine maximum affordable home price. */
export function calculateMaximumAffordableBudgetPayment(
  input: MaxBudgetInput,
): MaxBudgetBreakdown {
  const monthlyGrossIncome = input.annualGrossIncome / 12;
  const monthlyPayment = monthlyGrossIncome * input.debtIncomeRatio;

  const monthlyPropertyTaxAmount = estimateMonthlyPropertyTax(
    monthlyPayment,
    input.downPaymentAmount,
    input.mortgageRate,
    input.mortgageTermYears,
    input.propertyTaxRate,
  );
  const annualPropertyTaxAmount = monthlyPropertyTaxAmount * 12;
  const monthlyLoanRepayment = monthlyPayment - monthlyPropertyTaxAmount;
  const loanPrincipal = principalFromMonthlyLoanPayment(
    monthlyLoanRepayment,
    input.mortgageRate,
    input.mortgageTermYears,
  );
  const homeValue = loanPrincipal + input.downPaymentAmount;
  const downPaymentPercent = input.downPaymentAmount / homeValue;

  return {
    annualGrossIncome: input.annualGrossIncome,
    monthlyGrossIncome: monthlyGrossIncome,
    debtIncomeRatio: input.debtIncomeRatio,
    downPaymentAmount: input.downPaymentAmount,
    downPaymentPercent: downPaymentPercent,
    monthlyPayment: monthlyPayment,
    monthlyLoanRepayment: monthlyLoanRepayment,
    monthlyPropertyTax: monthlyPropertyTaxAmount,
    loanPrincipal: loanPrincipal,
    homeValue: homeValue,
    annualMortgageRate: input.mortgageRate,
    mortgageTermYears: input.mortgageTermYears,
    annualPropertyTaxRate: input.propertyTaxRate,
    annualPropertyTaxAmount: annualPropertyTaxAmount,
  };
}
