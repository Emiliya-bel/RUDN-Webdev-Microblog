import * as users from "../repositories/users.repository.ts";
import type { CreateUser, UpdateUser } from "../types/models.ts";
import { AppError, hasPgCode } from "../types/errors.ts";

export function getUsers() {
  return users.listUsers();
}

export async function getUser(id: number) {
  const user = await users.findUser(id);
  if (!user) throw new AppError("notFound", "Пользователь не найден");
  return user;
}

export async function createUser(data: CreateUser) {
  try {
    return await users.insertUser(data);
  } catch (error) {
    if (hasPgCode(error, "23505")) throw new AppError("conflict", "Email уже занят");
    throw error;
  }
}

export async function changeUser(id: number, data: UpdateUser) {
  try {
    const user = await users.updateUser(id, data);
    if (!user) throw new AppError("notFound", "Пользователь не найден");
    return user;
  } catch (error) {
    if (hasPgCode(error, "23505")) throw new AppError("conflict", "Email уже занят");
    throw error;
  }
}

export async function removeUser(id: number) {
  if (!(await users.deleteUser(id))) throw new AppError("notFound", "Пользователь не найден");
}
