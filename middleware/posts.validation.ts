import type { CreatePost, UpdatePost } from "../types/models.ts";
import { AppError } from "../types/errors.ts";
import { authorIdValue, bodyObject, trimmedText, validateBody } from "./validation.ts";

export const validateCreatePost = validateBody((value): CreatePost => {
  const body = bodyObject(value);
  return {
    title: trimmedText(body.title, "title", 100),
    body: trimmedText(body.body, "body", 5000),
    authorId: authorIdValue(body.authorId),
  };
});

export const validateUpdatePost = validateBody((value): UpdatePost => {
  const body = bodyObject(value);
  const data: UpdatePost = {};
  if ("title" in body) data.title = trimmedText(body.title, "title", 100);
  if ("body" in body) data.body = trimmedText(body.body, "body", 5000);
  if (Object.keys(data).length === 0) {
    throw new AppError("invalid", "Передайте title или body");
  }
  return data;
});
