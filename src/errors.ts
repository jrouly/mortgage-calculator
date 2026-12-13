import { type NextFunction, type Request, type Response } from "express";

export const notFound = (req: Request, res: Response) => {
  res.status(404).render("error", { message: "page not found" });
};

export const serverError = (
  err: unknown,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction,
) => {
  console.error(err);
  res.status(500).render("error", { message: "internal server error" });
};
