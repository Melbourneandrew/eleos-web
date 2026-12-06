export interface Viewer {
  id: string;
  handle: string;
  name: string;
}
export interface AuthorRow {
  authorId: string;
  name: string;
  handle: string;
  pfp: string | null;
}
export interface PostRow extends AuthorRow {
  id: string;
  content: string;
  images: string;
  created: string;
  likes: number;
  comments: number;
  liked: number;
  repost_of: string | null;
}
export interface CommentRow extends AuthorRow {
  id: string;
  content: string;
}
export interface CredentialsRow {
  id: string;
  handle: string;
  password_hash: string | null;
}
