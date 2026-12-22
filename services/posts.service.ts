import * as posts from "../repositories/posts.repository.ts";
import * as users from "../repositories/users.repository.ts";
import type { CreatePost, PostFilters, UpdatePost } from "../types/models.ts";
import { AppError, hasPgCode } from "../types/errors.ts";

export function getPosts(filters: PostFilters) {
  return posts.listPosts(filters);
}

export async function getPost(id: number) {
  const post = await posts.findPost(id);
  if (!post) throw new AppError("notFound", "Пост не найден");
  return post;
}

export async function createPost(data: CreatePost) {
  if (!(await users.findUser(data.authorId))) {
    throw new AppError("invalid", "Автор не найден");
  }
  try {
    return await posts.insertPost(data);
  } catch (error) {
    if (hasPgCode(error, "23503")) throw new AppError("invalid", "Автор не найден");
    throw error;
  }
}

export async function changePost(id: number, data: UpdatePost) {
  const post = await posts.updatePost(id, data);
  if (!post) throw new AppError("notFound", "Пост не найден");
  return post;
}

export async function removePost(id: number) {
  if (!(await posts.deletePost(id))) throw new AppError("notFound", "Пост не найден");
}
