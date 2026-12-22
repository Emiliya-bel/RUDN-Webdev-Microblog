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
