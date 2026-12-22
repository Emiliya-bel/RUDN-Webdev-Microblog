import type { Request, Response } from "express";
import * as comments from "../services/comments.service.ts";
import type { CreateComment, UpdateComment } from "../types/models.ts";
import { positiveInteger } from "./params.ts";

export async function list(req: Request, res: Response) {
  res.json(await comments.getComments(positiveInteger(req.params.postId, "postId")));
}

export async function create(req: Request, res: Response) {
  res.status(201).json(await comments.createComment(positiveInteger(req.params.postId, "postId"), req.body as CreateComment));
}

export async function update(req: Request, res: Response) {
  res.json(await comments.changeComment(positiveInteger(req.params.id, "id"), req.body as UpdateComment));
}

export async function remove(req: Request, res: Response) {
  await comments.removeComment(positiveInteger(req.params.id, "id"));
  res.status(204).end();
}
