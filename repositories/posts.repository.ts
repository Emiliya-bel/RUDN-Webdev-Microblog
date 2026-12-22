import { pool } from "../db/pool.ts";
import type { CreatePost, Post, PostFilters, PostSort, UpdatePost } from "../types/models.ts";

interface PostRow {
  id: number;
  title: string;
  body: string;
  author_id: number;
  display_name: string;
  comments_count: string;
  created_at: Date;
}

interface IdRow {
  id: number;
}

const selectPost = `
  SELECT p.id, p.title, p.body, p.author_id, u.display_name,
         COUNT(c.id) AS comments_count, p.created_at
  FROM posts p
  JOIN users u ON u.id = p.author_id
  LEFT JOIN comments c ON c.post_id = p.id
`;

const groupPosts = "GROUP BY p.id, u.id";

const orders: Record<PostSort, string> = {
  new: "p.created_at DESC, p.id DESC",
  old: "p.created_at ASC, p.id ASC",
  title: "p.title ASC, p.id ASC",
};

function toPost(row: PostRow): Post {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    author: { id: row.author_id, displayName: row.display_name },
    commentsCount: Number(row.comments_count),
    createdAt: row.created_at.toISOString(),
  };
}

export async function listPosts(filters: PostFilters): Promise<Post[]> {
  const values: (number | string)[] = [];
  const conditions: string[] = [];

  if (filters.authorId !== undefined) {
    values.push(filters.authorId);
    conditions.push(`p.author_id = $${values.length}::bigint`);
  }

  if (filters.q) {
    values.push(filters.q);
    conditions.push(`strpos(lower(p.title), lower($${values.length})) > 0`);
  }

  const where = conditions.length ? "WHERE " + conditions.join(" AND ") : "";
  values.push(filters.limit);
  const limitParam = values.length;
  values.push(((BigInt(filters.page) - 1n) * BigInt(filters.limit)).toString());
  const offsetParam = values.length;

  const result = await pool.query<PostRow>(
    `${selectPost} ${where} ${groupPosts}
     ORDER BY ${orders[filters.sort]}
     LIMIT $${limitParam} OFFSET $${offsetParam}`,
    values,
  );
  return result.rows.map(toPost);
}

export async function findPost(id: number): Promise<Post | undefined> {
  const result = await pool.query<PostRow>(
    `${selectPost} WHERE p.id = $1::bigint ${groupPosts}`,
    [id],
  );
  return result.rows[0] ? toPost(result.rows[0]) : undefined;
}

export async function postExists(id: number): Promise<boolean> {
  const result = await pool.query<IdRow>("SELECT id FROM posts WHERE id = $1::bigint", [id]);
  return result.rows.length > 0;
}

export async function insertPost(data: CreatePost): Promise<Post> {
  const result = await pool.query<IdRow>(
    "INSERT INTO posts (title, body, author_id) VALUES ($1, $2, $3) RETURNING id",
    [data.title, data.body, data.authorId],
  );
  const post = await findPost(result.rows[0].id);
  if (!post) throw new Error("Созданный пост не найден");
  return post;
}

export async function updatePost(id: number, data: UpdatePost): Promise<Post | undefined> {
  const result = await pool.query<IdRow>(
    `UPDATE posts SET title = COALESCE($1, title), body = COALESCE($2, body)
     WHERE id = $3::bigint RETURNING id`,
    [data.title ?? null, data.body ?? null, id],
  );
  return result.rows[0] ? findPost(result.rows[0].id) : undefined;
}

export async function deletePost(id: number): Promise<boolean> {
  const result = await pool.query("DELETE FROM posts WHERE id = $1::bigint", [id]);
  return (result.rowCount ?? 0) > 0;
}
