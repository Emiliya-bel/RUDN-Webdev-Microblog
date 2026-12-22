import type { Request, Response, NextFunction } from "express";
import { AppError } from "../types/errors.ts";

export function notFound(_req: Request, res: Response) {
  res.status(404).json({ error: "Маршрут не найден" });
}

export function handleError(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof AppError) {
    const statuses = { invalid: 400, notFound: 404, conflict: 409 };
    res.status(statuses[error.kind]).json({ error: error.message });
    return;
  }
  if (typeof error === "object" && error !== null && "status" in error && (error.status === 400 || error.status === 413)) {
    res.status(400).json({ error: "Некорректный запрос" });
    return;
  }
  console.error(error);
  res.status(500).json({ error: "Внутренняя ошибка сервера" });
}
