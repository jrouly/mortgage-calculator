import { z, type ZodType } from "zod";

/** Coalesce empty strings to undefined. */
const coalesce = <Z extends ZodType>(schema: Z) =>
  z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() === "" ? undefined : value,
    schema,
  );

export const schema = {
  annualGrossIncome: coalesce(z.coerce.number().gt(0)),
  debtIncomeRatio: coalesce(z.coerce.number().gt(0).lt(1).default(0.3)),
  downPaymentPercentOrAmount: coalesce(z.coerce.number().gte(0).default(0.2)),
  downPaymentAmount: coalesce(z.coerce.number().gte(0)),
  homeValue: coalesce(z.coerce.number().gt(0)),
  annualMortgageRate: coalesce(z.coerce.number().gt(0).lt(1).default(0.05)),
  mortgageTermYears: coalesce(z.coerce.number().gt(0).default(30)),
  annualPropertyTaxRate: coalesce(z.coerce.number().gt(0).lt(1).default(0.01)),
};
