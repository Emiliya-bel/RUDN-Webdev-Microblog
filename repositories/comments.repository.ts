import { pool } from "../db/pool.ts";
import type { Comment, CreateComment, UpdateComment } from "../types/models.ts";

interface CommentRow {
  id: number;
  post_id: number;
  body: string;
  author_id: number;
  display_name: string;
  created_at: Date;
}

interface IdRow {
  id: number;
}

const selectComment = `
  SELECT c.id, c.post_id, c.body, c.author_id, u.display_name, c.created_at
  FROM comments c JOIN users u ON u.id = c.author_id
`;

function toComment(row: CommentRow): Comment {
  return {
    id: row.id,
    postId: row.post_id,
    body: row.body,
    author: { id: row.author_id, displayName: row.display_name },
    createdAt: row.created_at.toISOString(),
  };
}

export async function listComments(postId: number): Promise<Comment[]> {
  const result = await pool.query<CommentRow>(
    `${selectComment} WHERE c.post_id = $1::bigint ORDER BY c.created_at ASC, c.id ASC`,
    [postId],
  );
  return result.rows.map(toComment);
}

async function findComment(id: number): Promise<Comment | undefined> {
  const result = await pool.query<CommentRow>(
    `${selectComment} WHERE c.id = $1::bigint`,
    [id],
  );
  return result.rows[0] ? toComment(result.rows[0]) : undefined;
}

export async function insertComment(postId: number, data: CreateComment): Promise<Comment> {
  const result = await pool.query<IdRow>(
    "INSERT INTO comments (post_id, author_id, body) VALUES ($1, $2, $3) RETURNING id",
    [postId, data.authorId, data.body],
  );
  const comment = await findComment(result.rows[0].id);
  if (!comment) throw new Error("Созданный комментарий не найден");
  return comment;
}

export async function updateComment(id: number, data: UpdateComment): Promise<Comment | undefined> {
  const result = await pool.query<IdRow>(
    "UPDATE comments SET body = $1 WHERE id = $2::bigint RETURNING id",
    [data.body, id],
  );
  return result.rows[0] ? findComment(result.rows[0].id) : undefined;
}

export async function deleteComment(id: number): Promise<boolean> {
  const result = await pool.query("DELETE FROM comments WHERE id = $1::bigint", [id]);
  return (result.rowCount ?? 0) > 0;
}
