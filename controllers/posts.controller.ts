import type { Request, Response } from "express";
import * as posts from "../services/posts.service.ts";
import { AppError } from "../types/errors.ts";
import type { CreatePost, UpdatePost, PostFilters } from "../types/models.ts";
import { positiveInteger } from "./params.ts";

function filtersFromQuery(query: Request["query"]): PostFilters {
  const sort = query.sort === undefined ? "new" : query.sort;
  if (sort !== "new" && sort !== "old" && sort !== "title") {
    throw new AppError("invalid", "sort должен быть new, old или title");
  }
  const limit = query.limit === undefined ? 10 : positiveInteger(query.limit, "limit");
  if (limit > 50) throw new AppError("invalid", "limit должен быть от 1 до 50");
  const page = query.page === undefined ? 1 : positiveInteger(query.page, "page");
  const authorId = query.authorId === undefined ? undefined : positiveInteger(query.authorId, "authorId");
  if (query.q !== undefined && typeof query.q !== "string") {
    throw new AppError("invalid", "q должен быть строкой");
  }
  const q = typeof query.q === "string" ? query.q.trim() : undefined;
  return { sort, limit, page, authorId, q };
}

export async function list(req: Request, res: Response) {
  res.json(await posts.getPosts(filtersFromQuery(req.query)));
}

export async function get(req: Request, res: Response) {
  res.json(await posts.getPost(positiveInteger(req.params.id, "id")));
}

export async function create(req: Request, res: Response) {
  res.status(201).json(await posts.createPost(req.body as CreatePost));
}

export async function update(req: Request, res: Response) {
  res.json(await posts.changePost(positiveInteger(req.params.id, "id"), req.body as UpdatePost));
}

export async function remove(req: Request, res: Response) {
  await posts.removePost(positiveInteger(req.params.id, "id"));
  res.status(204).end();
}
