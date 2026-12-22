import * as comments from "../repositories/comments.repository.ts";
import * as posts from "../repositories/posts.repository.ts";
import * as users from "../repositories/users.repository.ts";
import type { CreateComment, UpdateComment } from "../types/models.ts";
import { AppError, hasPgCode } from "../types/errors.ts";

export async function getComments(postId: number) {
  if (!(await posts.postExists(postId))) throw new AppError("notFound", "Пост не найден");
  return comments.listComments(postId);
}

export async function createComment(postId: number, data: CreateComment) {
  if (!(await posts.postExists(postId))) throw new AppError("notFound", "Пост не найден");
  if (!(await users.findUser(data.authorId))) throw new AppError("invalid", "Автор не найден");
  try {
    return await comments.insertComment(postId, data);
  } catch (error) {
    if (hasPgCode(error, "23503")) {
      if (!(await posts.postExists(postId))) throw new AppError("notFound", "Пост не найден");
      throw new AppError("invalid", "Автор не найден");
    }
    throw error;
  }
}

export async function changeComment(id: number, data: UpdateComment) {
  const comment = await comments.updateComment(id, data);
  if (!comment) throw new AppError("notFound", "Комментарий не найден");
  return comment;
}

export async function removeComment(id: number) {
  if (!(await comments.deleteComment(id))) throw new AppError("notFound", "Комментарий не найден");
}
