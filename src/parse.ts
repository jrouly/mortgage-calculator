import {
  type NextFunction,
  type Request,
  type Response,
  urlencoded,
} from "express";
import { type ZodObject } from "zod";

/** URL encoded form parser. */
export const parseFormBody = urlencoded({
  extended: true, // Allow rich objects and arrays.
  limit: "10kb", // Limit total payload size.
  parameterLimit: 10, // Limit total number of allowed parameters.
});

/** Validate a request body as a particular schema using Zod. The parsed body is stored as the "parsedBody" local. */
export const validateBodyAs =
  (schema: ZodObject) => (req: Request, res: Response, next: NextFunction) => {
    res.locals["bodyResult"] = schema.safeParse(req.body);
    next();
  };
