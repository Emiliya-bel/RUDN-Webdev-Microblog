import type { CreateUser, UpdateUser } from "../types/models.ts";
import { AppError } from "../types/errors.ts";
import { bodyObject, emailValue, trimmedText, validateBody } from "./validation.ts";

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
