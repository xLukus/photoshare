import { AppError } from "../lib/errors.js";
import type { Request, Response, NextFunction } from "express";
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (err instanceof AppError) {
    return res.status(err.status).json({
      error: { code: err.code, message: err.message },
    });
  }
  console.log(err);
  return res
    .status(500)
    .json({ error: { code: "INTERNAL", message: "Something went wrong " } });
}
