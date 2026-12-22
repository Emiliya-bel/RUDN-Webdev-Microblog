import { pool } from "../db/pool.ts";
import type { CreateUser, UpdateUser, User } from "../types/models.ts";

interface UserRow {
  id: number;
  email: string;
  display_name: string;
  created_at: Date;
}

function toUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    createdAt: row.created_at.toISOString(),
  };
}

export async function listUsers(): Promise<User[]> {
  const result = await pool.query<UserRow>(
    "SELECT id, email, display_name, created_at FROM users ORDER BY id ASC",
  );
  return result.rows.map(toUser);
}

export async function findUser(id: number): Promise<User | undefined> {
  const result = await pool.query<UserRow>(
    "SELECT id, email, display_name, created_at FROM users WHERE id = $1::bigint",
    [id],
  );
  return result.rows[0] ? toUser(result.rows[0]) : undefined;
}

export async function insertUser(data: CreateUser): Promise<User> {
  const result = await pool.query<UserRow>(
    "INSERT INTO users (email, display_name) VALUES ($1, $2) RETURNING id, email, display_name, created_at",
    [data.email, data.displayName],
  );
  return toUser(result.rows[0]);
}

export async function updateUser(id: number, data: UpdateUser): Promise<User | undefined> {
  const result = await pool.query<UserRow>(
    `UPDATE users SET email = COALESCE($1, email), display_name = COALESCE($2, display_name)
     WHERE id = $3::bigint RETURNING id, email, display_name, created_at`,
    [data.email ?? null, data.displayName ?? null, id],
  );
  return result.rows[0] ? toUser(result.rows[0]) : undefined;
}

export async function deleteUser(id: number): Promise<boolean> {
  const result = await pool.query("DELETE FROM users WHERE id = $1::bigint", [id]);
  return (result.rowCount ?? 0) > 0;
}
