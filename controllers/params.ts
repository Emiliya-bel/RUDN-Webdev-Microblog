import type { Request, Response, NextFunction } from "express";
import { AppError } from "../types/errors.ts";

export function positiveInteger(value: unknown, field: string): number {
  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    throw new AppError("invalid", `${field} должен быть целым положительным числом`);
  }
  const result = Number(value);
  if (!Number.isSafeInteger(result) || result <= 0) {
    throw new AppError("invalid", `${field} должен быть целым положительным числом`);
  }
  return result;
}

export function validatePathId(field: string) {
  return (req: Request, _res: Response, next: NextFunction) => {
    positiveInteger(req.params[field], field);
    next();
  };
}
