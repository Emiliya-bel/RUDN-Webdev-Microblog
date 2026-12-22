import type { Request, Response } from "express";
import * as users from "../services/users.service.ts";
import type { CreateUser, UpdateUser } from "../types/models.ts";
import { positiveInteger } from "./params.ts";

export async function list(req: Request, res: Response) {
  res.json(await users.getUsers());
}

export async function get(req: Request, res: Response) {
  res.json(await users.getUser(positiveInteger(req.params.id, "id")));
}

export async function create(req: Request, res: Response) {
  res.status(201).json(await users.createUser(req.body as CreateUser));
}

export async function update(req: Request, res: Response) {
  res.json(await users.changeUser(positiveInteger(req.params.id, "id"), req.body as UpdateUser));
}

export async function remove(req: Request, res: Response) {
  await users.removeUser(positiveInteger(req.params.id, "id"));
  res.status(204).end();
}
