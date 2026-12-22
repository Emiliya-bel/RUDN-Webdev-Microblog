import type { CreateComment, UpdateComment } from "../types/models.ts";
import { authorIdValue, bodyObject, trimmedText, validateBody } from "./validation.ts";

export const validateCreateComment = validateBody((value): CreateComment => {
  const body = bodyObject(value);
  return { body: trimmedText(body.body, "body", 1000), authorId: authorIdValue(body.authorId) };
});

export const validateUpdateComment = validateBody((value): UpdateComment => {
  const body = bodyObject(value);
  return { body: trimmedText(body.body, "body", 1000) };
});
