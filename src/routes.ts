import express, { type Request, type Response } from "express";
import {
  calculateMonthlyPayment,
  type MonthlyPaymentInput,
  MonthlyPaymentInputSchema,
} from "./calculator/monthly.ts";
import {
  calculateMaximumAffordableBudgetPayment,
  type MaxBudgetInput,
  MaxBudgetInputSchema,
} from "./calculator/budget.ts";
import { parseFormBody, validateBodyAs } from "./parse.ts";
import type { ZodSafeParseResult } from "zod";

export const appRouter = express.Router();

appRouter.get("/", (req: Request, res: Response) => {
  res.render("index", { title: "home" });
});

appRouter.get("/monthly", (req: Request, res: Response) => {
  res.render("monthly", { title: "monthly payment" });
});

appRouter.post(
  "/monthly",
  parseFormBody,
  validateBodyAs(MonthlyPaymentInputSchema),
  (req: Request, res: Response) => {
    const title = "monthly payment";
    const result: ZodSafeParseResult<MonthlyPaymentInput> =
      res.locals["bodyResult"];

    if (!result.success) {
      return res
        .status(400)
        .render("monthly", { title, error: result.error.issues });
    }

    const breakdown = calculateMonthlyPayment(result.data);
    res.render("monthly", { title, breakdown });
  },
);

appRouter.get("/budget", (req: Request, res: Response) => {
  res.render("budget", { title: "maximum affordable budget" });
});

appRouter.post(
  "/budget",
  parseFormBody,
  validateBodyAs(MaxBudgetInputSchema),
  (req: Request, res: Response) => {
    const title = "maximum affordable budget";
    const result: ZodSafeParseResult<MaxBudgetInput> = res.locals["bodyResult"];

    if (!result.success) {
      return res
        .status(400)
        .render("budget", { title, error: result.error.issues });
    }

    const breakdown = calculateMaximumAffordableBudgetPayment(result.data);
    res.render("budget", { title, breakdown });
  },
);
