import { z } from "zod";
import { schema } from "./schema.ts";
import { monthlyLoanPayment } from "./loan.ts";

export const MonthlyPaymentInputSchema = z.object({
  homeValue: schema.homeValue,
  downPaymentPercentOrAmount: schema.downPaymentPercentOrAmount,
  mortgageRate: schema.mortgageRate,
  mortgageTermYears: schema.mortgageTermYears,
  propertyTaxRate: schema.propertyTaxRate,
});

export type MonthlyPaymentInput = z.infer<typeof MonthlyPaymentInputSchema>;

export interface MonthlyPaymentBreakdown {
  readonly annualMortgageRate: number;
  readonly annualPropertyTax: number;
  readonly annualPropertyTaxRate: number;
  readonly downPaymentAmount: number;
  readonly downPaymentPercent: number;
  readonly homeValue: number;
  readonly loanPrincipal: number;
  readonly monthlyLoanRepayment: number;
  readonly monthlyPayment: number;
  readonly monthlyPropertyTax: number;
  readonly mortgageTermYears: number;
}

export function calculateMonthlyPayment(
  input: MonthlyPaymentInput,
): MonthlyPaymentBreakdown {
  const homeValue = input.homeValue;

  const downPaymentAmount =
    input.downPaymentPercentOrAmount > 1
      ? input.downPaymentPercentOrAmount
      : input.downPaymentPercentOrAmount * homeValue;

  const downPaymentPercent = downPaymentAmount / homeValue;

  const loanPrincipal = homeValue - downPaymentAmount;

  const monthlyLoanRepayment = monthlyLoanPayment(
    loanPrincipal,
    input.mortgageRate,
    input.mortgageTermYears,
  );

  const annualPropertyTax = input.propertyTaxRate * homeValue;
  const monthlyPropertyTax = annualPropertyTax / 12;
  const monthlyPayment = monthlyLoanRepayment + monthlyPropertyTax;

  return {
    annualMortgageRate: input.mortgageRate,
    annualPropertyTax,
    annualPropertyTaxRate: input.propertyTaxRate,
    downPaymentAmount,
    downPaymentPercent,
    homeValue,
    loanPrincipal,
    monthlyLoanRepayment,
    monthlyPayment,
    monthlyPropertyTax,
    mortgageTermYears: input.mortgageTermYears,
  };
}
