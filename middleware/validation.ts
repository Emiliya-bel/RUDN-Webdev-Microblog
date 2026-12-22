import type { Request, Response, NextFunction } from "express";
import { AppError } from "../types/errors.ts";
import type { CreateUser, UpdateUser } from "../types/models.ts";

export function bodyObject(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new AppError("invalid", "Тело запроса должно быть объектом JSON");
  }
  return value as Record<string, unknown>;
}

export function trimmedText(value: unknown, field: string, maxLength: number): string {
  if (typeof value !== "string") {
    throw new AppError("invalid", `Поле ${field} должно быть строкой`);
  }
  const text = value.trim();
  if (text.length < 1 || text.length > maxLength) {
    throw new AppError("invalid", `Длина поля ${field} должна быть от 1 до ${maxLength}`);
  }
  return text;
}

export function emailValue(value: unknown): string {
  if (typeof value !== "string") throw new AppError("invalid", "Email должен быть строкой");
  const email = value.trim();
  if (!/^[^\s@]+@[^\s@]+$/.test(email)) throw new AppError("invalid", "Некорректный email");
  return email;
}

export function authorIdValue(value: unknown): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 0) {
    throw new AppError("invalid", "authorId должен быть целым положительным числом");
  }
  return value;
}

export function validateBody<T>(parse: (value: unknown) => T) {
  return (req: Request, _res: Response, next: NextFunction) => {
    req.body = parse(req.body as unknown);
    next();
  };
}

export const validateCreateUser = validateBody((value): CreateUser => {
  const body = bodyObject(value);
  return { email: emailValue(body.email), displayName: trimmedText(body.displayName, "displayName", 50) };
});

export const validateUpdateUser = validateBody((value): UpdateUser => {
  const body = bodyObject(value);
  const data: UpdateUser = {};
  if ("email" in body) data.email = emailValue(body.email);
  if ("displayName" in body) data.displayName = trimmedText(body.displayName, "displayName", 50);
  if (Object.keys(data).length === 0) {
    throw new AppError("invalid", "Передайте email или displayName");
  }
  return data;
});
