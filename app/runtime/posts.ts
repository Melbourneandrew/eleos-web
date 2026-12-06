import type { Env } from './bindings';
import type { AuthorRow, PostRow } from './models';
import { Schema } from 'effect';
export const query = (env: Env, sql: string, ...a: unknown[]) =>
  a.length ? env.DB.prepare(sql).bind(...a) : env.DB.prepare(sql);
export const rows = async <T = Record<string, unknown>>(stmt: D1PreparedStatement) =>
  (await stmt.all<T>()).results;
export const visible = `(p.visibility='public' OR p.poster=?1 OR (p.visibility='followers' AND EXISTS(SELECT 1 FROM follows f WHERE f.followed=p.poster AND f.follower=?1)))`;
export const fields = `SELECT p.id,p.created,p.content,p.images,p.repost_of,u.id AS authorId,u.name,u.handle,u.pfp,(SELECT COUNT(*) FROM likes l WHERE l.post=p.id) AS likes,(SELECT COUNT(*) FROM comments c WHERE c.post=p.id) AS comments,EXISTS(SELECT 1 FROM likes l WHERE l.post=p.id AND l.user=?1) AS liked FROM posts p JOIN users u ON u.id=p.poster`;
export const author = (r: AuthorRow) => ({
  _id: r.authorId,
  name: r.name,
  handle: r.handle,
  pfp: r.pfp || '/lotus.svg',
});
export const post = (r: PostRow) => ({
  _id: r.id,
  content: r.content,
  images: Schema.decodeUnknownSync(Schema.Array(Schema.String))(JSON.parse(r.images)),
  createdAt: r.created,
  poster: author(r),
  likeCount: r.likes,
  commentCount: r.comments,
  clientLiked: !!r.liked,
  ...(r.repost_of ? { originalPostID: r.repost_of } : {}),
});
export async function getPost(env: Env, id: string, user: string) {
  return query(env, fields + ' WHERE p.id=?2 AND ' + visible, user, id).first<PostRow>();
}
