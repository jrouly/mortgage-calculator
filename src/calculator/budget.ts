import { z } from "zod";
import { schema } from "./schema.ts";
import { principalFromMonthlyLoanPayment } from "./loan.ts";

export const MaxBudgetInputSchema = z.object({
  annualGrossIncome: schema.annualGrossIncome,
  downPaymentAmount: schema.downPaymentAmount,
  debtIncomeRatio: schema.debtIncomeRatio,
  annualMortgageRate: schema.annualMortgageRate,
  mortgageTermYears: schema.mortgageTermYears,
  annualPropertyTaxRate: schema.annualPropertyTaxRate,
});

export type MaxBudgetInput = z.infer<typeof MaxBudgetInputSchema>;

export interface MaxBudgetBreakdown {
  readonly input: {
    readonly annualGrossIncome: number;
    readonly downPaymentAmount: number;
    readonly debtIncomeRatio: number;
    readonly annualMortgageRate: number;
    readonly mortgageTermYears: number;
    readonly annualPropertyTaxRate: number;
  };
  readonly output: {
    readonly monthlyGrossIncome: number;
    readonly downPaymentPercent: number;
    readonly monthlyPayment: number;
    readonly monthlyLoanRepayment: number;
    readonly monthlyPropertyTax: number;
    readonly loanPrincipal: number;
    readonly homeValue: number;
    readonly annualPropertyTaxAmount: number;
  };
}

function estimateMonthlyPropertyTax(
  monthlyPayment: number,
  downPayment: number,
  annualMortgageRate: number,
  mortgageTermYears: number,
  annualPropertyTaxRate: number,
): number {
  const estimates: [number, number][] = Array.from(
    { length: Math.floor(monthlyPayment) + 1 },
    (_, propertyTax) => {
      const loanRepayment = monthlyPayment - propertyTax;
      const principal = principalFromMonthlyLoanPayment(
        loanRepayment,
        annualMortgageRate,
        mortgageTermYears,
      );
      const homeValue = principal + downPayment;

      const annualPropertyTax = homeValue * annualPropertyTaxRate;
      const monthlyPropertyTax = annualPropertyTax / 12;

      return [propertyTax, Math.abs(monthlyPropertyTax - propertyTax)];
    },
  );

  return estimates.reduce((best, current) =>
    current[1] < best[1] ? current : best,
  )[0];
}

export function calculateMaximumAffordableBudgetPayment(
  input: MaxBudgetInput,
): MaxBudgetBreakdown {
  const monthlyGrossIncome = input.annualGrossIncome / 12;
  const monthlyPayment = monthlyGrossIncome * input.debtIncomeRatio;

  const monthlyPropertyTaxAmount = estimateMonthlyPropertyTax(
    monthlyPayment,
    input.downPaymentAmount,
    input.annualMortgageRate,
    input.mortgageTermYears,
    input.annualPropertyTaxRate,
  );
  const annualPropertyTaxAmount = monthlyPropertyTaxAmount * 12;
  const monthlyLoanRepayment = monthlyPayment - monthlyPropertyTaxAmount;
  const loanPrincipal = principalFromMonthlyLoanPayment(
    monthlyLoanRepayment,
    input.annualMortgageRate,
    input.mortgageTermYears,
  );
  const homeValue = loanPrincipal + input.downPaymentAmount;
  const downPaymentPercent = input.downPaymentAmount / homeValue;

  return {
    input,
    output: {
      monthlyGrossIncome: monthlyGrossIncome,
      downPaymentPercent: downPaymentPercent,
      monthlyPayment: monthlyPayment,
      monthlyLoanRepayment: monthlyLoanRepayment,
      monthlyPropertyTax: monthlyPropertyTaxAmount,
      loanPrincipal: loanPrincipal,
      homeValue: Number(homeValue.toFixed(2)),
      annualPropertyTaxAmount: Number(annualPropertyTaxAmount.toFixed(2)),
    },
  };
}
