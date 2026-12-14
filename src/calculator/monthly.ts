import { z } from "zod";
import { schema } from "./schema.ts";
import { monthlyLoanPayment } from "./loan.ts";

export const MonthlyPaymentInputSchema = z.object({
  annualMortgageRate: schema.annualMortgageRate,
  annualPropertyTaxRate: schema.annualPropertyTaxRate,
  downPaymentPercentOrAmount: schema.downPaymentPercentOrAmount,
  homeValue: schema.homeValue,
  mortgageTermYears: schema.mortgageTermYears,
});

export type MonthlyPaymentInput = z.infer<typeof MonthlyPaymentInputSchema>;

export interface MonthlyPaymentBreakdown {
  readonly input: MonthlyPaymentInput;
  readonly output: {
    readonly annualPropertyTax: number;
    readonly downPaymentAmount: number;
    readonly downPaymentPercent: number;
    readonly loanPrincipal: number;
    readonly monthlyLoanRepayment: number;
    readonly monthlyPayment: number;
    readonly monthlyPropertyTax: number;
  };
}

export function calculateMonthlyPayment(
  input: MonthlyPaymentInput,
): MonthlyPaymentBreakdown {
  const downPaymentAmount =
    input.downPaymentPercentOrAmount > 1
      ? input.downPaymentPercentOrAmount
      : input.downPaymentPercentOrAmount * input.homeValue;

  const downPaymentPercent = downPaymentAmount / input.homeValue;

  const loanPrincipal = input.homeValue - downPaymentAmount;

  const monthlyLoanRepayment = monthlyLoanPayment(
    loanPrincipal,
    input.annualMortgageRate,
    input.mortgageTermYears,
  );

  const annualPropertyTax = input.annualPropertyTaxRate * input.homeValue;
  const monthlyPropertyTax = annualPropertyTax / 12;
  const monthlyPayment = monthlyLoanRepayment + monthlyPropertyTax;

  return {
    input,
    output: {
      annualPropertyTax: annualPropertyTax,
      downPaymentAmount: downPaymentAmount,
      downPaymentPercent: downPaymentPercent,
      loanPrincipal: loanPrincipal,
      monthlyLoanRepayment: monthlyLoanRepayment,
      monthlyPayment: monthlyPayment,
      monthlyPropertyTax: monthlyPropertyTax,
    },
  };
}
