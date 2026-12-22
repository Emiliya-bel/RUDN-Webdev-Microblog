export interface User {
  id: number;
  email: string;
  displayName: string;
  createdAt: string;
}

export interface Author {
  id: number;
  displayName: string;
}

export interface Post {
  id: number;
  title: string;
  body: string;
  author: Author;
  commentsCount: number;
  createdAt: string;
}

export interface Comment {
  id: number;
  postId: number;
  body: string;
  author: Author;
  createdAt: string;
}

export interface CreateUser {
  email: string;
  displayName: string;
}

export type UpdateUser = Partial<CreateUser>;

export interface CreatePost {
  title: string;
  body: string;
  authorId: number;
}

export type UpdatePost = Partial<Pick<CreatePost, "title" | "body">>;

export type PostSort = "new" | "old" | "title";

export interface PostFilters {
  authorId?: number;
  q?: string;
  sort: PostSort;
  limit: number;
  page: number;
}

export interface CreateComment {
  body: string;
  authorId: number;
}

export interface UpdateComment {
  body: string;
}
