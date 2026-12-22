import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import type { User, Post, Comment } from "../types/models.ts";

const base = process.env.API_URL ?? "http://localhost:3001";

async function request<T = unknown>(path: string, method: string, status: number, body?: unknown): Promise<T> {
  const response = await fetch(base + path, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const result = await response.text();
  assert.equal(response.status, status, `${method} ${path}: ${result}`);
  if (status === 204) {
    assert.equal(result, "");
    return undefined as T;
  }
  const data = JSON.parse(result) as T;
  if (status >= 400) {
    assert.equal(typeof (data as { error?: unknown }).error, "string");
    assert.ok((data as { error: string }).error.length > 0);
  }
  return data;
}

function checkDate(date: string) {
  assert.equal(new Date(date).toISOString(), date);
}

test("все 14 эндпоинтов, валидация, фильтры, порядок и каскадное удаление", async () => {
  const suffix = randomUUID();
  const email = `test-${suffix}@example.com`;
  const anotherEmail = `second-${suffix}@example.com`;
  const userIds: number[] = [];
  try {
    assert.ok(Array.isArray(await request<User[]>("/users", "GET", 200)));
    await request("/users/abc", "GET", 400);
    await request("/users", "POST", 400, { email: "wrong", displayName: "X" });

    const user = await request<User>("/users", "POST", 201, { email: ` ${email} `, displayName: " Test " });
    userIds.push(user.id);
    assert.deepEqual(Object.keys(user).sort(), ["createdAt", "displayName", "email", "id"]);
    assert.equal(user.email, email);
    assert.equal(user.displayName, "Test");
    checkDate(user.createdAt);

    const other = await request<User>("/users", "POST", 201, { email: anotherEmail, displayName: "Other" });
    userIds.push(other.id);
    await request("/users", "POST", 409, { email, displayName: "Duplicate" });
    assert.deepEqual(await request<User>(`/users/${user.id}`, "GET", 200), user);
    await request(`/users/${user.id}`, "PATCH", 400, {});
    await request(`/users/${user.id}`, "PATCH", 409, { email: anotherEmail });
    const updatedUser = await request<User>(`/users/${user.id}`, "PATCH", 200, { displayName: "Updated" });
    assert.equal(updatedUser.displayName, "Updated");
    assert.equal(updatedUser.email, email);
    const allUsers = await request<User[]>("/users", "GET", 200);
    assert.deepEqual(allUsers.map(u => u.id), allUsers.map(u => u.id).sort((a, b) => a - b));

    const title = `Test ${suffix}`;
    await request("/posts", "POST", 400, { title, body: "Test", authorId: "1" });
    await request("/posts", "POST", 400, { title, body: "Test", authorId: 9007199254740991 });
    const post = await request<Post>("/posts", "POST", 201, { title, body: " Body ", authorId: user.id });
    assert.deepEqual(Object.keys(post).sort(), ["author", "body", "commentsCount", "createdAt", "id", "title"]);
    assert.equal(post.body, "Body");
    assert.deepEqual(post.author, { id: user.id, displayName: "Updated" });
    assert.equal(post.commentsCount, 0);
    checkDate(post.createdAt);

    const anotherPost = await request<Post>("/posts", "POST", 201, { title: `Other ${suffix}`, body: "Body", authorId: other.id });
    const feed = await request<Post[]>(`/posts?authorId=${user.id}&q=${encodeURIComponent(title.toUpperCase())}&sort=old&page=1&limit=1`, "GET", 200);
    assert.deepEqual(feed.map(p => p.id), [post.id]);
    assert.deepEqual(await request<Post[]>(`/posts?authorId=${user.id}&page=2&limit=1`, "GET", 200), []);
    await request("/posts?sort=bad", "GET", 400);
    await request("/posts?limit=51", "GET", 400);
    await request("/posts?page=0", "GET", 400);
    await request("/posts?authorId=-1", "GET", 400);
    assert.deepEqual(await request<Post>(`/posts/${post.id}`, "GET", 200), post);
    await request(`/posts/${post.id}`, "PATCH", 400, { authorId: other.id });
    const changed = await request<Post>(`/posts/${post.id}`, "PATCH", 200, { title: " Changed ", authorId: other.id });
    assert.equal(changed.title, "Changed");
    assert.equal(changed.author.id, user.id);

    assert.deepEqual(await request<Comment[]>(`/posts/${post.id}/comments`, "GET", 200), []);
    await request(`/posts/${post.id}/comments`, "POST", 400, { body: "" });
    await request("/posts/9007199254740991/comments", "POST", 404, { body: "Test", authorId: user.id });
    const comment = await request<Comment>(`/posts/${post.id}/comments`, "POST", 201, { body: " Hello ", authorId: other.id });
    assert.deepEqual(Object.keys(comment).sort(), ["author", "body", "createdAt", "id", "postId"]);
    assert.equal(comment.body, "Hello");
    assert.equal(comment.postId, post.id);
    assert.deepEqual(comment.author, { id: other.id, displayName: "Other" });
    checkDate(comment.createdAt);
    const comment2 = await request<Comment>(`/posts/${post.id}/comments`, "POST", 201, { body: "Second", authorId: user.id });
    const list = await request<Comment[]>(`/posts/${post.id}/comments`, "GET", 200);
    assert.deepEqual(list.map(c => c.id), [comment.id, comment2.id]);
    assert.equal((await request<Post>(`/posts/${post.id}`, "GET", 200)).commentsCount, 2);
    const changedComment = await request<Comment>(`/comments/${comment.id}`, "PATCH", 200, { body: " Changed ", authorId: user.id });
    assert.equal(changedComment.body, "Changed");
    assert.equal(changedComment.author.id, other.id);
    await request(`/comments/${comment.id}`, "DELETE", 204);
    await request(`/comments/${comment.id}`, "DELETE", 404);
    assert.equal((await request<Post>(`/posts/${post.id}`, "GET", 200)).commentsCount, 1);
    await request(`/posts/${post.id}`, "DELETE", 204);
    await request(`/comments/${comment2.id}`, "PATCH", 404, { body: "Gone" });
    await request(`/posts/${post.id}/comments`, "GET", 404);

    const ownPost = await request<Post>("/posts", "POST", 201, { title, body: "Body", authorId: user.id });
    const ownPostComment = await request<Comment>(`/posts/${ownPost.id}/comments`, "POST", 201, { body: "Other", authorId: other.id });
    const foreignPostComment = await request<Comment>(`/posts/${anotherPost.id}/comments`, "POST", 201, { body: "Own", authorId: user.id });
    await request(`/users/${user.id}`, "DELETE", 204);
    await request(`/users/${user.id}`, "GET", 404);
    await request(`/posts/${ownPost.id}`, "GET", 404);
    await request(`/comments/${ownPostComment.id}`, "DELETE", 404);
    await request(`/comments/${foreignPostComment.id}`, "DELETE", 404);
    assert.equal((await request<Post>(`/posts/${anotherPost.id}`, "GET", 200)).commentsCount, 0);
    await request("/route-does-not-exist", "GET", 404);
  } finally {
    for (const id of userIds) {
      await fetch(`${base}/users/${id}`, { method: "DELETE" });
    }
  }
});
